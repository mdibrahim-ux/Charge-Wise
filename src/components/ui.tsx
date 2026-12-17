import { Info, Loader2 } from "lucide-react";
import { useId, useState, type ButtonHTMLAttributes, type ReactNode } from "react";

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "tonal"
  | "outlined"
  | "ghost"
  | "text"
  | "dark"
  | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export function buttonClass(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string,
) {
  return cx(
    "motion-tactile group inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap select-none disabled:pointer-events-none disabled:opacity-45",
    size === "sm" && "h-9 px-4 text-[13px]",
    size === "md" && "h-11 px-5 text-[14.5px]",
    size === "lg" && "h-12 px-7 text-[15.5px]",
    variant === "primary" &&
      "bg-primary text-on-primary shadow-elev-1 hover:bg-primary-hover active:bg-primary-active",
    variant === "secondary" &&
      "bg-secondary text-on-secondary shadow-elev-1 hover:bg-secondary-hover",
    variant === "tonal" &&
      "bg-primary-container text-on-primary-container hover:bg-primary-container-hover",
    variant === "outlined" &&
      "border border-outline bg-surface text-ink hover:border-primary hover:bg-primary-tint hover:text-primary",
    variant === "ghost" && "bg-surface-container text-ink hover:bg-surface-high",
    variant === "text" && "bg-transparent text-primary hover:bg-primary-tint",
    variant === "dark" && "bg-inverse-surface text-inverse-text hover:bg-ink",
    variant === "danger" && "bg-error-container text-on-error-container hover:bg-[#ffd2d7]",
    className,
  );
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  className,
  children,
  type = "button",
  ...rest
}: BtnProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
      className={buttonClass(variant, size, className)}
    >
      {loading && <Loader2 size={size === "sm" ? 14 : 16} className="animate-spin" />}
      {children}
    </button>
  );
}

export type CardVariant = "surface" | "elevated" | "tonal" | "outlined" | "expressive";

export function Card({
  variant = "surface",
  className,
  children,
}: {
  variant?: CardVariant;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cx(
        variant === "expressive" ? "rounded-[28px]" : "rounded-[24px]",
        variant === "surface" && "border border-outline-variant/80 bg-surface shadow-elev-1",
        variant === "elevated" && "border border-outline-variant/60 bg-surface shadow-elev-2",
        variant === "tonal" && "bg-surface-container",
        variant === "outlined" && "border border-outline-variant bg-surface",
        variant === "expressive" && "border border-outline-variant/80 bg-surface shadow-elev-1",
        className,
      )}
    >
      {children}
    </div>
  );
}

export type Tone =
  | "neutral"
  | "primary"
  | "secondary"
  | "tertiary"
  | "warm"
  | "success"
  | "warning"
  | "error";

const TONE_SOFT: Record<Tone, string> = {
  neutral: "bg-surface-container text-ink-2",
  primary: "bg-primary-container text-on-primary-container",
  secondary: "bg-secondary-container text-on-secondary-container",
  tertiary: "bg-tertiary-container text-on-tertiary-container",
  warm: "bg-warm-container text-on-warm-container",
  success: "bg-success-container text-on-success-container",
  warning: "bg-warning-container text-on-warning-container",
  error: "bg-error-container text-on-error-container",
};

const TONE_SOLID: Record<Tone, string> = {
  neutral: "bg-inverse-surface text-inverse-text",
  primary: "bg-primary text-on-primary",
  secondary: "bg-secondary text-on-secondary",
  tertiary: "bg-tertiary text-on-tertiary",
  warm: "bg-warm text-on-warm-container",
  success: "bg-success text-white",
  warning: "bg-warning text-white",
  error: "bg-error text-white",
};

