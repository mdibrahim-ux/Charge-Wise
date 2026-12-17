import { ArrowRight, BrainCircuit, Check, CircleAlert, ShieldCheck } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { hrefFor } from "../../lib/router";
import type { JourneyPlan } from "../../live/planner";
import { finalLegWh, planFeatures } from "../../ml/planFeatures";
import { predict } from "../../ml/rangeModel";
import { rides, useRides } from "../../ml/rideStore";
import { useTrip } from "../../state/TripContext";
import { Badge, Button, Card, cx, IconCircle, Notice } from "../ui";

const logged = new Set<number>();

export function RangeForecast({ plan }: { plan: JourneyPlan }) {
  const { toast } = useTrip();
  const { rides: list, model } = useRides();
  const mine = list.filter((r) => !r.demo).length;
  const features = useMemo(() => planFeatures(plan), [plan]);
  const p = predict(model, features);
  const capWh = plan.input.vehicle.capacityKwh * 1000;
  const legWh = finalLegWh(plan);
  const shift = (f: number) => ((f - 1) * legWh * 100) / capWh;
  const feasible = plan.status !== "infeasible";
  const arrive = plan.arrivalSoc - shift(p.factor);
  const arriveLow = plan.arrivalSoc - shift(p.hi);
  const arriveHigh = plan.arrivalSoc - shift(p.lo);
  const reserve = plan.input.reservePct;
  const safe = arriveLow >= reserve;

  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(logged.has(plan.createdAt.getTime()));
  const plannedCharge = plan.stops.reduce((a, s) => a + (s.departSoc - s.arriveSoc), 0);
  const [form, setForm] = useState({
    start: String(plan.input.batteryPct),
    charged: String(Math.round(plannedCharge)),
    arrival: "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof typeof form | "form", string>>>({});

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs: typeof errors = {};
    const num = (k: keyof typeof form, label: string, required = true) => {
      const raw = form[k].trim();
      if (!raw) {
        if (required) errs[k] = `Enter ${label}.`;
        return 0;
      }
      const v = Number(raw);
      if (!Number.isFinite(v) || v < 0 || v > 100)
        errs[k] = `${label[0].toUpperCase()}${label.slice(1)} must be between 0 and 100%.`;
      return v;
    };
    const start = num("start", "your starting battery");
    const charged = num("charged", "the charge added", false);
    const arrival = num("arrival", "your arrival battery");
    const used = start + charged - arrival;
    if (!Object.keys(errs).length) {
      if (used <= 0)
        errs.form =
          "Arrival battery must be lower than your starting battery plus any charge added.";
      else {
        const ratio = ((used / 100) * capWh) / (plan.energyKwh * 1000);
        if (ratio < 0.35 || ratio > 2.8)
          errs.form = `That is ${ratio.toFixed(1)}× the estimated energy for this route. Please double-check the readings.`;
      }
    }
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast("Ride not saved — please fix the highlighted fields.", "error");
      return;
    }
    const ok = rides.add({
      id: `ride-${plan.createdAt.getTime()}`,
      at: Date.now(),
      label: `${plan.input.origin.name} → ${plan.input.destination.name}`,
      vehicleId: plan.input.vehicle.id,
      capacityKwh: plan.input.vehicle.capacityKwh,
      distanceKm: plan.totalKm,
      features,
      predictedWh: plan.energyKwh * 1000,
      actualWh: (used / 100) * capWh,
    });
    logged.add(plan.createdAt.getTime());
    setDone(true);
    setOpen(false);
    toast(
      ok
        ? `Ride saved. Your range model is now trained on ${mine + 1} ride${mine ? "s" : ""}.`
        : "Ride used for this session, but your browser blocked saving it.",
      ok ? "success" : "error",
    );
  };

  return (
    <Card className="p-5" variant="surface">
      <div className="flex items-start gap-3">
        <IconCircle tone="primary" shape="rounded" size={40}>
          <BrainCircuit size={19} />
        </IconCircle>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 id="ml-title" className="font-display text-[15px] font-bold text-ink">
              Personal range forecast
            </h3>
            <Badge tone="primary">On-device ML</Badge>
          </div>
          <p className="mt-1 text-[12.5px] leading-relaxed text-ink-2">
            {mine
              ? `Calibrated on ${mine} of your logged ride${mine > 1 ? "s" : ""}${list.length > mine ? ` + ${list.length - mine} demo` : ""}.`
              : list.length
                ? `Trained on ${list.length} demo rides only — log real rides to personalise it.`
                : "Not trained yet — mirrors the physics estimate with wider uncertainty intervals."}
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <div className="rounded-[18px] bg-surface-container p-3.5">
          <div className="text-[11.5px] font-medium text-muted">Predicted energy</div>
          <div className="num font-display mt-1 text-[20px] leading-none font-bold text-ink">
            {(plan.energyKwh * p.factor).toFixed(2)} kWh
          </div>
          <div className="num mt-1.5 text-[11px] text-ink-2">
            90% range: {(plan.energyKwh * p.lo).toFixed(2)}–{(plan.energyKwh * p.hi).toFixed(2)} kWh
          </div>
        </div>
        <div className="rounded-[18px] bg-surface-container p-3.5">
          <div className="text-[11.5px] font-medium text-muted">Predicted arrival</div>
          <div className="num font-display mt-1 text-[20px] leading-none font-bold text-ink">
            {feasible ? `${Math.round(Math.max(0, arrive))}%` : "—"}
          </div>
          <div className="num mt-1.5 text-[11px] text-ink-2">
            {feasible
              ? `90% range: ${Math.round(Math.max(0, arriveLow))}–${Math.round(Math.min(100, arriveHigh))}%`
              : "Route not feasible"}
          </div>
        </div>
      </div>

      {feasible && (
        <>
          <div className="relative mt-4 h-2.5 rounded-full bg-surface-high" aria-hidden="true">
            <div
              className="absolute inset-y-0 rounded-full bg-primary/25"
              style={{
                left: `${Math.max(0, arriveLow)}%`,
                width: `${Math.max(2, Math.min(100, arriveHigh) - Math.max(0, arriveLow))}%`,
              }}
            />
            <div
              className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-primary shadow-elev-1"
              style={{ left: `${Math.max(0, Math.min(100, arrive))}%` }}
            />
            <div
              className="absolute -top-1 h-4.5 w-0.5 rounded-full bg-warning"
              style={{ left: `${reserve}%` }}
              title={`Reserve ${reserve}%`}
            />
          </div>
          <div className="mt-1.5 flex justify-between text-[11px] font-medium text-muted">
            <span>0%</span>
            <span className="text-on-warning-container">Reserve {reserve}%</span>
            <span>100%</span>
          </div>
          <div
            className={cx(
              "mt-3 flex items-start gap-2 rounded-2xl p-3 text-[12.5px] leading-relaxed",
              safe
                ? "bg-success-container text-on-success-container"
                : "bg-warning-container text-on-warning-container",
            )}
          >
            {safe ? (
              <ShieldCheck size={16} className="mt-0.5 shrink-0" />
            ) : (
              <CircleAlert size={16} className="mt-0.5 shrink-0" />
            )}
            <span>
              {safe
                ? `Even at the pessimistic end of the 90% interval, arrival stays above your ${reserve}% reserve.`
                : `At the pessimistic end of the 90% interval, arrival could dip below your ${reserve}% reserve. Consider extra charge or a higher reserve.`}
            </span>
          </div>
        </>
      )}

      <div className="mt-4 border-t border-outline-variant pt-4">
        {done ? (
          <Notice tone="success" icon={<Check size={16} />} title="Ride logged" role="status">
            Your on-device model has been updated with this ride.
          </Notice>
        ) : open ? (
          <form onSubmit={submit} noValidate className="space-y-3">
            <p className="text-[12.5px] text-ink-2">
              After riding, enter the battery percentages shown on your scooter’s dashboard.
            </p>
            <div className="grid grid-cols-3 gap-2">
              <Field
                id="ride-start"
                label="Start %"
                value={form.start}
                error={errors.start}
                onChange={(v) => setForm((f) => ({ ...f, start: v }))}
              />
              <Field
                id="ride-charged"
                label="Charged %"
                value={form.charged}
                error={errors.charged}
                onChange={(v) => setForm((f) => ({ ...f, charged: v }))}
              />
              <Field
                id="ride-arrival"
                label="Arrival %"
                value={form.arrival}
                error={errors.arrival}
                onChange={(v) => setForm((f) => ({ ...f, arrival: v }))}
                autoFocus
              />
            </div>
            {(errors.start || errors.charged || errors.arrival || errors.form) && (
              <Notice tone="error" icon={<CircleAlert size={16} />} role="alert">
                {errors.form ?? errors.arrival ?? errors.start ?? errors.charged}
              </Notice>
            )}
            <div className="flex gap-2">
              <Button type="submit" size="sm">
                Save ride
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setOpen(false);
                  setErrors({});
                }}
              >
                Cancel
              </Button>
            </div>
          </form>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="tonal" size="sm" onClick={() => setOpen(true)}>
              Log this ride
            </Button>
            <a
              href={hrefFor("analytics")}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[13px] font-semibold text-primary hover:underline"
            >
              Open Model Lab <ArrowRight size={13} aria-hidden="true" />
            </a>
          </div>
        )}
      </div>
    </Card>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  error,
  autoFocus,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  autoFocus?: boolean;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-[11.5px] font-semibold text-ink-2">
        {label}
      </label>
      <input
        id={id}
        inputMode="numeric"
        value={value}
        autoFocus={autoFocus}
        aria-invalid={!!error}
        onChange={(e) => onChange(e.target.value.replace(/[^\d.]/g, "").slice(0, 5))}
        className={cx(
          "num h-10 w-full rounded-[14px] border bg-surface-low px-3 text-[14.5px] font-semibold text-ink outline-none transition-all focus:border-primary focus:bg-surface focus:ring-2 focus:ring-primary/20",
          error ? "border-error bg-error-container/40" : "border-outline-variant",
        )}
      />
    </div>
  );
}
