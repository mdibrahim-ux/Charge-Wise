export const fmtKm = (km: number) => `${km >= 100 ? Math.round(km) : Math.round(km * 10) / 10} km`;
export const fmtPct = (p: number) => `${Math.round(p)}%`;
export function fmtDur(min: number) {
  const m = Math.round(min);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r ? `${h}h ${r}m` : `${h}h`;
}
/** Semantic battery SoC indicator colors aligned with ChargeWise M3 Expressive tokens. */
export const socColor = (soc: number) =>
  soc >= 50 ? "#007F86" : soc >= 25 ? "#4F46D8" : soc >= 12 ? "#C86A00" : "#CF2E3D";
/** High-contrast foreground text variants on light surfaces. */
export const socInk = (soc: number) =>
  soc >= 50 ? "#005A60" : soc >= 25 ? "#3831A8" : soc >= 12 ? "#8A4800" : "#9B1C28";
