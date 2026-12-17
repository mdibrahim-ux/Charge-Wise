import { API, BENGALURU } from "./config";
import { nominatim } from "./geocoding";
import { ApiError, fetchJson } from "./http";

export type SocketKind = "car" | "domestic" | "industrial" | "lev" | "other";
export type Socket = {
  key: string;
  label: string;
  count: number | null;
  outputKw: number | null;
  kind: SocketKind;
};
export type InfoQuality = "published" | "unverified";

export type ChargingStation = {
  id: string;
  osmUrl: string;
  name: string;
  hasName: boolean;
  operator: string | null;
  network: string | null;
  lat: number;
  lon: number;
  address: string | null;
  sockets: Socket[];
  stationOutputKw: number | null;
  openingHours: string | null;
  fee: string | null;
  access: string | null;
  capacity: number | null;
  twoWheeler: "yes" | "no" | "unknown";
  lastEdited: string | null;
  checkDate: string | null;
  quality: InfoQuality;
  qualityReason: string;
};

const SOCKETS: Record<string, { label: string; kind: SocketKind }> = {
  type2: { label: "Type 2 (AC)", kind: "car" },
  type2_cable: { label: "Type 2 tethered (AC)", kind: "car" },
  type2_combo: { label: "CCS2 (DC)", kind: "car" },
  type1: { label: "Type 1 (AC)", kind: "car" },
  type1_combo: { label: "CCS1 (DC)", kind: "car" },
  chademo: { label: "CHAdeMO (DC)", kind: "car" },
  gb_t: { label: "GB/T · Bharat DC-001", kind: "car" },
  gb_t_dc: { label: "GB/T DC · Bharat DC-001", kind: "car" },
  gb_t_ac: { label: "GB/T AC", kind: "car" },
  tesla_supercharger: { label: "Tesla Supercharger", kind: "car" },
  tesla_standard: { label: "Tesla", kind: "car" },
  bs546: { label: "3-pin Indian socket (BS 546)", kind: "domestic" },
  type_d: { label: "3-pin Indian socket (Type D)", kind: "domestic" },
  type_m: { label: "3-pin Indian socket (Type M)", kind: "domestic" },
  schuko: { label: "Schuko (CEE 7/4)", kind: "domestic" },
  typee: { label: "Type E socket", kind: "domestic" },
  bs1363: { label: "BS 1363 socket", kind: "domestic" },
  as3112: { label: "AS/NZS 3112 socket", kind: "domestic" },
  nema_5_15: { label: "NEMA 5-15 socket", kind: "domestic" },
  domestic: { label: "Domestic socket", kind: "domestic" },
  cee_blue: { label: "IEC 60309 16A blue · Bharat AC-001", kind: "industrial" },
  cee_red_16a: { label: "IEC 60309 16A red", kind: "industrial" },
  iec_60309: { label: "IEC 60309 industrial", kind: "industrial" },
  leccs: { label: "LECCS (light EV DC)", kind: "lev" },
  ather: { label: "Ather Grid connector", kind: "lev" },
  type6: { label: "Type 6 (IS 17017-2-6)", kind: "lev" },
};

const parseKw = (v?: string) => {
  if (!v) return null;
  const m = v.replace(",", ".").match(/([\d.]+)\s*(k?w)?/i);
  if (!m) return null;
  const n = parseFloat(m[1]);
  return /kw/i.test(m[2] ?? "kw") ? n : n / 1000;
};

type OverpassElement = {
  type: "node" | "way";
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  timestamp?: string;
  tags?: Record<string, string>;
};

