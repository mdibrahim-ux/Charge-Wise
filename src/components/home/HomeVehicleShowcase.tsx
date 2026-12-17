import { ArrowRight, BatteryCharging, Gauge } from "lucide-react";
import { VEHICLES, type Vehicle } from "../../data/vehicles";
import { navigate } from "../../lib/router";
import { VehicleImage } from "../VehicleImage";
import { HomeButton, Reveal } from "./HomeMotion";

const MAX_CLAIMED_KM = Math.max(...VEHICLES.map((v) => v.claimedRangeKm));

export function HomeVehicleShowcase({
  onSelectVehicle,
}: {
  onSelectVehicle: (vehicle: Vehicle) => void;
}) {
  return (
    <section aria-labelledby="vehicle-showcase-heading" className="bg-home-canvas py-20 lg:py-28">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <div className="home-eyebrow text-home-lime">Supported electric scooters</div>
              <h2 id="vehicle-showcase-heading" className="home-section-title mt-3 text-home-ink">
                Calibrated for real Indian two-wheelers.
              </h2>
              <p className="mt-3.5 text-[16px] leading-relaxed text-home-ink-2">
                Every supported scooter separates published manufacturer IDC range from practical
                mixed-speed estimates so your route math stays grounded.
              </p>
            </div>
            <HomeButton
              variant="secondary"
              size="md"
              className="shrink-0 self-start sm:self-auto"
              onClick={() => navigate("vehicles")}
            >
              <span>Compare all scooters</span>
              <ArrowRight size={15} aria-hidden="true" />
            </HomeButton>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {VEHICLES.map((vehicle, idx) => {
            const claimedPct = Math.round((vehicle.claimedRangeKm / MAX_CLAIMED_KM) * 100);
            const practicalPct = Math.round((vehicle.practicalRangeKm / MAX_CLAIMED_KM) * 100);

            return (
              <Reveal key={vehicle.id} delay={idx * 0.05}>
                <article className="group flex h-full flex-col overflow-hidden rounded-[24px] border border-home-hairline bg-home-surface transition-colors duration-200 hover:border-home-border-strong">
                  {/* Framed Scooter Image Stage */}
                  <div className="relative h-48 overflow-hidden bg-home-container">
                    <div className="h-full w-full transition-transform duration-300 group-hover:scale-[1.03]">
                      <VehicleImage vehicle={vehicle} dark />
                    </div>
                    <span className="num absolute top-3.5 right-3.5 rounded-full bg-home-canvas/90 px-3 py-1 font-mono text-[11.5px] font-semibold text-home-lime">
                      {vehicle.capacityKwh} kWh
                    </span>
                  </div>

                  {/* Specs & Range Comparison */}
                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-mono text-[11px] font-medium tracking-wide text-home-muted uppercase">
                          {vehicle.maker}
                        </div>
                        <h3 className="font-display mt-0.5 text-[21px] font-bold tracking-[-0.02em] text-home-ink">
                          {vehicle.name}
                        </h3>
                        <div className="text-[13px] text-home-ink-2">{vehicle.variant}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-[11px] text-home-muted">Top speed</div>
                        <div className="num font-mono text-[14px] font-semibold text-home-ink">
                          {vehicle.topSpeed} km/h
                        </div>
                      </div>
                    </div>

                    {/* Clear distinction: Claimed IDC vs Practical Estimated Range */}
                    <div className="mt-5 space-y-3 rounded-[16px] bg-home-low p-3.5">
                      <div>
                        <div className="flex items-center justify-between text-[12px]">
                          <span className="inline-flex items-center gap-1.5 font-semibold text-home-ink">
                            <BatteryCharging
                              size={13}
                              className="text-home-lime"
                              aria-hidden="true"
                            />
                            Practical est. range
                          </span>
                          <span className="num font-mono font-bold text-home-lime">
                            ~{vehicle.practicalRangeKm} km
                          </span>
                        </div>
                        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-home-container">
                          <div
                            className="h-full rounded-full bg-home-lime"
                            style={{ width: `${practicalPct}%` }}
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-[11.5px] text-home-muted">
                          <span className="inline-flex items-center gap-1.5">
                            <Gauge size={12} aria-hidden="true" />
                            Claimed IDC range
                          </span>
                          <span className="num font-mono">{vehicle.claimedRangeKm} km</span>
                        </div>
                        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-home-container">
                          <div
                            className="h-full rounded-full bg-home-highest"
                            style={{ width: `${claimedPct}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 pt-1">
                      <HomeButton
                        variant="secondary"
                        size="md"
                        className="w-full justify-between"
                        onClick={() => onSelectVehicle(vehicle)}
                      >
                        <span>Plan with {vehicle.name}</span>
                        <ArrowRight size={15} aria-hidden="true" />
                      </HomeButton>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
