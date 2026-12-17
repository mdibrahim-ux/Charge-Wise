import {
  CheckCircle2,
  Copy,
  Flag,
  Navigation,
  RefreshCw,
  ShieldAlert,
  TriangleAlert,
  Zap,
} from "lucide-react";
import type { ReactNode } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { whPerKm } from "../../data/vehicles";
import { fmtDur, socColor } from "../../lib/format";
import { COMPAT_LABEL } from "../../live/compatibility";
import { googleMapsTo } from "../../live/navigation";
import type { JourneyPlan, Suggestion } from "../../live/planner";
import type { ChargingStation } from "../../live/stations";
import { BatteryPill, SocRing } from "../Battery";
import { axisProps, CHART, ChartTip } from "../ChartTooltip";
import { RangeForecast } from "../ml/RangeForecast";
import {
  Badge,
  Button,
  buttonClass,
  Card,
  cx,
  IconCircle,
  InfoTip,
  Notice,
  type Tone,
} from "../ui";
import { fmtKm1, fmtTime } from "./format";

type Props = {
  plan: JourneyPlan;
  stale: boolean;
  onReplan: () => void;
  onSuggestion: (s: Suggestion) => void;
  onSelectStation: (st: ChargingStation) => void;
  onCopy: (text: string, msg: string) => void;
};

const compatTone = (l: string): Tone =>
  l === "compatible"
    ? "secondary"
    : l === "likely"
      ? "success"
      : l === "unknown"
        ? "neutral"
        : "error";

