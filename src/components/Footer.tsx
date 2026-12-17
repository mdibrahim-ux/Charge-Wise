import { ArrowUpRight, ChevronRight, Mail, Phone, ShieldAlert } from "lucide-react";
import { CONTACT, mailHref, telHref } from "../data/contact";
import { IMAGE_CREDITS, MANUFACTURER_IMAGES } from "../data/imageCredits";
import { Link } from "../lib/router";
import { Logo } from "./Logo";
import { cx } from "./ui";

const EXTERNAL: [string, string][] = [
  ["OpenStreetMap", "https://www.openstreetmap.org/copyright"],
  ["OSRM routing", "https://project-osrm.org/"],
  ["OpenRouteService", "https://openrouteservice.org/"],
  ["Photon search", "https://photon.komoot.io/"],
  ["Open-Meteo", "https://open-meteo.com/"],
];

export function Footer({ dark = false }: { dark?: boolean }) {
  const year = new Date().getFullYear();
  return (
    <footer
      className={cx(
        "border-t pb-20 text-[13.5px] md:pb-0",
        dark
          ? "border-home-hairline bg-home-low text-home-ink-2"
          : "border-outline-variant bg-surface-low text-ink-2",
      )}
    >
      <div className="mx-auto grid max-w-[1320px] gap-10 px-5 pt-16 pb-10 sm:grid-cols-2 md:px-6 lg:grid-cols-[1.5fr_1fr_1fr_1.25fr] lg:px-8">
        <div className="max-w-sm">
          <Link to="home" className="-ml-1 inline-flex rounded-full p-1">
            <span className="sr-only">ChargeWise home</span>
            <Logo size={26} dark={dark} />
          </Link>
          <p className={cx("mt-4 leading-relaxed", dark ? "text-home-ink-2" : "text-ink-2")}>
            Battery-aware trip planning for electric two-wheelers across Bengaluru, built on real
            road networks, terrain elevation and weather data.
          </p>
          <p
            className={cx(
              "mt-3 text-[12.5px] leading-relaxed",
              dark ? "text-home-muted" : "text-muted",
            )}
          >
            Charger listings are sourced from OpenStreetMap and are never shown as live real-time
            availability. Energy and range calculations are estimates, not guarantees.
          </p>
        </div>

        <nav aria-label="Product navigation">
          <h2
            className={cx(
              "font-display mb-3.5 text-[14px] font-bold",
              dark ? "text-home-ink" : "text-ink",
            )}
          >
            Platform
          </h2>
          <ul className="space-y-2.5">
            {(
              [
                ["home", "Overview"],
                ["plan", "Live trip planner"],
                ["vehicles", "Electric scooters"],
                ["analytics", "Analytics & range model"],
              ] as const
            ).map(([to, label]) => (
              <li key={to}>
                <Link
                  to={to}
                  className={cx(
                    "transition-colors",
                    dark ? "text-home-ink-2 hover:text-home-lime" : "text-ink-2 hover:text-primary",
                  )}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Open data sources">
          <h2
            className={cx(
              "font-display mb-3.5 text-[14px] font-bold",
              dark ? "text-home-ink" : "text-ink",
            )}
          >
            Open data sources
          </h2>
          <ul className="space-y-2.5">
            {EXTERNAL.map(([label, href]) => (
              <li key={href}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cx(
                    "inline-flex items-center gap-1 transition-colors",
                    dark ? "text-home-ink-2 hover:text-home-lime" : "text-ink-2 hover:text-primary",
                  )}
                >
                  {label} <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2
            className={cx(
              "font-display mb-3.5 text-[14px] font-bold",
              dark ? "text-home-ink" : "text-ink",
            )}
          >
            Support &amp; contact
          </h2>
          <ul className="space-y-3">
            <li>
              <a
                href={mailHref(CONTACT.email, "ChargeWise enquiry")}
                className={cx(
                  "inline-flex items-center gap-2.5 transition-colors",
                  dark ? "text-home-ink-2 hover:text-home-lime" : "text-ink-2 hover:text-primary",
                )}
              >
                <span
                  className={cx(
                    "flex h-8 w-8 items-center justify-center rounded-full",
                    dark
                      ? "bg-home-container text-home-lime"
                      : "bg-primary-container text-on-primary-container",
                  )}
                >
                  <Mail size={14} aria-hidden="true" />
                </span>
                <span className="break-all">{CONTACT.email}</span>
              </a>
            </li>
            <li>
              <a
                href={telHref(CONTACT.phone)}
                className={cx(
                  "inline-flex items-center gap-2.5 transition-colors",
                  dark ? "text-home-ink-2 hover:text-home-lime" : "text-ink-2 hover:text-primary",
                )}
              >
                <span
                  className={cx(
                    "flex h-8 w-8 items-center justify-center rounded-full",
                    dark
                      ? "bg-home-container text-home-mint"
                      : "bg-secondary-container text-on-secondary-container",
                  )}
                >
                  <Phone size={14} aria-hidden="true" />
                </span>
                <span className="num">{CONTACT.phone}</span>
              </a>
            </li>
            <li>
              <a
                href={telHref(CONTACT.emergency)}
                className={cx(
                  "inline-flex items-center gap-2.5 transition-colors",
                  dark ? "text-home-ink-2 hover:text-home-pink" : "text-ink-2 hover:text-error",
                )}
              >
                <span
                  className={cx(
                    "flex h-8 w-8 items-center justify-center rounded-full",
                    dark
                      ? "bg-home-pink-tint text-home-pink"
                      : "bg-error-container text-on-error-container",
                  )}
                >
                  <ShieldAlert size={14} aria-hidden="true" />
                </span>
                <span>Road emergency: {CONTACT.emergency}</span>
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="mx-auto max-w-[1320px] px-5 md:px-6 lg:px-8">
        <details
          className={cx(
            "group rounded-[18px] border p-4",
            dark ? "border-home-hairline bg-home-surface" : "border-outline-variant bg-surface",
          )}
        >
          <summary
            className={cx(
              "cursor-pointer list-none font-semibold marker:hidden",
              dark ? "text-home-ink" : "text-ink",
            )}
          >
            <span className="inline-flex items-center gap-1.5">
              Photo &amp; data attribution
              <ChevronRight
                size={15}
                className={cx(
                  "transition-transform group-open:rotate-90",
                  dark ? "text-home-muted" : "text-muted",
                )}
                aria-hidden="true"
              />
            </span>
          </summary>
          <ul
            className={cx(
              "mt-3 space-y-1.5 text-[12px] leading-relaxed",
              dark ? "text-home-ink-2" : "text-ink-2",
            )}
          >
            {IMAGE_CREDITS.map((c) => (
              <li key={c.file} className="break-words">
                <span className={cx("font-semibold", dark ? "text-home-ink" : "text-ink")}>
                  {c.subject}:
                </span>{" "}
                <a
                  className={
                    dark ? "text-home-lime hover:underline" : "text-primary hover:underline"
                  }
                  href={c.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  “{c.title}”
                </a>{" "}
                by {c.author},{" "}
                <a
                  className={
                    dark ? "text-home-lime hover:underline" : "text-primary hover:underline"
                  }
                  href={c.licenseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {c.license}
                </a>
                , via Wikimedia Commons.
              </li>
            ))}
            {MANUFACTURER_IMAGES.map((m) => (
              <li key={m.owner} className="break-words">
                <span className={cx("font-semibold", dark ? "text-home-ink" : "text-ink")}>
                  {m.subject}:
                </span>{" "}
                product images ©{" "}
                <a
                  className={
                    dark ? "text-home-lime hover:underline" : "text-primary hover:underline"
                  }
                  href={m.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {m.owner}
                </a>
                , supplied by the site owner.
              </li>
            ))}
            <li>
              <span className={cx("font-semibold", dark ? "text-home-ink" : "text-ink")}>
                Map &amp; telemetry data:
              </span>{" "}
              © OpenStreetMap contributors (ODbL). Routing via OpenRouteService / OSRM. Place search
              via Photon &amp; Nominatim. Elevation &amp; weather via Open-Meteo.
            </li>
          </ul>
        </details>
      </div>

      <div
        className={cx(
          "mx-auto mt-8 flex max-w-[1320px] flex-col justify-between gap-2 border-t px-5 py-6 text-[12px] md:flex-row md:px-6 lg:px-8",
          dark ? "border-home-hairline text-home-muted" : "border-outline-variant text-muted",
        )}
      >
        <span>© {year} ChargeWise. All rights reserved.</span>
        <span>Range estimates are not guarantees. Always ride with a safety reserve.</span>
      </div>
    </footer>
  );
}
