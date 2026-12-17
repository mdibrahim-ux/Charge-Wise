import { API } from "./config";
import { ApiError, fetchJson, withMirrors } from "./http";
import { haversineM, type LatLng } from "./geometry";

export type RouteStep = { name: string; ref?: string; distanceM: number; location: LatLng };
export type RoadLeg = { distanceM: number; durationS: number; steps: RouteStep[] };
export type RoadRoute = {
  coords: [number, number][]; // [lat, lon] following actual roads
  distanceM: number;
  durationS: number;
  legs: RoadLeg[];
  /** Per-geometry-segment free-flow durations (s), aligned with coords when available. */
  segDurationsS: number[] | null;
  source: string;
};

type OsrmResponse = {
  code: string;
  message?: string;
  routes?: {
    distance: number;
    duration: number;
    geometry: { coordinates: [number, number][] };
    legs: {
      distance: number;
      duration: number;
      annotation?: { duration: number[]; distance: number[] };
      steps?: {
        name: string;
        ref?: string;
        distance: number;
        maneuver: { location: [number, number] };
      }[];
    }[];
  }[];
};

type OrsResponse = {
  features?: {
    geometry: { coordinates: [number, number][] };
    properties: {
      summary: { distance?: number; duration?: number };
      segments?: {
        distance?: number;
        duration?: number;
        steps?: {
          name: string;
          distance: number;
          duration: number;
          way_points: [number, number];
        }[];
      }[];
    };
  }[];
  error?: { code?: number; message?: string } | string;
};

/** Road-network routes via OpenRouteService (free key, open source). */
async function fetchOrsRoutes(
  points: LatLng[],
  opts: { alternatives?: boolean; signal?: AbortSignal },
): Promise<RoadRoute[]> {
  const body: Record<string, unknown> = {
    coordinates: points.map((p) => [+p.lon.toFixed(6), +p.lat.toFixed(6)]),
    instructions: true,
    geometry_simplify: false,
  };
  // ORS only supports alternatives between exactly two points
  if (opts.alternatives && points.length === 2)
    body.alternative_routes = { target_count: 3, weight_factor: 1.6, share_factor: 0.6 };
  const data = await fetchJson<OrsResponse>(
    `${API.ors}/v2/directions/driving-car/geojson`,
    "Routing (OpenRouteService)",
    {
      method: "POST",
      body: JSON.stringify(body),
      headers: {
        Authorization: API.orsKey!,
        "Content-Type": "application/json",
        Accept: "application/geo+json",
      },
      signal: opts.signal,
      timeoutMs: 20000,
    },
  );
  if (!data.features?.length) {
    const msg = typeof data.error === "string" ? data.error : data.error?.message;
    throw new ApiError(
      "unavailable",
      "Routing (OpenRouteService)",
      msg ?? "OpenRouteService returned no route.",
    );
  }
  return data.features.map((f) => {
    const coords = f.geometry.coordinates.map(([lon, lat]) => [lat, lon] as [number, number]);
    // Spread each step's duration over its geometry, proportional to segment length
    const seg = new Array<number>(Math.max(0, coords.length - 1)).fill(0);
    const segLen = coords
      .slice(1)
      .map((c, i) =>
        haversineM({ lat: coords[i][0], lon: coords[i][1] }, { lat: c[0], lon: c[1] }),
      );
    let covered = true;
    for (const s of f.properties.segments ?? []) {
      for (const st of s.steps ?? []) {
        const [a, z] = st.way_points;
        const len = segLen.slice(a, z).reduce((x, y) => x + y, 0);
        for (let i = a; i < z; i++)
          seg[i] = len > 0 ? (st.duration * segLen[i]) / len : st.duration / Math.max(1, z - a);
      }
      if (!s.steps?.length) covered = false;
    }
    const legs = (f.properties.segments ?? []).map((s) => ({
      distanceM: s.distance ?? 0,
      durationS: s.duration ?? 0,
      steps: (s.steps ?? [])
        .filter((st) => st.name && st.name !== "-")
        .map((st) => ({
          name: st.name,
          distanceM: st.distance,
          location: { lat: coords[st.way_points[0]][0], lon: coords[st.way_points[0]][1] },
        })),
    }));
    return {
      coords,
      distanceM: f.properties.summary.distance ?? legs.reduce((a, l) => a + l.distanceM, 0),
      durationS: f.properties.summary.duration ?? legs.reduce((a, l) => a + l.durationS, 0),
      legs,
      segDurationsS: covered && seg.some((x) => x > 0) ? seg : null,
      source: "OpenRouteService",
    };
  });
}

/** Road-network routes: OpenRouteService when a free key is configured, otherwise (or on failure) OSRM. Never returns straight lines. */
export async function fetchRoutes(
  points: LatLng[],
  opts: { alternatives?: boolean; signal?: AbortSignal } = {},
): Promise<RoadRoute[]> {
  if (API.orsKey) {
    try {
      return await fetchOrsRoutes(points, opts);
    } catch (e) {
      if (e instanceof ApiError && (e.kind === "aborted" || e.kind === "offline")) throw e;
      // Bad key, quota or no route: fall through to the keyless OSRM servers
    }
  }
  return fetchOsrmRoutes(points, opts);
}

async function fetchOsrmRoutes(
  points: LatLng[],
  opts: { alternatives?: boolean; signal?: AbortSignal } = {},
): Promise<RoadRoute[]> {
  const coordStr = points.map((p) => `${p.lon.toFixed(6)},${p.lat.toFixed(6)}`).join(";");
  return withMirrors(API.osrm, async (base) => {
    const url = `${base}/route/v1/driving/${coordStr}?overview=full&geometries=geojson&steps=true&annotations=duration,distance&alternatives=${opts.alternatives ? 3 : "false"}`;
    const data = await fetchJson<OsrmResponse>(url, "Routing (OSRM)", {
      signal: opts.signal,
      timeoutMs: 20000,
    });
    if (data.code === "NoRoute" || data.code === "NoSegment")
      throw new ApiError("no-route", "Routing", "No drivable road route connects these locations.");
    if (data.code !== "Ok" || !data.routes?.length)
      throw new ApiError("unavailable", "Routing", data.message ?? "Routing service error.");
    return data.routes.map((r) => {
      const coords = r.geometry.coordinates.map(([lon, lat]) => [lat, lon] as [number, number]);
      const durs = r.legs.flatMap((l) => l.annotation?.duration ?? []);
      return {
        coords,
        distanceM: r.distance,
        durationS: r.duration,
        legs: r.legs.map((l) => ({
          distanceM: l.distance,
          durationS: l.duration,
          steps: (l.steps ?? []).map((s) => ({
            name: s.name,
            ref: s.ref,
            distanceM: s.distance,
            location: { lat: s.maneuver.location[1], lon: s.maneuver.location[0] },
          })),
        })),
        segDurationsS: durs.length === coords.length - 1 ? durs : null,
        source: base.includes("openstreetmap.de") ? "FOSSGIS OSRM" : "OSRM",
      };
    });
  });
}
