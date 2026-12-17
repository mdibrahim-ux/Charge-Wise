import { ArrowRight, BatteryCharging, Zap } from "lucide-react";
import { navigate } from "../../lib/router";
import { HomeButton, Reveal } from "./HomeMotion";

export function HomeFinalCTA() {
  return (
    <section
      aria-labelledby="final-cta-heading"
      className="bg-home-canvas pt-4 pb-20 lg:pt-8 lg:pb-28"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-[30px] border border-home-border bg-home-surface p-7 sm:p-10 lg:p-14">
            {/* Subtle architectural route-line graphic in the background (non-distracting, flat) */}
            <svg
              viewBox="0 0 900 220"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute right-0 bottom-0 hidden h-[200px] w-[560px] opacity-30 lg:block"
            >
              <path
                d="M40 180 C160 180, 210 70, 360 95 C490 116, 560 40, 860 56"
                stroke="#3D3D3D"
                strokeWidth="12"
                strokeLinecap="round"
              />
              <path
                d="M40 180 C160 180, 210 70, 360 95 C490 116, 560 40, 860 56"
                stroke="#D7FF00"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <circle cx="360" cy="95" r="8" fill="#00E6A8" />
              <circle cx="860" cy="56" r="8" fill="#FF3D81" />
            </svg>

            <div className="relative z-10 grid items-end gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full bg-home-container px-3.5 py-1.5 font-mono text-[11.5px] font-semibold text-home-lime">
                  <Zap size={13} aria-hidden="true" />
                  <span>Ready to ride</span>
                </div>

                <h2
                  id="final-cta-heading"
                  className="home-hero-title mt-5 max-w-2xl text-balance text-home-ink"
                >
                  The next journey starts with a better plan
                  <span className="text-home-lime">.</span>
                </h2>

                <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-home-ink-2">
                  Choose your scooter, enter your battery level and discover a smarter way to reach
                  your destination.
                </p>
              </div>

              <div className="flex flex-col gap-4 lg:col-span-5 lg:items-end">
                {/* Compact battery confidence pill */}
                <div className="inline-flex items-center gap-2.5 self-start rounded-2xl bg-home-low px-4 py-2.5 text-[13px] text-home-ink-2 lg:self-end">
                  <BatteryCharging size={16} className="text-home-lime" aria-hidden="true" />
                  <span>Free · No sign-up · Real Bengaluru road routing</span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <HomeButton variant="primary" size="lg" onClick={() => navigate("plan")}>
                    <span>Plan your next ride</span>
                    <ArrowRight size={17} strokeWidth={2.5} aria-hidden="true" />
                  </HomeButton>
                  <HomeButton variant="secondary" size="lg" onClick={() => navigate("vehicles")}>
                    <span>Compare scooters</span>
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
