/**
 * Personal range model — Bayesian linear regression, trained entirely in the browser.
 *
 * Target: y = ln(actual energy / physics-model energy). The physics model in
 * live/energyModel.ts already accounts for distance, speed, terrain, weather and
 * payload; this model learns the rider-specific residual and its uncertainty.
 * With no data the prior keeps predictions at the physics estimate with wide
 * error bars; each logged ride narrows them.
 */

export type RideFeatures = {
  avgSpeedKmh: number;
  climbMPerKm: number;
  tempC: number;
  rain: boolean;
  pillion: boolean;
  peak: boolean;
};

export type RideSample = {
  id: string;
  at: number;
  label: string;
  vehicleId: string;
  capacityKwh: number;
  distanceKm: number;
  features: RideFeatures;
  /** Physics-model estimate for the ride (Wh). */
  predictedWh: number;
  /** Measured energy from the rider's battery readings (Wh). */
  actualWh: number;
  /** Synthetic sample added from the demo generator. */
  demo?: boolean;
};

export const FEATURES = [
  { key: "bias", label: "Riding style", detail: "Overall difference from the physics model" },
  { key: "speed", label: "Speed", detail: "Per +15 km/h average speed" },
  { key: "climb", label: "Climbing", detail: "Per +5 m of climb per km" },
  { key: "temp", label: "Heat or cold", detail: "Per 10 °C away from 25 °C" },
  { key: "rain", label: "Rain", detail: "Riding in the rain" },
  { key: "pillion", label: "Pillion", detail: "Carrying a pillion rider" },
  { key: "peak", label: "Peak traffic", detail: "Riding in peak hours" },
] as const;

const D = FEATURES.length;
/** Prior standard deviations (log-space). Riding style can differ most; other effects are already in the physics model. */
const PRIOR_SD = [0.12, 0.06, 0.06, 0.05, 0.06, 0.06, 0.05];
/** Intrinsic ride-to-ride variability. */
const BASE_NOISE_SD = 0.05;
/** Battery gauges read in whole percent; this error matters more on short rides. */
const READING_ERROR_PCT = 0.8;
const Z90 = 1.645;

export function vectorize(f: RideFeatures): number[] {
  return [
    1,
    (f.avgSpeedKmh - 25) / 15,
    f.climbMPerKm / 5,
    Math.abs(f.tempC - 25) / 10,
    f.rain ? 1 : 0,
    f.pillion ? 1 : 0,
    f.peak ? 1 : 0,
  ];
}

const noiseVar = (s: RideSample) => {
  const usedPct = Math.max(1, (s.actualWh / (s.capacityKwh * 1000)) * 100);
  return BASE_NOISE_SD ** 2 + (READING_ERROR_PCT / usedPct) ** 2;
};

export type Model = { n: number; mean: number[]; cov: number[][] };

function invert(m: number[][]): number[][] {
  const n = m.length;
  const a = m.map((row, i) => [...row, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r;
    [a[c], a[p]] = [a[p], a[c]];
    const piv = a[c][c] || 1e-12;
    for (let j = 0; j < 2 * n; j++) a[c][j] /= piv;
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = a[r][c];
      if (f) for (let j = 0; j < 2 * n; j++) a[r][j] -= f * a[c][j];
    }
  }
  return a.map((row) => row.slice(n));
}

/** Closed-form posterior: Σ = (Λ₀ + Σᵢ xᵢxᵢᵀ/σᵢ²)⁻¹, μ = Σ · Σᵢ xᵢyᵢ/σᵢ² */
export function train(samples: RideSample[]): Model {
  const A = Array.from({ length: D }, (_, i) =>
    Array.from({ length: D }, (_, j) => (i === j ? 1 / PRIOR_SD[i] ** 2 : 0)),
  );
  const b = new Array<number>(D).fill(0);
  for (const s of samples) {
    if (!(s.actualWh > 0 && s.predictedWh > 0)) continue;
    const x = vectorize(s.features);
    const y = Math.log(s.actualWh / s.predictedWh);
    const w = 1 / noiseVar(s);
    for (let i = 0; i < D; i++) {
      b[i] += w * x[i] * y;
      for (let j = 0; j < D; j++) A[i][j] += w * x[i] * x[j];
    }
  }
  const cov = invert(A);
  const mean = cov.map((row) => row.reduce((acc, v, j) => acc + v * b[j], 0));
  return { n: samples.length, mean, cov };
}