function parse(e: OverpassElement, fallbackAddress?: string): ChargingStation | null {
  const lat = e.lat ?? e.center?.lat;
  const lon = e.lon ?? e.center?.lon;
  const t = e.tags ?? {};
  if (lat == null || lon == null) return null;
  const sockets: Socket[] = [];
  for (const [k, v] of Object.entries(t)) {
    const m = k.match(/^socket:([a-z0-9_]+)$/);
    if (!m || v === "no" || v === "0") continue;
    const key = m[1];
    const known = SOCKETS[key] ?? (key.includes("leccs") ? SOCKETS.leccs : null);
    sockets.push({
      key,
      label: known?.label ?? key.replace(/_/g, " "),
      kind: known?.kind ?? "other",
      count: /^\d+$/.test(v) ? +v : null,
      outputKw: parseKw(t[`socket:${key}:output`]),
    });
  }
  const yes = (v?: string) => v === "yes" || v === "designated";
  const twoWheeler =
    yes(t.scooter) || yes(t.motorcycle) || yes(t.moped)
      ? "yes"
      : t.scooter === "no" && t.motorcycle !== "yes"
        ? "no"
        : "unknown";
  const address =
    [
      t["addr:housenumber"],
      t["addr:street"],
      t["addr:suburb"] ?? t["addr:neighbourhood"],
      t["addr:city"],
      t["addr:postcode"],
    ]
      .filter(Boolean)
      .join(", ") ||
    t["addr:full"] ||
    fallbackAddress ||
    null;
  const operator = t.operator ?? t.brand ?? null;
  const network = t.network ?? null;
  const name =
    t.name ??
    (operator
      ? `${operator} charging point`
      : network
        ? `${network} charging point`
        : "EV charging point");

  const checkDate = t.check_date ?? t["survey:date"] ?? t["check_date:amenity"] ?? null;
  const lastEdited = e.timestamp ?? null;
  const ref = checkDate ?? lastEdited;
  const ageYears = ref ? (Date.now() - new Date(ref).getTime()) / (365.25 * 86400000) : 0;
  let quality: InfoQuality = "published";
  let qualityReason = checkDate
    ? `Checked on ${fmtMonth(checkDate)}`
    : lastEdited
      ? `Last updated ${fmtMonth(lastEdited)}`
      : "Last-update date not provided by the data source";
  if (ageYears > 3) {
    quality = "unverified";
    qualityReason = `Possibly outdated — ${checkDate ? "last checked" : "last updated"} ${ref ? fmtMonth(ref) : "unknown"}`;
  } else if (!t.name && !operator && !network) {
    quality = "unverified";
    qualityReason = "Unnamed listing with minimal details";
  }

  return {
    id: `${e.type}/${e.id}`,
    osmUrl: `https://www.openstreetmap.org/${e.type}/${e.id}`,
    name,
    hasName: !!t.name,
    operator,
    network,
    lat,
    lon,
    address,
    sockets,
    stationOutputKw: parseKw(t["charging_station:output"]),
    openingHours: t.opening_hours ?? null,
    fee: t.fee ?? null,
    access: t.access ?? null,
    capacity: t.capacity && /^\d+$/.test(t.capacity) ? +t.capacity : null,
    twoWheeler,
    lastEdited,
    checkDate,
    quality,
    qualityReason,
  };
}

function fmtMonth(iso: string) {
  const d = new Date(iso);
  return isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString("en-IN", { month: "short", year: "numeric" });
}

export type StationSet = {
  stations: ChargingStation[];
  fetchedAt: number;
  source: "overpass" | "nominatim";
  partial: boolean;
};
type Bbox = { south: number; west: number; north: number; east: number };

const CACHE_KEY = "cw-blr-stations-v2";
const TTL = 6 * 3600 * 1000;
let overpassMemo: Promise<StationSet> | null = null;
let overpassFailedAt = 0;

function readCache(): StationSet | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const c = JSON.parse(raw) as StationSet;
    return Date.now() - c.fetchedAt < TTL && Array.isArray(c.stations) ? c : null;
  } catch {
    return null;
  }
}

