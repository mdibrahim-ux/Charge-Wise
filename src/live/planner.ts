import type { Vehicle } from "../data/vehicles";
import { compatibility, type Compatibility } from "./compatibility";
import { inBengaluru } from "./config";
import {
  buildProfile,
  elevationSamplePlan,
  minBetween,
  trafficAt,
  whBetween,
  type EnergyProfile,
  type LivePreference,
} from "./energyModel";
import { fetchElevations, fetchWeather, type Weather } from "./environment";
import type { GeoPlace } from "./geocoding";
import { pointAtKm, projectOnPolyline, valueAtKm, type LatLng } from "./geometry";
import { ApiError } from "./http";
import { googleMapsRoute } from "./navigation";
import { fetchRoutes, type RoadRoute } from "./routing";
import { fetchStationsForArea, type ChargingStation, type StationSet } from "./stations";

export type PlanInput = {
  origin: GeoPlace;
  destination: GeoPlace;
  vehicle: Vehicle;
  batteryPct: number;
  reservePct: number;
  preference: LivePreference;
  pillion: boolean;
  allowUnconfirmed: boolean;
};

export type StationOnRoute = {
  station: ChargingStation;
  compat: Compatibility;
  alongKm: number;
  offRouteKm: number;
  detourKm: number;
};

export type ChargeStop = {
  index: number;
  sor: StationOnRoute;
  arriveSoc: number;
  departSoc: number;
  chargeMin: number;
  energyAddedKwh: number;
  arriveAt: Date;
  departAt: Date;
  kmFromStart: number;
};

export type TimelineItem = {
  kind: "start" | "waypoint" | "stop" | "destination" | "depleted";
  title: string;
  subtitle: string;
  km: number;
  remainingKm: number;
  soc: number;
  socAfter?: number;
  eta: Date;
  stopIndex?: number;
  location: LatLng;
};

export type Suggestion = {
  label: string;
  patch: Partial<Pick<PlanInput, "batteryPct" | "reservePct" | "preference" | "allowUnconfirmed">>;
};

export type PlanIssue = {
  kind: "battery-insufficient" | "no-compatible-stations" | "station-data-unavailable";
  title: string;
  message: string;
  suggestions: Suggestion[];
};

export type JourneyPlan = {
  input: PlanInput;
  createdAt: Date;
  route: RoadRoute;
  profile: EnergyProfile;
  alternatives: RoadRoute[];
  routeChoice: string;
  status: "no-charging" | "charging" | "infeasible";
  issue?: PlanIssue;
  stops: ChargeStop[];
  nearby: StationOnRoute[];
  stationsTotal: number | null;
  stationsFetchedAt: number | null;
  stationSource: StationSet["source"] | null;
  timeline: TimelineItem[];
  socSeries: { km: number; soc: number; elev: number | null }[];
  arrivalSoc: number;
  totalKm: number;
  driveMin: number;
  chargeMin: number;
  totalMin: number;
  energyKwh: number;
  availableKwh: number;
  arriveAt: Date;
  weather: Weather | null;
  elevationAvailable: boolean;
  warnings: string[];
  viaRoads: string[];
  googleMapsUrl: string;
};

const CHARGE_CAP: Record<LivePreference, number> = {
  fastest: 80,
  efficient: 85,
  "min-stops": 100,
  "avoid-detours": 90,
};
const OFF_ROUTE_LIMIT: Record<LivePreference, number> = {
  fastest: 1.5,
  efficient: 1.5,
  "min-stops": 2.5,
  "avoid-detours": 0.6,
};
const TIER: Record<string, number> = { compatible: 3, likely: 2, unknown: 1, incompatible: 0 };

function chargeMinutes(from: number, to: number, capKwh: number, kw: number) {
  const low = Math.max(0, Math.min(to, 80) - from);
  const high = Math.max(0, to - Math.max(from, 80));
  return (((low / 100) * capKwh) / kw + ((high / 100) * capKwh) / (kw * 0.6)) * 60 + 5;
}

