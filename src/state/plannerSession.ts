import type { LivePreference } from "../live/energyModel";
import type { GeoPlace } from "../live/geocoding";
import type { JourneyPlan } from "../live/planner";

export type PlannerSettings = {
  batteryPct: number;
  reservePct: number;
  preference: LivePreference;
  pillion: boolean;
  allowUnconfirmed: boolean;
};
export type PlannerSession = {
  origin: GeoPlace | null;
  destination: GeoPlace | null;
  originText: string;
  destText: string;
  settings: PlannerSettings;
  plan: JourneyPlan | null;
  autoRun?: boolean;
};

export const DEFAULT_SETTINGS: PlannerSettings = {
  batteryPct: 65,
  reservePct: 15,
  preference: "efficient",
  pillion: false,
  allowUnconfirmed: true,
};

/** Planner state that survives navigating between pages within the session. */
export const plannerSession: { current: PlannerSession | null } = { current: null };

/** Pre-fill the planner (e.g. from a landing-page example) and plan automatically on open. */
export function presetPlanner(origin: GeoPlace, destination: GeoPlace) {
  plannerSession.current = {
    origin,
    destination,
    originText: origin.name,
    destText: destination.name,
    settings: plannerSession.current?.settings ?? DEFAULT_SETTINGS,
    plan: null,
    autoRun: true,
  };
}
