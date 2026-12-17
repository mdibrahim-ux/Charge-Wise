export type Connector = "LECCS" | "Type 6" | "OEM DC" | "15A Socket";

export type Vehicle = {
  id: string;
  name: string;
  maker: string;
  variant: string;
  /** Manufacturer product image (4:3). */
  image: string;
  /** `contain` for transparent cut-outs shown on a light stage, `cover` for full studio scenes. */
  imageFit: "contain" | "cover";
  /** Set when the pictured model or variant differs from this one. */
  imageNote?: string;
  /** Copyright holder of the product images. */
  imageCredit: string;
  /** Related models from the same range, shown for reference only (not modelled). */
  gallery?: VehiclePhoto[];
  capacityKwh: number;
  claimedRangeKm: number;
  /** Estimated real-world range at mixed 40 km/h riding, single rider. */
  practicalRangeKm: number;
  topSpeed: number;
  weightKg: number;
  motorKw: number;
  homeChargeHrs: number;
  /** Max effective charging power per connector (kW) — used by the sample-data simulator. */
  connectors: Partial<Record<Connector, number>>;
  accent: string;
  /** Charging profile used by the live Bengaluru planner. All power figures are estimates. */
  live: {
    /** Portable charger on a standard 3-pin socket (kW, estimated). */
    portableKw: number;
    /** Brand fast-charging network, if any. */
    network?: { label: string; match: RegExp; connector: string; kw: number };
    /** OSM socket keys the scooter can use natively. */
    levSockets: string[];
  };
  specNote: string;
};

export type VehiclePhoto = { src: string; label: string; fit: "contain" | "cover"; note?: string };

const SPEC_NOTE =
  "Battery and claimed range are published manufacturer figures (IDC test cycle). Figures vary by model year and variant — verify on the official website.";

