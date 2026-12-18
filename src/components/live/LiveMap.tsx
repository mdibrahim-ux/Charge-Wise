import "leaflet/dist/leaflet.css";
import L, { type Map as LMap } from "leaflet";
import { HelpCircle, Layers, LocateFixed, Maximize2, Minus, Plus, X, Zap } from "lucide-react";
import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Circle,
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  Tooltip,
  useMapEvents,
} from "react-leaflet";
import type { Vehicle } from "../../data/vehicles";
import { COMPAT_LABEL, compatibility, type Compatibility } from "../../live/compatibility";
import { BENGALURU, TILE_LAYERS, type TileLayerId } from "../../live/config";
import type { GeoPlace } from "../../live/geocoding";
import { indexAtKm } from "../../live/geometry";
import type { JourneyPlan } from "../../live/planner";
import type { RoadRoute } from "../../live/routing";
import type { ChargingStation } from "../../live/stations";
import { Badge, cx, Segmented, Toggle } from "../ui";

export type MarkerKind = "stop" | "compatible" | "unconfirmed" | "incompatible";

export function markerKind(st: ChargingStation, c: Compatibility, isStop: boolean): MarkerKind {
  if (isStop) return "stop";
  if (c.level === "incompatible") return "incompatible";
  if (c.level === "unknown" || st.quality === "unverified") return "unconfirmed";
  return "compatible";
}

const iconCache = new Map<string, L.DivIcon>();
const cached = (key: string, make: () => L.DivIcon) => {
  let i = iconCache.get(key);
  if (!i) iconCache.set(key, (i = make()));
  return i;
};

// Crisp, bold inline SVG icons for each station & route state
const svg = (paths: string, sw = "2.6") =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

const ZAP = svg(
  '<path d="M13 2L3 14h7l-1 8 10-12h-7l1-8z" fill="currentColor" stroke="currentColor" stroke-width="1.4"/>',
  "1.6",
);
const QUESTION = svg(
  '<path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" x2="12.01" y1="17" y2="17"/>',
  "3",
);
const CROSS = svg(
  '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  "3.2",
);
const FLAG = svg(
  '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" fill="currentColor"/><line x1="4" x2="4" y1="22" y2="15"/>',
  "2.4",
);
const ALERT = svg(
  '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  "2.6",
);

const stationGlyph = (kind: Exclude<MarkerKind, "stop">) =>
  kind === "compatible" ? ZAP : kind === "unconfirmed" ? QUESTION : CROSS;

const stationIcon = (kind: Exclude<MarkerKind, "stop">, size: number, selected: boolean) =>
  cached(`st-v2-${kind}-${size}-${selected}`, () =>
    L.divIcon({
      className: "cw-icon",
      html: `<span class="cw-st ${kind}${selected ? " selected" : ""}">${size >= 16 ? stationGlyph(kind) : ""}</span>`,
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
    }),
  );

const stopIcon = (n: number, selected: boolean) =>
  cached(`stop-v2-${n}-${selected}`, () =>
    L.divIcon({
      className: "cw-icon",
      html: `<span class="cw-stop${selected ? " selected" : ""}">${ZAP}<b>${n}</b></span>`,
      iconSize: [40, 40],
      iconAnchor: [20, 20],
    }),
  );

const endpointIcon = (kind: "origin" | "destination" | "depleted") =>
  cached(`ep-v2-${kind}`, () =>
    L.divIcon({
      className: "cw-icon",
      html: `<span class="cw-endpoint" style="background:${kind === "origin" ? "#4F46D8" : kind === "destination" ? "#DB624B" : "#C86A00"}">${kind === "origin" ? '<span class="dot"></span>' : kind === "destination" ? FLAG : ALERT}</span>`,
      iconSize: [36, 36],
      iconAnchor: [18, 18],
    }),
  );

