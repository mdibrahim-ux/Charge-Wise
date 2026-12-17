import { socColor, socInk } from "../lib/format";
import { cx } from "./ui";

/** Material 3 Expressive battery level indicator with optional safety-reserve threshold marker. */
export function BatteryCells({
  soc,
  reservePct,
  className,
}: {
  soc: number;
  reservePct?: number;
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, soc));
  const fill = socColor(pct);
  return (
    <div className={cx("flex items-center gap-1", className)} aria-hidden="true">
      <div className="relative h-full flex-1 overflow-hidden rounded-[12px] border border-outline-variant bg-surface-container p-1">
        <div
          className="h-full rounded-[8px] transition-all duration-300"
          style={{ width: `${pct}%`, background: fill }}
        />
        {reservePct !== undefined && (
          <div
            className="pointer-events-none absolute top-1 bottom-1 w-0.5 rounded-full bg-warning"
            style={{ left: `${reservePct}%` }}
          />
        )}
      </div>
      <div className="h-3.5 w-1 rounded-r-full bg-outline" />
    </div>
  );
}

export function BatteryPill({ soc, className }: { soc: number; className?: string }) {
  return (
    <span
      className={cx(
        "num inline-flex items-center gap-1.5 rounded-full bg-surface-container px-2.5 py-0.5 text-[12px] font-semibold",
        className,
      )}
      style={{ color: socInk(soc) }}
    >
      <span className="h-2 w-2 rounded-full" style={{ background: socColor(soc) }} />
      {Math.round(soc)}%
    </span>
  );
}

export function SocRing({
  soc,
  size = 60,
  stroke = 5.5,
  label,
}: {
  soc: number;
  size?: number;
  stroke?: number;
  label?: string;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, soc));
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--cw-surface-high)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={socColor(clamped)}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${(clamped / 100) * c} ${c}`}
          className="transition-all duration-500"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="num text-[13.5px] font-bold text-ink">{Math.round(clamped)}%</span>
        {label && <span className="text-[9px] font-semibold text-muted">{label}</span>}
      </div>
    </div>
  );
}
