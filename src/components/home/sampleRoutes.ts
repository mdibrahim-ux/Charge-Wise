import type { GeoPlace } from "../../live/geocoding";

export type SampleRoute = {
  id: string;
  label: string;
  origin: GeoPlace;
  destination: GeoPlace;
  distanceKm: string;
  durationMin: string;
  startPct: number;
  arrivalPct: number;
  reservePct: number;
  stopsLabel: string;
  vehicleIdx: number;
};

export const SAMPLE_ROUTES: SampleRoute[] = [
  {
    id: "ind-wf",
    label: "Indiranagar → Whitefield",
    origin: {
      id: "sample-ind",
      name: "Indiranagar",
      secondary: "Bengaluru, Karnataka",
      lat: 12.9784,
      lon: 77.6408,
      source: "map",
    },
    destination: {
      id: "sample-wf",
      name: "Whitefield",
      secondary: "Bengaluru, Karnataka",
      lat: 12.9698,
      lon: 77.75,
      source: "map",
    },
    distanceKm: "~16.8 km",
    durationMin: "~42 min",
    startPct: 68,
    arrivalPct: 50,
    reservePct: 15,
    stopsLabel: "No charging stop needed",
    vehicleIdx: 0,
  },
  {
    id: "kor-heb",
    label: "Koramangala → Hebbal",
    origin: {
      id: "sample-kor",
      name: "Koramangala",
      secondary: "Bengaluru, Karnataka",
      lat: 12.9352,
      lon: 77.6245,
      source: "map",
    },
    destination: {
      id: "sample-heb",
      name: "Hebbal",
      secondary: "Bengaluru, Karnataka",
      lat: 13.0358,
      lon: 77.597,
      source: "map",
    },
    distanceKm: "~15.4 km",
    durationMin: "~38 min",
    startPct: 55,
    arrivalPct: 38,
    reservePct: 15,
    stopsLabel: "No charging stop needed",
    vehicleIdx: 1,
  },
  {
    id: "jay-ec",
    label: "Jayanagar → Electronic City",
    origin: {
      id: "sample-jay",
      name: "Jayanagar",
      secondary: "Bengaluru, Karnataka",
      lat: 12.9308,
      lon: 77.5838,
      source: "map",
    },
    destination: {
      id: "sample-ec",
      name: "Electronic City",
      secondary: "Bengaluru, Karnataka",
      lat: 12.8452,
      lon: 77.6602,
      source: "map",
    },
    distanceKm: "~18.2 km",
    durationMin: "~45 min",
    startPct: 32,
    arrivalPct: 24,
    reservePct: 15,
    stopsLabel: "1 recommended top-up stop",
    vehicleIdx: 2,
  },
];
