import { motion } from "motion/react";
import type { ReactNode } from "react";
import { cx } from "../ui";

/** Consistent M3 Expressive / automotive easing curve (fast departure, crisp settle). */
export const HOME_EASE = [0.2, 0, 0, 1] as const;

/**
 * Restrained scroll-reveal wrapper that never blocks content visibility or causes layout shift.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 14,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.34, delay, ease: HOME_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Pill-shaped homepage CTA button system — solid flat surfaces, zero glow, tactile press. */
export function HomeButton({
  children,
  variant = "primary",
  size = "lg",
  className,
  onClick,
  type = "button",
  ariaLabel,
}: {
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost";
  size?: "md" | "lg";
  className?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  ariaLabel?: string;
}) {
  const sizes =
    size === "lg"
      ? "h-12 px-6 text-[15px] gap-2.5 min-h-[48px]"
      : "h-10 px-5 text-[13.5px] gap-2 min-h-[42px]";

  const variants = {
    primary:
      "bg-home-lime text-home-on-lime font-bold hover:bg-home-lime-hover active:bg-home-lime-active",
    secondary:
      "border border-home-border bg-home-surface text-home-ink font-semibold hover:border-home-border-strong hover:bg-home-container",
    ghost: "text-home-ink-2 font-semibold hover:bg-home-surface hover:text-home-ink",
  }[variant];

  return (
    <motion.button
      type={type}
      aria-label={ariaLabel}
      onClick={onClick}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.12 }}
      className={cx(
        "inline-flex cursor-pointer items-center justify-center rounded-full transition-colors duration-150 select-none",
        sizes,
        variants,
        className,
      )}
    >
      {children}
    </motion.button>
  );
}
