import { API, BENGALURU, inBengaluru } from "./config";
import { ApiError, fetchJson, sleep } from "./http";

export type GeoPlace = {
  id: string;
  name: string;
  secondary: string;
  lat: number;
  lon: number;
  source: "photon" | "nominatim" | "gps" | "map";
};

type PhotonFeature = {
  properties: Record<string, string | undefined> & { osm_id?: number; osm_type?: string };
  geometry: { coordinates: [number, number] };
};

const searchCache = new Map<string, GeoPlace[]>();

/**
 * Search-as-you-type: Photon first, then the OpenRouteService geocoder when a free
 * key is configured. Results are restricted to the Bengaluru bounding box.
 */
export async function searchPlaces(query: string, signal?: AbortSignal): Promise<GeoPlace[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  const key = q.toLowerCase();
  const hit = searchCache.get(key);
  if (hit) return hit;
  try {
    const out = await searchPhoton(q, signal);
    searchCache.set(key, out);
    return out;
  } catch (e) {
    if (!API.orsKey || (e instanceof ApiError && (e.kind === "aborted" || e.kind === "offline")))
      throw e;
    const out = await searchOrs(q, signal);
    searchCache.set(key, out);
    return out;
  }
}

/**
 * Explicit search (a tapped suggestion chip or the Enter key). Falls back to a single
 * Nominatim query when the type-ahead providers are down — never used for autocomplete.
 */
export async function searchPlacesExplicit(query: string): Promise<GeoPlace[]> {
  try {
    return await searchPlaces(query);
  } catch (e) {
    if (e instanceof ApiError && (e.kind === "aborted" || e.kind === "offline")) throw e;
    return searchNominatim(query);
  }
}

async function searchPhoton(q: string, signal?: AbortSignal): Promise<GeoPlace[]> {
  const { west, south, east, north } = BENGALURU.bbox;
  const url = `${API.photon}/api/?q=${encodeURIComponent(q)}&limit=8&lang=en&lat=${BENGALURU.center.lat}&lon=${BENGALURU.center.lon}&bbox=${west},${south},${east},${north}`;
  const data = await fetchJson<{ features: PhotonFeature[] }>(url, "Location search", {
    signal,
    timeoutMs: 8000,
  });
  const seen = new Set<string>();
  const out: GeoPlace[] = [];
  for (const f of data.features ?? []) {
    const [lon, lat] = f.geometry.coordinates;
    if (!inBengaluru(lat, lon)) continue;
    const p = f.properties;
    const name = p.name ?? [p.housenumber, p.street].filter(Boolean).join(" ");
    if (!name) continue;
    const parts = [
      p.name ? [p.housenumber, p.street].filter(Boolean).join(" ") : "",
      p.district ?? p.locality,
      p.city ?? p.county,
      p.postcode,
    ].filter((x): x is string => !!x && x !== name);
    const dedupe = `${name}|${lat.toFixed(3)}|${lon.toFixed(3)}`;
    if (seen.has(dedupe)) continue;
    seen.add(dedupe);
    out.push({
      id: `${p.osm_type}${p.osm_id}`,
      name,
      secondary: [...new Set(parts)].join(", ") || "Bengaluru",
      lat,
      lon,
      source: "photon",
    });
  }
  return out;
}

type OrsGeocode = {
  features?: {
    geometry: { coordinates: [number, number] };
    properties: Record<string, string | undefined>;
  }[];
};

async function searchOrs(q: string, signal?: AbortSignal): Promise<GeoPlace[]> {
  const { west, south, east, north } = BENGALURU.bbox;
  const params = new URLSearchParams({
    api_key: API.orsKey!,
    text: q,
    size: "8",
    "boundary.rect.min_lon": String(west),
    "boundary.rect.min_lat": String(south),
    "boundary.rect.max_lon": String(east),
    "boundary.rect.max_lat": String(north),
    "focus.point.lon": String(BENGALURU.center.lon),
    "focus.point.lat": String(BENGALURU.center.lat),
  });
  const data = await fetchJson<OrsGeocode>(
    `${API.ors}/geocode/autocomplete?${params}`,
    "Location search (OpenRouteService)",
    {
      signal,
      timeoutMs: 8000,
    },
  );
  return (data.features ?? [])
    .map((f) => {
      const [lon, lat] = f.geometry.coordinates;
      const p = f.properties;
      const name = p.name ?? p.label?.split(",")[0] ?? "";
      const secondary = [p.neighbourhood, p.locality ?? p.localadmin, p.county]
        .filter((x) => x && x !== name)
        .join(", ");
      return {
        id: `ors${p.id ?? `${lat},${lon}`}`,
        name,
        secondary: secondary || "Bengaluru",
        lat,
        lon,
        source: "nominatim" as const,
      };
    })
    .filter((p) => p.name && inBengaluru(p.lat, p.lon));
}

