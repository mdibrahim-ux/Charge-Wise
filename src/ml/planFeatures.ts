import { whBetween } from "../live/energyModel";
import type { JourneyPlan } from "../live/planner";
import type { RideFeatures } from "./rangeModel";

/** Features the range model uses, derived from a real planned route. */
export function planFeatures(plan: JourneyPlan): RideFeatures {
  return {
    avgSpeedKmh: plan.totalKm / Math.max(0.05, plan.driveMin / 60),
    climbMPerKm: plan.profile.climbM / Math.max(0.1, plan.totalKm),
    tempC: plan.weather?.tempC ?? 27,
    rain: (plan.weather?.precipMm ?? 0) > 0.2,
    pillion: plan.input.pillion,
    peak: plan.profile.traffic.durationF >= 2,
  };
}

/** Physics energy (Wh) from the last charging stop (or the start) to the destination. */
export function finalLegWh(plan: JourneyPlan) {
  const last = plan.stops[plan.stops.length - 1];
  return whBetween(plan.profile, last ? last.kmFromStart : 0, plan.totalKm);
}
