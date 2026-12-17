import { BatteryCharging, Bike } from "lucide-react";
import { useState } from "react";
import type { Vehicle, VehiclePhoto } from "../data/vehicles";
import { asset } from "../lib/asset";
import { cx } from "./ui";

const STAGE = "bg-surface-low";

/**
 * Manufacturer product image with graceful Material 3 Expressive technical fallback
 * when local photo assets are unavailable or fail to load.
 */
export function VehicleImage({
  vehicle,
  photo,
  className,
  compact,
  eager,
}: {
  vehicle: Vehicle;
  photo?: VehiclePhoto;
  className?: string;
  compact?: boolean;
  eager?: boolean;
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
          "relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-surface-container text-ink-2",
          className,
        )}
        role="img"
        aria-label={`${label} electric scooter`}
      >
        {compact ? (
          <Bike size={20} className="text-primary" aria-hidden="true" />
        ) : (
          <div className="flex flex-col items-center gap-2 px-4 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-container text-on-primary-container">
              <Bike size={24} aria-hidden="true" />
            </span>
            <div className="font-display text-sm font-bold text-ink">{label}</div>
            <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-secondary shadow-elev-1">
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
      className={cx("relative block h-full w-full overflow-hidden", fit === "contain" && STAGE)}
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
            ? cx("object-contain", compact ? "scale-[1.12]" : "p-[4%]")
            : "object-cover",
          className,
        )}
      />
      {note && !compact && (
        <span className="absolute bottom-2.5 left-2.5 max-w-[calc(100%-20px)] truncate rounded-full bg-inverse-surface/85 px-2.5 py-0.5 text-[10.5px] font-medium text-inverse-text">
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
        photo.fit === "contain" && STAGE,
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
