import type { ReactNode } from "react";

export function ChartTip({
  title,
  rows,
}: {
  title?: ReactNode;
  rows: { label: string; value: ReactNode; color?: string }[];
}) {
  return (
    <div className="min-w-40 rounded-2xl border border-outline-variant bg-surface px-3.5 py-2.5 shadow-elev-3">
      {title && <div className="mb-1.5 text-[11.5px] font-semibold text-muted">{title}</div>}
      <div className="space-y-1">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center justify-between gap-4 text-[12.5px]">
            <span className="flex items-center gap-1.5 text-ink-2">
              {r.color && (
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: r.color }} />
              )}
              {r.label}
            </span>
            <span className="num font-semibold text-ink">{r.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export const CHART = {
  primary: "#4F46D8",
  secondary: "#007F86",
  tertiary: "#DB624B",
  warm: "#E88B14",
  success: "#1B8A5A",
  error: "#CF2E3D",
  neutral: "#9D9EB2",
  grid: "#E8E8F2",
};

export const axisProps = {
  stroke: "#C6C6D9",
  tick: { fill: "#545568", fontSize: 11.5, fontFamily: "Inter, sans-serif" },
  tickLine: false,
  axisLine: { stroke: "#E3E3EF" },
} as const;
