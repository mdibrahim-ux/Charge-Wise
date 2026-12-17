import { BatteryCharging, Bike } from "lucide-react";
import { useState } from "react";
import type { Vehicle, VehiclePhoto } from "../data/vehicles";
import { asset } from "../lib/asset";
import { cx } from "./ui";

const STAGE_LIGHT = "bg-surface-low";
const STAGE_DARK = "bg-home-container";

/**
 * Manufacturer product image with graceful technical fallback
 * when local photo assets are unavailable or fail to load.
 */
export function VehicleImage({
  vehicle,
  photo,
  className,
  compact,
  eager,
  dark = false,
}: {
  vehicle: Vehicle;
  photo?: VehiclePhoto;
  className?: string;
  compact?: boolean;
  eager?: boolean;
  dark?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const src = photo?.src ?? vehicle.image;
  const fit = photo?.fit ?? vehicle.imageFit;
  const note = photo ? photo.note : vehicle.imageNote;
  const label = photo?.label ?? vehicle.name;

  if (failed) {
    return (
      <span
        className={cx(
          "relative flex h-full w-full flex-col items-center justify-center overflow-hidden",
          dark ? "bg-home-container text-home-ink-2" : "bg-surface-container text-ink-2",
          className,
        )}
        role="img"
        aria-label={`${label} electric scooter`}
      >
        {compact ? (
          <Bike size={20} className={dark ? "text-home-lime" : "text-primary"} aria-hidden="true" />
        ) : (
          <div className="flex flex-col items-center gap-2.5 px-4 text-center">
            <span
              className={cx(
                "flex h-12 w-12 items-center justify-center rounded-2xl",
                dark
                  ? "bg-home-elevated text-home-lime"
                  : "bg-primary-container text-on-primary-container",
              )}
            >
              <Bike size={24} aria-hidden="true" />
            </span>
            <div
              className={cx("font-display text-sm font-bold", dark ? "text-home-ink" : "text-ink")}
            >
              {label}
            </div>
            <span
              className={cx(
                "num inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold",
                dark ? "bg-home-surface text-home-mint" : "bg-surface text-secondary shadow-elev-1",
              )}
            >
              <BatteryCharging size={12} aria-hidden="true" /> {vehicle.capacityKwh} kWh · ~
              {vehicle.practicalRangeKm} km
            </span>
          </div>
        )}
      </span>
    );
  }

  return (
    <span
      className={cx(
        "relative block h-full w-full overflow-hidden",
        fit === "contain" && (dark ? STAGE_DARK : STAGE_LIGHT),
      )}
    >
      <img
        src={asset(src)}
        alt={note ? `${label} — ${note}` : `${label} electric scooter`}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        onError={() => setFailed(true)}
        className={cx(
          "h-full w-full",
          fit === "contain"
            ? cx("object-contain", compact ? "scale-[1.12]" : "p-[5%]")
            : "object-cover",
          className,
        )}
      />
      {note && !compact && (
        <span
          className={cx(
            "absolute bottom-2.5 left-2.5 max-w-[calc(100%-20px)] truncate rounded-full px-2.5 py-0.5 text-[10.5px] font-medium",
            dark ? "bg-home-canvas/90 text-home-ink-2" : "bg-inverse-surface/85 text-inverse-text",
          )}
        >
          {note}
        </span>
      )}
    </span>
  );
}

/** Photo plate for upcoming models that aren't in the planner yet. */
export function PhotoPlate({ photo, className }: { photo: VehiclePhoto; className?: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span
        className={cx(
          "relative flex h-full w-full flex-col items-center justify-center bg-surface-container p-4 text-center",
          className,
        )}
        role="img"
        aria-label={photo.label}
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-secondary-container text-on-secondary-container">
          <Bike size={22} aria-hidden="true" />
        </span>
        <span className="mt-2 text-xs font-semibold text-ink-2">{photo.label}</span>
      </span>
    );
  }

  return (
    <span
      className={cx(
        "relative block h-full w-full overflow-hidden",
        photo.fit === "contain" && STAGE_LIGHT,
        className,
      )}
    >
      <img
        src={asset(photo.src)}
        alt={photo.label}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className={cx(
          "h-full w-full",
          photo.fit === "contain" ? "object-contain p-[4%]" : "object-cover",
        )}
      />
    </span>
  );
}
