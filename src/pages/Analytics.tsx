import { Activity, BatteryCharging, Info, Route, TrendingUp, Zap } from "lucide-react";
import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { axisProps, CHART, ChartTip } from "../components/ChartTooltip";
import { ModelLab } from "../components/ml/ModelLab";
import { Select } from "../components/Select";
import { Card, IconCircle, Notice, SampleTag, SectionHeading } from "../components/ui";
import { getTripLogs } from "../data/analytics";
import { VEHICLES } from "../data/vehicles";

export function Analytics() {
  const allLogs = useMemo(() => getTripLogs(), []);
  const [vehicleFilter, setVehicleFilter] = useState<string>("all");

  const logs = useMemo(
    () =>
      vehicleFilter === "all" ? allLogs : allLogs.filter((l) => l.vehicleId === vehicleFilter),
    [allLogs, vehicleFilter],
  );

  const totalKm = useMemo(() => logs.reduce((a, x) => a + x.distanceKm, 0), [logs]);
  const totalEnergy = useMemo(() => logs.reduce((a, x) => a + x.actualEnergyKwh, 0), [logs]);
  const avgWhKm = (totalEnergy * 1000) / Math.max(1, totalKm);
  const avgAccuracy = useMemo(() => {
    if (!logs.length) return 0;
    const err =
      logs.reduce(
        (a, x) => a + Math.abs(x.actualEnergyKwh - x.estEnergyKwh) / Math.max(0.01, x.estEnergyKwh),
        0,
      ) / logs.length;
    return Math.max(0, (1 - err) * 100);
  }, [logs]);

  const recentTrips = useMemo(
    () =>
      logs
        .slice(0, 10)
        .reverse()
        .map((x) => ({
          trip: x.label.replace(" → ", "→"),
          distance: Math.round(x.distanceKm),
          estEnergy: +x.estEnergyKwh.toFixed(2),
          actualEnergy: +x.actualEnergyKwh.toFixed(2),
        })),
    [logs],
  );

  const byScooter = useMemo(() => {
    return VEHICLES.map((v) => {
      const subset = allLogs.filter((l) => l.vehicleId === v.id);
      const estAvg = subset.length
        ? subset.reduce((a, x) => a + x.estRangeKm, 0) / subset.length
        : v.practicalRangeKm;
      const actAvg = subset.length
        ? subset.reduce((a, x) => a + x.actualRangeKm, 0) / subset.length
        : v.practicalRangeKm;
      return {
        name: v.name.replace("Ather ", "A. ").replace("Bajaj ", "B. "),
        fullName: v.name,
        estRange: Math.round(estAvg),
        actualRange: Math.round(actAvg),
      };
    });
  }, [allLogs]);

  return (
    <div className="mx-auto max-w-[1280px] space-y-14 px-5 py-10 sm:px-6 lg:py-16">
      {/* Header & Synthetic Data Disclosure */}
      <section>
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <SectionHeading
            eyebrow="Mobility intelligence"
            title="Understand range, energy & riding accuracy."
            sub="Explore illustrative sample trip analytics and calibrate your personal on-device machine-learning range model."
          />
          <div className="flex flex-wrap items-center gap-3">
            <SampleTag
              label="Synthetic sample dataset"
              text="The overview charts below use generated demonstration records, not your personal riding history."
            />
            <Select
              label="Filter sample trips by scooter"
              value={vehicleFilter}
              onChange={setVehicleFilter}
              className="w-48"
              options={[
                { value: "all", label: "All scooters" },
                ...VEHICLES.map((v) => ({ value: v.id, label: v.name })),
              ]}
            />
          </div>
        </div>

        {/* Overview Metrics */}
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <MetricCard
            icon={<Route size={19} />}
            tone="primary"
            label="Sample trips"
            value={String(logs.length)}
            sub={vehicleFilter === "all" ? "Across 5 scooter models" : "Filtered scooter"}
          />
          <MetricCard
            icon={<TrendingUp size={19} />}
            tone="secondary"
            label="Total distance"
            value={`${Math.round(totalKm).toLocaleString()} km`}
            sub="Simulated corridors"
          />
          <MetricCard
            icon={<Zap size={19} />}
            tone="tertiary"
            label="Average energy"
            value={`${Math.round(avgWhKm)} Wh/km`}
            sub={`${totalEnergy.toFixed(1)} kWh total`}
          />
          <MetricCard
            icon={<BatteryCharging size={19} />}
            tone="warm"
            label="Estimate alignment"
            value={`${avgAccuracy.toFixed(1)}%`}
            sub="Sample model vs actual"
          />
        </div>

        {/* Charts Grid */}
        <div className="mt-6 grid gap-5 lg:grid-cols-12">
          <Card variant="expressive" className="min-w-0 p-5 sm:p-6 lg:col-span-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Activity size={17} className="text-primary" aria-hidden="true" />
                  <h2 className="type-title-lg text-ink">Estimated vs actual trip energy</h2>
                </div>
                <p className="mt-1 text-[12.5px] text-ink-2">
                  Last 10 sample trips · kilowatt-hours (kWh) consumed
                </p>
              </div>
              <div className="flex gap-3 text-[12px] font-medium text-ink-2">
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-primary" /> Estimated
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-secondary" /> Observed (sample)
                </span>
              </div>
            </div>

            <div className="mt-5 h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={recentTrips} margin={{ top: 8, right: 8, bottom: 48, left: -12 }}>
                  <CartesianGrid stroke={CHART.grid} vertical={false} />
                  <XAxis
                    dataKey="trip"
                    angle={-28}
                    textAnchor="end"
                    interval={0}
                    height={62}
                    tick={{ fill: "#545568", fontSize: 10.5 }}
                    tickLine={false}
                    axisLine={{ stroke: "#E3E3EF" }}
                  />
                  <YAxis unit=" kWh" {...axisProps} />
                  <Tooltip
                    content={({ active, payload, label }) =>
                      active && payload?.length ? (
                        <ChartTip
                          title={label}
                          rows={[
                            {
                              label: "Estimated",
                              value: `${payload[0].value} kWh`,
                              color: CHART.primary,
                            },
                            {
                              label: "Observed (sample)",
                              value: `${payload[1]?.value ?? "—"} kWh`,
                              color: CHART.secondary,
                            },
                          ]}
                        />
                      ) : null
                    }
                  />
                  <Bar
                    dataKey="estEnergy"
                    name="Estimated (kWh)"
                    fill={CHART.primary}
                    radius={[6, 6, 0, 0]}
                    maxBarSize={22}
                  />
                  <Bar
                    dataKey="actualEnergy"
                    name="Observed (kWh)"
                    fill={CHART.secondary}
                    radius={[6, 6, 0, 0]}
                    maxBarSize={22}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card variant="expressive" className="min-w-0 p-5 sm:p-6 lg:col-span-5">
            <div>
              <h2 className="type-title-lg text-ink">Range consistency by scooter</h2>
              <p className="mt-1 text-[12.5px] text-ink-2">
                Mean estimated vs sample observed full-pack range (km)
              </p>
            </div>

            <div className="mt-5 h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byScooter} margin={{ top: 8, right: 8, bottom: 24, left: -14 }}>
                  <CartesianGrid stroke={CHART.grid} vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: "#545568", fontSize: 11 }}
                    tickLine={false}
                    axisLine={{ stroke: "#E3E3EF" }}
                  />
                  <YAxis unit=" km" {...axisProps} />
                  <Tooltip
                    content={({ active, payload }) =>
                      active && payload?.length ? (
                        <ChartTip
                          title={payload[0].payload.fullName}
                          rows={[
                            {
                              label: "Estimated",
                              value: `${payload[0].value} km`,
                              color: CHART.primary,
                            },
                            {
                              label: "Observed (sample)",
                              value: `${payload[1]?.value ?? "—"} km`,
                              color: CHART.secondary,
                            },
                          ]}
                        />
                      ) : null
                    }
                  />
                  <Bar
                    dataKey="estRange"
                    name="Estimated (km)"
                    fill={CHART.primary}
                    radius={[6, 6, 0, 0]}
                    maxBarSize={20}
                  />
                  <Bar
                    dataKey="actualRange"
                    name="Observed (km)"
                    fill={CHART.secondary}
                    radius={[6, 6, 0, 0]}
                    maxBarSize={20}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        <Notice
          className="mt-5"
          tone="neutral"
          icon={<Info size={17} />}
          title="Sample dataset disclosure"
        >
          The overview metrics and charts above are synthetic demonstration examples generated from
          simulated routes. They do not represent personal ride history, live scooter telemetry or
          verified manufacturer performance.
        </Notice>
      </section>

      {/* Personal On-Device ML Model Lab */}
      <div className="border-t border-outline-variant pt-12">
        <ModelLab />
      </div>
    </div>
  );
}

function MetricCard({
  icon,
  tone,
  label,
  value,
  sub,
}: {
  icon: React.ReactNode;
  tone: "primary" | "secondary" | "tertiary" | "warm";
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12.5px] font-semibold text-ink-2">{label}</span>
        <IconCircle tone={tone} shape="rounded" size={34}>
          {icon}
        </IconCircle>
      </div>
      <div className="num font-display mt-3 text-[26px] leading-none font-extrabold tracking-tight text-ink sm:text-[30px]">
        {value}
      </div>
      <div className="mt-1.5 truncate text-[12px] text-muted">{sub}</div>
    </Card>
  );
}
