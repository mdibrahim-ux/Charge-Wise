import {
  ArrowRight,
  BatteryCharging,
  Check,
  ExternalLink,
  Gauge,
  Info,
  Plug,
  Scale,
  SlidersHorizontal,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Select } from "../components/Select";
import {
  Badge,
  Button,
  Card,
  cx,
  IconCircle,
  InfoTip,
  Notice,
  SectionHeading,
} from "../components/ui";
import { PhotoPlate, VehicleImage } from "../components/VehicleImage";
import {
  CONNECTOR_INFO,
  UPCOMING,
  VEHICLES,
  whPerKm,
  type Connector,
  type Vehicle,
} from "../data/vehicles";
import { navigate } from "../lib/router";
import { useTrip } from "../state/TripContext";

type SortKey = "range" | "battery" | "speed" | "efficiency";

const MAKERS = ["All", ...Array.from(new Set(VEHICLES.map((v) => v.maker)))];

export function Vehicles() {
  const trip = useTrip();
  const [maker, setMaker] = useState("All");
  const [sort, setSort] = useState<SortKey>("range");
  const [compareIds, setCompareIds] = useState<string[]>([VEHICLES[0].id, VEHICLES[3].id]);

  const filtered = useMemo(() => {
    const list = maker === "All" ? [...VEHICLES] : VEHICLES.filter((v) => v.maker === maker);
    list.sort((a, b) => {
      if (sort === "range") return b.practicalRangeKm - a.practicalRangeKm;
      if (sort === "battery") return b.capacityKwh - a.capacityKwh;
      if (sort === "speed") return b.topSpeed - a.topSpeed;
      return whPerKm(a) - whPerKm(b);
    });
    return list;
  }, [maker, sort]);

  const compared = useMemo(
    () =>
      compareIds.map((id) => VEHICLES.find((v) => v.id === id)).filter((v): v is Vehicle => !!v),
    [compareIds],
  );

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) {
        trip.toast("Compare up to 3 scooters at once — remove one first", "info");
        return prev;
      }
      return [...prev, id];
    });
  };

  const planWith = (v: Vehicle) => {
    trip.set({ vehicleId: v.id });
    trip.toast(`Selected ${v.name} for trip planning`);
    navigate("plan");
  };

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-10 sm:px-6 lg:py-16">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <SectionHeading
          eyebrow="Electric scooter catalogue"
          title="Find the scooter that fits your journey."
          sub="Compare supported Indian electric two-wheelers side by side. Published manufacturer figures are separated clearly from ChargeWise practical estimates."
        />
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge tone="neutral">Published: Manufacturer IDC</Badge>
          <Badge tone="secondary">Estimate: ChargeWise 40 km/h mixed</Badge>
        </div>
      </div>

      {/* Filter & Sort Toolbar */}
      <Card
        variant="tonal"
        className="mt-8 flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
      >
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Filter by manufacturer"
        >
          <span className="mr-1 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-ink-2">
            <SlidersHorizontal size={14} aria-hidden="true" /> Maker:
          </span>
          {MAKERS.map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={maker === m}
              onClick={() => setMaker(m)}
              className={cx(
                "motion-tactile cursor-pointer rounded-full px-3.5 py-1.5 text-[13px] font-semibold",
                maker === m
                  ? "bg-primary text-on-primary shadow-elev-1"
                  : "bg-surface text-ink-2 hover:bg-primary-tint hover:text-primary",
              )}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <span className="text-[12.5px] font-semibold text-ink-2">Sort by</span>
          <Select<SortKey>
            label="Sort scooters"
            value={sort}
            onChange={setSort}
            className="w-48"
            options={[
              { value: "range", label: "Practical range (high)" },
              { value: "battery", label: "Battery capacity" },
              { value: "efficiency", label: "Efficiency (Wh/km)" },
              { value: "speed", label: "Top speed" },
            ]}
          />
        </div>
      </Card>

      {/* Vehicle Grid */}
      {filtered.length === 0 ? (
        <Notice
          className="mt-8"
          icon={<Info size={18} />}
          title="No matching scooters"
          action={
            <Button size="sm" onClick={() => setMaker("All")}>
              Show all scooters
            </Button>
          }
        >
          No scooters match the selected manufacturer filter.
        </Notice>
      ) : (
        <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((v) => {
            const isCompared = compareIds.includes(v.id);
            const isActive = trip.vehicleId === v.id;
            const efficiency = Math.round(whPerKm(v));
            return (
              <Card
                key={v.id}
                variant="expressive"
                className={cx(
                  "motion-card flex flex-col overflow-hidden",
                  isCompared && "ring-2 ring-primary/60",
                )}
              >
                <div className="relative h-48 border-b border-outline-variant/70 bg-surface-low">
                  <VehicleImage vehicle={v} />
                  {isActive && (
                    <span className="absolute top-3 left-3 rounded-full bg-primary px-3 py-1 text-[11px] font-semibold text-on-primary shadow-elev-1">
                      Selected in planner
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[12px] font-semibold text-muted">{v.maker}</div>
                      <h2 className="type-headline-sm mt-0.5 text-ink">{v.name}</h2>
                      <p className="text-[13px] text-ink-2">{v.variant}</p>
                    </div>
                    <Badge tone="secondary">~{v.practicalRangeKm} km est.</Badge>
                  </div>

                  {/* Key Metrics */}
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    <MetricTile
                      icon={<BatteryCharging size={14} />}
                      label="Battery"
                      value={`${v.capacityKwh} kWh`}
                      tag="Published"
                    />
                    <MetricTile
                      icon={<Gauge size={14} />}
                      label="IDC Claim"
                      value={`${v.claimedRangeKm} km`}
                      tag="Published"
                    />
                    <MetricTile
                      icon={<Zap size={14} />}
                      label="Efficiency"
                      value={`${efficiency} Wh/km`}
                      tag="Estimate"
                    />
                  </div>

                  {/* Additional Published Specs */}
                  <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1.5 border-t border-outline-variant/70 pt-3.5 text-[12.5px]">
                    <div className="flex justify-between">
                      <dt className="text-muted">Top speed</dt>
                      <dd className="num font-semibold text-ink">{v.topSpeed} km/h</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted">Motor</dt>
                      <dd className="num font-semibold text-ink">{v.motorKw} kW</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted">Kerb weight</dt>
                      <dd className="num font-semibold text-ink">{v.weightKg} kg</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted">Home charge</dt>
                      <dd className="num font-semibold text-ink">~{v.homeChargeHrs} hrs</dd>
                    </div>
                  </dl>

                  {/* Connectors */}
                  <div className="mt-4">
                    <div className="mb-1.5 flex items-center gap-1 text-[11.5px] font-semibold text-muted">
                      <Plug size={12} aria-hidden="true" /> Supported connectors
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(Object.keys(v.connectors) as Connector[]).map((c) => (
                        <span
                          key={c}
                          className="inline-flex items-center gap-1 rounded-full bg-surface-container px-2.5 py-0.5 text-[11.5px] font-medium text-ink-2"
                        >
                          {c}
                          <InfoTip text={CONNECTOR_INFO[c]} />
                        </span>
                      ))}
                    </div>
                  </div>

                  <p className="mt-3.5 text-[11.5px] leading-relaxed text-muted">{v.specNote}</p>

                  <div className="mt-5 flex items-center gap-2 pt-1">
                    <Button size="sm" className="flex-1" onClick={() => planWith(v)}>
                      Plan trip <ArrowRight size={14} aria-hidden="true" />
                    </Button>
                    <Button
                      size="sm"
                      variant={isCompared ? "tonal" : "outlined"}
                      onClick={() => toggleCompare(v.id)}
                      aria-pressed={isCompared}
                    >
                      {isCompared ? (
                        <Check size={14} aria-hidden="true" />
                      ) : (
                        <Scale size={14} aria-hidden="true" />
                      )}
                      <span>{isCompared ? "Comparing" : "Compare"}</span>
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Side-by-Side Comparison Section */}
      <section className="mt-14" aria-labelledby="compare-heading">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="eyebrow">Side-by-side comparison</div>
            <h2 id="compare-heading" className="type-headline-md mt-1 text-ink">
              Compare up to 3 scooters
            </h2>
          </div>
          {compared.length > 0 && (
            <Button size="sm" variant="ghost" onClick={() => setCompareIds([])}>
              <X size={14} aria-hidden="true" /> Clear comparison
            </Button>
          )}
        </div>

        {compared.length < 2 ? (
          <Notice
            className="mt-4"
            tone="primary"
            icon={<Scale size={18} />}
            title="Select at least 2 scooters to compare"
          >
            Click <strong>Compare</strong> on any two or three scooter cards above to view published
            specifications alongside ChargeWise practical estimates.
          </Notice>
        ) : (
          <Card variant="expressive" className="mt-5 overflow-hidden">
            {/* Desktop / Tablet Matrix */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-[13.5px]">
                <thead>
                  <tr className="border-b border-outline-variant bg-surface-low">
                    <th className="w-56 px-5 py-4 text-[12px] font-semibold text-muted">
                      Specification
                    </th>
                    {compared.map((v) => (
                      <th key={v.id} className="px-5 py-4">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <div className="text-[11.5px] font-semibold text-muted">{v.maker}</div>
                            <div className="font-display text-[16px] font-bold text-ink">
                              {v.name}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleCompare(v.id)}
                            aria-label={`Remove ${v.name} from comparison`}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-surface-container text-muted hover:bg-surface-high hover:text-ink"
                          >
                            <X size={13} />
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/70">
                  <CompareRow
                    label="Battery capacity"
                    tag="Published"
                    values={compared.map((v) => `${v.capacityKwh} kWh`)}
                  />
                  <CompareRow
                    label="Claimed range (IDC)"
                    tag="Published"
                    values={compared.map((v) => `${v.claimedRangeKm} km`)}
                  />
                  <CompareRow
                    label="Practical range (est.)"
                    tag="Estimate"
                    values={compared.map((v) => `~${v.practicalRangeKm} km`)}
                    highlight
                  />
                  <CompareRow
                    label="Energy use (est.)"
                    tag="Estimate"
                    values={compared.map((v) => `${Math.round(whPerKm(v))} Wh/km`)}
                  />
                  <CompareRow
                    label="Top speed"
                    tag="Published"
                    values={compared.map((v) => `${v.topSpeed} km/h`)}
                  />
                  <CompareRow
                    label="Peak motor power"
                    tag="Published"
                    values={compared.map((v) => `${v.motorKw} kW`)}
                  />
                  <CompareRow
                    label="Kerb weight"
                    tag="Published"
                    values={compared.map((v) => `${v.weightKg} kg`)}
                  />
                  <CompareRow
                    label="Home charge (0–100%)"
                    tag="Estimate"
                    values={compared.map((v) => `~${v.homeChargeHrs} hrs`)}
                  />
                  <CompareRow
                    label="Fast-charging network"
                    tag="Estimate"
                    values={compared.map((v) =>
                      v.live.network
                        ? `${v.live.network.label} (~${v.live.network.kw} kW)`
                        : "Standard / Type 6",
                    )}
                  />
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked Comparison Cards */}
            <div className="divide-y divide-outline-variant md:hidden">
              {compared.map((v) => (
                <div key={v.id} className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[11.5px] font-semibold text-muted">{v.maker}</div>
                      <div className="font-display text-[16px] font-bold text-ink">{v.name}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleCompare(v.id)}
                      aria-label={`Remove ${v.name}`}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-surface-container text-muted"
                    >
                      <X size={14} />
                    </button>
                  </div>
                  <dl className="mt-3 grid grid-cols-2 gap-2 text-[12.5px]">
                    <div className="rounded-xl bg-secondary-container/50 p-2.5">
                      <dt className="text-[11px] text-on-secondary-container">
                        Practical range (est.)
                      </dt>
                      <dd className="num font-bold text-ink">~{v.practicalRangeKm} km</dd>
                    </div>
                    <div className="rounded-xl bg-surface-container p-2.5">
                      <dt className="text-[11px] text-muted">Battery / IDC</dt>
                      <dd className="num font-bold text-ink">
                        {v.capacityKwh} kWh · {v.claimedRangeKm} km
                      </dd>
                    </div>
                    <div className="rounded-xl bg-surface-container p-2.5">
                      <dt className="text-[11px] text-muted">Efficiency (est.)</dt>
                      <dd className="num font-bold text-ink">{Math.round(whPerKm(v))} Wh/km</dd>
                    </div>
                    <div className="rounded-xl bg-surface-container p-2.5">
                      <dt className="text-[11px] text-muted">Top speed / Motor</dt>
                      <dd className="num font-bold text-ink">
                        {v.topSpeed} km/h · {v.motorKw} kW
                      </dd>
                    </div>
                  </dl>
                </div>
              ))}
            </div>
          </Card>
        )}

        <Notice
          className="mt-4"
          tone="neutral"
          icon={<Info size={17} />}
          title="Assumptions & limitations"
        >
          ChargeWise practical range estimates assume a single rider at mixed urban speeds (~40
          km/h) on moderate Bengaluru terrain. Claimed IDC figures are laboratory test cycles and
          are typically higher than real-world riding range. Always verify current variant
          specifications on the manufacturer’s website.
        </Notice>
      </section>

      {/* Upcoming Announced Models */}
      {UPCOMING.length > 0 && (
        <section className="mt-14" aria-labelledby="upcoming-heading">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-primary">
            <Sparkles size={15} aria-hidden="true" /> Announced · not yet modelled
          </div>
          <h2 id="upcoming-heading" className="type-headline-md mt-1 text-ink">
            Upcoming electric scooters
          </h2>
          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            {UPCOMING.map((u) => (
              <Card key={u.id} variant="expressive" className="overflow-hidden">
                <div className="grid grid-cols-2 gap-1 border-b border-outline-variant bg-surface-low">
                  {u.photos.map((ph) => (
                    <div key={ph.src} className="h-40">
                      <PhotoPlate photo={ph} />
                    </div>
                  ))}
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-[12px] font-semibold text-muted">{u.maker}</div>
                      <h3 className="type-headline-sm text-ink">{u.name}</h3>
                    </div>
                    <Badge tone="warm">Awaiting full specs</Badge>
                  </div>
                  <dl className="mt-4 space-y-1.5 text-[13px]">
                    {u.published.map(([k, val]) => (
                      <div key={k} className="flex justify-between gap-4">
                        <dt className="text-muted">{k}</dt>
                        <dd className="font-semibold text-ink">{val}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-3 text-[12px] leading-relaxed text-muted">
                    Not yet included in the live planner because {u.missing} have not been published
                    in full.
                  </p>
                  <a
                    href={u.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-primary hover:underline"
                  >
                    Manufacturer page <ExternalLink size={13} aria-hidden="true" />
                  </a>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function MetricTile({
  icon,
  label,
  value,
  tag,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  tag: "Published" | "Estimate";
}) {
  return (
    <div className="rounded-[16px] bg-surface-container p-2.5">
      <div className="flex items-center justify-between text-muted">
        {icon}
        <span className="text-[9.5px] font-semibold">{tag}</span>
      </div>
      <div className="num mt-1.5 text-[13.5px] font-bold text-ink">{value}</div>
      <div className="text-[10.5px] text-muted">{label}</div>
    </div>
  );
}

function CompareRow({
  label,
  tag,
  values,
  highlight,
}: {
  label: string;
  tag: "Published" | "Estimate";
  values: string[];
  highlight?: boolean;
}) {
  return (
    <tr className={highlight ? "bg-secondary-container/30" : undefined}>
      <td className="px-5 py-3.5">
        <div className="font-semibold text-ink">{label}</div>
        <div className="text-[11px] text-muted">{tag}</div>
      </td>
      {values.map((v, i) => (
        <td
          key={i}
          className={cx(
            "num px-5 py-3.5 font-semibold",
            highlight ? "text-on-secondary-container" : "text-ink",
          )}
        >
          {v}
        </td>
      ))}
    </tr>
  );
}
