export type LatLng = { lat: number; lon: number };

const R = 6371000;
const rad = (d: number) => (d * Math.PI) / 180;

export function haversineM(a: LatLng, b: LatLng) {
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function cumulativeKm(coords: [number, number][]) {
  const out = new Float64Array(coords.length);
  for (let i = 1; i < coords.length; i++) {
    out[i] =
      out[i - 1] +
      haversineM(
        { lat: coords[i - 1][0], lon: coords[i - 1][1] },
        { lat: coords[i][0], lon: coords[i][1] },
      ) /
        1000;
  }
  return out;
}

/** Perpendicular distance (km) from a point to a polyline and the along-route km of the closest point. */
export function projectOnPolyline(p: LatLng, coords: [number, number][], cumKm: Float64Array) {
  const kx = 111.32 * Math.cos(rad(p.lat));
  const ky = 110.57;
  let best = { distKm: Infinity, alongKm: 0, index: 0 };
  for (let i = 1; i < coords.length; i++) {
    const ax = (coords[i - 1][1] - p.lon) * kx;
    const ay = (coords[i - 1][0] - p.lat) * ky;
    const bx = (coords[i][1] - p.lon) * kx;
    const by = (coords[i][0] - p.lat) * ky;
    const dx = bx - ax;
    const dy = by - ay;
    const len2 = dx * dx + dy * dy;
    const t = len2 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len2)) : 0;
    const cx = ax + dx * t;
    const cy = ay + dy * t;
    const d = Math.hypot(cx, cy);
    if (d < best.distKm)
      best = { distKm: d, alongKm: cumKm[i - 1] + (cumKm[i] - cumKm[i - 1]) * t, index: i - 1 };
  }
  return best;
}

export function pointAtKm(coords: [number, number][], cumKm: Float64Array, km: number): LatLng {
  for (let i = 1; i < coords.length; i++) {
    if (cumKm[i] >= km) {
      const t = (km - cumKm[i - 1]) / (cumKm[i] - cumKm[i - 1] || 1);
      return {
        lat: coords[i - 1][0] + (coords[i][0] - coords[i - 1][0]) * t,
        lon: coords[i - 1][1] + (coords[i][1] - coords[i - 1][1]) * t,
      };
    }
  }
  const l = coords[coords.length - 1];
  return { lat: l[0], lon: l[1] };
}

export function indexAtKm(cumKm: Float64Array, km: number) {
  let lo = 0;
  let hi = cumKm.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (cumKm[mid] < km) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/** Linear interpolation of a cumulative array at a km position. */
export function valueAtKm(cumKm: Float64Array, values: Float64Array, km: number) {
  if (km <= 0) return values[0];
  const i = indexAtKm(cumKm, km);
  if (i === 0) return values[0];
  const t = (km - cumKm[i - 1]) / (cumKm[i] - cumKm[i - 1] || 1);
  return values[i - 1] + (values[i] - values[i - 1]) * Math.min(1, Math.max(0, t));
}