export function JourneyResults({
  plan,
  stale,
  onReplan,
  onSuggestion,
  onSelectStation,
  onCopy,
}: Props) {
  const v = plan.input.vehicle;
  const { input } = plan;
  const compatCounts = plan.nearby.reduce<Record<string, number>>(
    (m, n) => ((m[n.compat.level] = (m[n.compat.level] ?? 0) + 1), m),
    {},
  );
  const lowReserveMargin = plan.status !== "infeasible" && plan.arrivalSoc < input.reservePct + 5;

  return (
    <div className="space-y-4">
      {stale && (
        <Notice
          tone="warning"
          icon={<RefreshCw size={16} />}
          title="Trip settings changed"
          action={
            <Button size="sm" onClick={onReplan}>
              Recalculate
            </Button>
          }
        >
          These results reflect your previous settings. Recalculate to update the route and battery
          estimate.
        </Notice>
      )}

      {plan.status === "infeasible" && plan.issue ? (
        <Notice
          tone="error"
          role="alert"
          icon={<TriangleAlert size={18} />}
          title={plan.issue.title}
          action={plan.issue.suggestions.map((s, i) => (
            <Button
              key={s.label}
              size="sm"
              variant={i === 0 ? "primary" : "outlined"}
              onClick={() => onSuggestion(s)}
            >
              {s.label}
            </Button>
          ))}
        >
          {plan.issue.message}
        </Notice>
      ) : lowReserveMargin ? (
        <Notice
          tone="warning"
          role="status"
          icon={<ShieldAlert size={18} />}
          title="Feasible, but tight safety margin"
        >
          Estimated arrival battery is{" "}
          <strong className="text-ink">{Math.round(plan.arrivalSoc)}%</strong>, just above your{" "}
          {input.reservePct}% reserve. Ride smoothly or consider a quick top-up.
        </Notice>
      ) : (
        <Notice
          tone={plan.status === "charging" ? "primary" : "success"}
          role="status"
          icon={<CheckCircle2 size={18} />}
          title={
            plan.status === "charging"
              ? `Feasible with ${plan.stops.length} charging ${plan.stops.length > 1 ? "stops" : "stop"}`
              : "Journey feasible on current charge"
          }
        >
          Estimated arrival battery{" "}
          <strong className="text-ink">{Math.round(plan.arrivalSoc)}%</strong> while protecting your{" "}
          {input.reservePct}% safety reserve.
        </Notice>
      )}

      {/* Primary Hero Summary Card */}
      <Card className="p-4" variant="elevated">
        <div className="flex items-center gap-4">
          {plan.status !== "infeasible" ? (
            <SocRing soc={plan.arrivalSoc} size={66} stroke={6} label="Arrive" />
          ) : (
            <IconCircle tone="error" size={60}>
              <TriangleAlert size={24} />
            </IconCircle>
          )}
          <div className="min-w-0 flex-1">
            <div className="text-[12px] font-semibold text-muted">Estimated total journey</div>
            <div className="num font-display mt-0.5 text-[24px] leading-tight font-extrabold text-ink">
              {fmtKm1(plan.totalKm)} · {fmtDur(plan.totalMin)}
            </div>
            <div className="num mt-0.5 text-[12.5px] text-ink-2">
              Arrive ~{fmtTime(plan.arriveAt)} ·{" "}
              {plan.stops.length
                ? `${plan.stops.length} charging ${plan.stops.length > 1 ? "stops" : "stop"}`
                : "Direct ride"}
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 border-t border-outline-variant pt-3.5">
          <StatCompact
            k="Start"
            v={`${input.batteryPct}%`}
            sub={`${plan.availableKwh.toFixed(2)} kWh`}
          />
          <StatCompact
            k="Energy use"
            v={`${plan.energyKwh.toFixed(2)} kWh`}
            sub={`${((plan.energyKwh * 1000) / plan.totalKm).toFixed(0)} Wh/km`}
          />
          <StatCompact
            k="Reserve"
            v={`${input.reservePct}%`}
            sub={plan.stops.length ? `${fmtDur(plan.chargeMin)} charge` : "Protected"}
          />
        </div>
      </Card>

      <div className="grid grid-cols-[1fr_auto] gap-2">
        <a
          href={plan.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClass("primary", "md", "w-full")}
        >
          <Navigation size={16} aria-hidden="true" /> Navigate in Google Maps
        </a>
        <Button
          variant="outlined"
          onClick={() => onCopy(plan.googleMapsUrl, "Route link copied to clipboard")}
          aria-label="Copy route link"
        >
          <Copy size={15} aria-hidden="true" /> <span className="hidden sm:inline">Copy</span>
        </Button>
      </div>
      <p className="-mt-2 px-1 text-[11.5px] text-muted">
        Opens Google Maps with your start, destination
        {plan.stops.length ? " and charging stops" : ""} for turn-by-turn navigation.
      </p>

      <RangeForecast plan={plan} />

      <Card className="p-4 text-[13px]" variant="tonal">
        <div className="font-semibold text-ink">Route summary</div>
        <div className="mt-1 text-ink-2">
          {plan.routeChoice}{" "}
          {plan.alternatives.length
            ? `${plan.alternatives.length} alternative${plan.alternatives.length > 1 ? "s" : ""} shown dashed on the map.`
            : ""}
        </div>
        {plan.viaRoads.length > 0 && (
          <div className="mt-1.5 text-[12px] text-muted">Via: {plan.viaRoads.join(" · ")}</div>
        )}
      </Card>

      {plan.stops.length > 0 && (
        <section>
          <SectionTitle icon={<Zap size={14} />}>Charging recommendations</SectionTitle>
          <div className="space-y-3">
            {plan.stops.map((s) => (
              <Card key={s.index} className="p-4">
                <div className="flex items-start gap-3">
                  <span className="relative">
                    <IconCircle tone="secondary" solid shape="rounded" size={38}>
                      <Zap size={17} />
                    </IconCircle>
                    <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[10.5px] font-bold text-white ring-2 ring-surface">
                      {s.index}
                    </span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="font-display leading-snug font-bold text-ink">
                      {s.sor.station.name}
                    </div>
                    <div className="num text-[12px] text-ink-2">
                      km {s.kmFromStart.toFixed(1)} ·{" "}
                      {s.sor.offRouteKm < 0.1
                        ? "On route"
                        : `${(s.sor.offRouteKm * 1000).toFixed(0)} m off route`}
                    </div>
                  </div>
                </div>
                <div className="mt-3.5 grid grid-cols-3 gap-2 text-center">
                  <Mini k="Arrive" v={`${Math.round(s.arriveSoc)}%`} />
                  <Mini k="Charge to" v={`${Math.round(s.departSoc)}%`} />
                  <Mini k="Time" v={fmtDur(s.chargeMin)} />
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[12px]">
                  <Badge tone={compatTone(s.sor.compat.level)}>
                    {COMPAT_LABEL[s.sor.compat.level]}
                  </Badge>
                  <span className="text-ink-2">{s.sor.compat.connector}</span>
                </div>
                <div className="mt-1.5 text-[12px] text-muted">
                  ~{s.sor.compat.kw} kW (
                  {s.sor.compat.kwSource === "published" ? "published" : "estimated"}) · detour{" "}
                  {s.sor.offRouteKm < 0.1 ? "none" : `~${(s.sor.offRouteKm * 2).toFixed(1)} km`}
                  {s.sor.station.quality === "unverified" && (
                    <span className="font-semibold text-on-warning-container">
                      {" "}
                      · unverified info
                    </span>
                  )}
                </div>
                <div className="mt-3.5 grid grid-cols-2 gap-2">
                  <a
                    href={googleMapsTo(s.sor.station)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonClass("tonal", "sm")}
                  >
                    <Navigation size={13} aria-hidden="true" /> Navigate
                  </a>
                  <Button variant="ghost" size="sm" onClick={() => onSelectStation(s.sor.station)}>
                    Station details
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}

      <section>
        <SectionTitle icon={<Flag size={14} />}>Route breakdown</SectionTitle>
        <Card className="p-4">
          <ol>
            {plan.timeline.map((t, i) => {
              const last = i === plan.timeline.length - 1;
              const stop = t.stopIndex ? plan.stops[t.stopIndex - 1] : null;
              const content = (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold text-muted">{t.subtitle}</div>
                      <div
                        className={cx(
                          "truncate text-[14px] font-semibold",
                          stop ? "text-primary" : "text-ink",
                        )}
                      >
                        {t.title}
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-0.5">
                      <BatteryPill soc={t.soc} />
                      {t.socAfter !== undefined && (
                        <span className="num text-[11px] font-medium text-secondary">
                          → {Math.round(t.socAfter)}%
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="num mt-1 flex flex-wrap gap-x-3 text-[11.5px] text-muted">
                    <span>{t.km.toFixed(1)} km done</span>
                    <span>{t.remainingKm.toFixed(1)} km left</span>
                    <span>
                      {t.kind === "start" ? "Depart" : "ETA"} {fmtTime(t.eta)}
                    </span>
                  </div>
                </>
              );
              return (
                <li key={i} className="relative flex gap-3 pb-4 last:pb-0">
                  {!last && (
                    <span
                      className={cx(
                        "absolute top-9 bottom-1 left-[15px] w-0.5 rounded-full",
                        plan.timeline[i + 1]?.kind === "depleted"
                          ? "bg-warning/70"
                          : "bg-outline-variant",
                      )}
                    />
                  )}
                  <span className="relative z-10">
                    {t.kind === "start" ? (
                      <IconCircle tone="primary" solid size={32}>
                        <span className="h-2.5 w-2.5 rounded-full bg-white" />
                      </IconCircle>
                    ) : t.kind === "destination" ? (
                      <IconCircle tone="tertiary" solid size={32}>
                        <Flag size={14} />
                      </IconCircle>
                    ) : t.kind === "stop" ? (
                      <IconCircle tone="secondary" solid size={32}>
                        <Zap size={14} />
                      </IconCircle>
                    ) : t.kind === "depleted" ? (
                      <IconCircle tone="warning" solid size={32}>
                        <TriangleAlert size={14} />
                      </IconCircle>
                    ) : (
                      <IconCircle tone="neutral" size={32}>
                        <span className="h-2 w-2 rounded-full bg-muted" />
                      </IconCircle>
                    )}
                  </span>
                  {stop ? (
                    <button
                      type="button"
                      className="min-w-0 flex-1 cursor-pointer rounded-xl text-left hover:opacity-85"
                      onClick={() => onSelectStation(stop.sor.station)}
                    >
                      {content}
                    </button>
                  ) : (
                    <div className="min-w-0 flex-1">{content}</div>
                  )}
                </li>
              );
            })}
          </ol>
        </Card>
      </section>

      <Card className="p-4">
        <div className="flex items-center gap-1.5 text-[14px] font-bold text-ink">
          Battery along the route
          <InfoTip text="Estimated state of charge by distance. Upward jumps represent charging stops; the dashed orange line marks your safety reserve." />
        </div>
        <div className="mt-3 h-44">
          <ResponsiveContainer>
            <AreaChart data={plan.socSeries} margin={{ top: 6, right: 6, left: -24, bottom: 0 }}>
              <defs>
                <linearGradient id="socFillCw" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={CHART.primary} stopOpacity={0.22} />
                  <stop offset="100%" stopColor={CHART.primary} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={CHART.grid} vertical={false} />
              <XAxis
                dataKey="km"
                type="number"
                domain={[0, Math.ceil(plan.totalKm)]}
                tickFormatter={(x) => `${Math.round(x)}`}
                unit=" km"
                {...axisProps}
              />
              <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} {...axisProps} />
              <ReferenceLine y={input.reservePct} stroke={CHART.warm} strokeDasharray="4 4" />
              <Tooltip
                content={({ active, payload }) =>
                  active && payload?.length ? (
                    <ChartTip
                      title={`km ${(payload[0].payload.km as number).toFixed(1)}`}
                      rows={[
                        {
                          label: "Battery",
                          value: `${Math.round(payload[0].value as number)}%`,
                          color: socColor(payload[0].value as number),
                        },
                        ...(payload[0].payload.elev != null
                          ? [
                              {
                                label: "Elevation",
                                value: `${Math.round(payload[0].payload.elev)} m`,
                              },
                            ]
                          : []),
                      ]}
                    />
                  ) : null
                }
              />
              <Area
                dataKey="soc"
                type="linear"
                stroke={CHART.primary}
                strokeWidth={2.2}
                fill="url(#socFillCw)"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <section>
        <SectionTitle icon={<Zap size={14} />}>Chargers near this route</SectionTitle>
        {plan.stationsTotal === null ? (
          <Notice tone="warning" icon={<TriangleAlert size={16} />}>
            Charging station data is unavailable right now. Try recalculating in a moment.
          </Notice>
        ) : plan.nearby.length === 0 ? (
          <Notice icon={<Zap size={16} />}>
            No charging stations are listed in OpenStreetMap close to this route.
          </Notice>
        ) : (
          <>
            <div className="mb-2.5 flex flex-wrap gap-1.5">
              {(["compatible", "likely", "unknown", "incompatible"] as const).map((l) => (
                <Badge key={l} tone={compatTone(l)}>
                  {compatCounts[l] ?? 0} {COMPAT_LABEL[l].toLowerCase()}
                </Badge>
              ))}
            </div>
            <Card className="overflow-hidden">
              <ul className="divide-y divide-outline-variant">
                {plan.nearby.slice(0, 8).map((n) => (
                  <li key={n.station.id}>
                    <button
                      type="button"
                      onClick={() => onSelectStation(n.station)}
                      className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-low"
                    >
                      <IconCircle
                        tone={
                          n.compat.level === "incompatible"
                            ? "neutral"
                            : n.compat.level === "unknown" || n.station.quality === "unverified"
                              ? "neutral"
                              : "secondary"
                        }
                        size={32}
                      >
                        <Zap size={14} />
                      </IconCircle>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13.5px] font-semibold text-ink">
                          {n.station.name}
                        </span>
                        <span className="num block text-[11.5px] text-muted">
                          km {n.alongKm.toFixed(1)} · {(n.offRouteKm * 1000).toFixed(0)} m off route
                        </span>
                      </span>
                      <span className="text-[11.5px] font-semibold text-ink-2">
                        {COMPAT_LABEL[n.compat.level]}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </Card>
          </>
        )}
      </section>

      <Card className="p-4">
        <div className="font-display text-[14px] font-bold text-ink">How this was estimated</div>
        <div className="font-mono-num mt-3 space-y-1 rounded-[16px] bg-surface-container p-3.5 text-[11.5px] leading-relaxed text-ink-2">
          <div className="text-muted">available = capacity × battery</div>
          <div>
            {v.capacityKwh} kWh × {input.batteryPct}% ={" "}
            <span className="font-semibold text-secondary">{plan.availableKwh.toFixed(2)} kWh</span>
          </div>
          <div className="pt-1.5 text-muted">consumption = distance × kWh/km (adjusted)</div>
          <div>
            {plan.totalKm.toFixed(1)} km × {(whPerKm(v) / 1000).toFixed(3)} kWh/km →{" "}
            <span className="font-semibold text-primary">{plan.energyKwh.toFixed(2)} kWh</span>
          </div>
        </div>
        <div className="mt-3.5 space-y-2">
          {plan.profile.factors.map((f) => (
            <div key={f.label} className="flex items-start gap-2 text-[12px]">
              <span className="w-24 shrink-0 font-semibold text-ink">{f.label}</span>
              <span className="min-w-0 flex-1 text-ink-2">{f.detail}</span>
              <span
                className={cx(
                  "num w-11 text-right font-semibold",
                  f.impactPct > 0
                    ? "text-on-warning-container"
                    : f.impactPct < 0
                      ? "text-on-success-container"
                      : "text-muted",
                )}
              >
                {f.impactPct > 0 ? "+" : ""}
                {f.impactPct}%
              </span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11.5px] leading-relaxed text-muted">
          Base consumption {(whPerKm(v) / 1000).toFixed(3)} kWh/km uses ChargeWise’s practical range
          ({v.practicalRangeKm} km), not the claimed IDC {v.claimedRangeKm} km. Travel times use
          road speeds with a Bengaluru time-of-day factor — no live traffic feed is connected.
        </p>
      </Card>

      <Card variant="tonal" className="p-4 text-[12px] leading-relaxed">
        <div className="font-display text-[13.5px] font-bold text-ink">Data sources</div>
        <ul className="mt-2 space-y-1 text-ink-2">
          <li>
            <span className="font-semibold text-ink">Map:</span> © OpenStreetMap contributors
          </li>
          <li>
            <span className="font-semibold text-ink">Road routing:</span> {plan.route.source}{" "}
            (OpenStreetMap road network)
          </li>
          <li>
            <span className="font-semibold text-ink">Chargers:</span>{" "}
            {plan.stationsTotal === null
              ? "unavailable"
              : `${plan.stationsTotal} OpenStreetMap listings via ${plan.stationSource === "overpass" ? "Overpass (all Bengaluru)" : "Nominatim (route area)"} — published, not live`}
          </li>
          <li>
            <span className="font-semibold text-ink">Elevation:</span>{" "}
            {plan.elevationAvailable ? "Open-Meteo terrain data" : "unavailable — flat assumed"}
          </li>
          <li>
            <span className="font-semibold text-ink">Weather:</span>{" "}
            {plan.weather ? `Open-Meteo, ${Math.round(plan.weather.tempC)}°C now` : "unavailable"}
          </li>
        </ul>
        {plan.warnings.length > 0 && (
          <ul className="mt-2.5 space-y-1">
            {plan.warnings.map((w) => (
              <li key={w} className="flex gap-1.5 font-semibold text-on-warning-container">
                <TriangleAlert size={13} className="mt-0.5 shrink-0" /> {w}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

function SectionTitle({ children, icon }: { children: ReactNode; icon: ReactNode }) {
  return (
    <h3 className="font-display mb-2.5 flex items-center gap-2 px-1 text-[14.5px] font-bold text-ink">
      <IconCircle tone="primary" size={26}>
        {icon}
      </IconCircle>
      {children}
    </h3>
  );
}

function StatCompact({ k, v, sub }: { k: string; v: string; sub: string }) {
  return (
    <div className="min-w-0 rounded-[14px] bg-surface-container p-2.5">
      <div className="text-[11px] font-medium text-muted">{k}</div>
      <div className="num mt-0.5 text-[15px] font-bold text-ink">{v}</div>
      <div className="truncate text-[10.5px] text-ink-2">{sub}</div>
    </div>
  );
}

function Mini({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-[14px] bg-surface-container px-2 py-2">
      <div className="text-[10.5px] font-medium text-muted">{k}</div>
      <div className="num text-[14px] font-bold text-ink">{v}</div>
    </div>
  );
}