const labelIcon = (text: string) => {
  // Leaflet clips marker children to the icon container. A zero-sized icon
  // allowed the pill background to show inconsistently while clipping its text.
  const width = Math.max(56, Math.ceil(text.length * 7 + 20));
  return L.divIcon({
    className: "cw-icon cw-waypoint-icon",
    html: `<span class="cw-wp">${text}</span>`,
    iconSize: [width, 24],
    iconAnchor: [width / 2, 12],
  });
};

const meIcon = cached("me-v2", () =>
  L.divIcon({
    className: "cw-icon",
    html: '<span class="cw-me"></span>',
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  }),
);

export const LEGEND: { kind: MarkerKind | "selected"; label: string }[] = [
  { kind: "stop", label: "Recommended stop" },
  { kind: "compatible", label: "Nearby compatible charger" },
  { kind: "unconfirmed", label: "Unconfirmed / unverified info" },
  { kind: "incompatible", label: "Not compatible" },
  { kind: "selected", label: "Selected station" },
];

function PickHandler({
  active,
  onPick,
}: {
  active: boolean;
  onPick: (lat: number, lon: number) => void;
}) {
  useMapEvents({
    click(e) {
      if (active) onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

type Props = {
  variant?: "full" | "preview";
  plan?: JourneyPlan | null;
  previewRoute?: RoadRoute | null;
  origin?: GeoPlace | null;
  destination?: GeoPlace | null;
  stations?: ChargingStation[];
  vehicle: Vehicle;
  selectedStationId?: string | null;
  onSelectStation?: (st: ChargingStation) => void;
  pickMode?: "origin" | "destination" | null;
  onPick?: (lat: number, lon: number) => void;
  userLocation?: { lat: number; lon: number; accuracy: number } | null;
  onLocate?: () => void;
  onTileProblem?: (bad: boolean) => void;
  overlay?: ReactNode;
  className?: string;
  focus?: { lat: number; lon: number; key: number } | null;
};

export function LiveMap({
  variant = "full",
  plan,
  previewRoute,
  origin,
  destination,
  stations = [],
  vehicle,
  selectedStationId,
  onSelectStation,
  pickMode = null,
  onPick,
  userLocation,
  onLocate,
  onTileProblem,
  overlay,
  className,
  focus,
}: Props) {
  const [map, setMap] = useState<LMap | null>(null);
  const [tiles, setTiles] = useState<TileLayerId>("streets");
  const [layersOpen, setLayersOpen] = useState(false);
  const [show, setShow] = useState({ allStations: true, alternatives: true, labels: true });
  const [legendOpen, setLegendOpen] = useState(true);
  const tileStats = useRef({ ok: 0, bad: 0 });
  const full = variant === "full";
  const route = plan?.route ?? previewRoute ?? null;

  useEffect(() => {
    if (!map) return;
    const el = map.getContainer();
    let last = `${el.clientWidth}x${el.clientHeight}`;
    const ro = new ResizeObserver(() => {
      const now = `${el.clientWidth}x${el.clientHeight}`;
      if (now === last) return;
      last = now;
      map.invalidateSize();
      if (route)
        map.fitBounds(L.latLngBounds(route.coords), {
          paddingTopLeft: [40, 90],
          paddingBottomRight: [70, 40],
          animate: false,
        });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [map, route]);

  const fitKey = plan
    ? `plan-${plan.createdAt.getTime()}`
    : route
      ? `r-${route.distanceM}`
      : `${origin?.id}-${destination?.id}`;
  useEffect(() => {
    if (!map) return;
    const pad = full
      ? {
          paddingTopLeft: [40, 90] as [number, number],
          paddingBottomRight: [70, 40] as [number, number],
        }
      : { padding: [28, 28] as [number, number] };
    if (route) map.fitBounds(L.latLngBounds(route.coords), { ...pad, animate: true });
    else if (origin && destination)
      map.fitBounds(
        L.latLngBounds([
          [origin.lat, origin.lon],
          [destination.lat, destination.lon],
        ]),
        { ...pad, maxZoom: 14 },
      );
    else if (origin || destination)
      map.setView([(origin ?? destination)!.lat, (origin ?? destination)!.lon], 14);
  }, [map, fitKey]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (map && focus)
      map.flyTo([focus.lat, focus.lon], Math.max(map.getZoom(), 15), { duration: 0.6 });
  }, [map, focus?.key]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (map && userLocation) map.flyTo([userLocation.lat, userLocation.lon], 15, { duration: 0.6 });
  }, [map, userLocation?.lat, userLocation?.lon]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    map?.getContainer().classList.toggle("cw-pick", !!pickMode);
  }, [map, pickMode]);

  const stopIds = useMemo(
    () => new Map(plan?.stops.map((s) => [s.sor.station.id, s.index]) ?? []),
    [plan],
  );
  const nearbyIds = useMemo(() => new Set(plan?.nearby.map((n) => n.station.id) ?? []), [plan]);
  const stationMarkers = useMemo(() => {
    const base = plan && !show.allStations ? [] : stations;
    const ids = new Set(base.map((s) => s.id));
    const list = [
      ...base,
      ...(plan?.nearby.map((n) => n.station).filter((s) => !ids.has(s.id)) ?? []),
    ];
    return list.map((st) => ({ st, c: compatibility(st, vehicle) }));
  }, [stations, plan, show.allStations, vehicle]);

  const routeParts = useMemo(() => {
    if (!plan || !route) return route ? { ok: route.coords, warn: null } : null;
    const dep = plan.timeline.find((t) => t.kind === "depleted");
    if (!dep) return { ok: route.coords, warn: null };
    const i = indexAtKm(plan.profile.cumKm, dep.km);
    return { ok: route.coords.slice(0, i + 1), warn: route.coords.slice(i) };
  }, [plan, route]);

  const fitAll = () => {
    if (!map) return;
    if (route)
      map.fitBounds(L.latLngBounds(route.coords), {
        paddingTopLeft: [40, 90],
        paddingBottomRight: [70, 40],
      });
    else {
      const b = BENGALURU.bbox;
      map.fitBounds([
        [b.south, b.west],
        [b.north, b.east],
      ]);
    }
  };

  const tile = TILE_LAYERS[tiles];

  return (
    <div className={cx("relative isolate overflow-hidden bg-surface-container", className)}>
      <MapContainer
        ref={setMap}
        center={[BENGALURU.center.lat, BENGALURU.center.lon]}
        zoom={12}
        minZoom={10}
        maxZoom={19}
        zoomControl={false}
        scrollWheelZoom={full}
        dragging={full}
        doubleClickZoom={full}
        touchZoom={full}
        keyboard={full}
        attributionControl
        className="absolute inset-0 h-full w-full"
      >
        <TileLayer
          key={tiles}
          url={tile.url}
          attribution={tile.attribution}
          maxZoom={tile.maxZoom}
          {...(tile.subdomains ? { subdomains: tile.subdomains } : {})}
          referrerPolicy="strict-origin-when-cross-origin"
          eventHandlers={{
            tileload: () => {
              tileStats.current.ok++;
              onTileProblem?.(false);
            },
            tileerror: () => {
              tileStats.current.bad++;
              if (tileStats.current.bad > 6 && tileStats.current.ok < 3) onTileProblem?.(true);
            },
          }}
        />
        {full && <PickHandler active={!!pickMode} onPick={(a, b) => onPick?.(a, b)} />}

        {/* Bold Alternative routes with crisp white casing for high legibility */}
        {full &&
          show.alternatives &&
          plan?.alternatives.map((alt, i) => (
            <Fragment key={`alt-wrap-${i}`}>
              <Polyline
                positions={alt.coords}
                pathOptions={{
                  color: "#FFFFFF",
                  weight: 9,
                  opacity: 0.9,
                  lineCap: "round",
                  lineJoin: "round",
                }}
                interactive={false}
              />
              <Polyline
                positions={alt.coords}
                pathOptions={{
                  color: "#545672",
                  weight: 5,
                  opacity: 0.95,
                  dashArray: "10 9",
                  lineCap: "round",
                }}
              >
                <Tooltip sticky className="cw-tip">
                  Alternative route · {(alt.distanceM / 1000).toFixed(1)} km
                </Tooltip>
              </Polyline>
            </Fragment>
          ))}

        {/* Bold Recommended route with high-contrast deep indigo casing */}
        {routeParts && (
          <>
            <Polyline
              positions={route!.coords}
              pathOptions={{
                color: "#FFFFFF",
                weight: 14,
                opacity: 0.85,
                lineCap: "round",
                lineJoin: "round",
              }}
              interactive={false}
            />
            <Polyline
              positions={route!.coords}
              pathOptions={{
                color: "#241D7A",
                weight: 11,
                opacity: 0.96,
                lineCap: "round",
                lineJoin: "round",
              }}
              interactive={false}
            />
            <Polyline
              positions={routeParts.ok}
              pathOptions={{
                color: "#4F46D8",
                weight: 7,
                opacity: 1,
                lineCap: "round",
                lineJoin: "round",
              }}
              interactive={false}
            />
            {routeParts.warn && (
              <Polyline
                positions={routeParts.warn}
                pathOptions={{
                  color: "#E03A4A",
                  weight: 7,
                  opacity: 1,
                  dashArray: "8 10",
                  lineCap: "round",
                }}
                interactive={false}
              />
            )}
          </>
        )}

        {/* Waypoint distance labels */}
        {full &&
          show.labels &&
          plan?.timeline
            .filter((t) => t.kind === "waypoint")
            .map((t, i) => (
              <Marker
                key={`wp-${i}`}
                position={[t.location.lat, t.location.lon]}
                icon={labelIcon(`${t.km.toFixed(1)} km`)}
                interactive={false}
              />
            ))}

        {/* Bold Charging stations */}
        {stationMarkers.map(({ st, c }) => {
          const stopN = stopIds.get(st.id);
          const kind = markerKind(st, c, !!stopN);
          const selected = st.id === selectedStationId;
          const near = !plan || nearbyIds.has(st.id);
          if (!full && !stopN) return null;
          const baseSize = selected ? 28 : near ? (kind === "incompatible" ? 22 : 26) : 16;
          const icon = stopN
            ? stopIcon(stopN, selected)
            : stationIcon(kind as Exclude<MarkerKind, "stop">, baseSize, selected);
          return (
            <Marker
              key={st.id}
              position={[st.lat, st.lon]}
              icon={icon}
              zIndexOffset={selected ? 1150 : stopN ? 1050 : near ? 200 : 20}
              eventHandlers={{ click: () => onSelectStation?.(st) }}
            >
              {full && (
                <Popup closeButton={false} offset={[0, -8]}>
                  <div className="min-w-48">
                    <div className="text-[11px] font-semibold text-muted">
                      {stopN ? `Recommended stop #${stopN}` : (st.operator ?? "Charging station")}
                    </div>
                    <div className="font-display text-sm leading-snug font-bold text-ink">
                      {st.name}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1">
                      <Badge
                        tone={
                          c.level === "compatible"
                            ? "secondary"
                            : c.level === "likely"
                              ? "success"
                              : c.level === "unknown"
                                ? "warning"
                                : "error"
                        }
                      >
                        {COMPAT_LABEL[c.level]}
                      </Badge>
                      <Badge tone={st.quality === "published" ? "neutral" : "warning"}>
                        {st.quality === "published" ? "Published info" : "Unverified"}
                      </Badge>
                    </div>
                    <div className="mt-1.5 text-[11.5px] text-ink-2">{c.reason}</div>
                  </div>
                </Popup>
              )}
            </Marker>
          );
        })}

        {/* Depleted point */}
        {plan?.timeline
          .filter((t) => t.kind === "depleted")
          .map((t) => (
            <Marker
              key="dep"
              position={[t.location.lat, t.location.lon]}
              icon={endpointIcon("depleted")}
              zIndexOffset={1180}
            >
              <Tooltip direction="top" offset={[0, -16]} className="cw-tip">
                Reserve reached · km {t.km.toFixed(1)}
              </Tooltip>
            </Marker>
          ))}

        {/* Endpoints */}
        {origin && (
          <Marker
            position={[origin.lat, origin.lon]}
            icon={endpointIcon("origin")}
            zIndexOffset={1250}
          >
            <Tooltip direction="top" offset={[0, -18]} className="cw-tip" permanent={full}>
              {origin.name.length > 28 ? origin.name.slice(0, 27) + "…" : origin.name}
            </Tooltip>
          </Marker>
        )}
        {destination && (
          <Marker
            position={[destination.lat, destination.lon]}
            icon={endpointIcon("destination")}
            zIndexOffset={1250}
          >
            <Tooltip direction="top" offset={[0, -18]} className="cw-tip" permanent={full}>
              {destination.name.length > 28
                ? destination.name.slice(0, 27) + "…"
                : destination.name}
            </Tooltip>
          </Marker>
        )}

        {userLocation && (
          <>
            <Circle
              center={[userLocation.lat, userLocation.lon]}
              radius={Math.min(userLocation.accuracy, 1500)}
              pathOptions={{ color: "#4F46D8", weight: 1.5, fillOpacity: 0.12 }}
            />
            <Marker
              position={[userLocation.lat, userLocation.lon]}
              icon={meIcon}
              zIndexOffset={1300}
            >
              <Tooltip direction="top" offset={[0, -12]} className="cw-tip">
                Your live location (±{Math.round(userLocation.accuracy)} m)
              </Tooltip>
            </Marker>
          </>
        )}
      </MapContainer>

      {overlay}

      {full && (
        <>
          <div className="absolute top-3.5 right-3.5 z-[1000] flex flex-col gap-2">
            <MapBtn label="Zoom in" onClick={() => map?.zoomIn()}>
              <Plus size={18} />
            </MapBtn>
            <MapBtn label="Zoom out" onClick={() => map?.zoomOut()}>
              <Minus size={18} />
            </MapBtn>
            <MapBtn label={route ? "Recenter on route" : "Show all of Bengaluru"} onClick={fitAll}>
              <Maximize2 size={16} />
            </MapBtn>
            {onLocate && (
              <MapBtn label="Fetch live GPS location" onClick={onLocate}>
                <LocateFixed size={18} />
              </MapBtn>
            )}
            <div className="relative">
              <MapBtn
                label="Map layers"
                active={layersOpen}
                onClick={() => setLayersOpen((o) => !o)}
              >
                <Layers size={18} />
              </MapBtn>
              {layersOpen && (
                <div className="absolute top-0 right-13 w-[min(16rem,calc(100vw-5rem))] animate-scale-in rounded-[22px] border border-outline-variant bg-surface p-3.5 shadow-elev-3">
                  <div className="eyebrow mb-2 px-1">Base map</div>
                  <Segmented
                    size="sm"
                    className="w-full"
                    label="Base map"
                    value={tiles}
                    onChange={(id) => {
                      tileStats.current = { ok: 0, bad: 0 };
                      setTiles(id);
                    }}
                    options={(Object.keys(TILE_LAYERS) as TileLayerId[]).map((id) => ({
                      value: id,
                      label: TILE_LAYERS[id].label,
                    }))}
                  />
                  <div className="eyebrow mt-3.5 mb-1 px-1">Overlays</div>
                  {(
                    [
                      ["allStations", "All Bengaluru chargers"],
                      ["alternatives", "Alternative routes"],
                      ["labels", "Waypoint distances"],
                    ] as const
                  ).map(([k, label]) => (
                    <div
                      key={k}
                      className="flex items-center justify-between gap-3 px-1 py-1.5 text-[13px] text-ink"
                    >
                      <span>{label}</span>
                      <Toggle
                        checked={show[k]}
                        onChange={(v) => setShow((s) => ({ ...s, [k]: v }))}
                        label={label}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="absolute bottom-7 left-3.5 z-[1000] hidden sm:block">
            {legendOpen ? (
              <div className="rounded-[22px] border border-outline-variant bg-surface/97 px-4 py-3.5 shadow-elev-2">
                <button
                  type="button"
                  onClick={() => setLegendOpen(false)}
                  className="mb-2.5 flex w-full cursor-pointer items-center justify-between gap-6 text-[12px] font-bold text-ink"
                  aria-label="Hide map legend"
                >
                  <span>Map legend</span>
                  <span className="text-muted" aria-hidden="true">
                    –
                  </span>
                </button>
                <div className="space-y-2">
                  {LEGEND.map((l) => (
                    <div
                      key={l.kind}
                      className="flex items-center gap-2.5 text-[12px] font-medium text-ink-2"
                    >
                      <LegendSwatch kind={l.kind} />
                      <span>{l.label}</span>
                    </div>
                  ))}
                  <div className="flex items-center gap-2.5 pt-1 text-[12px] font-medium text-ink-2">
                    <span className="flex h-3 w-6 items-center justify-center">
                      <span className="h-2 w-6 rounded-full border-[1.5px] border-[#241D7A] bg-[#4F46D8]" />
                    </span>
                    <span>Recommended route</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[12px] font-medium text-ink-2">
                    <span className="flex h-3 w-6 items-center justify-center rounded-full bg-white ring-1 ring-outline-variant">
                      <span className="h-0 w-5 border-t-[3px] border-dashed border-[#545672]" />
                    </span>
                    <span>Alternative route</span>
                  </div>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setLegendOpen(true)}
                className="cursor-pointer rounded-full border border-outline-variant bg-surface px-4 py-2 text-xs font-semibold text-ink shadow-elev-2 hover:bg-surface-low"
              >
                Show legend
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function LegendSwatch({ kind }: { kind: MarkerKind | "selected" }) {
  if (kind === "stop") {
    return (
      <span className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-white bg-[#148A54] text-white shadow-elev-1">
        <Zap size={12} fill="currentColor" strokeWidth={2} />
        <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-ink text-[8px] font-bold text-white ring-1 ring-white">
          1
        </span>
      </span>
    );
  }
  if (kind === "compatible") {
    return (
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-white bg-[#007F86] text-white shadow-elev-1">
        <Zap size={12} fill="currentColor" strokeWidth={2} />
      </span>
    );
  }
  if (kind === "unconfirmed") {
    return (
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-[#C86A00] bg-[#FFF0D4] text-[#7A3F00] shadow-elev-1">
        <HelpCircle size={13} strokeWidth={2.8} />
      </span>
    );
  }
  if (kind === "incompatible") {
    return (
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-white bg-[#5B5D72] text-white shadow-elev-1">
        <X size={12} strokeWidth={3} />
      </span>
    );
  }
  return (
    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-white bg-[#007F86] text-white shadow-[0_0_0_2px_#fff,0_0_0_4px_#4F46D8]">
      <Zap size={11} fill="currentColor" strokeWidth={2} />
    </span>
  );
}

function MapBtn({
  children,
  label,
  onClick,
  active,
}: {
  children: ReactNode;
  label: string;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <button
      aria-label={label}
      title={label}
      aria-pressed={active}
      onClick={onClick}
      type="button"
      className={cx(
        "motion-tactile flex h-11 w-11 cursor-pointer items-center justify-center rounded-2xl border shadow-elev-2",
        active
          ? "border-primary bg-primary text-on-primary"
          : "border-outline-variant bg-surface text-ink hover:border-primary/40 hover:bg-primary-tint hover:text-primary",
      )}
    >
      {children}
    </button>
  );
}
