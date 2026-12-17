import { whPerKm, type Vehicle } from "../data/vehicles";
import type { Weather } from "./environment";
import { cumulativeKm, indexAtKm, valueAtKm } from "./geometry";
import type { RoadRoute } from "./routing";

export type LivePreference = "fastest" | "efficient" | "min-stops" | "avoid-detours";

export type Factor = {
  label: string;
  detail: string;
  impactPct: number;
  source: "data" | "estimate";
};

export type EnergyProfile = {
  cumKm: Float64Array;
  cumWh: Float64Array;
  cumMin: Float64Array;
  elev: Float64Array | null;
  totalKm: number;
  totalWh: number;
  totalMin: number;
  climbM: number;
  baseWhKm: number;
  factors: Factor[];
  traffic: { label: string; durationF: number; energyF: number };
};

/** Bengaluru time-of-day congestion assumption — OSRM durations are free-flow and there is no live traffic feed. */
export function trafficAt(d: Date) {
  const ist = new Date(d.toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
  const h = ist.getHours() + ist.getMinutes() / 60;
  if ((h >= 8 && h < 11) || (h >= 17 && h < 21))
    return { label: "Peak hours (IST)", durationF: 2.0, energyF: 1.07 };
  if ((h >= 7 && h < 8) || (h >= 11 && h < 17) || (h >= 21 && h < 22.5))
    return { label: "Moderate traffic (IST)", durationF: 1.6, energyF: 1.04 };
  return { label: "Light traffic (IST)", durationF: 1.15, energyF: 1 };
}

const SPEED_CAP: Record<LivePreference, number> = {
  fastest: 65,
  efficient: 45,
  "min-stops": 55,
  "avoid-detours": 55,
};

export function buildProfile(
  route: RoadRoute,
  vehicle: Vehicle,
  ctx: {
    elevations: Float64Array | null;
    weather: Weather | null;
    pillion: boolean;
    departAt: Date;
    preference: LivePreference;
  },
): EnergyProfile {
  const coords = route.coords;
  const cumKm = cumulativeKm(coords);
  const n = coords.length;
  const base = whPerKm(vehicle);
  const traffic = trafficAt(ctx.departAt);
  const cap = Math.min(SPEED_CAP[ctx.preference], vehicle.topSpeed);
  const mass = vehicle.weightKg + 75 + (ctx.pillion ? 70 : 0);
  const w = ctx.weather;
  const tempF = w ? (w.tempC < 15 ? 1.06 : w.tempC > 35 ? 1.04 : 1) : 1;
  const rainF = w && w.precipMm > 0.2 ? 1.05 : 1;
  const windF = w && w.windKmh > 25 ? 1.03 : 1;
  const payloadF = ctx.pillion ? 1.1 : 1;
  const envF = tempF * rainF * windF * payloadF * traffic.energyF;
  const avgFreeflow = route.distanceM / 1000 / (route.durationS / 3600 || 1);

  const cumWh = new Float64Array(n);
  const cumMin = new Float64Array(n);
  let climb = 0;
  let speedSum = 0;
  let speedFSum = 0;
  for (let i = 1; i < n; i++) {
    const dk = cumKm[i] - cumKm[i - 1];
    const ff =
      route.segDurationsS && route.segDurationsS[i - 1] > 0
        ? dk / (route.segDurationsS[i - 1] / 3600)
        : avgFreeflow;
    const v = Math.max(8, Math.min(cap, ff / traffic.durationF));
    const speedF = Math.max(0.88, 0.82 + 0.0001125 * v * v) + (v < 18 ? 0.07 : 0);
    let wh = base * dk * speedF * envF;
    if (ctx.elevations) {
      const dh = ctx.elevations[i] - ctx.elevations[i - 1];
      if (dh > 0) {
        wh += (mass * 9.81 * dh) / 3600 / 0.85;
        climb += dh;
      } else wh -= (0.3 * mass * 9.81 * -dh) / 3600;
    }
    wh = Math.max(wh, base * dk * 0.3);
    cumWh[i] = cumWh[i - 1] + wh;
    cumMin[i] = cumMin[i - 1] + (dk / v) * 60;
    speedSum += v * dk;
    speedFSum += speedF * dk;
  }
  const totalKm = cumKm[n - 1];
  const avgSpeed = speedSum / (totalKm || 1);
  const avgSpeedF = speedFSum / (totalKm || 1);
  const totalWh = cumWh[n - 1];
  const climbWh = (mass * 9.81 * climb) / 3600 / 0.85;

  const factors: Factor[] = [
    {
      label: "Speed profile",
      detail: `~${Math.round(avgSpeed)} km/h average (road speeds, capped at ${cap} km/h)`,
      impactPct: Math.round((avgSpeedF - 1) * 100),
      source: "data",
    },
    {
      label: "Traffic",
      detail: `${traffic.label} · time-of-day estimate, not live traffic`,
      impactPct: Math.round((traffic.energyF - 1) * 100),
      source: "estimate",
    },
    ctx.elevations
      ? {
          label: "Elevation",
          detail: `${Math.round(climb)} m total climb (terrain data)`,
          impactPct: Math.round((climbWh / (base * totalKm || 1)) * 100),
          source: "data",
        }
      : {
          label: "Elevation",
          detail: "Terrain data unavailable — flat route assumed",
          impactPct: 0,
          source: "estimate",
        },
    w
      ? {
          label: "Weather",
          detail: `${Math.round(w.tempC)}°C${w.precipMm > 0.2 ? ", rain" : ""}${w.windKmh > 25 ? ", windy" : ""} (current, Open-Meteo)`,
          impactPct: Math.round((tempF * rainF * windF - 1) * 100),
          source: "data",
        }
      : {
          label: "Weather",
          detail: "Weather data unavailable — mild conditions assumed",
          impactPct: 0,
          source: "estimate",
        },
    {
      label: "Payload",
      detail: ctx.pillion ? "Rider + pillion" : "Single rider (~75 kg)",
      impactPct: ctx.pillion ? 10 : 0,
      source: "estimate",
    },
  ];

  return {
    cumKm,
    cumWh,
    cumMin,
    elev: ctx.elevations,
    totalKm,
    totalWh,
    totalMin: cumMin[n - 1],
    climbM: climb,
    baseWhKm: base,
    factors,
    traffic,
  };
}

export const whBetween = (p: EnergyProfile, a: number, b: number) =>
  valueAtKm(p.cumKm, p.cumWh, b) - valueAtKm(p.cumKm, p.cumWh, a);
export const minBetween = (p: EnergyProfile, a: number, b: number) =>
  valueAtKm(p.cumKm, p.cumMin, b) - valueAtKm(p.cumKm, p.cumMin, a);
export const elevAt = (p: EnergyProfile, km: number) =>
  p.elev ? p.elev[indexAtKm(p.cumKm, km)] : null;

/** Elevation samples (~every 250 m, max 300) interpolated back onto every route vertex. */
export function elevationSamplePlan(route: RoadRoute) {
  const cumKm = cumulativeKm(route.coords);
  const total = cumKm[cumKm.length - 1];
  const count = Math.min(300, Math.max(2, Math.ceil(total / 0.25) + 1));
  const idx: number[] = [];
  for (let s = 0; s < count; s++) idx.push(indexAtKm(cumKm, (total * s) / (count - 1)));
  const points = idx.map((i) => ({ lat: route.coords[i][0], lon: route.coords[i][1] }));
  const expand = (values: number[]) => {
    const out = new Float64Array(route.coords.length);
    let k = 0;
    for (let i = 0; i < out.length; i++) {
      while (k < idx.length - 2 && cumKm[idx[k + 1]] < cumKm[i]) k++;
      const a = cumKm[idx[k]];
      const b = cumKm[idx[k + 1] ?? idx[k]];
      const t = b > a ? Math.min(1, Math.max(0, (cumKm[i] - a) / (b - a))) : 0;
      out[i] = values[k] + ((values[k + 1] ?? values[k]) - values[k]) * t;
    }
    return out;
  };
  return { points, expand };
}
