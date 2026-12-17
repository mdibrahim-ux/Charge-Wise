import { ArrowRight, BarChart3, Cpu, Info } from "lucide-react";
import { useMemo } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { getTripLogs } from "../../data/analytics";
import { navigate } from "../../lib/router";
import { HomeButton, Reveal } from "./HomeMotion";

export function HomeAnalyticsSection() {
  const { chartData, avgWhKm, avgPracticalKm } = useMemo(() => {
    const logs = getTripLogs().slice(0, 10).reverse();
    const data = logs.map((l, idx) => ({
      ride: `R${idx + 1}`,
      route: l.label,
      estimatedKm: Math.round(l.estRangeKm),
      observedKm: Math.round(l.actualRangeKm),
      whPerKm: Math.round(l.whPerKm),
    }));
    const whAvg = Math.round(logs.reduce((s, l) => s + l.whPerKm, 0) / Math.max(1, logs.length));
    const rangeAvg = Math.round(
      logs.reduce((s, l) => s + l.actualRangeKm, 0) / Math.max(1, logs.length),
    );
    return { chartData: data, avgWhKm: whAvg, avgPracticalKm: rangeAvg };
  }, []);

  return (
    <section aria-labelledby="analytics-section-heading" className="bg-home-canvas py-20 lg:py-28">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left data visualization stage */}
          <Reveal className="order-2 lg:order-1 lg:col-span-7">
            <div className="rounded-[26px] border border-home-hairline bg-home-surface p-5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-home-hairline pb-4">
                <div>
                  <div className="flex items-center gap-2 text-[13px] font-bold text-home-ink">
                    <BarChart3 size={16} className="text-home-lime" aria-hidden="true" />
                    <span>Estimated vs observed practical range</span>
                  </div>
                  <div className="mt-0.5 text-[12px] text-home-muted">
                    Illustrative sample rides from ChargeWise’s range model
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-home-container px-3 py-1 font-mono text-[11px] font-medium text-home-ink-2">
                  <Info size={12} className="text-home-cyan" aria-hidden="true" />
                  Sample data
                </span>
              </div>

              <div className="mt-5 h-[250px] w-full sm:h-[270px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                    <CartesianGrid stroke="rgba(247,248,255,0.07)" vertical={false} />
                    <XAxis
                      dataKey="ride"
                      tick={{ fill: "#868A9A", fontSize: 11, fontFamily: "Roboto Mono" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      unit=" km"
                      tick={{ fill: "#868A9A", fontSize: 11, fontFamily: "Roboto Mono" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#1E1E1E",
                        border: "1px solid rgba(247,248,255,0.14)",
                        borderRadius: "14px",
                        fontSize: "12px",
                        color: "#F7F8FF",
                      }}
                      labelStyle={{ color: "#B9BCC9", fontFamily: "Roboto Mono", marginBottom: 4 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="estimatedKm"
                      name="Estimated range (km)"
                      stroke="#00C8FF"
                      strokeWidth={2}
                      strokeDasharray="5 4"
                      fill="rgba(0, 200, 255, 0.08)"
                    />
                    <Area
                      type="monotone"
                      dataKey="observedKm"
                      name="Observed range (km)"
                      stroke="#D7FF00"
                      strokeWidth={2.5}
                      fill="rgba(215, 255, 0, 0.14)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-home-hairline pt-4 sm:grid-cols-3">
                <div>
                  <div className="text-[11px] text-home-muted">Sample avg consumption</div>
                  <div className="num mt-0.5 font-mono text-[18px] font-bold text-home-ink">
                    {avgWhKm} Wh/km
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-home-muted">Sample observed range</div>
                  <div className="num mt-0.5 font-mono text-[18px] font-bold text-home-lime">
                    ~{avgPracticalKm} km
                  </div>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <div className="text-[11px] text-home-muted">Model storage</div>
                  <div className="mt-1 inline-flex items-center gap-1.5 font-mono text-[12px] font-semibold text-home-mint">
                    <Cpu size={13} aria-hidden="true" />
                    In-browser Bayesian
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Right editorial copy + CTA */}
          <Reveal delay={0.08} className="order-1 lg:order-2 lg:col-span-5">
            <div className="home-eyebrow text-home-cyan">Analytics &amp; range intelligence</div>
            <h2 id="analytics-section-heading" className="home-section-title mt-3 text-home-ink">
              Your riding data gets more useful over time.
            </h2>
            <p className="mt-4 text-[15.5px] leading-relaxed text-home-ink-2">
              Every rider accelerates, brakes and handles Bengaluru traffic differently. Recording
              your actual arrival battery after trips updates a private, browser-based range model
              so future estimates reflect your own scooter and riding habits.
            </p>
            <p className="mt-3 text-[14px] leading-relaxed text-home-muted">
              No cloud account required—your logged rides stay local to your browser and narrow the
              prediction band automatically as you add observations.
            </p>
            <div className="mt-7">
              <HomeButton variant="primary" size="lg" onClick={() => navigate("analytics")}>
                <span>Explore analytics</span>
                <ArrowRight size={17} strokeWidth={2.5} aria-hidden="true" />
              </HomeButton>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
