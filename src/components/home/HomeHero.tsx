import { ArrowRight, BatteryCharging, Bike, Route, ShieldCheck, Zap } from "lucide-react";
import { motion } from "motion/react";
import { lazy, Suspense, useEffect, useState } from "react";
import { navigate } from "../../lib/router";
import { ChargeWiseSceneFallback } from "../three/ChargeWiseSceneFallback";
import { HOME_EASE, HomeButton } from "./HomeMotion";

const ChargeWiseScene = lazy(() => import("../three/ChargeWiseScene"));

const ATTRIBUTES = [
  {
    icon: <BatteryCharging size={16} strokeWidth={2.2} />,
    label: "Battery-aware planning",
    accent: "text-home-lime",
  },
  {
    icon: <Bike size={16} strokeWidth={2.2} />,
    label: "Vehicle-specific estimates",
    accent: "text-home-cyan",
  },
  {
    icon: <ShieldCheck size={16} strokeWidth={2.2} />,
    label: "Reserve-protected journeys",
    accent: "text-home-mint",
  },
];

export function HomeHero() {
  const [mount3D, setMount3D] = useState(false);

  useEffect(() => {
    // Load WebGL scene cleanly on capable screens without blocking first paint
    const isDesktopOrTablet = window.innerWidth >= 640;
    const lowCores =
      typeof navigator.hardwareConcurrency === "number" && navigator.hardwareConcurrency <= 2;
    if (!isDesktopOrTablet || lowCores) return;

    const id = window.setTimeout(() => setMount3D(true), 60);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <section className="relative overflow-hidden bg-home-canvas pt-8 pb-16 sm:pt-12 sm:pb-20 lg:pt-16 lg:pb-28">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-10">
          {/* Left editorial column */}
          <div className="lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: HOME_EASE }}
              className="inline-flex items-center gap-2 rounded-full border border-home-border bg-home-surface px-3.5 py-1.5"
            >
              <span className="h-2 w-2 rounded-full bg-home-lime" aria-hidden="true" />
              <span className="home-eyebrow text-home-ink-2">
                Electric Two-Wheeler Trip Planner
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.34, delay: 0.05, ease: HOME_EASE }}
              className="home-hero-title mt-6 text-balance text-home-ink"
            >
              Your battery<span className="text-home-lime">.</span>
              <br />
              Your route<span className="text-home-lime">.</span>
              <br />
              Your confidence<span className="text-home-lime">.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.34, delay: 0.1, ease: HOME_EASE }}
              className="mt-6 max-w-[52ch] text-[16.5px] leading-[1.6] text-home-ink-2 sm:text-[17.5px]"
            >
              Plan electric scooter journeys with battery-aware routes, vehicle-specific range
              estimates and charging stops designed around your ride.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, delay: 0.15, ease: HOME_EASE }}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <HomeButton variant="primary" size="lg" onClick={() => navigate("plan")}>
                <span>Plan your journey</span>
                <ArrowRight size={17} strokeWidth={2.5} aria-hidden="true" />
              </HomeButton>
              <HomeButton variant="secondary" size="lg" onClick={() => navigate("vehicles")}>
                <span>Explore electric scooters</span>
              </HomeButton>
            </motion.div>

            {/* Compact genuine product attributes */}
            <motion.ul
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.35, delay: 0.22, ease: HOME_EASE }}
              className="mt-10 grid grid-cols-1 gap-3 border-t border-home-hairline pt-7 sm:grid-cols-3"
            >
              {ATTRIBUTES.map((attr) => (
                <li
                  key={attr.label}
                  className="flex items-center gap-2.5 text-[13.5px] font-medium text-home-ink-2"
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-home-surface ${attr.accent}`}
                    aria-hidden="true"
                  >
                    {attr.icon}
                  </span>
                  <span className="leading-snug">{attr.label}</span>
                </li>
              ))}
            </motion.ul>
          </div>

          {/* Right 3D Journey Stage + grounded ChargeWise product telemetry */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, delay: 0.1, ease: HOME_EASE }}
            className="lg:col-span-6"
          >
            <div className="overflow-hidden rounded-[26px] border border-home-hairline bg-home-surface">
              {/* Top product status bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-home-hairline bg-home-low px-4 py-3 sm:px-5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-home-container text-home-lime">
                    <Route size={15} aria-hidden="true" />
                  </span>
                  <div>
                    <div className="text-[12.5px] font-bold text-home-ink">
                      Indiranagar → Whitefield
                    </div>
                    <div className="font-mono text-[11px] text-home-muted">
                      Ather 450X · 3.7 kWh · 15% reserve
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-home-mint-tint px-3 py-1 font-mono text-[11px] font-semibold text-home-mint">
                  <Zap size={12} aria-hidden="true" />
                  Feasible · Direct
                </span>
              </div>

              {/* 3D Isometric Topographic Journey Canvas */}
              <div className="relative h-[280px] w-full bg-home-surface sm:h-[360px] lg:h-[400px]">
                {mount3D ? (
                  <Suspense fallback={<ChargeWiseSceneFallback className="h-full w-full" />}>
                    <ChargeWiseScene className="h-full w-full" />
                  </Suspense>
                ) : (
                  <ChargeWiseSceneFallback className="h-full w-full" />
                )}

                {/* Grounded corner legend for the 3D scene */}
                <div className="pointer-events-none absolute top-3.5 left-3.5 flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-home-canvas/90 px-2.5 py-1 font-mono text-[10.5px] font-medium text-home-ink-2">
                    <span className="h-2 w-2 rounded-full bg-home-cyan" aria-hidden="true" />
                    Origin
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-home-canvas/90 px-2.5 py-1 font-mono text-[10.5px] font-medium text-home-ink-2">
                    <span className="h-2 w-2 rounded-full bg-home-mint" aria-hidden="true" />
                    Charger
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-home-canvas/90 px-2.5 py-1 font-mono text-[10.5px] font-medium text-home-ink-2">
                    <span className="h-2 w-2 rounded-full bg-home-pink" aria-hidden="true" />
                    Destination
                  </span>
                </div>
              </div>

              {/* Bottom integrated telemetry bar */}
              <div className="grid grid-cols-3 divide-x divide-home-hairline border-t border-home-hairline bg-home-low">
                <div className="px-4 py-3.5 sm:px-5">
                  <div className="text-[11px] font-medium text-home-muted">Start SoC</div>
                  <div className="num mt-0.5 font-mono text-[17px] font-semibold text-home-ink sm:text-[19px]">
                    68%
                  </div>
                </div>
                <div className="px-4 py-3.5 sm:px-5">
                  <div className="text-[11px] font-medium text-home-muted">Est. arrival</div>
                  <div className="num mt-0.5 font-mono text-[17px] font-semibold text-home-lime sm:text-[19px]">
                    50%
                  </div>
                </div>
                <div className="px-4 py-3.5 sm:px-5">
                  <div className="text-[11px] font-medium text-home-muted">Safety reserve</div>
                  <div className="num mt-0.5 font-mono text-[17px] font-semibold text-home-orange sm:text-[19px]">
                    15%
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