export const VEHICLES: Vehicle[] = [
  {
    id: "ather-450x",
    name: "Ather 450X",
    maker: "Ather Energy",
    variant: "3.7 kWh",
    image: "/images/vehicles/ather-450s-stealth-blue.webp",
    imageFit: "contain",
    imageNote: "Ather 450S shown (same body)",
    imageCredit: "Ather Energy",
    capacityKwh: 3.7,
    claimedRangeKm: 150,
    practicalRangeKm: 105,
    topSpeed: 90,
    weightKg: 111,
    motorKw: 6.4,
    homeChargeHrs: 4.6,
    connectors: { LECCS: 2.7, "15A Socket": 0.7 },
    accent: "#0071E3",
    live: {
      portableKw: 0.7,
      network: { label: "Ather Grid", match: /\bather\b/i, connector: "LECCS (Ather Grid)", kw: 3 },
      levSockets: ["leccs", "ather"],
    },
    specNote: SPEC_NOTE,
  },
  {
    id: "ather-rizta",
    name: "Ather Rizta",
    maker: "Ather Energy",
    variant: "Z · 3.7 kWh",
    image: "/images/vehicles/ather-rizta-deccan-grey.webp",
    imageFit: "contain",
    imageCredit: "Ather Energy",
    capacityKwh: 3.7,
    claimedRangeKm: 160,
    practicalRangeKm: 115,
    topSpeed: 80,
    weightKg: 119,
    motorKw: 4.3,
    homeChargeHrs: 5.5,
    connectors: { LECCS: 2.7, "15A Socket": 0.7 },
    accent: "#34C759",
    live: {
      portableKw: 0.7,
      network: { label: "Ather Grid", match: /\bather\b/i, connector: "LECCS (Ather Grid)", kw: 3 },
      levSockets: ["leccs", "ather"],
    },
    specNote: SPEC_NOTE,
  },
  {
    id: "tvs-iqube",
    name: "TVS iQube",
    maker: "TVS Motor",
    variant: "S · 3.4 kWh",
    image: "/images/vehicles/tvs-iqube.webp",
    imageFit: "contain",
    imageCredit: "TVS Motor Company",
    capacityKwh: 3.4,
    claimedRangeKm: 100,
    practicalRangeKm: 88,
    topSpeed: 78,
    weightKg: 117,
    motorKw: 4.4,
    homeChargeHrs: 4.5,
    connectors: { "Type 6": 1.5, "15A Socket": 0.65 },
    accent: "#FF9F0A",
    live: { portableKw: 0.65, levSockets: [] },
    specNote: SPEC_NOTE,
  },
  {
    id: "ola-s1-pro",
    name: "Ola S1 Pro",
    maker: "Ola Electric",
    variant: "Gen 2 · 4 kWh",
    image: "/images/vehicles/ola-s1-pro-plus-gen3.webp",
    imageFit: "cover",
    imageNote: "Ola S1 Pro+ (Gen 3) shown",
    imageCredit: "Ola Electric",
    gallery: [
      {
        src: "/images/vehicles/ola-s1x-plus-gen3.webp",
        label: "Ola S1 X+ (Gen 3)",
        fit: "cover",
        note: "Another S1 model — shown for reference, not modelled",
      },
      {
        src: "/images/vehicles/ola-s1-z.webp",
        label: "Ola S1 Z",
        fit: "cover",
        note: "Another S1 model — shown for reference, not modelled",
      },
    ],
    capacityKwh: 4,
    claimedRangeKm: 195,
    practicalRangeKm: 145,
    topSpeed: 120,
    weightKg: 116,
    motorKw: 11,
    homeChargeHrs: 6.5,
    connectors: { "OEM DC": 4, "Type 6": 2, "15A Socket": 0.75 },
    accent: "#1D1D1F",
    live: {
      portableKw: 0.75,
      network: {
        label: "Ola Hypercharger",
        match: /\bola\b/i,
        connector: "Ola Hypercharger (proprietary DC)",
        kw: 4,
      },
      levSockets: [],
    },
    specNote: SPEC_NOTE,
  },
  {
    id: "bajaj-chetak",
    name: "Bajaj Chetak",
    maker: "Bajaj Auto",
    variant: "Premium · 3.2 kWh",
    image: "/images/vehicles/bajaj-chetak-side.webp",
    imageFit: "contain",
    imageCredit: "Bajaj Auto",
    capacityKwh: 3.2,
    claimedRangeKm: 137,
    practicalRangeKm: 108,
    topSpeed: 73,
    weightKg: 134,
    motorKw: 4.2,
    homeChargeHrs: 5,
    connectors: { "Type 6": 1.6, "15A Socket": 0.8 },
    accent: "#AF52DE",
    live: { portableKw: 0.65, levSockets: [] },
    specNote: SPEC_NOTE,
  },
];

export const vehicleById = (id: string) => VEHICLES.find((v) => v.id === id) ?? VEHICLES[0];

export const whPerKm = (v: Pick<Vehicle, "capacityKwh" | "practicalRangeKm">) =>
  (v.capacityKwh * 1000) / v.practicalRangeKm;

export const CONNECTOR_INFO: Record<Connector, string> = {
  LECCS:
    "Light Electric Combined Charging System — DC fast connector used by several Indian two-wheelers.",
  "Type 6": "IS 17017-2-6 connector for light EVs. Supports AC and low-power DC charging.",
  "OEM DC": "Manufacturer-specific DC fast charger. Only compatible with that brand.",
  "15A Socket":
    "Standard 15A wall socket used with the scooter’s portable charger. Slowest option.",
};

/**
 * Newly announced models that are not yet in the planner because key specs
 * (battery capacity, charging power) are not published. Figures below are as
 * published on the manufacturer's site.
 */
export const UPCOMING = [
  {
    id: "ather-konarc",
    name: "Ather Konarc",
    maker: "Ather Energy",
    imageCredit: "Ather Energy",
    photos: [
      {
        src: "/images/vehicles/ather-konarc-quartz-white.webp",
        label: "Quartz White",
        fit: "cover" as const,
      },
      {
        src: "/images/vehicles/ather-konarc-celestial-gold.webp",
        label: "Celestial Gold",
        fit: "cover" as const,
      },
    ],
    published: [
      ["IDC range", "100–200 km, by battery option"],
      ["Top speed", "70–80 km/h, by variant"],
    ] as [string, string][],
    missing: "battery capacity and charging power",
    sourceUrl: "https://www.atherenergy.com/konarc",
  },
];
