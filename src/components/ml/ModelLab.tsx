import { BrainCircuit, FlaskConical, RotateCcw, Trash2, X } from "lucide-react";
import { useMemo, useState } from "react";
import {
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import { vehicleById, VEHICLES, whPerKm } from "../../data/vehicles";
import { hrefFor } from "../../lib/router";
import { demoRides, effects, evaluate, predict, type RideFeatures } from "../../ml/rangeModel";
import { rides, useRides } from "../../ml/rideStore";
import { useTrip } from "../../state/TripContext";
import { axisProps, CHART, ChartTip } from "../ChartTooltip";
import { Badge, Button, buttonClass, Card, cx, IconCircle, InfoTip, Notice, Toggle } from "../ui";

export function ModelLab() {
  const { toast } = useTrip();
  const { rides: list, model } = useRides();
  const mine = list.filter((r) => !r.demo).length;
  const demo = list.length - mine;
  const fx = useMemo(() => effects(model), [model]);
  const evalRes = useMemo(() => evaluate(list), [list]);
  const [what, setWhat] = useState<RideFeatures>({
    avgSpeedKmh: 28,
    climbMPerKm: 2,
    tempC: 30,
    rain: false,
    pillion: false,
    peak: true,
  });
  const p = predict(model, what);
  const span = Math.max(15, ...fx.map((e) => Math.max(Math.abs(e.lo), Math.abs(e.hi))));

  const addDemo = () => {
    const ok = rides.add(
      demoRides(
        20,
        VEHICLES.map((v) => ({ id: v.id, capacityKwh: v.capacityKwh, whPerKm: whPerKm(v) })),
      ),
    );
    toast(
      ok
        ? "20 demo rides added. They are labelled and can be removed any time."
        : "Your browser blocked saving rides (private mode or storage full).",
      ok ? "success" : "error",
    );
  };

  const clearDemo = () => {
    rides.clearDemo();
    toast("Demo rides removed. The model now uses only your own logged rides.");
  };

  const reset = () => {
    if (!window.confirm("Delete all logged rides and reset the model? This cannot be undone."))
      return;
    rides.clearAll();
    toast("Model reset. All rides deleted from this browser.");
  };

  return (
    <section aria-labelledby="lab-title" className="scroll-mt-20" id="model">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary-container px-3.5 py-1 text-[12.5px] font-semibold text-on-primary-container">
            <BrainCircuit size={14} className="text-primary" aria-hidden="true" /> On-device
            personal range model
          </div>
          <h2 id="lab-title" className="type-headline-lg mt-3 text-ink">
            Bayesian range calibration that adapts to your riding.
          </h2>
          <p className="type-body-md mt-2.5 text-ink-2">
            Trained locally in your browser via Bayesian linear regression. It compares each logged
            ride against the baseline physics model, learns how speed, climb, temperature, rain,
            pillion load and peak traffic affect your energy use, and reports 90% credible
            intervals. Your rides never leave this device.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="tonal" size="sm" onClick={addDemo}>
            <FlaskConical size={14} aria-hidden="true" /> Add 20 demo rides
          </Button>
          {demo > 0 && (
            <Button variant="ghost" size="sm" onClick={clearDemo}>
              <X size={14} aria-hidden="true" /> Remove demo rides
            </Button>
          )}
          {list.length > 0 && (
            <Button variant="danger" size="sm" onClick={reset}>
              <RotateCcw size={14} aria-hidden="true" /> Reset model
            </Button>
          )}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi
          label="Logged rides"
          value={String(mine)}
          sub={demo ? `+ ${demo} labelled demo rides` : "from the trip planner"}
        />
        <Kpi
          label="Physics-only MAE"
          value={evalRes ? `${evalRes.physicsErrPct.toFixed(1)}%` : "—"}
          sub="Leave-one-out error"
          tip="Each ride is predicted by a model trained without seeing that ride."
        />
        <Kpi
          label="Calibrated ML MAE"
          value={evalRes ? `${evalRes.mlErrPct.toFixed(1)}%` : "—"}
          sub={evalRes ? "Out-of-sample error" : "Requires 3+ rides"}
          tone={evalRes && evalRes.mlErrPct < evalRes.physicsErrPct ? "secondary" : undefined}
        />
        <Kpi
          label="Error reduction"
          value={
            evalRes
              ? `${Math.max(0, evalRes.physicsErrPct - evalRes.mlErrPct).toFixed(1)} pts`
              : "—"
          }
          sub="Lower error is better"
          tone={evalRes && evalRes.mlErrPct < evalRes.physicsErrPct ? "secondary" : undefined}
        />
      </div>

      {list.length === 0 && (
        <Notice
          className="mt-5"
          tone="primary"
          icon={<BrainCircuit size={18} />}
          title="Model not trained yet"
          action={
            <>
              <a href={hrefFor("plan")} className={buttonClass("primary", "sm")}>
                Plan a trip
              </a>
              <Button variant="outlined" size="sm" onClick={addDemo}>
                Try with 20 demo rides
              </Button>
            </>
          }
        >
          Plan a trip, complete the ride, then choose <strong>Log this ride</strong> in the results
          panel. Until at least 3 rides are logged, predictions mirror the physics model with wide
          uncertainty bounds.
        </Notice>
      )}

      <div className="mt-5 grid gap-5 lg:grid-cols-12">
        <Card className="min-w-0 p-5 md:p-6 lg:col-span-7">
          <div className="flex items-center gap-1.5 font-display text-[16px] font-bold text-ink">
            Learned factor weights
            <InfoTip text="Each bar shows the learned percentage change in energy consumption relative to the physics baseline. Thin bands show the 90% credible interval — wide bands indicate higher uncertainty." />
          </div>
          <div className="mt-0.5 text-[12.5px] text-ink-2">
            Estimated energy shift vs baseline physics model
          </div>

          <ul className="mt-5 space-y-4">
            {fx.map((e) => (
              <li
                key={e.key}
                className="grid grid-cols-[minmax(0,7.5rem)_1fr_3.75rem] items-center gap-3 text-[13px]"
              >
                <span className="truncate font-medium text-ink" title={e.detail}>
                  {e.label}
                </span>
                <div className="relative h-5">
                  <div className="absolute top-1/2 h-px w-full -translate-y-1/2 bg-outline-variant" />
                  <div className="absolute top-0 bottom-0 left-1/2 w-px bg-outline" />
                  <div
                    className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-primary/22"
                    style={{
                      left: `${50 + (e.lo / span) * 50}%`,
                      width: `${((e.hi - e.lo) / span) * 50}%`,
                    }}
                  />
                  <div
                    className={cx(
                      "absolute top-1/2 h-2.5 -translate-y-1/2 rounded-full",
                      e.pct >= 0 ? "bg-tertiary" : "bg-secondary",
                    )}
                    style={
                      e.pct >= 0
                        ? { left: "50%", width: `${Math.max(0.8, (e.pct / span) * 50)}%` }
                        : { right: "50%", width: `${Math.max(0.8, (-e.pct / span) * 50)}%` }
                    }
                  />
                </div>
                <span
                  className={cx(
                    "num text-right font-semibold",
                    Math.abs(e.pct) < 0.5
                      ? "text-muted"
                      : e.pct > 0
                        ? "text-on-tertiary-container"
                        : "text-on-secondary-container",
                  )}
                >
                  {e.pct > 0 ? "+" : ""}
                  {e.pct.toFixed(1)}%
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex justify-between text-[11.5px] font-medium text-muted">
            <span>Uses less energy</span>
            <span>Uses more energy</span>
          </div>
        </Card>

        <Card className="min-w-0 p-5 md:p-6 lg:col-span-5">
          <div className="font-display text-[16px] font-bold text-ink">
            Interactive what-if forecast
          </div>
          <div className="mt-0.5 text-[12.5px] text-ink-2">
            Inspect how the trained model adjusts a physics estimate
          </div>

          <div className="mt-5 space-y-4">
            <Slider
              label="Average speed"
              unit="km/h"
              min={10}
              max={60}
              value={what.avgSpeedKmh}
              onChange={(v) => setWhat((w) => ({ ...w, avgSpeedKmh: v }))}
            />
            <Slider
              label="Elevation climb"
              unit="m/km"
              min={0}
              max={10}
              step={0.5}
              value={what.climbMPerKm}
              onChange={(v) => setWhat((w) => ({ ...w, climbMPerKm: v }))}
            />
            <Slider
              label="Ambient temperature"
              unit="°C"
              min={15}
              max={40}
              value={what.tempC}
              onChange={(v) => setWhat((w) => ({ ...w, tempC: v }))}
            />

            <div className="grid grid-cols-3 gap-2 text-[12.5px]">
              {(
                [
                  ["rain", "Rain"],
                  ["pillion", "Pillion"],
                  ["peak", "Peak traffic"],
                ] as const
              ).map(([k, label]) => (
                <div
                  key={k}
                  className="flex flex-col items-start gap-2 rounded-[18px] bg-surface-container p-3"
                >
                  <span className="font-semibold text-ink">{label}</span>
                  <Toggle
                    checked={what[k]}
                    onChange={(v) => setWhat((w) => ({ ...w, [k]: v }))}
                    label={label}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 rounded-[20px] bg-primary-container p-4">
            <div className="text-[12px] font-semibold text-on-primary-container">
              Predicted energy adjustment vs physics
            </div>
            <div className="num font-display mt-1 text-[30px] leading-none font-extrabold tracking-tight text-ink">
              {p.factor >= 1 ? "+" : ""}
              {((p.factor - 1) * 100).toFixed(1)}%
            </div>
            <div className="num mt-1.5 text-[12px] font-medium text-on-primary-container/85">
              90% credible interval: {((p.lo - 1) * 100).toFixed(0)}% to {p.hi >= 1 ? "+" : ""}
              {((p.hi - 1) * 100).toFixed(0)}%
            </div>
          </div>
        </Card>

        {evalRes && (
          <Card className="min-w-0 p-5 md:p-6 lg:col-span-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="font-display text-[16px] font-bold text-ink">
                  Predicted vs observed consumption
                </div>
                <div className="mt-0.5 text-[12.5px] text-ink-2">
                  Wh/km per ride · leave-one-out validation · points near the diagonal are more
                  accurate
                </div>
              </div>
              <div className="flex gap-3 text-[12px] font-medium text-ink-2">
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-outline" /> Physics
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-primary" /> Calibrated ML
                </span>
              </div>
            </div>
            <div className="mt-4 h-[265px]">
              <ResponsiveContainer>
                <ScatterChart margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid stroke={CHART.grid} />
                  <XAxis
                    type="number"
                    dataKey="x"
                    name="Predicted"
                    domain={["dataMin - 3", "dataMax + 3"]}
                    tickFormatter={(v) => `${Math.round(v)}`}
                    {...axisProps}
                  />
                  <YAxis
                    type="number"
                    dataKey="y"
                    name="Observed"
                    domain={["dataMin - 3", "dataMax + 3"]}
                    tickFormatter={(v) => `${Math.round(v)}`}
                    {...axisProps}
                  />
                  <ZAxis range={[44, 44]} />
                  <ReferenceLine
                    segment={[
                      { x: 15, y: 15 },
                      { x: 60, y: 60 },
                    ]}
                    stroke="#1D1D2B"
                    strokeOpacity={0.28}
                    strokeDasharray="4 4"
                    ifOverflow="hidden"
                  />
                  <Tooltip
                    content={({ active, payload }) =>
                      active && payload?.length ? (
                        <ChartTip
                          rows={[
                            {
                              label: "Predicted",
                              value: `${(payload[0].payload.x as number).toFixed(1)} Wh/km`,
                              color: CHART.primary,
                            },
                            {
                              label: "Observed",
                              value: `${(payload[0].payload.y as number).toFixed(1)} Wh/km`,
                              color: CHART.secondary,
                            },
                          ]}
                        />
                      ) : null
                    }
                  />
                  <Scatter
                    data={evalRes.points.map((q) => ({ x: q.predictedWhKm, y: q.actualWhKm }))}
                    fill={CHART.neutral}
                  />
                  <Scatter
                    data={evalRes.points.map((q) => ({ x: q.mlWhKm, y: q.actualWhKm }))}
                    fill={CHART.primary}
                  />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </Card>
        )}

        {list.length > 0 && (
          <Card
            className={cx("min-w-0 overflow-hidden", evalRes ? "lg:col-span-5" : "lg:col-span-12")}
          >
            <div className="flex items-center justify-between px-5 pt-5 pb-3">
              <div className="font-display text-[16px] font-bold text-ink">Training dataset</div>
              <span className="num text-[12px] font-semibold text-muted">{list.length} rides</span>
            </div>
            <ul className="max-h-[305px] divide-y divide-outline-variant/70 overflow-y-auto border-t border-outline-variant scrollbar-thin">
              {list.slice(0, 40).map((r) => {
                const diff = (r.actualWh / r.predictedWh - 1) * 100;
                return (
                  <li key={r.id} className="flex items-center gap-3 px-5 py-2.5">
                    <IconCircle tone={r.demo ? "neutral" : "primary"} size={32}>
                      <BrainCircuit size={14} />
                    </IconCircle>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-[13px] font-semibold text-ink">
                          {r.label}
                        </span>
                        {r.demo && (
                          <Badge tone="warning" className="!px-1.5 !py-0 !text-[10px]">
                            Demo
                          </Badge>
                        )}
                      </div>
                      <div className="num text-[11.5px] text-muted">
                        {vehicleById(r.vehicleId).name} · {r.distanceKm.toFixed(1)} km ·{" "}
                        {new Date(r.at).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                        })}
                      </div>
                    </div>
                    <span
                      className={cx(
                        "num text-[12px] font-bold",
                        diff > 0 ? "text-on-warning-container" : "text-on-success-container",
                      )}
                    >
                      {diff > 0 ? "+" : ""}
                      {diff.toFixed(0)}%
                    </span>
                    <button
                      type="button"
                      aria-label={`Delete ride ${r.label}`}
                      onClick={() => {
                        rides.remove(r.id);
                        toast("Ride deleted and model retrained");
                      }}
                      className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-error-container hover:text-on-error-container"
                    >
                      <Trash2 size={14} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </Card>
        )}
      </div>
    </section>
  );
}

function Kpi({
  label,
  value,
  sub,
  tip,
  tone,
}: {
  label: string;
  value: string;
  sub: string;
  tip?: string;
  tone?: "secondary";
}) {
  return (
    <Card className="min-w-0 p-4 md:p-5">
      <div className="flex items-center gap-1 text-[12px] font-semibold text-muted">
        <span>{label}</span> {tip && <InfoTip text={tip} />}
      </div>
      <div
        className={cx(
          "num font-display mt-2 text-[28px] leading-none font-extrabold tracking-tight",
          tone === "secondary" ? "text-secondary" : "text-ink",
        )}
      >
        {value}
      </div>
      <div className="mt-1.5 truncate text-[12px] text-ink-2">{sub}</div>
    </Card>
  );
}

function Slider({
  label,
  unit,
  min,
  max,
  step = 1,
  value,
  onChange,
}: {
  label: string;
  unit: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="flex justify-between text-[13px]">
        <span className="font-medium text-ink">{label}</span>
        <span className="num font-bold text-primary">
          {value} {unit}
        </span>
      </div>
      <div className="relative mt-1">
        <div className="pointer-events-none absolute top-1/2 right-0 left-0 h-1.5 -translate-y-1/2 rounded-full bg-surface-high">
          <div
            className="h-full rounded-full bg-primary"
            style={{ width: `${((value - min) / (max - min)) * 100}%` }}
          />
        </div>
        <input
          aria-label={label}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(+e.target.value)}
          className="range-slider relative"
        />
      </div>
    </div>
  );
}
