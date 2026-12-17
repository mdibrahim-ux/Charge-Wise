import {
  BatteryCharging,
  CloudRain,
  Compass,
  Gauge,
  HelpCircle,
  Mountain,
  Route,
  SlidersHorizontal,
  Thermometer,
  X,
  Zap,
} from "lucide-react";
import { Reveal } from "./HomeMotion";

export function HomeFeatureStory() {
  return (
    <section aria-labelledby="feature-story-heading" className="bg-home-canvas py-20 lg:py-28">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl">
          <div className="home-eyebrow text-home-lime">Why ChargeWise is different</div>
          <h2 id="feature-story-heading" className="home-section-title mt-3 text-home-ink">
            More than a route. A smarter way to ride.
          </h2>
          <p className="mt-4 text-[16px] leading-relaxed text-home-ink-2">
            Standard map apps ignore scooter battery capacity, elevation climbs and reserve margins.
            ChargeWise models the actual energy cost of every kilometre before you twist the
            throttle.
          </p>
        </Reveal>

        {/* Row 1: Feature 01 — Full-width editorial split */}
        <Reveal delay={0.05} className="mt-14">
          <div className="grid items-center gap-8 rounded-[26px] border border-home-hairline bg-home-surface p-6 sm:p-8 lg:grid-cols-12 lg:gap-10 lg:p-10">
            <div className="lg:col-span-5">
              <div className="flex items-center gap-3">
                <span className="font-mono text-[12px] font-semibold text-home-lime">01</span>
                <span className="h-px w-8 bg-home-border" aria-hidden="true" />
                <span className="home-eyebrow text-home-muted">Core engine</span>
              </div>
              <h3 className="font-display mt-4 text-[26px] leading-tight font-extrabold tracking-[-0.025em] text-home-ink sm:text-[30px]">
                Battery-aware trip planning
              </h3>
              <p className="mt-3.5 text-[15.5px] leading-relaxed text-home-ink-2">
                Enter your starting state of charge and the minimum reserve you refuse to cross.
                ChargeWise checks route feasibility kilometre by kilometre, shows estimated arrival
                charge, and recommends top-up stops only when your reserve is threatened.
              </p>
              <div className="mt-6 flex flex-wrap gap-2.5 font-mono text-[12px]">
                <span className="rounded-full bg-home-container px-3.5 py-1.5 text-home-lime">
                  5–30% custom reserve
                </span>
                <span className="rounded-full bg-home-container px-3.5 py-1.5 text-home-ink-2">
                  Pillion load factor
                </span>
              </div>
            </div>

            {/* Custom Battery-through-route schematic */}
            <div className="lg:col-span-7">
              <div className="rounded-[20px] bg-home-low p-5 sm:p-6">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-home-ink">
                    <BatteryCharging size={15} className="text-home-lime" aria-hidden="true" />
                    Battery state across route
                  </span>
                  <span className="num font-mono text-home-lime">68% → 50% arrival</span>
                </div>

                <svg
                  viewBox="0 0 560 150"
                  fill="none"
                  className="mt-4 h-auto w-full"
                  role="img"
                  aria-label="Battery cell diagram with route path and 15 percent safety reserve threshold"
                >
                  {/* Outer battery body */}
                  <rect
                    x="8"
                    y="16"
                    width="526"
                    height="112"
                    rx="18"
                    fill="#222222"
                    stroke="#363636"
                    strokeWidth="1.5"
                  />
                  {/* Battery terminal */}
                  <rect x="534" y="52" width="14" height="40" rx="5" fill="#3D3D3D" />

                  {/* Reserve danger zone (0..15%) */}
                  <rect x="16" y="24" width="76" height="96" rx="12" fill="rgba(255,138,0,0.12)" />
                  {/* Usable remaining charge at arrival (15..50%) */}
                  <rect x="96" y="24" width="184" height="96" rx="10" fill="rgba(215,255,0,0.18)" />

                  {/* Reserve threshold vertical marker */}
                  <line
                    x1="94"
                    y1="20"
                    x2="94"
                    y2="124"
                    stroke="#FF8A00"
                    strokeWidth="2.5"
                    strokeDasharray="4 4"
                  />
                  <text x="102" y="42" fill="#FF8A00" fontSize="11" fontFamily="Roboto Mono">
                    15% RESERVE
                  </text>

                  {/* Route line passing through battery */}
                  <path
                    d="M372 64 C328 64, 314 82, 276 82 C230 82, 210 72, 160 72"
                    stroke="#D7FF00"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  <circle cx="372" cy="64" r="7" fill="#00C8FF" />
                  <circle cx="276" cy="82" r="7" fill="#D7FF00" />

                  <text x="386" y="68" fill="#B9BCC9" fontSize="11.5" fontFamily="Roboto Mono">
                    START 68%
                  </text>
                  <text
                    x="195"
                    y="108"
                    fill="#D7FF00"
                    fontSize="12"
                    fontWeight="600"
                    fontFamily="Roboto Mono"
                  >
                    EST. ARRIVAL 50%
                  </text>
                </svg>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Row 2: Features 02 & 03 — Asymmetric 5 / 7 Editorial Split */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Feature 02 — Real road-based routing */}
          <Reveal delay={0.05} className="lg:col-span-5">
            <div className="flex h-full flex-col justify-between rounded-[26px] border border-home-hairline bg-home-surface p-6 sm:p-8">
              <div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[12px] font-semibold text-home-cyan">02</span>
                  <span className="h-px w-8 bg-home-border" aria-hidden="true" />
                  <span className="home-eyebrow text-home-muted">Road geometry</span>
                </div>
                <h3 className="font-display mt-4 text-[23px] font-bold tracking-[-0.02em] text-home-ink">
                  Real road-based routing
                </h3>
                <p className="mt-3 text-[15px] leading-relaxed text-home-ink-2">
                  Calculates actual OpenStreetMap road paths via OpenRouteService and OSRM—never
                  straight-line approximations—then hands off cleanly to Google Maps when you are
                  ready for turn-by-turn navigation.
                </p>
              </div>

              {/* Direct line vs Road route diagram */}
              <div className="mt-6 rounded-[18px] bg-home-low p-4">
                <svg
                  viewBox="0 0 360 116"
                  fill="none"
                  className="h-auto w-full"
                  role="img"
                  aria-label="Comparison between straight line distance and actual road route"
                >
                  {/* Straight line */}
                  <line
                    x1="34"
                    y1="84"
                    x2="326"
                    y2="34"
                    stroke="#636778"
                    strokeWidth="2"
                    strokeDasharray="5 5"
                  />
                  {/* Actual road network route */}
                  <path
                    d="M34 84 L96 84 L124 58 L194 64 L232 34 L286 44 L326 34"
                    stroke="#00C8FF"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="34" cy="84" r="6" fill="#00C8FF" />
                  <circle cx="326" cy="34" r="6" fill="#FF3D81" />
                  <text x="112" y="102" fill="#868A9A" fontSize="10.5" fontFamily="Roboto Mono">
                    STRAIGHT LINE (IGNORED)
                  </text>
                  <text
                    x="150"
                    y="22"
                    fill="#00C8FF"
                    fontSize="10.5"
                    fontWeight="600"
                    fontFamily="Roboto Mono"
                  >
                    ACTUAL ROAD NETWORK
                  </text>
                </svg>
              </div>
            </div>
          </Reveal>

          {/* Feature 03 — Scooter-specific intelligence */}
          <Reveal delay={0.1} className="lg:col-span-7">
            <div className="flex h-full flex-col justify-between rounded-[26px] border border-home-hairline bg-home-surface p-6 sm:p-8">
              <div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[12px] font-semibold text-home-violet">03</span>
                  <span className="h-px w-8 bg-home-border" aria-hidden="true" />
                  <span className="home-eyebrow text-home-muted">Vehicle physics</span>
                </div>
                <h3 className="font-display mt-4 text-[23px] font-bold tracking-[-0.02em] text-home-ink">
                  Scooter-specific intelligence
                </h3>
                <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-home-ink-2">
                  Manufacturer IDC claims are measured in lab cycles. ChargeWise models each
                  scooter’s battery pack capacity, practical Wh/km draw and native charging
                  connectors separately.
                </p>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-[18px] bg-home-low p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-[15px] font-bold text-home-ink">
                      Ather 450X
                    </span>
                    <span className="font-mono text-[11.5px] text-home-lime">3.7 kWh</span>
                  </div>
                  <div className="mt-3 space-y-2.5 text-[12px]">
                    <div>
                      <div className="flex justify-between text-home-muted">
                        <span>Published IDC claim</span>
                        <span className="num font-mono">150 km</span>
                      </div>
                      <div className="mt-1 h-1.5 w-full rounded-full bg-home-container">
                        <div className="h-full w-[77%] rounded-full bg-home-highest" />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-home-ink-2">
                        <span>Practical mixed estimate</span>
                        <span className="num font-mono font-semibold text-home-lime">~105 km</span>
                      </div>
                      <div className="mt-1 h-1.5 w-full rounded-full bg-home-container">
                        <div className="h-full w-[54%] rounded-full bg-home-lime" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-[18px] bg-home-low p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-[15px] font-bold text-home-ink">
                      Ola S1 Pro (Gen 2)
                    </span>
                    <span className="font-mono text-[11.5px] text-home-violet">4.0 kWh</span>
                  </div>
                  <div className="mt-3 space-y-2.5 text-[12px]">
                    <div>
                      <div className="flex justify-between text-home-muted">
                        <span>Published IDC claim</span>
                        <span className="num font-mono">195 km</span>
                      </div>
                      <div className="mt-1 h-1.5 w-full rounded-full bg-home-container">
                        <div className="h-full w-full rounded-full bg-home-highest" />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-home-ink-2">
                        <span>Practical mixed estimate</span>
                        <span className="num font-mono font-semibold text-home-violet">
                          ~145 km
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 w-full rounded-full bg-home-container">
                        <div className="h-full w-[74%] rounded-full bg-home-violet" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Row 3: Features 04, 05, 06 — Editorial 3-part progression with distinct visuals */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Feature 04 — Terrain & Weather */}
          <Reveal delay={0.04} className="lg:col-span-4">
            <div className="flex h-full flex-col justify-between rounded-[26px] border border-home-hairline bg-home-surface p-6">
              <div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[12px] font-semibold text-home-orange">04</span>
                  <span className="h-px w-6 bg-home-border" aria-hidden="true" />
                  <span className="home-eyebrow text-home-muted">Environment</span>
                </div>
                <h3 className="font-display mt-4 text-[21px] font-bold text-home-ink">
                  Terrain &amp; weather factors
                </h3>
                <p className="mt-2.5 text-[14.5px] leading-relaxed text-home-ink-2">
                  Accounts for Open-Meteo road elevation climbs, ambient temperature, rain rolling
                  resistance and traffic pace when projecting consumption.
                </p>
              </div>

              <div className="mt-5 rounded-[16px] bg-home-low p-4">
                <svg
                  viewBox="0 0 280 76"
                  fill="none"
                  className="h-auto w-full"
                  role="img"
                  aria-label="Layered elevation climb profile along route"
                >
                  <path
                    d="M4 66 L48 56 L92 42 L138 48 L184 22 L232 30 L276 16 L276 72 L4 72 Z"
                    fill="rgba(255,138,0,0.14)"
                  />
                  <path
                    d="M4 66 L48 56 L92 42 L138 48 L184 22 L232 30 L276 16"
                    stroke="#FF8A00"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <div className="mt-3 flex flex-wrap gap-2 font-mono text-[11px] text-home-ink-2">
                  <span className="inline-flex items-center gap-1 rounded-md bg-home-container px-2 py-1">
                    <Mountain size={12} className="text-home-orange" /> Elevation
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-home-container px-2 py-1">
                    <Thermometer size={12} className="text-home-pink" /> Temp
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-home-container px-2 py-1">
                    <CloudRain size={12} className="text-home-cyan" /> Rain
                  </span>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Feature 05 — Charging-station discovery */}
          <Reveal delay={0.08} className="lg:col-span-4">
            <div className="flex h-full flex-col justify-between rounded-[26px] border border-home-hairline bg-home-surface p-6">
              <div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[12px] font-semibold text-home-mint">05</span>
                  <span className="h-px w-6 bg-home-border" aria-hidden="true" />
                  <span className="home-eyebrow text-home-muted">Charging stops</span>
                </div>
                <h3 className="font-display mt-4 text-[21px] font-bold text-home-ink">
                  Charging-station discovery
                </h3>
                <p className="mt-2.5 text-[14.5px] leading-relaxed text-home-ink-2">
                  Maps community OpenStreetMap charging locations along your route, checks scooter
                  connector compatibility and clearly marks unverified listings.
                </p>
              </div>

              <div className="mt-5 space-y-2 rounded-[16px] bg-home-low p-4 text-[12px]">
                <div className="flex items-center justify-between rounded-xl bg-home-container px-3 py-2">
                  <span className="inline-flex items-center gap-2 font-medium text-home-ink">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-home-mint text-home-on-lime">
                      <Zap size={11} fill="currentColor" />
                    </span>
                    Compatible (LECCS)
                  </span>
                  <span className="font-mono text-[11px] text-home-mint">Verified</span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-home-container px-3 py-2">
                  <span className="inline-flex items-center gap-2 font-medium text-home-ink">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-home-orange-tint text-home-orange">
                      <HelpCircle size={11} />
                    </span>
                    Unverified listing
                  </span>
                  <span className="font-mono text-[11px] text-home-orange">Check on site</span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-home-container px-3 py-2">
                  <span className="inline-flex items-center gap-2 font-medium text-home-ink-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-home-elevated text-home-ink-2">
                      <X size={11} />
                    </span>
                    Incompatible plug
                  </span>
                  <span className="font-mono text-[11px] text-home-muted">Filtered</span>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Feature 06 — Personal range intelligence */}
          <Reveal delay={0.12} className="lg:col-span-4">
            <div className="flex h-full flex-col justify-between rounded-[26px] border border-home-hairline bg-home-surface p-6">
              <div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[12px] font-semibold text-home-pink">06</span>
                  <span className="h-px w-6 bg-home-border" aria-hidden="true" />
                  <span className="home-eyebrow text-home-muted">On-device learning</span>
                </div>
                <h3 className="font-display mt-4 text-[21px] font-bold text-home-ink">
                  Personal range intelligence
                </h3>
                <p className="mt-2.5 text-[14.5px] leading-relaxed text-home-ink-2">
                  Log observed arrival charge after your rides to calibrate a private, browser-based
                  Bayesian range model tailored to how you actually ride.
                </p>
              </div>

              <div className="mt-5 rounded-[16px] bg-home-low p-4">
                <div className="flex items-center justify-between text-[11.5px]">
                  <span className="inline-flex items-center gap-1.5 text-home-muted">
                    <Gauge size={13} className="text-home-pink" />
                    Uncertainty narrows over rides
                  </span>
                  <span className="font-mono text-home-lime">Local only</span>
                </div>
                <svg
                  viewBox="0 0 280 76"
                  fill="none"
                  className="mt-2.5 h-auto w-full"
                  role="img"
                  aria-label="Personal range confidence band narrowing with logged rides"
                >
                  {/* Confidence band narrowing */}
                  <path
                    d="M8 14 Q110 24, 272 34 L272 48 Q110 56, 8 68 Z"
                    fill="rgba(139,92,255,0.16)"
                  />
                  <path
                    d="M8 41 Q110 40, 272 41"
                    stroke="#D7FF00"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <circle cx="52" cy="48" r="3.5" fill="#FF3D81" />
                  <circle cx="128" cy="36" r="3.5" fill="#FF3D81" />
                  <circle cx="198" cy="43" r="3.5" fill="#FF3D81" />
                  <circle cx="256" cy="40" r="3.5" fill="#00E6A8" />
                </svg>
                <div className="mt-1 flex justify-between font-mono text-[10.5px] text-home-muted">
                  <span>Ride 1 (prior)</span>
                  <span>Logged rides</span>
                  <span>Calibrated</span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Quiet capability footer strip */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-home-hairline pt-6 text-[13px] text-home-muted">
          <span className="inline-flex items-center gap-2">
            <Compass size={14} className="text-home-cyan" aria-hidden="true" />
            Built on OpenStreetMap, OpenRouteService, OSRM, Photon &amp; Open-Meteo
          </span>
          <span className="inline-flex items-center gap-2">
            <SlidersHorizontal size={14} className="text-home-lime" aria-hidden="true" />
            <Route size={14} className="text-home-mint" aria-hidden="true" />
            Zero account required — runs directly in your browser
          </span>
        </div>
      </div>
    </section>
  );
}
