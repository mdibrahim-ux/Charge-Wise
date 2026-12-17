import { ArrowRight, BatteryCharging, Clock, Info, MapPin, Shield, Zap } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { VEHICLES } from "../../data/vehicles";
import { LiveMap } from "../live/LiveMap";
import { cx } from "../ui";
import { VehicleImage } from "../VehicleImage";
import { HOME_EASE, HomeButton, Reveal } from "./HomeMotion";
import { SAMPLE_ROUTES, type SampleRoute } from "./sampleRoutes";

export function HomeTripPreview({
  onLaunchSample,
}: {
  onLaunchSample: (sample: SampleRoute) => void;
}) {
  const [sampleIdx, setSampleIdx] = useState(0);
  const active = SAMPLE_ROUTES[sampleIdx];
  const vehicle = VEHICLES[active.vehicleIdx];
  const needsStop = active.stopsLabel.includes("1");

  return (
    <section
      aria-labelledby="trip-preview-heading"
      className="border-t border-home-hairline bg-home-low py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="home-eyebrow text-home-lime">Interactive trip preview</div>
              <h2 id="trip-preview-heading" className="home-section-title mt-3 text-home-ink">
                Plan your route around your battery.
              </h2>
              <p className="mt-3.5 text-[16px] leading-relaxed text-home-ink-2">
                Switch between illustrative Bengaluru corridors to see how ChargeWise pairs scooter
                battery capacity, starting charge and safety reserve before you ride.
              </p>
            </div>

            {/* Accessible corridor switcher */}
            <div
              role="tablist"
              aria-label="Illustrative Bengaluru corridors"
              className="flex flex-wrap gap-2"
            >
              {SAMPLE_ROUTES.map((route, i) => {
                const selected = i === sampleIdx;
                return (
                  <button
                    key={route.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setSampleIdx(i)}
                    className={cx(
                      "min-h-[42px] cursor-pointer rounded-full px-4 py-2 text-[13px] font-semibold transition-colors duration-150",
                      selected
                        ? "bg-home-lime text-home-on-lime"
                        : "border border-home-border bg-home-surface text-home-ink-2 hover:border-home-border-strong hover:text-home-ink",
                    )}
                  >
                    {route.label}
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        {/* Integrated Trip Demonstration Stage */}
        <Reveal delay={0.06} className="mt-10">
          <div className="overflow-hidden rounded-[26px] border border-home-hairline bg-home-surface">
            <div className="grid lg:grid-cols-12">
              {/* Left side: Selected scooter, corridor, battery & reserve */}
              <div className="flex flex-col justify-between border-b border-home-hairline p-5 sm:p-7 lg:col-span-5 lg:border-r lg:border-b-0">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={active.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22, ease: HOME_EASE }}
                    className="space-y-5"
                  >
                    {/* Illustrative notice pill */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-home-container px-3 py-1 font-mono text-[11px] font-semibold text-home-ink-2">
                        <Info size={12} className="text-home-cyan" aria-hidden="true" />
                        Illustrative route preview
                      </span>
                      <span
                        className={cx(
                          "inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-semibold",
                          needsStop
                            ? "bg-home-orange-tint text-home-orange"
                            : "bg-home-mint-tint text-home-mint",
                        )}
                      >
                        <Zap size={12} aria-hidden="true" />
                        {needsStop ? "1 top-up stop" : "Direct ride"}
                      </span>
                    </div>

                    {/* Selected Scooter */}
                    <div className="flex items-center gap-4 rounded-[18px] bg-home-container p-3.5">
                      <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-home-elevated">
                        <VehicleImage vehicle={vehicle} compact dark />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-mono text-[11px] font-medium text-home-muted">
                          {vehicle.maker}
                        </div>
                        <div className="font-display truncate text-[18px] font-bold text-home-ink">
                          {vehicle.name}
                        </div>
                        <div className="num font-mono text-[12px] text-home-ink-2">
                          {vehicle.variant} · ~{vehicle.practicalRangeKm} km practical
                        </div>
                      </div>
                    </div>

                    {/* Connected Origin -> Destination Timeline */}
                    <div className="rounded-[18px] bg-home-low p-4">
                      <div className="flex items-stretch gap-3.5">
                        <div className="flex flex-col items-center py-1" aria-hidden="true">
                          <span className="h-3 w-3 rounded-full border-2 border-home-cyan bg-home-low" />
                          <span className="my-1.5 w-px flex-1 border-l border-dashed border-home-border-strong" />
                          <span className="h-3 w-3 rounded-[3px] bg-home-pink" />
                        </div>
                        <div className="flex-1 space-y-3.5">
                          <div>
                            <div className="text-[11px] font-medium text-home-muted">
                              Starting location
                            </div>
                            <div className="mt-0.5 text-[15px] font-semibold text-home-ink">
                              {active.origin.name}
                              <span className="ml-2 text-[12.5px] font-normal text-home-muted">
                                {active.origin.secondary}
                              </span>
                            </div>
                          </div>
                          <div>
                            <div className="text-[11px] font-medium text-home-muted">
                              Destination
                            </div>
                            <div className="mt-0.5 text-[15px] font-semibold text-home-ink">
                              {active.destination.name}
                              <span className="ml-2 text-[12.5px] font-normal text-home-muted">
                                {active.destination.secondary}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Battery & Reserve Inputs Summary */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-[16px] bg-home-container p-3.5">
                        <div className="flex items-center gap-1.5 text-[11.5px] text-home-muted">
                          <BatteryCharging
                            size={14}
                            className="text-home-lime"
                            aria-hidden="true"
                          />
                          <span>Starting battery</span>
                        </div>
                        <div className="num mt-1 font-mono text-[22px] font-bold text-home-ink">
                          {active.startPct}%
                        </div>
                      </div>
                      <div className="rounded-[16px] bg-home-container p-3.5">
                        <div className="flex items-center gap-1.5 text-[11.5px] text-home-muted">
                          <Shield size={14} className="text-home-orange" aria-hidden="true" />
                          <span>Safety reserve</span>
                        </div>
                        <div className="num mt-1 font-mono text-[22px] font-bold text-home-orange">
                          {active.reservePct}%
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>

                <p className="mt-5 text-[12px] leading-relaxed text-home-muted">
                  Illustrative route preview. Exact road routing, elevation climbs, local weather
                  and charger compatibility are calculated live in the trip planner.
                </p>
              </div>

              {/* Right side: Real Interactive Leaflet Map */}
              <div className="cw-home-map relative min-h-[300px] bg-home-container lg:col-span-7 lg:min-h-[420px]">
                <LiveMap
                  variant="preview"
                  origin={active.origin}
                  destination={active.destination}
                  vehicle={vehicle}
                  className="h-[320px] w-full sm:h-[380px] lg:h-full"
                />
              </div>
            </div>

            {/* Bottom Metrics & Battery vs Reserve Visualization */}
            <div className="border-t border-home-hairline bg-home-container/70 p-5 sm:p-7">
              <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:col-span-7">
                  <MetricCell
                    icon={<MapPin size={14} className="text-home-cyan" />}
                    label="Est. distance"
                    value={active.distanceKm}
                  />
                  <MetricCell
                    icon={<Clock size={14} className="text-home-violet" />}
                    label="Est. duration"
                    value={active.durationMin}
                  />
                  <MetricCell
                    icon={<BatteryCharging size={14} className="text-home-lime" />}
                    label="Est. arrival"
                    value={`${active.arrivalPct}%`}
                    accent
                  />
                  <MetricCell
                    icon={<Zap size={14} className="text-home-mint" />}
                    label="Charging stops"
                    value={needsStop ? "1 stop" : "0 stops"}
                  />
                </div>

                {/* Battery vs Safety Reserve Gauge + Launch CTA */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center lg:col-span-5 lg:justify-end">
                  <div className="flex-1">
                    <div className="mb-1.5 flex items-center justify-between text-[12px]">
                      <span className="font-medium text-home-ink-2">
                        Arrival charge vs {active.reservePct}% reserve
                      </span>
                      <span className="num font-mono font-semibold text-home-lime">
                        +{active.arrivalPct - active.reservePct}% margin
                      </span>
                    </div>
                    <div
                      className="relative h-6 w-full overflow-hidden rounded-lg bg-home-low p-1"
                      role="img"
                      aria-label={`Estimated arrival charge ${active.arrivalPct} percent with ${active.reservePct} percent safety reserve`}
                    >
                      <motion.div
                        key={active.id}
                        initial={{ width: 0 }}
                        animate={{ width: `${active.arrivalPct}%` }}
                        transition={{ duration: 0.35, ease: HOME_EASE }}
                        className="h-full rounded-[5px] bg-home-lime"
                      />
                      <div
                        className="pointer-events-none absolute top-0.5 bottom-0.5 w-0.5 bg-home-orange"
                        style={{ left: `${active.reservePct}%` }}
                        title={`${active.reservePct}% safety reserve`}
                      />
                    </div>
                  </div>

                  <HomeButton
                    variant="primary"
                    size="md"
                    className="shrink-0"
                    onClick={() => onLaunchSample(active)}
                  >
                    <span>Open in live planner</span>
                    <ArrowRight size={15} strokeWidth={2.5} aria-hidden="true" />
                  </HomeButton>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function MetricCell({
  icon,
  label,
  value,
  accent = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div>
      <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-home-muted">
        <span aria-hidden="true">{icon}</span>
        <span>{label}</span>
      </div>
      <div
        className={cx(
          "num mt-1 font-mono text-[19px] font-bold sm:text-[21px]",
          accent ? "text-home-lime" : "text-home-ink",
        )}
      >
        {value}
      </div>
    </div>
  );
}
