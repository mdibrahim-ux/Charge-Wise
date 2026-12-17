import {
  ArrowRight,
  BarChart3,
  BatteryCharging,
  Bike,
  CloudSun,
  Compass,
  Gauge,
  MapPin,
  Navigation,
  Route,
  ShieldCheck,
  SlidersHorizontal,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { BatteryCells } from "../components/Battery";
import { LiveMap } from "../components/live/LiveMap";
import { Badge, Button, Card, cx, IconCircle, SectionHeading } from "../components/ui";
import { VehicleImage } from "../components/VehicleImage";
import { VEHICLES } from "../data/vehicles";
import { navigate } from "../lib/router";
import type { GeoPlace } from "../live/geocoding";
import { presetPlanner } from "../state/plannerSession";
import { useTrip } from "../state/TripContext";

type SampleRoute = {
  id: string;
  label: string;
  origin: GeoPlace;
  destination: GeoPlace;
  distanceKm: string;
  durationMin: string;
  startPct: number;
  arrivalPct: number;
  reservePct: number;
  stopsLabel: string;
  vehicleIdx: number;
};

const SAMPLE_ROUTES: SampleRoute[] = [
  {
    id: "ind-wf",
    label: "Indiranagar → Whitefield",
    origin: {
      id: "sample-ind",
      name: "Indiranagar",
      secondary: "Bengaluru, Karnataka",
      lat: 12.9784,
      lon: 77.6408,
      source: "map",
    },
    destination: {
      id: "sample-wf",
      name: "Whitefield",
      secondary: "Bengaluru, Karnataka",
      lat: 12.9698,
      lon: 77.75,
      source: "map",
    },
    distanceKm: "~16.8 km",
    durationMin: "~42 min",
    startPct: 68,
    arrivalPct: 50,
    reservePct: 15,
    stopsLabel: "No charging stop needed",
    vehicleIdx: 0,
  },
  {
    id: "kor-heb",
    label: "Koramangala → Hebbal",
    origin: {
      id: "sample-kor",
      name: "Koramangala",
      secondary: "Bengaluru, Karnataka",
      lat: 12.9352,
      lon: 77.6245,
      source: "map",
    },
    destination: {
      id: "sample-heb",
      name: "Hebbal",
      secondary: "Bengaluru, Karnataka",
      lat: 13.0358,
      lon: 77.597,
      source: "map",
    },
    distanceKm: "~15.4 km",
    durationMin: "~38 min",
    startPct: 55,
    arrivalPct: 38,
    reservePct: 15,
    stopsLabel: "No charging stop needed",
    vehicleIdx: 1,
  },
  {
    id: "jay-ec",
    label: "Jayanagar → Electronic City",
    origin: {
      id: "sample-jay",
      name: "Jayanagar",
      secondary: "Bengaluru, Karnataka",
      lat: 12.9308,
      lon: 77.5838,
      source: "map",
    },
    destination: {
      id: "sample-ec",
      name: "Electronic City",
      secondary: "Bengaluru, Karnataka",
      lat: 12.8452,
      lon: 77.6602,
      source: "map",
    },
    distanceKm: "~18.2 km",
    durationMin: "~45 min",
    startPct: 32,
    arrivalPct: 24,
    reservePct: 15,
    stopsLabel: "1 recommended top-up stop",
    vehicleIdx: 2,
  },
];

const STEPS = [
  {
    n: "01",
    title: "Set start & destination",
    body: "Search any Bengaluru area, landmark or street, use GPS, or drop a pin directly on the map.",
    icon: <MapPin size={20} />,
    tone: "primary" as const,
  },
  {
    n: "02",
    title: "Choose your scooter",
    body: "Pick from supported Indian electric two-wheelers with model-specific battery and charger profiles.",
    icon: <Bike size={20} />,
    tone: "secondary" as const,
  },
  {
    n: "03",
    title: "Dial in battery & reserve",
    body: "Enter your current state of charge and the minimum safety margin you want protected on arrival.",
    icon: <SlidersHorizontal size={20} />,
    tone: "tertiary" as const,
  },
  {
    n: "04",
    title: "Review route & stops",
    body: "Inspect terrain-adjusted energy use, arrival charge, nearby compatible chargers and Google Maps handoff.",
    icon: <Navigation size={20} />,
    tone: "primary" as const,
  },
];

export function Landing() {
  const trip = useTrip();
  const [sampleIdx, setSampleIdx] = useState(0);
  const activeSample = SAMPLE_ROUTES[sampleIdx];
  const sampleVehicle = VEHICLES[activeSample.vehicleIdx];

  const launchSample = (sample: SampleRoute) => {
    trip.set({ vehicleId: VEHICLES[sample.vehicleIdx].id });
    presetPlanner(sample.origin, sample.destination);
    navigate("plan");
  };

  return (
    <div className="bg-canvas">
      {/* Section 1: Hero */}
      <section className="mx-auto max-w-[1280px] px-5 pt-10 pb-16 sm:px-6 lg:pt-16 lg:pb-24">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary-container px-3.5 py-1.5 text-[12.5px] font-semibold text-on-primary-container">
              <Zap size={14} className="text-primary" aria-hidden="true" />
              <span>Bengaluru EV scooter trip planner</span>
            </div>

            <h1 className="type-display-lg mt-5 text-balance text-ink">
              Know your range. <span className="text-primary">Own your journey.</span>
            </h1>

            <p className="type-body-lg mt-5 max-w-xl text-pretty text-ink-2">
              Plan electric scooter trips with battery-aware road routes, terrain and weather
              adjustments, and practical charging stops before you ride.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button size="lg" onClick={() => navigate("plan")}>
                Plan your journey <ArrowRight size={17} aria-hidden="true" />
              </Button>
              <Button size="lg" variant="outlined" onClick={() => navigate("vehicles")}>
                Compare scooters
              </Button>
            </div>

            <div className="mt-9 grid max-w-lg grid-cols-1 gap-3 border-t border-outline-variant pt-6 sm:grid-cols-3">
              <div className="flex items-center gap-2.5 text-[13px] font-medium text-ink-2">
                <IconCircle tone="secondary" size={32}>
                  <ShieldCheck size={16} />
                </IconCircle>
                <span>Reserve-protected</span>
              </div>
              <div className="flex items-center gap-2.5 text-[13px] font-medium text-ink-2">
                <IconCircle tone="primary" size={32}>
                  <Route size={16} />
                </IconCircle>
                <span>Real road routes</span>
              </div>
              <div className="flex items-center gap-2.5 text-[13px] font-medium text-ink-2">
                <IconCircle tone="tertiary" size={32}>
                  <BatteryCharging size={16} />
                </IconCircle>
                <span>Scooter-specific</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <Card variant="expressive" className="overflow-hidden p-3 shadow-elev-2">
              <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-2.5 w-2.5 rounded-full bg-secondary" aria-hidden="true" />
                  <span className="text-[13px] font-semibold text-ink">{activeSample.label}</span>
                </div>
                <Badge tone="secondary">Interactive preview</Badge>
              </div>

              <div className="overflow-hidden rounded-[20px] border border-outline-variant">
                <LiveMap
                  variant="preview"
                  origin={activeSample.origin}
                  destination={activeSample.destination}
                  vehicle={sampleVehicle}
                  className="h-[320px] w-full sm:h-[380px]"
                />
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-[18px] bg-surface-container px-4 py-3">
                <div className="min-w-0">
                  <div className="text-[11.5px] font-medium text-muted">
                    Example Bengaluru corridor
                  </div>
                  <div className="num text-[14px] font-semibold text-ink">
                    {sampleVehicle.name} · {activeSample.distanceKm} · Est. arrival{" "}
                    {activeSample.arrivalPct}%
                  </div>
                </div>
                <Button size="sm" variant="tonal" onClick={() => launchSample(activeSample)}>
                  Plan this route <ArrowRight size={14} aria-hidden="true" />
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Section 2: Product Preview */}
      <section className="border-y border-outline-variant bg-surface-low py-16 lg:py-24">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-6">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <SectionHeading
              eyebrow="See how a trip comes together"
              title="Clear battery math before you leave."
              sub="Switch between illustrative Bengaluru corridors to preview how ChargeWise pairs scooter battery state with route distance and safety reserve."
            />
            <div
              className="flex flex-wrap gap-2"
              role="tablist"
              aria-label="Sample Bengaluru routes"
            >
              {SAMPLE_ROUTES.map((r, i) => (
                <button
                  key={r.id}
                  type="button"
                  role="tab"
                  aria-selected={sampleIdx === i}
                  onClick={() => setSampleIdx(i)}
                  className={cx(
                    "motion-tactile cursor-pointer rounded-full px-4 py-2 text-[13px] font-semibold",
                    sampleIdx === i
                      ? "bg-primary text-on-primary shadow-elev-1"
                      : "border border-outline-variant bg-surface text-ink-2 hover:border-primary/40 hover:text-ink",
                  )}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <Card variant="expressive" className="mt-8 p-5 sm:p-7">
            <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
              <div className="space-y-4 lg:col-span-5">
                <div className="flex items-center gap-3 rounded-[20px] bg-surface-container p-3.5">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-surface">
                    <VehicleImage vehicle={sampleVehicle} compact />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11.5px] font-semibold text-muted">
                      {sampleVehicle.maker}
                    </div>
                    <div className="font-display truncate text-[17px] font-bold text-ink">
                      {sampleVehicle.name}
                    </div>
                    <div className="num text-[12.5px] text-ink-2">
                      {sampleVehicle.variant} · ~{sampleVehicle.practicalRangeKm} km practical range
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-[18px] bg-surface-low p-3.5">
                    <div className="text-[11.5px] font-medium text-muted">Origin</div>
                    <div className="mt-1 flex items-center gap-2 text-[14.5px] font-semibold text-ink">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full bg-primary"
                        aria-hidden="true"
                      />
                      <span className="truncate">{activeSample.origin.name}</span>
                    </div>
                  </div>
                  <div className="rounded-[18px] bg-surface-low p-3.5">
                    <div className="text-[11.5px] font-medium text-muted">Destination</div>
                    <div className="mt-1 flex items-center gap-2 text-[14.5px] font-semibold text-ink">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full bg-tertiary"
                        aria-hidden="true"
                      />
                      <span className="truncate">{activeSample.destination.name}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4 lg:col-span-7">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <PreviewMetric
                    label="Starting charge"
                    value={`${activeSample.startPct}%`}
                    sub="Selected SoC"
                  />
                  <PreviewMetric
                    label="Est. distance"
                    value={activeSample.distanceKm}
                    sub={activeSample.durationMin}
                  />
                  <PreviewMetric
                    label="Est. arrival"
                    value={`${activeSample.arrivalPct}%`}
                    sub={`Reserve ${activeSample.reservePct}%`}
                    highlight
                  />
                  <PreviewMetric
                    label="Charging plan"
                    value={activeSample.stopsLabel.includes("1") ? "1 stop" : "Direct"}
                    sub={activeSample.stopsLabel}
                  />
                </div>

                <div className="rounded-[20px] bg-surface-low p-4">
                  <div className="mb-2 flex items-center justify-between text-[12.5px]">
                    <span className="font-semibold text-ink">
                      Estimated arrival battery vs {activeSample.reservePct}% safety reserve
                    </span>
                    <span className="num font-semibold text-secondary">
                      {activeSample.arrivalPct}% arrival
                    </span>
                  </div>
                  <BatteryCells
                    soc={activeSample.arrivalPct}
                    reservePct={activeSample.reservePct}
                    className="h-7"
                  />
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-muted">
                    <span>
                      Illustrative preview. Open the live planner for exact road routing, elevation
                      and weather.
                    </span>
                    <button
                      type="button"
                      onClick={() => launchSample(activeSample)}
                      className="inline-flex cursor-pointer items-center gap-1 font-semibold text-primary hover:underline"
                    >
                      Run live calculation <ArrowRight size={13} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Section 3: Core Capabilities (Asymmetric M3 Expressive Bento Grid) */}
      <section className="mx-auto max-w-[1280px] px-5 py-16 sm:px-6 lg:py-24">
        <SectionHeading
          eyebrow="Core capabilities"
          title="Built around real scooter physics, not straight lines."
          sub="Every route combines road geometry, elevation climbs, local weather and your scooter’s battery profile into one clear estimate."
        />

        <div className="mt-10 grid gap-4 md:grid-cols-12">
          <Card
            variant="expressive"
            className="motion-card flex flex-col justify-between bg-primary-tint/70 p-6 md:col-span-7"
          >
            <div>
              <IconCircle tone="primary" solid shape="rounded" size={44}>
                <BatteryCharging size={22} />
              </IconCircle>
              <h3 className="type-headline-sm mt-5 text-ink">Battery-aware trip planning</h3>
              <p className="type-body-md mt-2.5 max-w-xl text-ink-2">
                Set your starting battery percentage and protected safety reserve. ChargeWise checks
                every kilometre of the route so you know whether you can ride direct or need a
                top-up before dipping into reserve.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <Badge tone="primary">Configurable 5–30% reserve</Badge>
              <Badge tone="secondary">Pillion weight factor</Badge>
            </div>
          </Card>

          <Card variant="expressive" className="motion-card p-6 md:col-span-5">
            <IconCircle tone="secondary" shape="rounded" size={44}>
              <Compass size={22} />
            </IconCircle>
            <h3 className="type-headline-sm mt-5 text-ink">Road-based navigation</h3>
            <p className="type-body-md mt-2.5 text-ink-2">
              Uses real OpenStreetMap road networks via OpenRouteService and OSRM—including
              alternative routes—then hands off directly to Google Maps for turn-by-turn riding.
            </p>
          </Card>

          <Card variant="expressive" className="motion-card p-6 md:col-span-4">
            <IconCircle tone="secondary" solid shape="rounded" size={44}>
              <Zap size={22} />
            </IconCircle>
            <h3 className="type-title-lg mt-5 text-ink">Charging-station discovery</h3>
            <p className="type-body-sm mt-2 text-ink-2">
              Surfaces community-mapped Bengaluru chargers from OpenStreetMap, checks connector
              compatibility for your scooter, and clearly flags unverified listings.
            </p>
          </Card>

          <Card variant="expressive" className="motion-card p-6 md:col-span-4">
            <IconCircle tone="tertiary" shape="rounded" size={44}>
              <Gauge size={22} />
            </IconCircle>
            <h3 className="type-title-lg mt-5 text-ink">Scooter-specific estimation</h3>
            <p className="type-body-sm mt-2 text-ink-2">
              Separates published IDC manufacturer figures from practical mixed-speed Wh/km
              consumption for Ather, TVS, Ola and Bajaj scooters.
            </p>
          </Card>

          <Card variant="expressive" className="motion-card p-6 md:col-span-4">
            <IconCircle tone="warm" shape="rounded" size={44}>
              <CloudSun size={22} />
            </IconCircle>
            <h3 className="type-title-lg mt-5 text-ink">Terrain &amp; weather aware</h3>
            <p className="type-body-sm mt-2 text-ink-2">
              Factors in Open-Meteo road elevation climbs, current Bengaluru temperature, rain
              rolling resistance and time-of-day traffic speed.
            </p>
          </Card>

          <Card
            variant="expressive"
            className="motion-card flex flex-col justify-between gap-4 bg-secondary-container/45 p-6 sm:flex-row sm:items-center md:col-span-12"
          >
            <div className="flex items-start gap-4">
              <IconCircle tone="secondary" solid shape="rounded" size={46}>
                <BarChart3 size={22} />
              </IconCircle>
              <div className="max-w-2xl">
                <h3 className="type-headline-sm text-ink">
                  Analytics &amp; on-device range intelligence
                </h3>
                <p className="type-body-md mt-1.5 text-ink-2">
                  Log your actual arrival battery after a ride to train a private Bayesian range
                  model right in your browser—narrowing uncertainty to match your personal riding
                  style.
                </p>
              </div>
            </div>
            <Button variant="secondary" onClick={() => navigate("analytics")} className="shrink-0">
              Explore analytics <ArrowRight size={16} aria-hidden="true" />
            </Button>
          </Card>
        </div>
      </section>

      {/* Section 4: How ChargeWise Works */}
      <section className="border-y border-outline-variant bg-surface-low py-16 lg:py-24">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-6">
          <SectionHeading
            eyebrow="How it works"
            title="From start pin to arrival charge in four steps."
            align="center"
          />

          <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s) => (
              <li key={s.n}>
                <Card className="flex h-full flex-col p-6">
                  <div className="flex items-center justify-between">
                    <IconCircle tone={s.tone} shape="rounded" size={42}>
                      {s.icon}
                    </IconCircle>
                    <span className="font-mono-num text-sm font-semibold text-muted">{s.n}</span>
                  </div>
                  <h3 className="type-title-lg mt-5 text-ink">{s.title}</h3>
                  <p className="type-body-sm mt-2 text-ink-2">{s.body}</p>
                </Card>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Section 5: Vehicle Showcase */}
      <section className="mx-auto max-w-[1280px] px-5 py-16 sm:px-6 lg:py-24">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow="Supported electric scooters"
            title="Calibrated for popular Indian two-wheelers."
            sub="Published battery capacity paired with practical mixed-speed range estimates."
          />
          <Button variant="tonal" onClick={() => navigate("vehicles")}>
            Full comparison <ArrowRight size={15} aria-hidden="true" />
          </Button>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {VEHICLES.map((v) => (
            <Card
              key={v.id}
              variant="expressive"
              className="motion-card flex flex-col overflow-hidden"
            >
              <div className="h-44 border-b border-outline-variant/70 bg-surface-low">
                <VehicleImage vehicle={v} />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[12px] font-semibold text-muted">{v.maker}</div>
                    <h3 className="type-title-lg mt-0.5 text-ink">{v.name}</h3>
                    <div className="text-[12.5px] text-ink-2">{v.variant}</div>
                  </div>
                  <Badge tone="secondary">~{v.practicalRangeKm} km est.</Badge>
                </div>

                <dl className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-surface-container p-3 text-center">
                  <div>
                    <dt className="text-[10.5px] font-medium text-muted">Battery</dt>
                    <dd className="num mt-0.5 text-[13.5px] font-bold text-ink">
                      {v.capacityKwh} kWh
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10.5px] font-medium text-muted">IDC Claim</dt>
                    <dd className="num mt-0.5 text-[13.5px] font-bold text-ink">
                      {v.claimedRangeKm} km
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10.5px] font-medium text-muted">Top speed</dt>
                    <dd className="num mt-0.5 text-[13.5px] font-bold text-ink">
                      {v.topSpeed} km/h
                    </dd>
                  </div>
                </dl>

                <div className="mt-5 flex items-center gap-2 pt-1">
                  <Button
                    size="sm"
                    variant="tonal"
                    className="flex-1"
                    onClick={() => {
                      trip.set({ vehicleId: v.id });
                      navigate("plan");
                    }}
                  >
                    Plan with {v.name.split(" ")[1] ?? v.name}
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Section 6: Final CTA */}
      <section className="mx-auto max-w-[1280px] px-5 pb-16 sm:px-6 lg:pb-24">
        <div className="rounded-[32px] bg-inverse-surface px-6 py-12 text-inverse-text shadow-elev-2 sm:px-10 lg:flex lg:items-center lg:justify-between lg:px-14 lg:py-16">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-[12px] font-semibold text-secondary-container">
              <Zap size={13} aria-hidden="true" /> Ready to ride
            </span>
            <h2 className="type-display-md mt-4 text-balance text-white">
              Plan your next Bengaluru scooter trip with confidence.
            </h2>
            <p className="type-body-md mt-3 text-inverse-text/80">
              Choose your scooter, set your current battery level and review road-accurate range and
              charging stops in seconds.
            </p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3 lg:mt-0">
            <Button size="lg" variant="primary" onClick={() => navigate("plan")}>
              Open live trip planner <ArrowRight size={17} aria-hidden="true" />
            </Button>
            <Button size="lg" variant="secondary" onClick={() => navigate("vehicles")}>
              Compare scooters
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

function PreviewMetric({
  label,
  value,
  sub,
  highlight,
}: {
  label: string;
  value: string;
  sub: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={cx(
        "rounded-[18px] p-3.5",
        highlight ? "bg-secondary-container/70" : "bg-surface-container",
      )}
    >
      <div className="text-[11.5px] font-medium text-muted">{label}</div>
      <div
        className={cx(
          "num font-display mt-1 text-[20px] leading-none font-extrabold",
          highlight ? "text-on-secondary-container" : "text-ink",
        )}
      >
        {value}
      </div>
      <div className="mt-1 truncate text-[11.5px] text-ink-2">{sub}</div>
    </div>
  );
}