/** All `amenity=charging_station` features in Bengaluru from Overpass. Mirrors are raced in parallel. */
function overpassBengaluru(): Promise<StationSet> {
  if (overpassMemo) return overpassMemo;
  const cached = readCache();
  if (cached) return (overpassMemo = Promise.resolve(cached));
  if (Date.now() - overpassFailedAt < 5 * 60000)
    return Promise.reject(new ApiError("unavailable", "Overpass", "Overpass recently unavailable"));
  const { south, west, north, east } = BENGALURU.bbox;
  const bbox = `${south},${west},${north},${east}`;
  const query = `[out:json][timeout:25];(node["amenity"="charging_station"](${bbox});way["amenity"="charging_station"](${bbox}););out center tags meta;`;
  const ctrls = API.overpass.map(() => new AbortController());
  const p: Promise<StationSet> = firstSuccess(
    API.overpass.map((base, i) =>
      fetchJson<{ elements: OverpassElement[] }>(
        `${base}?data=${encodeURIComponent(query)}`,
        "Charging stations (Overpass)",
        { timeoutMs: 14000, signal: ctrls[i].signal },
      ).then((d) => {
        if (!Array.isArray(d.elements))
          throw new ApiError("unavailable", "Overpass", "Malformed response");
        ctrls.forEach((c, j) => j !== i && c.abort());
        return d;
      }),
    ),
  ).then((d: { elements: OverpassElement[] }) => {
    const stations = d.elements
      .map((e) => parse(e))
      .filter((x): x is ChargingStation => !!x && x.access !== "private" && x.access !== "no");
    const set: StationSet = { stations, fetchedAt: Date.now(), source: "overpass", partial: false };
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(set));
    } catch {
      /* storage full */
    }
    return set;
  });
  overpassMemo = p;
  p.catch(() => {
    overpassMemo = null;
    overpassFailedAt = Date.now();
  });
  return p;
}

function firstSuccess<T>(ps: Promise<T>[]): Promise<T> {
  return new Promise((resolve, reject) => {
    let fails = 0;
    ps.forEach((x) =>
      x.then(resolve, (e) => {
        if (++fails === ps.length) reject(e);
      }),
    );
  });
}

type NominatimPoi = {
  osm_type: string;
  osm_id: number;
  lat: string;
  lon: string;
  name?: string;
  display_name: string;
  extratags?: Record<string, string> | null;
};

/** Fallback: the same OpenStreetMap data via Nominatim, subdividing the area when the 50-result cap is hit. */
async function nominatimArea(b: Bbox, depth: number, maxDepth: number): Promise<NominatimPoi[]> {
  const res = await nominatim<NominatimPoi[]>(
    `/search?format=jsonv2&limit=50&extratags=1&bounded=1&accept-language=en&viewbox=${b.west},${b.north},${b.east},${b.south}&q=${encodeURIComponent("[amenity=charging_station]")}`,
  );
  if (res.length < 50 || depth >= maxDepth) return res;
  const midLat = (b.south + b.north) / 2;
  const midLon = (b.west + b.east) / 2;
  const quads: Bbox[] = [
    { south: b.south, west: b.west, north: midLat, east: midLon },
    { south: b.south, west: midLon, north: midLat, east: b.east },
    { south: midLat, west: b.west, north: b.north, east: midLon },
    { south: midLat, west: midLon, north: b.north, east: b.east },
  ];
  const out: NominatimPoi[] = [];
  for (const q of quads) out.push(...(await nominatimArea(q, depth + 1, maxDepth)));
  return out;
}

async function nominatimStations(b: Bbox, maxDepth: number): Promise<StationSet> {
  const pois = await nominatimArea(b, 0, maxDepth);
  const seen = new Set<string>();
  const stations: ChargingStation[] = [];
  for (const p of pois) {
    const id = `${p.osm_type}/${p.osm_id}`;
    if (seen.has(id)) continue;
    seen.add(id);
    const tags = { ...(p.extratags ?? {}), ...(p.name ? { name: p.name } : {}) };
    const addr = p.display_name
      .split(",")
      .slice(p.name ? 1 : 0, 5)
      .map((x) => x.trim())
      .join(", ");
    const st = parse(
      { type: p.osm_type === "way" ? "way" : "node", id: p.osm_id, lat: +p.lat, lon: +p.lon, tags },
      addr,
    );
    if (st && st.access !== "private" && st.access !== "no") stations.push(st);
  }
  return { stations, fetchedAt: Date.now(), source: "nominatim", partial: true };
}

/** City-wide charger layer for the map. Falls back to a partial Nominatim sample of central Bengaluru. */
export async function fetchBengaluruStations(): Promise<StationSet> {
  try {
    return await overpassBengaluru();
  } catch {
    return nominatimStations({ south: 12.85, west: 77.48, north: 13.08, east: 77.78 }, 1);
  }
}

/** Stations for a specific area (used by the planner along a route). */
export async function fetchStationsForArea(b: Bbox): Promise<StationSet> {
  try {
    return await overpassBengaluru();
  } catch {
    return nominatimStations(b, 2);
  }
}
