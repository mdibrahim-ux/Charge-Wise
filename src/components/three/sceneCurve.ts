import * as THREE from "three";

/**
 * Deterministic topographic height function for the ChargeWise miniature landscape.
 * Kept gentle and architectural so the route ribbon reads clearly from an isometric angle.
 */
export function terrainHeight(x: number, z: number): number {
  const ridgeA = Math.sin(x * 0.42 + 0.5) * Math.cos(z * 0.38 - 0.3) * 0.34;
  const ridgeB = Math.sin((x - z) * 0.28) * 0.22;
  const plateau = Math.cos(x * 0.18 + z * 0.22) * 0.14;
  return ridgeA + ridgeB + plateau;
}

/** Normalized curve parameter for the mid-route charging stop. */
export const CHARGER_T = 0.52;

/** Builds the curved electric scooter journey path elevated cleanly above the terrain. */
export function createJourneyCurve(): THREE.CatmullRomCurve3 {
  const controlXZ: [number, number][] = [
    [-3.1, 2.15],
    [-1.95, 1.55],
    [-0.95, 0.55],
    [0.05, 0.25],
    [1.05, -0.45],
    [2.05, -0.95],
    [3.05, -1.95],
  ];

  const points = controlXZ.map(([x, z]) => new THREE.Vector3(x, terrainHeight(x, z) + 0.14, z));

  return new THREE.CatmullRomCurve3(points, false, "catmullrom", 0.5);
}

/** Shared journey timeline helper (returns progress t in [0,1], charging state, arrived state, and simulated SoC). */
export function evaluateJourneyCycle(elapsed: number): {
  t: number;
  revealT: number;
  isCharging: boolean;
  arrived: boolean;
  soc: number;
} {
  const CYCLE = 14.0; // seconds per smooth loop
  const time = elapsed % CYCLE;

  // 0..1.6s: route reveals smoothly
  if (time < 1.6) {
    const p = time / 1.6;
    const eased = 1 - Math.pow(1 - p, 3);
    return { t: 0, revealT: 0.22 + eased * 0.78, isCharging: false, arrived: false, soc: 68 };
  }

  // 1.6..6.4s: ride from origin to charging node
  if (time < 6.4) {
    const p = (time - 1.6) / 4.8;
    const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    const t = eased * CHARGER_T;
    const soc = 68 - eased * 34; // 68% -> 34%
    return { t, revealT: 1, isCharging: false, arrived: false, soc };
  }

  // 6.4..8.4s: brief pause at charging node while battery tops up
  if (time < 8.4) {
    const p = (time - 6.4) / 2.0;
    const eased = 1 - Math.pow(1 - p, 2);
    const soc = 34 + eased * 38; // 34% -> 72%
    return { t: CHARGER_T, revealT: 1, isCharging: true, arrived: false, soc };
  }

  // 8.4..12.4s: ride from charging node to destination
  if (time < 12.4) {
    const p = (time - 8.4) / 4.0;
    const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    const t = CHARGER_T + eased * (1 - CHARGER_T);
    const soc = 72 - eased * 22; // 72% -> 50%
    return { t, revealT: 1, isCharging: false, arrived: false, soc };
  }

  // 12.4..14.0s: hold briefly at destination (arrival emphasized)
  return { t: 1, revealT: 1, isCharging: false, arrived: true, soc: 50 };
}
