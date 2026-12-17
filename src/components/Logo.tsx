import { cx } from "./ui";

export function LogoMark({
  size = 30,
  className,
  dark = false,
}: {
  size?: number;
  className?: string;
  dark?: boolean;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={cx("shrink-0", className)}
    >
      <rect width="64" height="64" rx="18" fill={dark ? "#D7FF00" : "#4F46D8"} />
      <path
        d="M20 43C20 30.5 27.5 20.5 42.5 20.5"
        stroke={dark ? "#1A1A1A" : "#CCF3F0"}
        strokeWidth="5.2"
        strokeLinecap="round"
      />
      <circle cx="20" cy="43" r="5.2" fill={dark ? "#1A1A1A" : "#F3C94F"} />
      <path
        d="M43 13.5L36.2 23H42L39.6 31.5L49.8 20H43.6L43 13.5Z"
        fill={dark ? "#1A1A1A" : "#FFFFFF"}
        stroke={dark ? "#D7FF00" : "#4F46D8"}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Logo({
  size = 28,
  inverse = false,
  dark = false,
}: {
  size?: number;
  inverse?: boolean;
  dark?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark size={size} dark={dark} />
      <span
        className={cx(
          "font-display text-[19px] font-extrabold tracking-[-0.03em]",
          dark ? "text-home-ink" : inverse ? "text-inverse-text" : "text-ink",
        )}
      >
        Charge
        <span
          className={
            dark ? "text-home-lime" : inverse ? "text-secondary-container" : "text-primary"
          }
        >
          Wise
        </span>
      </span>
    </span>
  );
}
