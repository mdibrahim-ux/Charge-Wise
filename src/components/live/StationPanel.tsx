import { Clock, Copy, ExternalLink, MapPin, Navigation, Plug, X, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import type { Vehicle } from "../../data/vehicles";
import { fmtDur } from "../../lib/format";
import { COMPAT_LABEL, compatibility } from "../../live/compatibility";
import { reverseGeocode } from "../../live/geocoding";
import { googleMapsTo } from "../../live/navigation";
import type { JourneyPlan } from "../../live/planner";
import type { ChargingStation } from "../../live/stations";
import { Badge, Button, buttonClass, cx, IconCircle, InfoTip } from "../ui";
import { fmtTime } from "./format";

const addrCache = new Map<string, string>();

export function StationPanel({
  station,
  plan,
  vehicle,
  onClose,
  onCopy,
}: {
  station: ChargingStation;
  plan: JourneyPlan | null;
  vehicle: Vehicle;
  onClose: () => void;
  onCopy: (text: string, msg: string) => void;
}) {
  const c = compatibility(station, vehicle);
  const sor = plan?.nearby.find((n) => n.station.id === station.id);
  const stop = plan?.stops.find((s) => s.sor.station.id === station.id);
  const [address, setAddress] = useState<string | null>(
    station.address ?? addrCache.get(station.id) ?? null,
  );
  const [addrState, setAddrState] = useState<"idle" | "loading" | "failed">("idle");

  useEffect(() => {
    setAddress(station.address ?? addrCache.get(station.id) ?? null);
    setAddrState("idle");
    if (station.address || addrCache.has(station.id)) return;
    let live = true;
    setAddrState("loading");
    reverseGeocode(station.lat, station.lon, "map").then((p) => {
      if (!live) return;
      if (p.secondary === "Dropped pin") return setAddrState("failed");
      const a = [p.name, p.secondary].filter(Boolean).join(", ");
      addrCache.set(station.id, a);
      setAddress(a);
      setAddrState("idle");
    });
    return () => {
      live = false;
    };
  }, [station]);

  useEffect(() => {
    const on = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [onClose]);

  return (
    <aside
      className="fixed inset-x-0 bottom-0 z-[1600] flex max-h-[84vh] animate-sheet-up flex-col rounded-t-[28px] border border-outline-variant bg-surface shadow-elev-3 lg:absolute lg:inset-y-3.5 lg:right-auto lg:bottom-3.5 lg:left-3.5 lg:z-[1200] lg:max-h-none lg:w-[400px] lg:animate-fade-up lg:rounded-[26px]"
      aria-label={`Charging station: ${station.name}`}
    >
      <div
        className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-outline lg:hidden"
        aria-hidden="true"
      />

      <div className="flex items-start gap-3 border-b border-outline-variant p-4">
        <IconCircle
          tone={stop ? "secondary" : c.level === "incompatible" ? "neutral" : "primary"}
          solid
          shape="rounded"
          size={42}
        >
          <Zap size={19} />
        </IconCircle>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {stop && <Badge tone="secondary">Stop {stop.index}</Badge>}
            <Badge tone={station.quality === "published" ? "neutral" : "warning"}>
              {station.quality === "published" ? "Published station info" : "Unverified info"}
            </Badge>
          </div>
          <h2 className="font-display mt-1.5 text-[17px] leading-snug font-bold text-ink">
            {station.name}
          </h2>
          <div className="text-[12.5px] text-ink-2">
            {[station.operator, station.network].filter(Boolean).join(" · ") ||
              "Operator not listed"}
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close station details"
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-surface-container text-ink-2 transition-colors hover:bg-surface-high hover:text-ink"
        >
          <X size={16} />
        </button>
      </div>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 scrollbar-thin">
        <div
          className={cx(
            "rounded-[20px] p-4",
            c.level === "compatible"
              ? "bg-secondary-container/75"
              : c.level === "likely"
                ? "bg-success-container"
                : c.level === "unknown"
                  ? "bg-surface-container"
                  : "bg-error-container",
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[14px] font-semibold text-ink">
              {COMPAT_LABEL[c.level]} with {vehicle.name}
            </span>
            <Plug size={16} className="shrink-0 text-ink-2" aria-hidden="true" />
          </div>
          <div className="mt-1 text-[12.5px] leading-relaxed text-ink-2">{c.reason}</div>
          {c.level !== "incompatible" && (
            <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1.5 text-[12px] text-ink">
              <span>
                <span className="font-semibold">Connector:</span> {c.connector}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="font-semibold">Power:</span> ~{c.kw} kW
                <Badge
                  tone={c.kwSource === "published" ? "neutral" : "warning"}
                  className="!px-2 !py-0 !text-[10.5px]"
                >
                  {c.kwSource === "published" ? "Published" : "Estimated"}
                </Badge>
              </span>
            </div>
          )}
        </div>

        {stop && (
          <div className="rounded-[20px] bg-primary-tint p-4">
            <div className="text-[12.5px] font-bold text-primary">Recommended charging stop</div>
            <div className="mt-2.5 grid grid-cols-3 gap-2 text-center">
              <Fact k="Arrive with" v={`${Math.round(stop.arriveSoc)}%`} />
              <Fact k="Charge to" v={`${Math.round(stop.departSoc)}%`} />
              <Fact k="Duration" v={fmtDur(stop.chargeMin)} />
            </div>
            <div className="mt-2.5 text-[12px] text-ink-2">
              Arrive ~{fmtTime(stop.arriveAt)}, leave ~{fmtTime(stop.departAt)} (IST). Adds{" "}
              {stop.energyAddedKwh.toFixed(2)} kWh (estimated).
            </div>
          </div>
        )}

        <Section title="Location">
          <div className="flex gap-2.5 text-[13.5px]">
            <MapPin size={16} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
            <div className="min-w-0">
              {address ? (
                <>
                  <span className="break-words text-ink">{address}</span>
                  {!station.address && (
                    <div className="mt-0.5 text-[11.5px] text-muted">
                      Approximate address via Nominatim reverse geocoding
                    </div>
                  )}
                </>
              ) : addrState === "loading" ? (
                <span className="text-muted">Looking up address…</span>
              ) : (
                <span className="text-muted">Address not listed in OpenStreetMap</span>
              )}
              <div className="font-mono-num mt-1 text-[11.5px] text-muted">
                {station.lat.toFixed(6)}, {station.lon.toFixed(6)}
              </div>
            </div>
          </div>
          {sor && (
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <Fact
                k="Off route"
                v={sor.offRouteKm < 0.1 ? "On route" : `${(sor.offRouteKm * 1000).toFixed(0)} m`}
              />
              <Fact k="From start" v={`${sor.alongKm.toFixed(1)} km`} />
            </div>
          )}
        </Section>

        <Section title="Connectors (as published)">
          {station.sockets.length ? (
            <ul className="divide-y divide-outline-variant overflow-hidden rounded-[18px] bg-surface-low">
              {station.sockets.map((s) => (
                <li
                  key={s.key}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-[13.5px]"
                >
                  <span className="font-medium text-ink">{s.label}</span>
                  <span className="font-mono-num text-[12px] text-ink-2">
                    {s.count ? `×${s.count}` : ""} {s.outputKw ? `${s.outputKw} kW` : "power n/a"}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[13px] text-muted">
              No connector details are published for this station.
            </p>
          )}
        </Section>

        <Section title="Station details">
          <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 text-[13.5px]">
            <dt className="text-muted">Hours</dt>
            <dd className="flex items-center gap-1.5 text-ink">
              <Clock size={13} className="text-muted" aria-hidden="true" />{" "}
              {station.openingHours ?? "Not listed"}
            </dd>
            <dt className="text-muted">Fee</dt>
            <dd className="text-ink">
              {station.fee === "yes" ? "Paid" : station.fee === "no" ? "Free" : "Not listed"}
            </dd>
            <dt className="text-muted">Capacity</dt>
            <dd className="text-ink">
              {station.capacity ? `${station.capacity} vehicles` : "Not listed"}
            </dd>
            <dt className="text-muted">Two-wheelers</dt>
            <dd className="text-ink">
              {station.twoWheeler === "yes"
                ? "Explicitly allowed"
                : station.twoWheeler === "no"
                  ? "Not allowed"
                  : "Not specified"}
            </dd>
          </dl>
        </Section>

        <div className="rounded-[18px] bg-surface-container p-3.5 text-[12px] leading-relaxed">
          <div className="flex items-center gap-1 font-semibold text-ink">
            Live availability: not available
            <InfoTip text="No reliable live availability feed is connected for Bengaluru chargers, so ChargeWise never displays estimated occupancy as real-time status." />
          </div>
          <div className="mt-1 text-ink-2">
            Source: OpenStreetMap community data ({station.qualityReason}). Verify availability in
            the operator’s app before relying on this charger.
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 border-t border-outline-variant bg-surface p-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
        <a
          href={googleMapsTo(station)}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClass("primary", "md", "col-span-2")}
        >
          <Navigation size={15} aria-hidden="true" /> Navigate to station
        </a>
        <Button
          variant="ghost"
          size="sm"
          onClick={() =>
            onCopy(
              `${station.lat.toFixed(6)}, ${station.lon.toFixed(6)}`,
              "Coordinates copied to clipboard",
            )
          }
        >
          <Copy size={13} aria-hidden="true" /> Copy coords
        </Button>
        <a
          href={station.osmUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClass("ghost", "sm")}
        >
          <ExternalLink size={13} aria-hidden="true" /> View on OSM
        </a>
      </div>
    </aside>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="eyebrow mb-2">{title}</h3>
      {children}
    </section>
  );
}

function Fact({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-[14px] bg-surface px-2.5 py-2 shadow-elev-1">
      <div className="text-[10.5px] font-medium text-muted">{k}</div>
      <div className="num text-[14px] font-bold text-ink">{v}</div>
    </div>
  );
}