export function Badge({
  tone = "neutral",
  children,
  className,
}: {
  tone?: Tone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold whitespace-nowrap",
        TONE_SOFT[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function IconCircle({
  children,
  tone = "primary",
  size = 40,
  solid,
  shape = "circle",
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  size?: number;
  solid?: boolean;
  shape?: "circle" | "rounded";
  className?: string;
}) {
  return (
    <span
      className={cx(
        "inline-flex shrink-0 items-center justify-center",
        shape === "circle" ? "rounded-full" : "rounded-[14px]",
        solid ? TONE_SOLID[tone] : TONE_SOFT[tone],
        className,
      )}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {children}
    </span>
  );
}

export function SampleTag({
  className,
  label = "Sample data",
  text,
}: {
  className?: string;
  label?: string;
  text?: string;
}) {
  return (
    <Tip
      text={
        text ?? "Illustrative sample data, not verified personal riding history or live telemetry."
      }
    >
      <span
        tabIndex={0}
        className={cx(
          "inline-flex cursor-help items-center gap-1.5 rounded-full bg-warning-container px-3 py-1 text-[11.5px] font-semibold text-on-warning-container",
          className,
        )}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-warning" />
        {label}
      </span>
    </Tip>
  );
}

export function Tip({
  text,
  children,
  side = "top",
}: {
  text: string;
  children: ReactNode;
  side?: "top" | "bottom";
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      <span aria-describedby={open ? id : undefined} className="inline-flex">
        {children}
      </span>
      {open && (
        <span
          role="tooltip"
          id={id}
          className={cx(
            "pointer-events-none absolute left-1/2 z-[1400] w-max max-w-[min(260px,82vw)] -translate-x-1/2 animate-fade-in rounded-2xl bg-inverse-surface px-3.5 py-2.5 text-left text-xs leading-relaxed font-normal tracking-normal text-inverse-text normal-case shadow-elev-3",
            side === "top" ? "bottom-full mb-2" : "top-full mt-2",
          )}
        >
          {text}
        </span>
      )}
    </span>
  );
}

export function InfoTip({ text }: { text: string }) {
  return (
    <Tip text={text}>
      <button
        type="button"
        aria-label={`More information: ${text}`}
        className="inline-flex h-5 w-5 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-high hover:text-ink"
      >
        <Info size={13} />
      </button>
    </Tip>
  );
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  size = "md",
  className,
  label,
}: {
  value: T;
  options: { value: T; label: ReactNode }[];
  onChange: (v: T) => void;
  size?: "sm" | "md";
  className?: string;
  label?: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cx(
        "inline-flex max-w-full gap-1 rounded-full bg-surface-container p-1",
        className,
      )}
    >
      {options.map((o) => {
        const selected = value === o.value;
        return (
          <button
            type="button"
            key={o.value}
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(o.value)}
            className={cx(
              "min-w-0 flex-1 cursor-pointer rounded-full font-semibold whitespace-nowrap transition-all duration-200",
              size === "sm" ? "px-3.5 py-1 text-[12.5px]" : "px-4 py-1.5 text-[13.5px]",
              selected ? "bg-surface text-primary shadow-elev-1" : "text-ink-2 hover:text-ink",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  sub,
  className,
  align = "left",
}: {
  eyebrow?: string;
  title: ReactNode;
  sub?: ReactNode;
  className?: string;
  align?: "left" | "center";
}) {
  return (
    <div className={cx(align === "center" && "mx-auto text-center", "max-w-2xl", className)}>
      {eyebrow && (
        <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-primary-container px-3.5 py-1 text-[12.5px] font-semibold text-on-primary-container">
          {eyebrow}
        </div>
      )}
      <h2 className="type-headline-lg text-balance text-ink">{title}</h2>
      {sub && <p className="type-body-lg mt-3.5 text-pretty text-ink-2">{sub}</p>}
    </div>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cx(
        "relative h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 transition-colors duration-200",
        checked ? "border-primary bg-primary" : "border-outline bg-surface-high",
      )}
    >
      <span
        className={cx(
          "absolute top-1/2 -translate-y-1/2 rounded-full transition-all duration-200",
          checked
            ? "left-[22px] h-5 w-5 bg-on-primary shadow-elev-1"
            : "left-[3px] h-4 w-4 bg-muted",
        )}
      />
    </button>
  );
}

export function Notice({
  tone = "neutral",
  icon,
  title,
  children,
  action,
  className,
  role,
}: {
  tone?: Tone;
  icon?: ReactNode;
  title?: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
  role?: "alert" | "status";
}) {
  return (
    <div role={role} className={cx("flex gap-3 rounded-[20px] p-4", TONE_SOFT[tone], className)}>
      {icon && <span className="mt-0.5 shrink-0">{icon}</span>}
      <div className="min-w-0 flex-1 text-[13.5px]">
        {title && <div className="font-semibold text-ink">{title}</div>}
        {children && (
          <div className={cx(!!title && "mt-1", "leading-relaxed text-ink-2")}>{children}</div>
        )}
        {action && <div className="mt-3 flex flex-wrap gap-2">{action}</div>}
      </div>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cx("animate-skeleton rounded-2xl bg-surface-high", className)}
    />
  );
}
