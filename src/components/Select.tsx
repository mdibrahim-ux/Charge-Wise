import { ChevronDown } from "lucide-react";
import { cx } from "./ui";

export function Select<T extends string>({
  value,
  onChange,
  options,
  label,
  className,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
  label: string;
  className?: string;
}) {
  return (
    <label className={cx("relative inline-flex min-w-0 items-center", className)}>
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="h-10 w-full min-w-0 cursor-pointer appearance-none truncate rounded-full border border-outline-variant bg-surface pr-9 pl-4 text-[13.5px] font-semibold text-ink transition-colors outline-none hover:border-outline hover:bg-surface-low focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown size={15} className="pointer-events-none absolute right-3.5 text-muted" />
    </label>
  );
}