export type Prediction = { factor: number; lo: number; hi: number; sd: number };

export function predict(model: Model, f: RideFeatures): Prediction {
  const x = vectorize(f);
  const mu = x.reduce((acc, v, i) => acc + v * model.mean[i], 0);
  let v = BASE_NOISE_SD ** 2;
  for (let i = 0; i < D; i++) for (let j = 0; j < D; j++) v += x[i] * model.cov[i][j] * x[j];
  const sd = Math.sqrt(v);
  return { factor: Math.exp(mu), lo: Math.exp(mu - Z90 * sd), hi: Math.exp(mu + Z90 * sd), sd };
}

/** Learned effect of each feature as a % change in energy, with a 90% credible interval. */
export function effects(model: Model) {
  return FEATURES.map((f, i) => {
    const sd = Math.sqrt(model.cov[i][i]);
    const m = model.mean[i];
    return {
      ...f,
      pct: (Math.exp(m) - 1) * 100,
      lo: (Math.exp(m - Z90 * sd) - 1) * 100,
      hi: (Math.exp(m + Z90 * sd) - 1) * 100,
    };
  });
}

/** Leave-one-out evaluation: honest out-of-sample error for physics-only vs ML-calibrated estimates. */
export function evaluate(samples: RideSample[]) {
  if (samples.length < 3) return null;
  let phys = 0;
  let ml = 0;
  const points: { predictedWhKm: number; mlWhKm: number; actualWhKm: number; demo: boolean }[] = [];
  samples.forEach((s, i) => {
    const m = train(samples.filter((_, j) => j !== i));
    const p = predict(m, s.features);
    phys += Math.abs(s.predictedWh - s.actualWh) / s.actualWh;
    ml += Math.abs(s.predictedWh * p.factor - s.actualWh) / s.actualWh;
    points.push({
      predictedWhKm: s.predictedWh / s.distanceKm,
      mlWhKm: (s.predictedWh * p.factor) / s.distanceKm,
      actualWhKm: s.actualWh / s.distanceKm,
      demo: !!s.demo,
    });
  });
  return {
    physicsErrPct: (phys / samples.length) * 100,
    mlErrPct: (ml / samples.length) * 100,
    points,
  };
}

/** Synthetic rides from a hidden rider profile so the model can be explored before real rides are logged. */
export function demoRides(
  count: number,
  vehicles: { id: string; capacityKwh: number; whPerKm: number }[],
): RideSample[] {
  const truth = [0.08, 0.05, 0.03, 0.02, 0.06, 0.04, 0.03];
  const gauss = () =>
    Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
  return Array.from({ length: count }, (_, k) => {
    const v = vehicles[Math.floor(Math.random() * vehicles.length)];
    const features: RideFeatures = {
      avgSpeedKmh: 14 + Math.random() * 30,
      climbMPerKm: Math.random() * 7,
      tempC: 19 + Math.random() * 16,
      rain: Math.random() < 0.18,
      pillion: Math.random() < 0.25,
      peak: Math.random() < 0.45,
    };
    const distanceKm = 5 + Math.random() * 35;
    const predictedWh = distanceKm * v.whPerKm;
    const x = vectorize(features);
    const y = x.reduce((a, xi, i) => a + xi * truth[i], 0) + gauss() * 0.04;
    return {
      id: `demo-${Date.now().toString(36)}-${k}`,
      at: Date.now() - Math.floor(Math.random() * 60) * 86400000,
      label: `Demo ride · ${distanceKm.toFixed(1)} km`,
      vehicleId: v.id,
      capacityKwh: v.capacityKwh,
      distanceKm,
      features,
      predictedWh,
      actualWh: predictedWh * Math.exp(y),
      demo: true,
    };
  });
}
