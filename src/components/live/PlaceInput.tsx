import {
  Crosshair,
  Loader2,
  LocateFixed,
  MapPin,
  MousePointerClick,
  Navigation,
  Search,
  X,
} from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { searchPlaces, searchPlacesExplicit, type GeoPlace } from "../../live/geocoding";
import { ApiError } from "../../live/http";
import { cx } from "../ui";

/** Instant zero-latency Bengaluru hubs for Uber/Rapido-style search-as-you-type. */
export const QUICK_PLACES: GeoPlace[] = [
  {
    id: "qp-ind",
    name: "Indiranagar",
    secondary: "100 Feet Road, East Bengaluru",
    lat: 12.9784,
    lon: 77.6408,
    source: "map",
  },
  {
    id: "qp-kor",
    name: "Koramangala",
    secondary: "4th–8th Block, South East Bengaluru",
    lat: 12.9352,
    lon: 77.6245,
    source: "map",
  },
  {
    id: "qp-wf",
    name: "Whitefield",
    secondary: "ITPL Main Road, East Bengaluru",
    lat: 12.9698,
    lon: 77.75,
    source: "map",
  },
  {
    id: "qp-ec",
    name: "Electronic City",
    secondary: "Phase 1 & 2, Hosur Road",
    lat: 12.8452,
    lon: 77.6602,
    source: "map",
  },
  {
    id: "qp-hsr",
    name: "HSR Layout",
    secondary: "27th Main, South East Bengaluru",
    lat: 12.9121,
    lon: 77.6446,
    source: "map",
  },
  {
    id: "qp-mgr",
    name: "MG Road",
    secondary: "Central Business District, Bengaluru",
    lat: 12.9756,
    lon: 77.6066,
    source: "map",
  },
  {
    id: "qp-maj",
    name: "Majestic (Kempegowda Bus Station)",
    secondary: "Gandhinagar, Central Bengaluru",
    lat: 12.9778,
    lon: 77.5713,
    source: "map",
  },
  {
    id: "qp-kia",
    name: "Kempegowda International Airport",
    secondary: "Devanahalli, North Bengaluru",
    lat: 13.1986,
    lon: 77.7066,
    source: "map",
  },
  {
    id: "qp-heb",
    name: "Hebbal",
    secondary: "Outer Ring Road, North Bengaluru",
    lat: 13.0358,
    lon: 77.597,
    source: "map",
  },
  {
    id: "qp-jay",
    name: "Jayanagar",
    secondary: "4th Block, South Bengaluru",
    lat: 12.9308,
    lon: 77.5838,
    source: "map",
  },
  {
    id: "qp-jpn",
    name: "JP Nagar",
    secondary: "Phase 1–7, South Bengaluru",
    lat: 12.9063,
    lon: 77.5857,
    source: "map",
  },
  {
    id: "qp-mar",
    name: "Marathahalli",
    secondary: "Outer Ring Road, East Bengaluru",
    lat: 12.9591,
    lon: 77.6974,
    source: "map",
  },
  {
    id: "qp-bel",
    name: "Bellandur",
    secondary: "Outer Ring Road, South East Bengaluru",
    lat: 12.9259,
    lon: 77.6762,
    source: "map",
  },
  {
    id: "qp-btm",
    name: "BTM Layout",
    secondary: "Stage 1 & 2, South Bengaluru",
    lat: 12.9166,
    lon: 77.6101,
    source: "map",
  },
  {
    id: "qp-slk",
    name: "Silk Board Junction",
    secondary: "Hosur Road / ORR, South Bengaluru",
    lat: 12.9177,
    lon: 77.6238,
    source: "map",
  },
  {
    id: "qp-yel",
    name: "Yelahanka",
    secondary: "New Town, North Bengaluru",
    lat: 13.1007,
    lon: 77.5963,
    source: "map",
  },
  {
    id: "qp-mal",
    name: "Malleshwaram",
    secondary: "8th Cross, North West Bengaluru",
    lat: 13.0031,
    lon: 77.5643,
    source: "map",
  },
  {
    id: "qp-raj",
    name: "Rajajinagar",
    secondary: "West Bengaluru",
    lat: 12.9982,
    lon: 77.553,
    source: "map",
  },
  {
    id: "qp-ysh",
    name: "Yeshwanthpur",
    secondary: "Tumkur Road, North West Bengaluru",
    lat: 13.0285,
    lon: 77.5409,
    source: "map",
  },
  {
    id: "qp-krp",
    name: "KR Puram",
    secondary: "Old Madras Road, East Bengaluru",
    lat: 13.017,
    lon: 77.7044,
    source: "map",
  },
  {
    id: "qp-sar",
    name: "Sarjapur Road",
    secondary: "Kaikondrahalli, South East Bengaluru",
    lat: 12.9102,
    lon: 77.6845,
    source: "map",
  },
  {
    id: "qp-bsk",
    name: "Banashankari",
    secondary: "Stage 2 & 3, South Bengaluru",
    lat: 12.9255,
    lon: 77.5468,
    source: "map",
  },
  {
    id: "qp-cub",
    name: "Cubbon Park",
    secondary: "Kasturba Road, Central Bengaluru",
    lat: 12.9763,
    lon: 77.5929,
    source: "map",
  },
  {
    id: "qp-bgt",
    name: "Bannerghatta Road",
    secondary: "Arekere / Meenakshi Mall, South Bengaluru",
    lat: 12.8897,
    lon: 77.597,
    source: "map",
  },
];

