import { BatteryCharging, Bike, MapPin, Navigation } from "lucide-react";
import { Reveal } from "./HomeMotion";

const STEPS = [
  {
    n: "01",
    title: "Choose your journey",
    body: "Enter your starting location and destination, search as you type, use live GPS or tap directly on the map.",
    detail: "Live GPS · Search · Map pin",
    icon: <MapPin size={20} strokeWidth={2.2} />,
    accent: "text-home-cyan",
    dot: "bg-home-cyan",
  },
  {
    n: "02",
    title: "Select your scooter",
    body: "Choose your electric two-wheeler from the supported database with real battery capacity and connector profiles.",
    detail: "Ather · Ola · TVS · Bajaj",
    icon: <Bike size={20} strokeWidth={2.2} />,
    accent: "text-home-violet",
    dot: "bg-home-violet",
  },
  {
    n: "03",
    title: "Set your battery",
    body: "Enter your current battery percentage and the minimum safety reserve you want protected on arrival.",
    detail: "Current SoC + Reserve %",
    icon: <BatteryCharging size={20} strokeWidth={2.2} />,
    accent: "text-home-lime",
    dot: "bg-home-lime",
  },
  {
    n: "04",
    title: "Review your ride",
    body: "Inspect road-based route feasibility, estimated arrival charge, suggested stops and Google Maps handoff.",
    detail: "Arrival % · Stops · Handoff",
    icon: <Navigation size={20} strokeWidth={2.2} />,
    accent: "text-home-mint",
    dot: "bg-home-mint",
  },
];

export function HomeHowItWorks() {
  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="border-y border-home-hairline bg-home-low py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl">
          <div className="home-eyebrow text-home-lime">How ChargeWise works</div>
          <h2 id="how-it-works-heading" className="home-section-title mt-3 text-home-ink">
            Four steps between here and there.
          </h2>
        </Reveal>

        {/* Connected progressive journey rail */}
        <div className="relative mt-14">
          {/* Desktop horizontal connecting route rail */}
          <div
            className="pointer-events-none absolute top-[26px] right-10 left-10 hidden h-px bg-home-border lg:block"
            aria-hidden="true"
          />

          <ol className="relative grid gap-8 md:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {STEPS.map((step, idx) => (
              <li key={step.n} className="relative">
                <Reveal delay={idx * 0.06} className="flex h-full flex-col">
                  {/* Connected node row */}
                  <div className="flex items-center gap-3.5">
                    <span
                      className={`relative z-10 flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-2xl border border-home-border bg-home-surface ${step.accent}`}
                      aria-hidden="true"
                    >
                      {step.icon}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className={`h-2 w-2 rounded-full ${step.dot}`} aria-hidden="true" />
                      <span className="font-mono text-[13px] font-bold text-home-ink-2">
                        STEP {step.n}
                      </span>
                    </div>
                  </div>

                  {/* Step copy */}
                  <div className="mt-5 flex flex-1 flex-col border-l border-home-hairline pl-5 lg:border-l-0 lg:pl-0">
                    <h3 className="font-display text-[20px] font-bold tracking-[-0.02em] text-home-ink">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 text-[14.5px] leading-relaxed text-home-ink-2">
                      {step.body}
                    </p>
                    <div className="mt-4 pt-2">
                      <span className="inline-block rounded-lg bg-home-surface px-3 py-1.5 font-mono text-[11.5px] font-medium text-home-muted">
                        {step.detail}
                      </span>
                    </div>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
