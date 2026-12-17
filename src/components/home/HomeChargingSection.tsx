import { AlertTriangle, CheckCircle2, HelpCircle, MapPin, ShieldCheck, Zap } from "lucide-react";
import { Reveal } from "./HomeMotion";

export function HomeChargingSection() {
  return (
    <section
      aria-labelledby="charging-confidence-heading"
      className="border-y border-home-hairline bg-home-low py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left copy + transparent trust pillars */}
          <Reveal className="lg:col-span-5">
            <div className="home-eyebrow text-home-mint">Charging confidence</div>
            <h2 id="charging-confidence-heading" className="home-section-title mt-3 text-home-ink">
              Know what is ahead before you ride.
            </h2>
            <p className="mt-4 text-[15.5px] leading-relaxed text-home-ink-2">
              Range anxiety comes from surprises—not from distance. ChargeWise surfaces mapped
              stations along your corridor and shows whether connectors match your scooter before
              you commit to a trip.
            </p>

            <ul className="mt-7 space-y-3.5 text-[14px] text-home-ink-2">
              <li className="flex items-start gap-3">
                <CheckCircle2
                  size={18}
                  className="mt-0.5 shrink-0 text-home-mint"
                  aria-hidden="true"
                />
                <span>
                  <strong className="font-semibold text-home-ink">Connector matching</strong> checks
                  brand fast networks (like Ather Grid or Ola Hypercharger) and portable 15A options
                  for your chosen scooter.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <HelpCircle
                  size={18}
                  className="mt-0.5 shrink-0 text-home-orange"
                  aria-hidden="true"
                />
                <span>
                  <strong className="font-semibold text-home-ink">
                    Unverified listings flagged
                  </strong>{" "}
                  — community OpenStreetMap records without confirmed plug tags are clearly marked
                  rather than assumed compatible.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <AlertTriangle
                  size={18}
                  className="mt-0.5 shrink-0 text-home-pink"
                  aria-hidden="true"
                />
                <span>
                  <strong className="font-semibold text-home-ink">Honest about live status</strong>{" "}
                  — mapped charger data may be incomplete and does not show real-time stall
                  availability; always verify before relying on a single charger.
                </span>
              </li>
            </ul>
          </Reveal>

          {/* Right visual composition: Route line + Charging markers + Reserve + Arrival panel */}
          <Reveal delay={0.08} className="lg:col-span-7">
            <div className="rounded-[26px] border border-home-hairline bg-home-surface p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-home-hairline pb-4">
                <div>
                  <div className="font-mono text-[11px] uppercase text-home-muted">
                    Corridor safety check
                  </div>
                  <div className="font-display text-[17px] font-bold text-home-ink">
                    Jayanagar → Electronic City · 18.2 km
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-home-orange-tint px-3 py-1 font-mono text-[11.5px] font-semibold text-home-orange">
                  <ShieldCheck size={13} aria-hidden="true" />
                  15% reserve protected
                </span>
              </div>

              {/* Route progression schematic */}
              <div className="mt-7">
                <div className="relative px-2 py-6">
                  {/* Horizontal route track */}
                  <div className="h-1.5 w-full rounded-full bg-home-container" aria-hidden="true">
                    <div className="h-full w-full rounded-full bg-home-lime" />
                  </div>

                  {/* Markers positioned along route */}
                  <div className="mt-5 grid grid-cols-3 gap-3 text-left">
                    <div>
                      <div className="inline-flex items-center gap-1.5 font-mono text-[11px] text-home-cyan">
                        <MapPin size={13} aria-hidden="true" />
                        ORIGIN · 32%
                      </div>
                      <div className="mt-1 text-[13.5px] font-semibold text-home-ink">
                        Jayanagar
                      </div>
                      <div className="text-[12px] text-home-muted">Start below comfort margin</div>
                    </div>

                    <div>
                      <div className="inline-flex items-center gap-1.5 font-mono text-[11px] text-home-mint">
                        <Zap size={13} aria-hidden="true" />
                        STOP · +15 MIN
                      </div>
                      <div className="mt-1 text-[13.5px] font-semibold text-home-ink">
                        Mapped compatible stop
                      </div>
                      <div className="text-[12px] text-home-muted">Top-up keeps reserve intact</div>
                    </div>

                    <div>
                      <div className="inline-flex items-center gap-1.5 font-mono text-[11px] text-home-pink">
                        <MapPin size={13} aria-hidden="true" />
                        ARRIVAL · 24%
                      </div>
                      <div className="mt-1 text-[13.5px] font-semibold text-home-ink">
                        Electronic City
                      </div>
                      <div className="text-[12px] text-home-muted">+9% above safety reserve</div>
                    </div>
                  </div>
                </div>

                {/* Compact Arrival & Reserve Summary */}
                <div className="mt-4 grid gap-3 rounded-[18px] bg-home-low p-4 sm:grid-cols-3">
                  <div>
                    <div className="text-[11px] text-home-muted">Est. arrival battery</div>
                    <div className="num mt-0.5 font-mono text-[20px] font-bold text-home-lime">
                      24%
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-home-muted">Protected reserve</div>
                    <div className="num mt-0.5 font-mono text-[20px] font-bold text-home-orange">
                      15%
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-home-muted">Data source</div>
                    <div className="mt-1 font-mono text-[12px] font-semibold text-home-ink-2">
                      OpenStreetMap (verify live)
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
