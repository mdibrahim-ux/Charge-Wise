import {
  ArrowDownUp,
  BatteryCharging,
  Check,
  ChevronDown,
  CloudOff,
  Leaf,
  Loader2,
  LocateFixed,
  MousePointerClick,
  Route as RouteIcon,
  Timer,
  TriangleAlert,
  WifiOff,
  X,
  Zap,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { BatteryCells } from "../components/Battery";
import { JourneyResults } from "../components/live/JourneyResults";
import { LiveMap } from "../components/live/LiveMap";
import { PlaceInput } from "../components/live/PlaceInput";
import { StationPanel } from "../components/live/StationPanel";
import {
  Badge,
  Button,
  Card,
  cx,
  IconCircle,
  InfoTip,
  Notice,
  Segmented,
  Toggle,
} from "../components/ui";
import { VehicleImage } from "../components/VehicleImage";
import { vehicleById, VEHICLES, whPerKm } from "../data/vehicles";
import { inBengaluru } from "../live/config";
import type { LivePreference } from "../live/energyModel";
import { geocodeText, reverseGeocode, type GeoPlace } from "../live/geocoding";
import { haversineM } from "../live/geometry";
import { ApiError } from "../live/http";
import { planJourney, type JourneyPlan, type PlanInput, type Suggestion } from "../live/planner";
import { fetchBengaluruStations, type ChargingStation } from "../live/stations";
import { DEFAULT_SETTINGS, plannerSession, type PlannerSettings } from "../state/plannerSession";
import { useTrip } from "../state/TripContext";

const PREFS: { value: LivePreference; label: string; desc: string; icon: ReactNode }[] = [
  { value: "fastest", label: "Fastest", desc: "Quickest arrival", icon: <Timer size={17} /> },
  {
    value: "efficient",
    label: "Efficient",
    desc: "Lowest kWh & eco speed",
    icon: <Leaf size={17} />,
  },
  {
    value: "min-stops",
    label: "Fewest stops",
    desc: "Charge fuller, stop less",
    icon: <BatteryCharging size={17} />,
  },
  {
    value: "avoid-detours",
    label: "Direct route",
    desc: "Chargers within 600 m",
    icon: <RouteIcon size={17} />,
  },
];

const STEPS = [
  "Finding real road routes",
  "Loading terrain & weather",
  "Checking charging stations",
  "Simulating battery use",
  "Routing via charging stops",
];

type Settings = PlannerSettings;

export function LivePlanner() {
  const saved = plannerSession.current;
  const trip = useTrip();
  const vehicle = vehicleById(trip.vehicleId);
  const [origin, setOrigin] = useState<GeoPlace | null>(saved?.origin ?? null);
  const [destination, setDestination] = useState<GeoPlace | null>(saved?.destination ?? null);
  const [originText, setOriginText] = useState(saved?.originText ?? "");
  const [destText, setDestText] = useState(saved?.destText ?? "");
  const [settings, setSettings] = useState<Settings>(saved?.settings ?? DEFAULT_SETTINGS);
  const [plan, setPlan] = useState<JourneyPlan | null>(saved?.plan ?? null);
  const [errors, setErrors] = useState<{ origin?: string; destination?: string }>({});
  const [planError, setPlanError] = useState<ApiError | null>(null);
  const [step, setStep] = useState<number | null>(null);
  const [tab, setTab] = useState<"setup" | "journey">(saved?.plan ? "journey" : "setup");
  const [pickMode, setPickMode] = useState<"origin" | "destination" | null>(null);
  const [locating, setLocating] = useState(false);
  const [userLocation, setUserLocation] = useState<{
    lat: number;
    lon: number;
    accuracy: number;
  } | null>(null);
  const [stations, setStations] = useState<ChargingStation[]>([]);
  const [stationsState, setStationsState] = useState<"loading" | "ok" | "error">("loading");
  const [stationsPartial, setStationsPartial] = useState(false);
  const [selected, setSelected] = useState<ChargingStation | null>(null);
  const [focus, setFocus] = useState<{ lat: number; lon: number; key: number } | null>(null);
  const [online, setOnline] = useState(
    typeof navigator === "undefined" || navigator.onLine !== false,
  );
  const [tilesBad, setTilesBad] = useState(false);
  const [specsOpen, setSpecsOpen] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [autoRun] = useState(() => !!saved?.autoRun);
  const autoRan = useRef(false);

  useEffect(() => {
    plannerSession.current = { origin, destination, originText, destText, settings, plan };
  }, [origin, destination, originText, destText, settings, plan]);

  const loadStations = useCallback(() => {
    setStationsState("loading");
    fetchBengaluruStations()
      .then((r) => {
        setStations(r.stations);
        setStationsPartial(r.partial);
        setStationsState("ok");
      })
      .catch(() => setStationsState("error"));
  }, []);
  useEffect(loadStations, [loadStations]);

  useEffect(() => {
    if (!autoRun || autoRan.current) return;
    autoRan.current = true;
    if (plannerSession.current) plannerSession.current.autoRun = false;
    runPlan();
  }, [autoRun]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener("online", up);
    window.addEventListener("offline", down);
    return () => {
      window.removeEventListener("online", up);
      window.removeEventListener("offline", down);
    };
  }, []);

  const set = (p: Partial<Settings>) => setSettings((s) => ({ ...s, ...p }));
  const stale = useMemo(() => {
    if (!plan) return false;
    const i = plan.input;
    return (
      i.origin.id !== origin?.id ||
      i.destination.id !== destination?.id ||
      i.vehicle.id !== vehicle.id ||
      i.batteryPct !== settings.batteryPct ||
      i.reservePct !== settings.reservePct ||
      i.preference !== settings.preference ||
      i.pillion !== settings.pillion ||
      i.allowUnconfirmed !== settings.allowUnconfirmed
    );
  }, [plan, origin, destination, vehicle.id, settings]);

  const useLocation = () => {
    setErrors((e) => ({ ...e, origin: undefined }));
    if (!("geolocation" in navigator)) {
      setErrors((e) => ({
        ...e,
        origin: "Location detection is not supported by this browser. Search instead.",
      }));
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lon, accuracy } = pos.coords;
        setUserLocation({ lat, lon, accuracy });
        if (!inBengaluru(lat, lon)) {
          setLocating(false);
          setErrors((e) => ({
            ...e,
            origin:
              "Your current location is outside Bengaluru. ChargeWise currently plans trips within Bengaluru.",
          }));
          return;
        }
        const p = await reverseGeocode(lat, lon, "gps");
        setOrigin({
          ...p,
          name: p.name === `${lat.toFixed(5)}, ${lon.toFixed(5)}` ? "Current location" : p.name,
        });
        setOriginText(p.name);
        setLocating(false);
        trip.toast("Start set to your live GPS location");
      },
      (err) => {
        setLocating(false);
        const msg =
          err.code === err.PERMISSION_DENIED
            ? "Location permission denied. Allow location access in your browser, or search / pick on the map."
            : err.code === err.TIMEOUT
              ? "Finding your location timed out. Try again or search instead."
              : "Your location is unavailable right now. Search or pick on the map instead.";
        setErrors((e) => ({ ...e, origin: msg }));
        trip.toast(msg, "error");
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 },
    );
  };

  const onPick = async (lat: number, lon: number) => {
    const target = pickMode;
    if (!target) return;
    setPickMode(null);
    if (!inBengaluru(lat, lon)) {
      trip.toast("That point is outside Bengaluru — pick a location within the city", "error");
      return;
    }
    const temp: GeoPlace = {
      id: `pin${lat},${lon}`,
      name: "Dropped pin",
      secondary: "Looking up address…",
      lat,
      lon,
      source: "map",
    };
    if (target === "origin") {
      setOrigin(temp);
      setOriginText("Dropped pin");
    } else {
      setDestination(temp);
      setDestText("Dropped pin");
    }
    const p = await reverseGeocode(lat, lon, "map");
    if (target === "origin") {
      setOrigin(p);
      setOriginText(p.name);
      setErrors((e) => ({ ...e, origin: undefined }));
    } else {
      setDestination(p);
      setDestText(p.name);
      setErrors((e) => ({ ...e, destination: undefined }));
    }
    trip.toast(`${target === "origin" ? "Start" : "Destination"} set: ${p.name}`);
  };

  const runPlan = async (patch?: Partial<Settings>) => {
    const s = { ...settings, ...patch };
    if (patch) setSettings(s);
    setPlanError(null);
    const errs: typeof errors = {};
    let o = origin;
    let d = destination;
    setStep(-1);
    try {
      if (!o && originText.trim()) o = await geocodeText(originText.trim()).catch(() => null);
      if (!o)
        errs.origin = originText.trim()
          ? `Starting location “${originText.trim()}” not found in Bengaluru. Try a nearby landmark.`
          : "Enter a starting location.";
      if (!d && destText.trim()) d = await geocodeText(destText.trim()).catch(() => null);
      if (!d)
        errs.destination = destText.trim()
          ? `Destination “${destText.trim()}” not found in Bengaluru. Try a nearby landmark.`
          : "Enter a destination.";
      if (o && d && haversineM(o, d) < 150)
        errs.destination = "Start and destination are the same place.";
    } catch {
      /* handled below */
    }
    setErrors(errs);
    if (Object.keys(errs).length || !o || !d) {
      setStep(null);
      setTab("setup");
      trip.toast(errs.origin ?? errs.destination ?? "Check your start and destination.", "error");
      return;
    }
    if (o !== origin) {
      setOrigin(o);
      setOriginText(o.name);
    }
    if (d !== destination) {
      setDestination(d);
      setDestText(d.name);
    }
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setTab("journey");
    scrollRef.current?.scrollTo({ top: 0 });
    const input: PlanInput = {
      origin: o,
      destination: d,
      vehicle,
      batteryPct: s.batteryPct,
      reservePct: s.reservePct,
      preference: s.preference,
      pillion: s.pillion,
      allowUnconfirmed: s.allowUnconfirmed,
    };
    try {
      const p = await planJourney(input, setStep, ctrl.signal);
      if (ctrl.signal.aborted) return;
      setPlan(p);
      setPlanError(null);
      trip.toast(
        p.status === "infeasible"
          ? "Route planned — review the charging options"
          : "Your journey plan is ready",
      );
    } catch (e) {
      if (e instanceof ApiError && e.kind === "aborted") return;
      const err =
        e instanceof ApiError
          ? e
          : new ApiError("unavailable", "Planner", "Something went wrong while planning.");
      setPlanError(err);
      setTab("setup");
      trip.toast(err.message, "error");
    } finally {
      if (abortRef.current === ctrl) setStep(null);
    }
  };

  const applySuggestion = (sg: Suggestion) => runPlan(sg.patch);

  const copy = (text: string, msg: string) => {
    navigator.clipboard?.writeText(text).then(
      () => trip.toast(msg),
      () => trip.toast("Copy failed — select and copy manually", "error"),
    );
  };

  const selectStation = (st: ChargingStation) => {
    setSelected(st);
    setFocus({ lat: st.lat, lon: st.lon, key: Date.now() });
  };

  const rangeNow = (((vehicle.capacityKwh * settings.batteryPct) / 100) * 1000) / whPerKm(vehicle);
  const usablePct = Math.max(0, settings.batteryPct - settings.reservePct);
  const lowBattery = settings.batteryPct <= Math.max(20, settings.reservePct + 5);
  const planning = step !== null;

  return (
    <div className="mx-auto grid max-w-[1800px] bg-canvas lg:h-[calc(100dvh-64px)] lg:grid-cols-[minmax(400px,35%)_1fr]">
      {/* Left Planning Workspace */}
      <aside className="flex min-h-0 min-w-0 flex-col bg-canvas lg:border-r lg:border-outline-variant">
        <div className="flex items-center gap-3 border-b border-outline-variant bg-surface px-4 py-3.5 md:px-6">
          <div className="min-w-0 flex-1">
            <h1 className="font-display truncate text-[18px] font-extrabold tracking-tight text-ink">
              Trip planner
            </h1>
          </div>
          <Segmented
            size="sm"
            label="Planner view"
            value={tab}
            onChange={(t) => (t === "journey" && !plan ? null : setTab(t))}
            options={[
              { value: "setup", label: "Setup" },
              {
                value: "journey",
                label: <span className={cx(!plan && "opacity-40")}>Journey</span>,
              },
            ]}
          />
        </div>

        <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto scrollbar-thin">
          {tab === "setup" ? (
            <div className="space-y-7 px-4 pt-5 pb-8 md:px-6">
              {planError && <PlanErrorCard error={planError} onRetry={() => runPlan()} />}

              <Block
                n={1}
                title="Where are you going?"
                aside={
                  <button
                    type="button"
                    title="Swap pickup and drop locations"
                    onClick={() => {
                      setOrigin(destination);
                      setDestination(origin);
                      setOriginText(destText);
                      setDestText(originText);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-primary-tint px-3 py-1 text-[12.5px] font-semibold text-primary transition-colors hover:bg-primary-container"
                  >
                    <ArrowDownUp size={13} aria-hidden="true" /> Swap
                  </button>
                }
              >
                <Card className="p-4">
                  {/* Uber / Rapido-style Live Location Quick Action Bar */}
                  <button
                    type="button"
                    onClick={useLocation}
                    disabled={locating}
                    className="motion-tactile mb-3.5 flex w-full cursor-pointer items-center gap-3 rounded-[16px] bg-secondary-container/75 px-3.5 py-2.5 text-left transition-colors hover:bg-secondary-container disabled:opacity-60"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-on-secondary shadow-elev-1">
                      {locating ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : (
                        <LocateFixed size={15} />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13.5px] font-bold text-on-secondary-container">
                        {locating ? "Fetching your live location…" : "Use my live location"}
                      </span>
                      <span className="block truncate text-[11.5px] text-on-secondary-container/80">
                        {userLocation
                          ? `GPS locked (±${Math.round(userLocation.accuracy)} m) · Tap to refresh`
                          : "Auto-fill starting point using live GPS"}
                      </span>
                    </span>
                  </button>

                  {/* Connected Uber / Rapido-style Pickup & Drop Inputs */}
                  <div className="grid grid-cols-[18px_1fr] gap-x-2.5">
                    <div
                      className="flex flex-col items-center pt-[31px] pb-[20px]"
                      aria-hidden="true"
                    >
                      <span className="h-3.5 w-3.5 rounded-full border-[3px] border-primary bg-surface shadow-elev-1" />
                      <span className="my-1.5 w-0.5 flex-1 border-l-2 border-dashed border-outline" />
                      <span className="h-3.5 w-3.5 rounded-[4px] bg-tertiary shadow-elev-1" />
                    </div>
                    <div className="min-w-0 space-y-3">
                      <PlaceInput
                        kind="origin"
                        label="Pickup / Starting point"
                        placeholder="Type pickup area, street or landmark…"
                        value={origin}
                        text={originText}
                        onText={setOriginText}
                        onSelect={(p) => {
                          setOrigin(p);
                          if (p) setErrors((e) => ({ ...e, origin: undefined }));
                        }}
                        error={errors.origin}
                        picking={pickMode === "origin"}
                        onPickOnMap={() => setPickMode((m) => (m === "origin" ? null : "origin"))}
                        onUseLocation={useLocation}
                        locating={locating}
                        hideLeftBadge
                      />
                      <PlaceInput
                        kind="destination"
                        label="Drop / Destination"
                        placeholder="Where to? Start typing…"
                        value={destination}
                        text={destText}
                        onText={setDestText}
                        onSelect={(p) => {
                          setDestination(p);
                          if (p) setErrors((e) => ({ ...e, destination: undefined }));
                        }}
                        error={errors.destination}
                        picking={pickMode === "destination"}
                        onPickOnMap={() =>
                          setPickMode((m) => (m === "destination" ? null : "destination"))
                        }
                        hideLeftBadge
                      />
                    </div>
                  </div>
                </Card>
              </Block>

              <Block
                n={2}
                title="Your electric scooter"
                aside={
                  <button
                    type="button"
                    onClick={() => setSpecsOpen((o) => !o)}
                    aria-expanded={specsOpen}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-surface-container px-3 py-1 text-[12.5px] font-semibold text-ink-2 transition-colors hover:bg-surface-high hover:text-ink"
                  >
                    Specs{" "}
                    <ChevronDown
                      size={13}
                      className={cx("transition-transform", specsOpen && "rotate-180")}
                      aria-hidden="true"
                    />
                  </button>
                }
              >
                <Card className="overflow-hidden" variant="surface">
                  <div role="radiogroup" aria-label="Electric scooter">
                    {VEHICLES.map((v, i) => {
                      const sel = v.id === vehicle.id;
                      return (
                        <button
                          type="button"
                          key={v.id}
                          role="radio"
                          aria-checked={sel}
                          onClick={() => trip.set({ vehicleId: v.id })}
                          className={cx(
                            "flex w-full cursor-pointer items-center gap-3 px-3.5 py-2.5 text-left transition-colors",
                            i > 0 && "border-t border-outline-variant/70",
                            sel ? "bg-primary-tint" : "hover:bg-surface-low",
                          )}
                        >
                          <span className="h-11 w-11 shrink-0 overflow-hidden rounded-2xl bg-surface-container">
                            <VehicleImage vehicle={v} compact />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span
                              className={cx(
                                "block truncate text-[14.5px] font-semibold",
                                sel ? "text-primary" : "text-ink",
                              )}
                            >
                              {v.name}
                            </span>
                            <span className="num block truncate text-[12px] text-ink-2">
                              {v.variant} · ~{v.practicalRangeKm} km est.
                            </span>
                          </span>
                          <span
                            className={cx(
                              "flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-colors",
                              sel
                                ? "bg-primary text-on-primary"
                                : "border border-outline bg-surface",
                            )}
                          >
                            {sel && <Check size={14} strokeWidth={3} />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </Card>

                {specsOpen && (
                  <Card className="mt-3 animate-fade-up p-4 text-[12.5px]">
                    <div className="font-display mb-2.5 font-bold text-ink">
                      {vehicle.name} · {vehicle.variant}
                    </div>
                    <dl className="grid grid-cols-[1fr_auto_auto] items-center gap-x-3 gap-y-2">
                      <SpecRow
                        k="Battery capacity"
                        v={`${vehicle.capacityKwh} kWh`}
                        tag="published"
                      />
                      <SpecRow
                        k="Claimed range (IDC)"
                        v={`${vehicle.claimedRangeKm} km`}
                        tag="published"
                      />
                      <SpecRow
                        k="Practical range"
                        v={`${vehicle.practicalRangeKm} km`}
                        tag="estimate"
                      />
                      <SpecRow
                        k="Energy use"
                        v={`${(whPerKm(vehicle) / 1000).toFixed(3)} kWh/km`}
                        tag="estimate"
                      />
                      <SpecRow
                        k="Portable charger"
                        v={`~${vehicle.live.portableKw} kW`}
                        tag="estimate"
                      />
                      <SpecRow
                        k="Fast charging"
                        v={
                          vehicle.live.network
                            ? `${vehicle.live.network.label} ~${vehicle.live.network.kw} kW`
                            : "No brand network"
                        }
                        tag="estimate"
                      />
                    </dl>
                    <p className="mt-3 text-[11.5px] leading-relaxed text-muted">
                      {vehicle.specNote}
                    </p>
                  </Card>
                )}
              </Block>

              <Block n={3} title="Battery & safety reserve">
                <Card className="p-4">
                  <div className="flex items-end justify-between gap-3">
                    <label className="flex items-baseline gap-1">
                      <span className="sr-only">Starting battery percentage</span>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        max={100}
                        value={settings.batteryPct}
                        onChange={(e) =>
                          set({
                            batteryPct: Math.max(
                              0,
                              Math.min(100, Math.round(Number(e.target.value) || 0)),
                            ),
                          })
                        }
                        className="num font-display w-[86px] bg-transparent text-[44px] leading-none font-extrabold tracking-tight text-ink outline-none [appearance:textfield] focus:text-primary [&::-webkit-inner-spin-button]:appearance-none"
                      />
                      <span className="font-display text-xl font-bold text-muted">%</span>
                    </label>
                    <div className="text-right">
                      <div className="num text-[12px] font-medium text-muted">
                        {((vehicle.capacityKwh * settings.batteryPct) / 100).toFixed(2)} kWh
                        available
                      </div>
                      <div className="num font-display text-[17px] font-bold text-secondary">
                        ≈ {Math.round(rangeNow)} km est.
                      </div>
                    </div>
                  </div>

                  <BatteryCells
                    soc={settings.batteryPct}
                    reservePct={settings.reservePct}
                    className="mt-3.5 h-8"
                  />

                  <div className="relative mt-3">
                    <div className="pointer-events-none absolute top-1/2 right-0 left-0 h-1.5 -translate-y-1/2 rounded-full bg-surface-high">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${settings.batteryPct}%` }}
                      />
                      <div
                        className="absolute top-1/2 h-3.5 w-0.5 -translate-y-1/2 rounded-full bg-warning"
                        style={{ left: `${settings.reservePct}%` }}
                      />
                    </div>
                    <input
                      aria-label="Starting battery level"
                      type="range"
                      min={0}
                      max={100}
                      value={settings.batteryPct}
                      onChange={(e) => set({ batteryPct: +e.target.value })}
                      className="range-slider relative"
                    />
                  </div>

                  <div className="mt-1 flex items-center justify-between text-[11.5px] text-ink-2">
                    <span>
                      Usable for trip: <strong className="num text-ink">{usablePct}%</strong>
                    </span>
                    <span>
                      Protected reserve:{" "}
                      <strong className="num text-on-warning-container">
                        {settings.reservePct}%
                      </strong>
                    </span>
                  </div>

                  {lowBattery && (
                    <Notice
                      tone="warning"
                      className="mt-3.5 !p-3"
                      icon={<TriangleAlert size={15} />}
                      role="status"
                    >
                      <span className="font-semibold text-ink">Low starting charge.</span>{" "}
                      {settings.batteryPct <= settings.reservePct
                        ? "Your battery is at or below your safety reserve — charge before departing."
                        : "Expect a charging stop on medium or longer rides."}
                    </Notice>
                  )}

                  <div className="mt-4 border-t border-outline-variant pt-4">
                    <div className="flex items-center justify-between text-[13px]">
                      <span className="flex items-center gap-1 font-semibold text-ink">
                        Safety reserve
                        <InfoTip text="Minimum battery ChargeWise protects at every charging stop and on arrival to absorb traffic, detours and estimation variance." />
                      </span>
                      <span className="num rounded-full bg-warning-container px-2.5 py-0.5 text-[12px] font-bold text-on-warning-container">
                        {settings.reservePct}%
                      </span>
                    </div>
                    <div className="relative mt-1">
                      <div className="pointer-events-none absolute top-1/2 right-0 left-0 h-1.5 -translate-y-1/2 overflow-hidden rounded-full bg-surface-high">
                        <div
                          className="h-full rounded-full bg-warning"
                          style={{ width: `${((settings.reservePct - 5) / 25) * 100}%` }}
                        />
                      </div>
                      <input
                        aria-label="Safety reserve percentage"
                        type="range"
                        min={5}
                        max={30}
                        value={settings.reservePct}
                        onChange={(e) => set({ reservePct: +e.target.value })}
                        className="range-slider range-slider-warm relative"
                      />
                    </div>
                  </div>
                </Card>
              </Block>

              <Block n={4} title="Journey preferences">
                <div
                  className="grid grid-cols-2 gap-2.5"
                  role="radiogroup"
                  aria-label="Journey preference"
                >
                  {PREFS.map((p) => {
                    const sel = settings.preference === p.value;
                    return (
                      <button
                        type="button"
                        key={p.value}
                        role="radio"
                        aria-checked={sel}
                        onClick={() => set({ preference: p.value })}
                        className={cx(
                          "motion-tactile cursor-pointer rounded-[22px] border p-3.5 text-left",
                          sel
                            ? "border-primary bg-primary-tint shadow-elev-1 ring-1 ring-primary"
                            : "border-outline-variant bg-surface hover:border-outline hover:bg-surface-low",
                        )}
                      >
                        <IconCircle
                          tone={sel ? "primary" : "neutral"}
                          solid={sel}
                          shape="rounded"
                          size={34}
                        >
                          {p.icon}
                        </IconCircle>
                        <span className="font-display mt-2.5 block text-[14px] leading-tight font-bold text-ink">
                          {p.label}
                        </span>
                        <span className="mt-0.5 block text-[12px] text-ink-2">{p.desc}</span>
                      </button>
                    );
                  })}
                </div>

                <Card className="mt-3 divide-y divide-outline-variant px-4">
                  <div className="flex items-center justify-between gap-3 py-3 text-[13.5px] font-medium text-ink">
                    <span className="flex items-center gap-1">
                      Riding with a pillion{" "}
                      <InfoTip text="Adds ~70 kg rider load: roughly +10% energy use and higher consumption on climbs." />
                    </span>
                    <Toggle
                      checked={settings.pillion}
                      onChange={(v) => set({ pillion: v })}
                      label="Riding with a pillion"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-3 py-3 text-[13.5px] font-medium text-ink">
                    <span className="flex min-w-0 items-center gap-1">
                      <span className="min-w-0">Include unconfirmed chargers</span>
                      <InfoTip text="Many OpenStreetMap listings do not publish connector types. When enabled, these can be suggested as a last resort and are flagged clearly." />
                    </span>
                    <Toggle
                      checked={settings.allowUnconfirmed}
                      onChange={(v) => set({ allowUnconfirmed: v })}
                      label="Include chargers with unconfirmed connectors"
                    />
                  </div>
                </Card>
              </Block>
            </div>
          ) : plan ? (
            <div className="px-4 pt-5 pb-8 md:px-6">
              <div className="mb-4 rounded-[22px] border border-outline-variant bg-surface p-4 shadow-elev-1">
                <div className="text-[12px] font-semibold text-primary">
                  {plan.input.vehicle.name} · {plan.input.batteryPct}% start ·{" "}
                  {PREFS.find((p) => p.value === plan.input.preference)?.label}
                </div>
                <div className="font-display mt-1 text-[20px] leading-snug font-extrabold tracking-tight break-words text-ink">
                  {plan.input.origin.name} → {plan.input.destination.name}
                </div>
                <button
                  type="button"
                  onClick={() => setTab("setup")}
                  className="mt-2.5 inline-flex cursor-pointer items-center rounded-full bg-primary-tint px-3 py-1 text-[12.5px] font-semibold text-primary hover:bg-primary-container"
                >
                  Edit trip parameters
                </button>
              </div>
              <JourneyResults
                plan={plan}
                stale={stale}
                onReplan={() => runPlan()}
                onSuggestion={applySuggestion}
                onSelectStation={selectStation}
                onCopy={copy}
              />
            </div>
          ) : null}
        </div>

        {tab === "setup" && (
          <div className="sticky bottom-0 z-20 border-t border-outline-variant bg-surface/96 px-4 pt-3 pb-3.5 md:px-6">
            <Button size="lg" className="w-full" onClick={() => runPlan()} loading={planning}>
              {!planning && <Zap size={18} aria-hidden="true" />}
              <span>{planning ? "Calculating journey…" : "Calculate my journey"}</span>
            </Button>
            <p className="mt-2 text-center text-[11.5px] text-muted">
              Real road routing &amp; OpenStreetMap chargers. Energy and timing are estimates.
            </p>
          </div>
        )}
      </aside>

      {/* Right Interactive Map Workspace */}
      <section
        className="relative order-first h-[44vh] min-h-[310px] min-w-0 lg:order-none lg:h-auto"
        aria-label="Interactive map of Bengaluru"
      >
        <LiveMap
          className="h-full w-full"
          plan={plan}
          origin={origin}
          destination={destination}
          stations={stations}
          vehicle={plan?.input.vehicle ?? vehicle}
          selectedStationId={selected?.id}
          onSelectStation={selectStation}
          pickMode={pickMode}
          onPick={onPick}
          userLocation={userLocation}
          onLocate={useLocation}
          onTileProblem={setTilesBad}
          focus={focus}
          overlay={
            <>
              <div className="pointer-events-none absolute top-3.5 left-3.5 z-[1000] flex max-w-[calc(100%-76px)] flex-col items-start gap-2">
                {!online && (
                  <Banner tone="error" icon={<WifiOff size={14} />}>
                    Network offline — maps, routing and search require internet.
                  </Banner>
                )}
                {tilesBad && online && (
                  <Banner tone="warning" icon={<CloudOff size={14} />}>
                    Map tiles unavailable. Try switching base map in Layers.
                  </Banner>
                )}
                <StationChip
                  state={stationsState}
                  count={stations.length}
                  partial={stationsPartial}
                  onRetry={loadStations}
                />
                {planning && (
                  <div
                    className="pointer-events-auto w-72 max-w-full rounded-[22px] border border-outline-variant bg-surface p-4 shadow-elev-3"
                    role="status"
                    aria-live="polite"
                  >
                    <div className="flex items-center gap-2 text-sm font-bold text-ink">
                      <Loader2 size={16} className="animate-spin text-primary" />
                      <span>
                        {step === -1 ? "Locating addresses…" : "Calculating your journey"}
                      </span>
                    </div>
                    <ol className="mt-3 space-y-2">
                      {STEPS.map((st, i) => (
                        <li
                          key={st}
                          className={cx(
                            "flex items-center gap-2.5 text-[12.5px]",
                            (step ?? -1) >= i ? "font-medium text-ink" : "text-muted",
                          )}
                        >
                          <span
                            className={cx(
                              "flex h-4.5 w-4.5 items-center justify-center rounded-full",
                              (step ?? -1) > i
                                ? "bg-secondary text-on-secondary"
                                : (step ?? -1) === i
                                  ? "bg-primary"
                                  : "bg-surface-high",
                            )}
                          >
                            {(step ?? -1) > i ? (
                              <Check size={10} strokeWidth={3.5} />
                            ) : (step ?? -1) === i ? (
                              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                            ) : null}
                          </span>
                          <span>{st}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>

              {pickMode && (
                <div className="absolute bottom-6 left-1/2 z-[1000] flex w-max max-w-[calc(100%-24px)] -translate-x-1/2 items-center gap-2.5 rounded-full bg-inverse-surface py-2 pr-2 pl-4 text-[13px] font-semibold text-inverse-text shadow-elev-3">
                  <MousePointerClick
                    size={15}
                    className="shrink-0 text-secondary-container"
                    aria-hidden="true"
                  />
                  <span className="min-w-0">
                    Tap the map to set your{" "}
                    {pickMode === "origin" ? "starting point" : "destination"}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPickMode(null)}
                    aria-label="Cancel map selection"
                    className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/18 text-white hover:bg-white/28"
                  >
                    <X size={13} />
                  </button>
                </div>
              )}
            </>
          }
        />
        {selected && (
          <StationPanel
            station={selected}
            plan={plan}
            vehicle={plan?.input.vehicle ?? vehicle}
            onClose={() => setSelected(null)}
            onCopy={copy}
          />
        )}
      </section>
    </div>
  );
}

function Block({
  n,
  title,
  aside,
  children,
}: {
  n: number;
  title: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section aria-label={title}>
      <div className="mb-2.5 flex items-center gap-2.5 px-1">
        <span
          className="font-mono-num flex h-6 w-6 items-center justify-center rounded-full bg-primary-container text-[12px] font-bold text-on-primary-container"
          aria-hidden="true"
        >
          {n}
        </span>
        <h2 className="font-display text-[15.5px] font-bold text-ink">{title}</h2>
        <div className="ml-auto">{aside}</div>
      </div>
      {children}
    </section>
  );
}

function SpecRow({ k, v, tag }: { k: string; v: string; tag: "published" | "estimate" }) {
  return (
    <>
      <dt className="text-ink-2">{k}</dt>
      <dd className="num text-right font-semibold text-ink">{v}</dd>
      <dd>
        <Badge
          tone={tag === "published" ? "neutral" : "secondary"}
          className="!px-2 !text-[10.5px]"
        >
          {tag === "published" ? "Published" : "Estimate"}
        </Badge>
      </dd>
    </>
  );
}

function Banner({
  tone,
  icon,
  children,
}: {
  tone: "error" | "warning";
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <div
      className={cx(
        "pointer-events-auto flex items-center gap-2 rounded-full px-3.5 py-2 text-[12px] font-semibold shadow-elev-2",
        tone === "error" ? "bg-error text-white" : "bg-warning text-white",
      )}
      role="alert"
    >
      <span className="shrink-0">{icon}</span> {children}
    </div>
  );
}

function StationChip({
  state,
  count,
  partial,
  onRetry,
}: {
  state: "loading" | "ok" | "error";
  count: number;
  partial: boolean;
  onRetry: () => void;
}) {
  return (
    <div className="pointer-events-auto flex max-w-full flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl border border-outline-variant bg-surface/96 px-3.5 py-2 text-[12px] font-semibold text-ink shadow-elev-2">
      {state === "loading" ? (
        <>
          <Loader2 size={13} className="animate-spin text-primary" /> Loading chargers from
          OpenStreetMap…
        </>
      ) : state === "ok" ? (
        <>
          <span className="flex h-4.5 w-4.5 items-center justify-center rounded-full bg-secondary text-on-secondary">
            <Zap size={10} fill="currentColor" />
          </span>
          <span className="min-w-0">
            {count} chargers {partial ? "in central Bengaluru" : "mapped in Bengaluru"}
          </span>
          <Badge tone="warning" className="!px-2 !py-0 !text-[10px]">
            Published · not live
          </Badge>
        </>
      ) : (
        <>
          <TriangleAlert size={13} className="text-warning" /> Charging station info unavailable
          <button
            type="button"
            onClick={onRetry}
            className="cursor-pointer rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold text-on-primary hover:bg-primary-hover"
          >
            Retry
          </button>
        </>
      )}
    </div>
  );
}

function PlanErrorCard({ error, onRetry }: { error: ApiError; onRetry: () => void }) {
  const title =
    error.kind === "offline"
      ? "Network connection lost"
      : error.kind === "no-route"
        ? "No drivable route found"
        : error.kind === "rate-limited"
          ? "Too many requests"
          : error.kind === "timeout"
            ? "Mapping service timed out"
            : `${error.service.split(" (")[0]} unavailable`;
  const hint =
    error.kind === "no-route"
      ? "There is no drivable road connection between these points (for example inside a campus, lake or restricted zone). Try moving the pin to a nearby road."
      : error.kind === "offline"
        ? "Reconnect to the internet and try again."
        : "The public mapping API may be temporarily busy. Wait a moment and try again.";
  return (
    <Notice
      tone="error"
      role="alert"
      icon={<TriangleAlert size={18} />}
      title={title}
      action={
        error.kind !== "no-route" ? (
          <Button size="sm" onClick={onRetry}>
            Try again
          </Button>
        ) : undefined
      }
    >
      {error.message} {hint}
    </Notice>
  );
}