export const EXAMPLE_PLACES = QUICK_PLACES.slice(0, 12).map((p) => p.name);

type Props = {
  kind: "origin" | "destination";
  label: string;
  placeholder: string;
  value: GeoPlace | null;
  text: string;
  onText: (t: string) => void;
  onSelect: (p: GeoPlace | null) => void;
  error?: string | null;
  picking: boolean;
  onPickOnMap: () => void;
  onUseLocation?: () => void;
  locating?: boolean;
  hideLeftBadge?: boolean;
};

type Status = "idle" | "loading" | "done" | "error";

function HighlightMatch({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <strong className="font-bold text-primary">{text.slice(idx, idx + q.length)}</strong>
      {text.slice(idx + q.length)}
    </>
  );
}

export function PlaceInput({
  kind,
  label,
  placeholder,
  value,
  text,
  onText,
  onSelect,
  error,
  picking,
  onPickOnMap,
  onUseLocation,
  locating,
  hideLeftBadge,
}: Props) {
  const [open, setOpen] = useState(false);
  const [liveResults, setLiveResults] = useState<GeoPlace[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [errMsg, setErrMsg] = useState("");
  const [active, setActive] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);
  const id = useId();
  const typed = text.trim();
  const browsing = !typed || (value && typed === value.name);

  // Instant local Bengaluru matches as the user types (like Uber/Rapido)
  const instantMatches = useMemo(() => {
    if (browsing || !typed) return [];
    const q = typed.toLowerCase();
    return QUICK_PLACES.filter(
      (p) => p.name.toLowerCase().includes(q) || p.secondary.toLowerCase().includes(q),
    ).slice(0, 5);
  }, [typed, browsing]);

  // Merge instant matches + live Photon results, deduped by name/coords
  const combinedResults = useMemo(() => {
    const out: GeoPlace[] = [...liveResults];
    for (const local of instantMatches) {
      const exists = out.some(
        (r) =>
          r.name.toLowerCase() === local.name.toLowerCase() ||
          (Math.abs(r.lat - local.lat) < 0.008 && Math.abs(r.lon - local.lon) < 0.008),
      );
      if (!exists) out.unshift(local);
    }
    return out.slice(0, 8);
  }, [liveResults, instantMatches]);

  useEffect(() => {
    if (!open || browsing || typed.length < 2) {
      setLiveResults([]);
      setStatus("idle");
      return;
    }
    const ctrl = new AbortController();
    setStatus("loading");
    const t = setTimeout(() => {
      searchPlaces(typed, ctrl.signal)
        .then((r) => {
          setLiveResults(r);
          setActive(0);
          setStatus("done");
        })
        .catch((e) => {
          if (e instanceof ApiError && e.kind === "aborted") return;
          setErrMsg(e instanceof ApiError ? e.message : "Live search unavailable.");
          setStatus("error");
        });
    }, 220);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [typed, open, browsing]);

  useEffect(() => {
    const on = (e: MouseEvent) => !wrap.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", on);
    return () => document.removeEventListener("mousedown", on);
  }, []);

  const choose = (p: GeoPlace) => {
    onSelect(p);
    onText(p.name);
    setOpen(false);
  };

  const searchNow = async () => {
    if (typed.length < 2) return;
    setOpen(true);
    setStatus("loading");
    try {
      const r = await searchPlacesExplicit(typed);
      setLiveResults(r);
      setActive(0);
      setStatus("done");
    } catch (e) {
      setErrMsg(e instanceof ApiError ? e.message : "Search failed.");
      setStatus("error");
    }
  };

  return (
    <div ref={wrap} className="relative">
      <label
        htmlFor={id}
        className="mb-1 flex items-center justify-between px-0.5 text-[11.5px] font-semibold text-ink-2"
      >
        <span>{label}</span>
        {value && (
          <span className="font-mono-num text-[10.5px] font-normal text-muted">
            {value.source === "gps" ? "Live GPS · " : ""}
            {value.lat.toFixed(4)}, {value.lon.toFixed(4)}
          </span>
        )}
      </label>

      <div
        className={cx(
          "flex h-12 items-center gap-2 rounded-[16px] border pr-1.5 pl-2.5 transition-all duration-150",
          error
            ? "border-error bg-error-container/45 ring-2 ring-error/15"
            : open || picking
              ? "border-primary bg-surface ring-2 ring-primary/18"
              : "border-outline-variant bg-surface-low hover:border-outline hover:bg-surface",
        )}
      >
        {!hideLeftBadge &&
          (kind === "origin" ? (
            <span
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary"
              aria-hidden="true"
            >
              <span className="h-2.5 w-2.5 rounded-full bg-white" />
            </span>
          ) : (
            <span
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-tertiary text-on-tertiary"
              aria-hidden="true"
            >
              <MapPin size={14} />
            </span>
          ))}

        <input
          id={id}
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-invalid={!!error}
          autoComplete="off"
          className="h-full min-w-0 flex-1 bg-transparent text-[14.5px] font-medium text-ink outline-none placeholder:font-normal placeholder:text-muted"
          placeholder={
            locating
              ? "Fetching live GPS location…"
              : picking
                ? "Tap a point on the map…"
                : placeholder
          }
          value={locating ? "" : text}
          onFocus={(e) => {
            setOpen(true);
            e.target.select();
          }}
          onChange={(e) => {
            onText(e.target.value);
            if (value) onSelect(null);
            setActive(0);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(Math.max(0, combinedResults.length - 1), a + 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(0, a - 1));
            } else if (e.key === "Enter" && combinedResults[active]) {
              e.preventDefault();
              choose(combinedResults[active]);
            } else if (e.key === "Enter" && typed.length >= 2) {
              e.preventDefault();
              searchNow();
            } else if (e.key === "Escape") {
              setOpen(false);
            }
          }}
        />

        {status === "loading" && (
          <Loader2 size={15} className="shrink-0 animate-spin text-primary" aria-hidden="true" />
        )}

        {text && !locating && (
          <button
            type="button"
            aria-label={`Clear ${label}`}
            onClick={() => {
              onText("");
              onSelect(null);
              setLiveResults([]);
            }}
            className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full bg-surface-high text-ink-2 transition-colors hover:bg-surface-highest hover:text-ink"
          >
            <X size={13} />
          </button>
        )}

        <button
          type="button"
          aria-label={`Choose ${label.toLowerCase()} on the map`}
          aria-pressed={picking}
          title="Pick on map"
          onClick={onPickOnMap}
          className={cx(
            "motion-tactile flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full",
            picking
              ? "bg-primary text-on-primary shadow-elev-1"
              : "bg-surface text-primary shadow-elev-1 hover:bg-primary-container",
          )}
        >
          <MousePointerClick size={14} />
        </button>

        {onUseLocation && (
          <button
            type="button"
            aria-label="Fetch current live location"
            title="Fetch current live location"
            onClick={onUseLocation}
            className={cx(
              "motion-tactile flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-secondary-container text-on-secondary-container shadow-elev-1 hover:bg-secondary hover:text-on-secondary",
              locating && "animate-pulse",
            )}
          >
            <Crosshair size={14} />
          </button>
        )}
      </div>

      {error && (
        <p className="mt-1.5 px-1.5 text-[12px] font-semibold text-on-error-container" role="alert">
          {error}
        </p>
      )}

      {open && !picking && (
        <div
          id={`${id}-list`}
          role="listbox"
          className="absolute top-full right-0 left-0 z-[1250] mt-2 animate-fade-in overflow-hidden rounded-[22px] border border-outline-variant bg-surface shadow-elev-3"
        >
          {/* Uber / Rapido-style quick live actions at top of dropdown */}
          <div className="divide-y divide-outline-variant/60 border-b border-outline-variant bg-surface-low/80">
            {onUseLocation && (
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setOpen(false);
                  onUseLocation();
                }}
                className="flex w-full cursor-pointer items-center gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-secondary-container/45"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-on-secondary">
                  {locating ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <LocateFixed size={14} />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[13.5px] font-bold text-ink">
                    {locating ? "Fetching live GPS location…" : "Use current live location"}
                  </span>
                  <span className="block text-[11.5px] text-ink-2">
                    Detect via browser GPS in Bengaluru
                  </span>
                </span>
              </button>
            )}
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                setOpen(false);
                onPickOnMap();
              }}
              className="flex w-full cursor-pointer items-center gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-primary-tint"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-container text-on-primary-container">
                <MousePointerClick size={14} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13.5px] font-semibold text-ink">
                  Set location on map
                </span>
                <span className="block text-[11.5px] text-muted">
                  Tap anywhere in Bengaluru to drop a pin
                </span>
              </span>
            </button>
          </div>

          {browsing ? (
            <div className="p-3.5">
              <div className="eyebrow mb-2">Popular Bengaluru destinations</div>
              <ul className="max-h-60 divide-y divide-outline-variant/50 overflow-y-auto scrollbar-thin">
                {QUICK_PLACES.slice(0, 8).map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => choose(p)}
                      className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-primary-tint"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-container text-muted">
                        <Navigation size={13} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13.5px] font-semibold text-ink">
                          {p.name}
                        </span>
                        <span className="block truncate text-[11.5px] text-muted">
                          {p.secondary}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : combinedResults.length > 0 ? (
            <ul className="max-h-72 overflow-auto py-1.5 scrollbar-thin">
              {combinedResults.map((p, i) => (
                <li key={p.id + i}>
                  <button
                    role="option"
                    aria-selected={i === active}
                    onMouseDown={(e) => e.preventDefault()}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => choose(p)}
                    type="button"
                    className={cx(
                      "flex w-full cursor-pointer items-start gap-3 px-3.5 py-2.5 text-left transition-colors",
                      i === active ? "bg-primary-tint" : "hover:bg-surface-low",
                    )}
                  >
                    <span
                      className={cx(
                        "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                        i === active
                          ? "bg-primary-container text-primary"
                          : "bg-surface-container text-muted",
                      )}
                    >
                      <MapPin size={14} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[14px] font-semibold text-ink">
                        <HighlightMatch text={p.name} query={typed} />
                      </span>
                      <span className="block truncate text-[12px] text-muted">{p.secondary}</span>
                    </span>
                  </button>
                </li>
              ))}
              {status === "loading" && (
                <li className="flex items-center gap-2 px-3.5 py-2 text-[12px] text-muted">
                  <Loader2 size={13} className="animate-spin text-primary" /> Finding more streets
                  &amp; landmarks…
                </li>
              )}
              <li className="border-t border-outline-variant/60 px-3.5 pt-2 pb-1 text-[10.5px] text-muted">
                Live search by Photon · © OpenStreetMap contributors
              </li>
            </ul>
          ) : status === "loading" ? (
            <div className="flex items-center gap-2.5 px-4 py-4 text-sm text-ink-2">
              <Loader2 size={15} className="animate-spin text-primary" /> Searching Bengaluru…
            </div>
          ) : status === "error" ? (
            <div className="px-4 py-4 text-sm">
              <div className="font-semibold text-on-error-container">
                Live suggestions unavailable
              </div>
              <div className="mt-0.5 text-[12px] text-ink-2">
                {errMsg} Press Enter to search directly, or drop a pin on the map.
              </div>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={searchNow}
                className="mt-3 cursor-pointer rounded-full bg-primary px-4 py-1.5 text-[12.5px] font-semibold text-on-primary hover:bg-primary-hover"
              >
                Search “{typed}”
              </button>
            </div>
          ) : (
            <div className="px-4 py-5 text-center">
              <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-surface-container text-muted">
                <Search size={17} />
              </span>
              <div className="mt-2 text-sm font-semibold text-ink">
                No matches in Bengaluru for “{typed}”
              </div>
              <div className="mt-0.5 text-[12px] text-muted">
                Try a nearby area name, landmark, or set location on the map.
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