function stationsAlong(
  route: RoadRoute,
  profile: EnergyProfile,
  stations: ChargingStation[],
  v: Vehicle,
  limitKm: number,
): StationOnRoute[] {
  const out: StationOnRoute[] = [];
  // Cheap bounding-box prefilter before polyline projection
  let s = 90,
    w = 180,
    n = -90,
    e = -180;
  for (const [la, lo] of route.coords) {
    s = Math.min(s, la);
    n = Math.max(n, la);
    w = Math.min(w, lo);
    e = Math.max(e, lo);
  }
  const pad = (limitKm + 0.5) / 111;
  for (const st of stations) {
    if (st.lat < s - pad || st.lat > n + pad || st.lon < w - pad || st.lon > e + pad) continue;
    const pr = projectOnPolyline(st, route.coords, profile.cumKm);
    if (pr.distKm > limitKm) continue;
    out.push({
      station: st,
      compat: compatibility(st, v),
      alongKm: pr.alongKm,
      offRouteKm: pr.distKm,
      detourKm: Math.max(0.2, pr.distKm * 2.4),
    });
  }
  return out.sort((a, b) => a.alongKm - b.alongKm);
}

type SimStop = { sor: StationOnRoute; arriveSoc: number; departSoc: number; chargeMin: number };
type SimResult = {
  stops: SimStop[];
  failKm: number | null;
  fail?: "no-candidates" | "unreachable";
};

function simulate(
  input: PlanInput,
  profile: EnergyProfile,
  candidates: StationOnRoute[],
): SimResult {
  const cap = input.vehicle.capacityKwh;
  const end = profile.totalKm;
  const reserve = input.reservePct;
  const pct = (wh: number) => (wh / 1000 / cap) * 100;
  let pos = 0;
  let soc = input.batteryPct;
  const stops: SimStop[] = [];
  const used = new Set<string>();
  for (let guard = 0; guard < 12; guard++) {
    if (soc - pct(whBetween(profile, pos, end)) >= reserve) return { stops, failKm: null };
    const ahead = candidates.filter((c) => c.alongKm >= pos - 0.05 && !used.has(c.station.id));
    if (!ahead.length)
      return {
        stops,
        failKm: pos,
        fail: stops.length || candidates.length ? "unreachable" : "no-candidates",
      };
    const reach = (floor: number) =>
      ahead.filter(
        (c) =>
          soc - pct(whBetween(profile, pos, c.alongKm) + c.detourKm * profile.baseWhKm * 0.5) >=
          floor,
      );
    let reachable = reach(reserve);
    if (!reachable.length) reachable = reach(Math.min(reserve, 4));
    if (!reachable.length) return { stops, failKm: pos, fail: "unreachable" };
    const score = (c: StationOnRoute) => {
      let v =
        c.alongKm +
        TIER[c.compat.level] * 40 +
        c.compat.kw * (input.preference === "fastest" ? 6 : 2);
      v -=
        c.detourKm *
        (input.preference === "avoid-detours" ? 12 : input.preference === "efficient" ? 4 : 2);
      if (c.station.quality === "unverified") v -= 6;
      return v;
    };
    const pick = reachable.reduce((a, b) => (score(b) > score(a) ? b : a));
    const arriveSoc = Math.max(
      0,
      soc - pct(whBetween(profile, pos, pick.alongKm) + pick.detourKm * profile.baseWhKm * 0.5),
    );
    const toDest =
      pct(whBetween(profile, pick.alongKm, end) + pick.detourKm * profile.baseWhKm * 0.5) +
      reserve +
      5;
    const capPct = CHARGE_CAP[input.preference];
    const departSoc = Math.min(
      100,
      Math.max(arriveSoc + 10, toDest <= capPct ? Math.ceil(toDest / 5) * 5 : capPct),
    );
    stops.push({
      sor: pick,
      arriveSoc,
      departSoc,
      chargeMin: chargeMinutes(arriveSoc, departSoc, cap, pick.compat.kw),
    });
    used.add(pick.station.id);
    pos = pick.alongKm;
    soc = departSoc;
  }
  return { stops, failKm: pos, fail: "unreachable" };
}