async function searchNominatim(q: string): Promise<GeoPlace[]> {
  const { west, south, east, north } = BENGALURU.bbox;
  const res = await nominatim<NominatimResult[]>(
    `/search?format=jsonv2&limit=6&countrycodes=in&accept-language=en&bounded=1&viewbox=${west},${north},${east},${south}&q=${encodeURIComponent(q)}`,
  );
  return res
    .map((r) => {
      const { title, secondary } = splitDisplay(r.display_name, r.name);
      return {
        id: `n${r.place_id}`,
        name: title,
        secondary,
        lat: +r.lat,
        lon: +r.lon,
        source: "nominatim" as const,
      };
    })
    .filter((p) => inBengaluru(p.lat, p.lon));
}

// --- Nominatim: single requests only, serialised to <= 1 request / second ---
let lastCall = 0;
let chain: Promise<unknown> = Promise.resolve();
export function nominatim<T>(path: string): Promise<T> {
  const run = chain.then(async () => {
    const wait = Math.max(0, lastCall + 1100 - Date.now());
    if (wait) await sleep(wait);
    lastCall = Date.now();
    return fetchJson<T>(`${API.nominatim}${path}`, "Geocoder (Nominatim)", { timeoutMs: 10000 });
  });
  chain = run.catch(() => undefined);
  return run;
}

type NominatimResult = {
  place_id: number;
  lat: string;
  lon: string;
  name?: string;
  display_name: string;
};

const splitDisplay = (display: string, name?: string) => {
  const parts = display.split(",").map((s) => s.trim());
  const title = name || parts[0];
  const rest = parts.filter((x) => x !== title && !/^(India|Karnataka|\d{6})$/.test(x)).slice(0, 3);
  return { title, secondary: rest.join(", ") };
};

/** Resolve free text typed without choosing a suggestion. */
export async function geocodeText(text: string): Promise<GeoPlace> {
  const { west, south, east, north } = BENGALURU.bbox;
  const res = await nominatim<NominatimResult[]>(
    `/search?format=jsonv2&limit=1&countrycodes=in&accept-language=en&bounded=1&viewbox=${west},${north},${east},${south}&q=${encodeURIComponent(text)}`,
  );
  const r = res[0];
  if (!r) throw new ApiError("not-found", "Geocoder", `We couldn't find “${text}” in Bengaluru.`);
  const { title, secondary } = splitDisplay(r.display_name, r.name);
  return {
    id: `n${r.place_id}`,
    name: title,
    secondary,
    lat: +r.lat,
    lon: +r.lon,
    source: "nominatim",
  };
}

export async function reverseGeocode(
  lat: number,
  lon: number,
  source: GeoPlace["source"],
): Promise<GeoPlace> {
  try {
    const r = await nominatim<NominatimResult & { error?: string }>(
      `/reverse?format=jsonv2&zoom=17&accept-language=en&lat=${lat}&lon=${lon}`,
    );
    if (r.error) throw new Error(r.error);
    const { title, secondary } = splitDisplay(r.display_name, r.name);
    return { id: `r${lat.toFixed(5)},${lon.toFixed(5)}`, name: title, secondary, lat, lon, source };
  } catch {
    return {
      id: `r${lat.toFixed(5)},${lon.toFixed(5)}`,
      name: `${lat.toFixed(5)}, ${lon.toFixed(5)}`,
      secondary: "Dropped pin",
      lat,
      lon,
      source,
    };
  }
}
