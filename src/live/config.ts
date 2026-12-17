/**
 * External services used by the live Bengaluru planner. All are free and built on
 * open-source software and OpenStreetMap data. Everything works without a key;
 * an optional free OpenRouteService key adds a second routing provider. Each URL
 * can be overridden with a VITE_* environment variable (e.g. a self-hosted OSRM).
 */
const env = (import.meta.env ?? {}) as Record<string, string | undefined>;

export const API = {
  /**
   * OpenRouteService — open-source routing engine with a free API key
   * (https://openrouteservice.org/dev/#/signup). When set, it is tried first and
   * the keyless OSRM servers below remain as automatic fallbacks. The key is used
   * in the browser, so restrict it to your domain in the ORS dashboard.
   */
  orsKey: env.VITE_ORS_API_KEY?.trim() || null,
  ors: env.VITE_ORS_URL ?? "https://api.openrouteservice.org",
  /** Photon (OSM-based) — built for search-as-you-type, unlike public Nominatim. */
  photon: env.VITE_PHOTON_URL ?? "https://photon.komoot.io",
  /** Nominatim — used only for single lookups (reverse geocode / submit fallback), max 1 req/s. */
  nominatim: env.VITE_NOMINATIM_URL ?? "https://nominatim.openstreetmap.org",
  osrm: [
    env.VITE_OSRM_URL ?? "https://router.project-osrm.org",
    "https://routing.openstreetmap.de/routed-car",
  ],
  overpass: [
    env.VITE_OVERPASS_URL ?? "https://overpass-api.de/api/interpreter",
    "https://overpass.private.coffee/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
  ],
  openMeteo: env.VITE_OPEN_METEO_URL ?? "https://api.open-meteo.com/v1",
};

export const BENGALURU = {
  name: "Bengaluru",
  center: { lat: 12.9716, lon: 77.5946 },
  bbox: { south: 12.7, west: 77.3, north: 13.35, east: 77.95 },
};

export const inBengaluru = (lat: number, lon: number) =>
  lat >= BENGALURU.bbox.south &&
  lat <= BENGALURU.bbox.north &&
  lon >= BENGALURU.bbox.west &&
  lon <= BENGALURU.bbox.east;

const MAPTILER_KEY = env.VITE_MAPTILER_KEY?.trim() || null;
const OSM_ATTR =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

export type TileLayerId = "streets" | "simple" | "terrain";
type TileLayer = {
  label: string;
  url: string;
  attribution: string;
  maxZoom: number;
  subdomains?: string;
};

/**
 * Base maps — all OpenStreetMap data from free, open-source tile servers that need no key.
 * (CARTO now requires an API key, so it is no longer used.) With a free MapTiler key
 * (https://cloud.maptiler.com/account/keys/, OpenMapTiles-based) the Streets layer switches
 * to MapTiler's cleaner, higher-capacity tiles; restrict that key to your domain.
 */
export const TILE_LAYERS: Record<TileLayerId, TileLayer> = {
  streets: MAPTILER_KEY
    ? {
        label: "Streets",
        url: `https://api.maptiler.com/maps/streets-v2/256/{z}/{x}/{y}{r}.png?key=${MAPTILER_KEY}`,
        attribution: `<a href="https://www.maptiler.com/copyright/">&copy; MapTiler</a> ${OSM_ATTR}`,
        maxZoom: 20,
      }
    : {
        label: "Streets",
        url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
        attribution: OSM_ATTR,
        maxZoom: 19,
      },
  simple: {
    label: "Simple",
    url: "https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png",
    attribution: `${OSM_ATTR}, style &copy; <a href="https://www.hotosm.org/">Humanitarian OSM Team</a>, hosted by <a href="https://openstreetmap.fr/">OSM France</a>`,
    maxZoom: 19,
    subdomains: "abc",
  },
  terrain: {
    label: "Terrain",
    url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
    attribution: `${OSM_ATTR}, SRTM | style &copy; <a href="https://opentopomap.org">OpenTopoMap</a> (CC-BY-SA)`,
    maxZoom: 17,
    subdomains: "abc",
  },
};

export const TILE_PROVIDER = MAPTILER_KEY ? "MapTiler + OpenStreetMap" : "OpenStreetMap";