async function elevationFor(route: RoadRoute) {
  const plan = elevationSamplePlan(route);
  const vals = await fetchElevations(plan.points);
  return vals ? plan.expand(vals) : null;
}

export async function planJourney(
  input: PlanInput,
  onProgress: (step: number) => void,
  signal?: AbortSignal,
): Promise<JourneyPlan> {
  const { origin, destination, vehicle } = input;
  const warnings: string[] = [];
  const departAt = new Date();
  if (!inBengaluru(origin.lat, origin.lon) || !inBengaluru(destination.lat, destination.lon))
    warnings.push(
      "One of your locations is outside the Bengaluru coverage area; charging data may be incomplete.",
    );

  onProgress(0);
  const routes = await fetchRoutes([origin, destination], { alternatives: true, signal });
  onProgress(1);
  const area = routes.reduce(
    (b, r) => {
      for (const [la, lo] of r.coords) {
        b.south = Math.min(b.south, la);
        b.north = Math.max(b.north, la);
        b.west = Math.min(b.west, lo);
        b.east = Math.max(b.east, lo);
      }
      return b;
    },
    { south: 90, west: 180, north: -90, east: -180 },
  );
  const pad = 0.03;
  const stationsP: Promise<StationSet | null> = fetchStationsForArea({
    south: area.south - pad,
    west: area.west - pad,
    north: area.north + pad,
    east: area.east + pad,
  }).catch(() => null);
  const [weather, elevs] = await Promise.all([
    fetchWeather(),
    Promise.all(routes.map(elevationFor)),
  ]);
  if (signal?.aborted) throw new ApiError("aborted", "Planner", "Cancelled");
  onProgress(2);
  const ctx = (i: number) => ({
    elevations: elevs[i],
    weather,
    pillion: input.pillion,
    departAt,
    preference: input.preference,
  });
  const profiles = routes.map((r, i) => buildProfile(r, vehicle, ctx(i)));
  const stationData = await stationsP;
  onProgress(3);
  const stations = stationData?.stations ?? [];
  if (!stationData)
    warnings.push("Charging station data (OpenStreetMap) is unavailable right now.");
  else if (stationData.source === "nominatim")
    warnings.push(
      "Overpass is unavailable, so chargers were loaded from OpenStreetMap via Nominatim for this route area.",
    );
  if (!weather) warnings.push("Live weather unavailable — mild conditions assumed.");

  const limit = OFF_ROUTE_LIMIT[input.preference];
  const eligible = (list: StationOnRoute[]) =>
    list.filter(
      (c) =>
        c.compat.level === "compatible" ||
        c.compat.level === "likely" ||
        (input.allowUnconfirmed && c.compat.level === "unknown"),
    );
  const options = routes.map((r, i) => {
    const along = stationsAlong(r, profiles[i], stations, vehicle, limit);
    const sim = simulate(input, profiles[i], eligible(along));
    return { r, p: profiles[i], along, sim, elev: elevs[i] };
  });
  const feasible = (o: (typeof options)[number]) => (o.sim.failKm === null ? 0 : 1);
  const by: Record<
    LivePreference,
    (a: (typeof options)[number], b: (typeof options)[number]) => number
  > = {
    fastest: (a, b) =>
      feasible(a) - feasible(b) ||
      a.p.totalMin + sumCharge(a.sim) - (b.p.totalMin + sumCharge(b.sim)),
    efficient: (a, b) => feasible(a) - feasible(b) || a.p.totalWh - b.p.totalWh,
    "min-stops": (a, b) =>
      feasible(a) - feasible(b) ||
      a.sim.stops.length - b.sim.stops.length ||
      a.p.totalWh - b.p.totalWh,
    "avoid-detours": (a, b) => feasible(a) - feasible(b) || a.p.totalKm - b.p.totalKm,
  };
  const ranked = [...options].sort(by[input.preference]);
  const best = ranked[0];
  const routeChoice =
    routes.length === 1
      ? "Only one practical road route was found."
      : {
          fastest: "Quickest door-to-door time, including charging.",
          efficient: `Lowest estimated energy of ${routes.length} road routes.`,
          "min-stops": `Fewest charging stops of ${routes.length} road routes.`,
          "avoid-detours": `Shortest of ${routes.length} road routes, chargers within ${limit * 1000} m only.`,
        }[input.preference];

  let route = best.r;
  let profile = best.p;
  let sim = best.sim;
  let nearby = best.along;

  // Re-route through the chosen chargers so the line follows real roads to each stop.
  if (sim.stops.length) {
    onProgress(4);
    try {
      const via = await fetchRoutes([origin, ...sim.stops.map((s) => s.sor.station), destination], {
        signal,
      });
      const elev = await elevationFor(via[0]);
      const p2 = buildProfile(via[0], vehicle, { ...ctx(0), elevations: elev });
      // Map chosen stops onto the new route by leg boundaries
      let acc = 0;
      const legEnds = via[0].legs.map((l) => (acc += l.distanceM / 1000));
      const scale = p2.totalKm / (acc || 1);
      sim = {
        ...sim,
        stops: sim.stops.map((s, i) => ({
          ...s,
          sor: { ...s.sor, alongKm: legEnds[i] * scale, detourKm: 0 },
        })),
      };
      route = via[0];
      profile = p2;
      nearby = stationsAlong(route, profile, stations, vehicle, limit);
    } catch (e) {
      if (e instanceof ApiError && e.kind === "aborted") throw e;
      warnings.push("Could not re-route through charging stops; detours are estimated.");
    }
  }

  // Recompute SoC chain on the final geometry
  const cap = vehicle.capacityKwh;
  const pct = (wh: number) => (wh / 1000 / cap) * 100;
  const stops: ChargeStop[] = [];
  let soc = input.batteryPct;
  let pos = 0;
  let clock = departAt.getTime();
  for (const [i, s] of sim.stops.entries()) {
    const km = s.sor.alongKm;
    const legWh = whBetween(profile, pos, km) + s.sor.detourKm * profile.baseWhKm * 0.5;
    const arrive = Math.max(0, soc - pct(legWh));
    clock += minBetween(profile, pos, km) * 60000;
    const nextKm = sim.stops[i + 1]?.sor.alongKm ?? profile.totalKm;
    const need = pct(whBetween(profile, km, nextKm)) + input.reservePct + 4;
    const depart = Math.min(100, Math.max(s.departSoc, Math.ceil(need / 5) * 5, arrive + 10));
    const cm = chargeMinutes(arrive, depart, cap, s.sor.compat.kw);
    const arriveAt = new Date(clock);
    clock += cm * 60000;
    stops.push({
      index: i + 1,
      sor: s.sor,
      arriveSoc: arrive,
      departSoc: depart,
      chargeMin: cm,
      energyAddedKwh: ((depart - arrive) / 100) * cap,
      arriveAt,
      departAt: new Date(clock),
      kmFromStart: km,
    });
    soc = depart;
    pos = km;
  }
  const infeasible = sim.failKm !== null;
  const lastLegWh = whBetween(profile, pos, profile.totalKm);
  clock += minBetween(profile, pos, profile.totalKm) * 60000;
  const arrivalSoc = infeasible ? 0 : Math.max(0, soc - pct(lastLegWh));

  // SoC series for charts
  const socSeries: JourneyPlan["socSeries"] = [];
  {
    const marks = [...stops.map((s) => s.kmFromStart), profile.totalKm];
    let s0 = input.batteryPct;
    let from = 0;
    const step = Math.max(0.2, profile.totalKm / 200);
    marks.forEach((m, i) => {
      for (let k = from; k <= m; k += step) {
        const v = s0 - pct(whBetween(profile, from, k));
        socSeries.push({
          km: k,
          soc: Math.max(0, v),
          elev: profile.elev ? valueAtKm(profile.cumKm, profile.elev, k) : null,
        });
      }
      const atM = Math.max(0, s0 - pct(whBetween(profile, from, m)));
      socSeries.push({
        km: m,
        soc: stops[i] ? stops[i].arriveSoc : atM,
        elev: profile.elev ? valueAtKm(profile.cumKm, profile.elev, m) : null,
      });
      if (stops[i]) {
        socSeries.push({
          km: m + 0.001,
          soc: stops[i].departSoc,
          elev: profile.elev ? valueAtKm(profile.cumKm, profile.elev, m) : null,
        });
        s0 = stops[i].departSoc;
      }
      from = m;
    });
  }
  const socAtKm = (km: number) => {
    for (let i = socSeries.length - 1; i >= 0; i--)
      if (socSeries[i].km <= km) return socSeries[i].soc;
    return input.batteryPct;
  };
  const etaAtKm = (km: number) => {
    const before = stops.filter((s) => s.kmFromStart <= km).reduce((a, s) => a + s.chargeMin, 0);
    return new Date(departAt.getTime() + (minBetween(profile, 0, km) + before) * 60000);
  };

  // Named waypoints from OSRM steps
  const steps: { name: string; km: number; distKm: number }[] = [];
  {
    let acc = 0;
    const scale = profile.totalKm / (route.distanceM / 1000 || 1);
    for (const leg of route.legs)
      for (const st of leg.steps) {
        const label = st.ref && st.name ? `${st.name} (${st.ref})` : st.name || st.ref || "";
        if (label)
          steps.push({ name: label, km: acc * scale, distKm: (st.distanceM / 1000) * scale });
        acc += st.distanceM / 1000;
      }
  }
  const viaRoads = Object.entries(
    steps.reduce<Record<string, number>>(
      (m, s) => ((m[s.name] = (m[s.name] ?? 0) + s.distKm), m),
      {},
    ),
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([n]) => n);

  const timeline: TimelineItem[] = [];
  const loc = (km: number) => pointAtKm(route.coords, profile.cumKm, km);
  const total = profile.totalKm;
  timeline.push({
    kind: "start",
    title: origin.name,
    subtitle: "Start · depart now",
    km: 0,
    remainingKm: total,
    soc: input.batteryPct,
    eta: departAt,
    location: origin,
  });
  let depletedKm = pos;
  if (infeasible) {
    for (let i = 0; i < profile.cumKm.length; i++) {
      const k = profile.cumKm[i];
      if (k < pos) continue;
      if (soc - pct(whBetween(profile, pos, k)) <= input.reservePct) break;
      depletedKm = k;
    }
  }
  const bounds = [0, ...stops.map((s) => s.kmFromStart), infeasible ? depletedKm : total];
  for (let i = 0; i < bounds.length - 1; i++) {
    const a = bounds[i];
    const b = bounds[i + 1];
    const fractions = b - a > 12 ? [0.33, 0.66] : b - a > 3 ? [0.5] : [];
    const usedNames = new Set(timeline.map((t) => t.title));
    for (const f of fractions) {
      const target = a + (b - a) * f;
      const cand = steps
        .filter((s) => s.km > a + 0.5 && s.km < b - 0.5 && !usedNames.has(`via ${s.name}`))
        .sort((x, y) => Math.abs(x.km - target) - Math.abs(y.km - target))[0];
      const km = cand
        ? Math.max(a, Math.min(b, cand.km + Math.min(cand.distKm / 2, (b - a) / 4)))
        : target;
      const title = cand ? `via ${cand.name}` : `Waypoint · km ${km.toFixed(1)}`;
      usedNames.add(title);
      timeline.push({
        kind: "waypoint",
        title,
        subtitle: "Waypoint",
        km,
        remainingKm: total - km,
        soc: socAtKm(km),
        eta: etaAtKm(km),
        location: loc(km),
      });
    }
    const s = stops[i];
    if (s) {
      timeline.push({
        kind: "stop",
        title: s.sor.station.name,
        subtitle: `Charging stop ${s.index}`,
        km: s.kmFromStart,
        remainingKm: total - s.kmFromStart,
        soc: s.arriveSoc,
        socAfter: s.departSoc,
        eta: s.arriveAt,
        stopIndex: s.index,
        location: s.sor.station,
      });
    }
  }
  if (infeasible) {
    const fk = depletedKm;
    timeline.push({
      kind: "depleted",
      title: "Battery reaches reserve",
      subtitle: `Around km ${fk.toFixed(1)}`,
      km: fk,
      remainingKm: total - fk,
      soc: input.reservePct,
      eta: etaAtKm(fk),
      location: loc(fk),
    });
  } else {
    timeline.push({
      kind: "destination",
      title: destination.name,
      subtitle: "Destination",
      km: total,
      remainingKm: 0,
      soc: arrivalSoc,
      eta: new Date(clock),
      location: destination,
    });
  }
  timeline.sort((x, y) => x.km - y.km || (x.kind === "start" ? -1 : 1));

  // Issue
  let issue: PlanIssue | undefined;
  if (infeasible) {
    const reqPct = Math.ceil((pct(profile.totalWh) + input.reservePct) / 5) * 5;
    const sugg: Suggestion[] = [];
    if (reqPct <= 100)
      sugg.push({
        label: `Start with ${reqPct}% (charge at home first)`,
        patch: { batteryPct: reqPct },
      });
    if (!input.allowUnconfirmed && nearby.some((n) => n.compat.level === "unknown"))
      sugg.push({
        label: "Include stations with unconfirmed connectors",
        patch: { allowUnconfirmed: true },
      });
    if (input.reservePct > 8) sugg.push({ label: "Lower reserve to 8%", patch: { reservePct: 8 } });
    if (input.preference !== "min-stops")
      sugg.push({ label: "Switch to minimum charging stops", patch: { preference: "min-stops" } });
    if (!stationData) {
      issue = {
        kind: "station-data-unavailable",
        title: "Charging needed, but station data is unavailable",
        message: `Your ${vehicle.name} needs about ${Math.round(pct(profile.totalWh))}% for this trip plus your ${input.reservePct}% reserve, and we couldn't load charging stations to plan a stop. Try again shortly, or charge before leaving.`,
        suggestions: sugg,
      };
    } else if (sim.fail === "no-candidates") {
      issue = {
        kind: "no-compatible-stations",
        title: "No compatible charging stations near this route",
        message: `This trip needs about ${Math.round(pct(profile.totalWh))}% battery plus your ${input.reservePct}% reserve, but OpenStreetMap lists no chargers your ${vehicle.name} can use within ${limit} km of the route.`,
        suggestions: sugg,
      };
    } else {
      issue = {
        kind: "battery-insufficient",
        title: "Battery insufficient for this journey",
        message: `At ${input.batteryPct}% you'd reach your ${input.reservePct}% reserve around km ${depletedKm.toFixed(1)}, before reaching ${stops.length ? "the next" : "a"} compatible charger. The trip needs about ${Math.round(pct(profile.totalWh))}% in total.`,
        suggestions: sugg,
      };
    }
  }

  const chargeMin = stops.reduce((a, s) => a + s.chargeMin, 0);
  const driveMin = profile.totalMin;
  return {
    input,
    createdAt: departAt,
    route,
    profile,
    alternatives: routes.filter((r) => r !== best.r),
    routeChoice,
    status: infeasible ? "infeasible" : stops.length ? "charging" : "no-charging",
    issue,
    stops,
    nearby,
    stationsTotal: stationData?.stations.length ?? null,
    stationsFetchedAt: stationData?.fetchedAt ?? null,
    stationSource: stationData?.source ?? null,
    timeline,
    socSeries,
    arrivalSoc,
    totalKm: profile.totalKm,
    driveMin,
    chargeMin,
    totalMin: driveMin + chargeMin,
    energyKwh: profile.totalWh / 1000,
    availableKwh: (cap * input.batteryPct) / 100,
    arriveAt: new Date(clock),
    weather,
    elevationAvailable: !!profile.elev,
    warnings,
    viaRoads,
    googleMapsUrl: googleMapsRoute(
      origin,
      destination,
      stops.map((s) => s.sor.station),
    ),
  };
}

const sumCharge = (s: SimResult) => s.stops.reduce((a, x) => a + x.chargeMin, 0);
export { trafficAt };
