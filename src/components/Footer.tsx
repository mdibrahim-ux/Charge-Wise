import { ArrowUpRight, ChevronRight, Mail, Phone, ShieldAlert } from "lucide-react";
import { CONTACT, mailHref, telHref } from "../data/contact";
import { IMAGE_CREDITS, MANUFACTURER_IMAGES } from "../data/imageCredits";
import { Link } from "../lib/router";
import { Logo } from "./Logo";

const EXTERNAL: [string, string][] = [
  ["OpenStreetMap", "https://www.openstreetmap.org/copyright"],
  ["OSRM routing", "https://project-osrm.org/"],
  ["OpenRouteService", "https://openrouteservice.org/"],
  ["Photon search", "https://photon.komoot.io/"],
  ["Open-Meteo", "https://open-meteo.com/"],
];

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-outline-variant bg-surface-low pb-20 text-[13.5px] md:pb-0">
      <div className="mx-auto grid max-w-[1280px] gap-10 px-5 pt-14 pb-10 sm:grid-cols-2 md:px-6 lg:grid-cols-[1.5fr_1fr_1fr_1.25fr]">
        <div className="max-w-sm">
          <Link to="home" className="-ml-1 inline-flex rounded-full p-1">
            <span className="sr-only">ChargeWise home</span>
            <Logo size={26} />
          </Link>
          <p className="mt-4 leading-relaxed text-ink-2">
            Battery-aware trip planning for electric two-wheelers across Bengaluru, built on real
            road networks, terrain elevation and weather data.
          </p>
          <p className="mt-3 text-[12.5px] leading-relaxed text-muted">
            Charger listings are sourced from OpenStreetMap and are never shown as live real-time
            availability. Energy and range calculations are estimates, not guarantees.
          </p>
        </div>

        <nav aria-label="Product navigation">
          <h2 className="font-display mb-3.5 text-[14px] font-bold text-ink">Platform</h2>
          <ul className="space-y-2.5">
            <li>
              <Link to="home" className="text-ink-2 transition-colors hover:text-primary">
                Overview
              </Link>
            </li>
            <li>
              <Link to="plan" className="text-ink-2 transition-colors hover:text-primary">
                Live trip planner
              </Link>
            </li>
            <li>
              <Link to="vehicles" className="text-ink-2 transition-colors hover:text-primary">
                Electric scooters
              </Link>
            </li>
            <li>
              <Link to="analytics" className="text-ink-2 transition-colors hover:text-primary">
                Analytics &amp; range model
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label="Open data sources">
          <h2 className="font-display mb-3.5 text-[14px] font-bold text-ink">Open data sources</h2>
          <ul className="space-y-2.5">
            {EXTERNAL.map(([label, href]) => (
              <li key={href}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-ink-2 transition-colors hover:text-primary"
                >
                  {label} <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="font-display mb-3.5 text-[14px] font-bold text-ink">
            Support &amp; contact
          </h2>
          <ul className="space-y-3">
            <li>
              <a
                href={mailHref(CONTACT.email, "ChargeWise enquiry")}
                className="inline-flex items-center gap-2.5 text-ink-2 transition-colors hover:text-primary"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-container text-on-primary-container">
                  <Mail size={14} aria-hidden="true" />
                </span>
                <span className="break-all">{CONTACT.email}</span>
              </a>
            </li>
            <li>
              <a
                href={telHref(CONTACT.phone)}
                className="inline-flex items-center gap-2.5 text-ink-2 transition-colors hover:text-primary"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary-container text-on-secondary-container">
                  <Phone size={14} aria-hidden="true" />
                </span>
                <span className="num">{CONTACT.phone}</span>
              </a>
            </li>
            <li>
              <a
                href={telHref(CONTACT.emergency)}
                className="inline-flex items-center gap-2.5 text-ink-2 transition-colors hover:text-error"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-error-container text-on-error-container">
                  <ShieldAlert size={14} aria-hidden="true" />
                </span>
                <span>Road emergency: {CONTACT.emergency}</span>
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="mx-auto max-w-[1280px] px-5 md:px-6">
        <details className="group rounded-[20px] border border-outline-variant bg-surface p-4">
          <summary className="cursor-pointer list-none font-semibold text-ink marker:hidden">
            <span className="inline-flex items-center gap-1.5">
              Photo &amp; data attribution
              <ChevronRight
                size={15}
                className="text-muted transition-transform group-open:rotate-90"
                aria-hidden="true"
              />
            </span>
          </summary>
          <ul className="mt-3 space-y-1.5 text-[12px] leading-relaxed text-ink-2">
            {IMAGE_CREDITS.map((c) => (
              <li key={c.file} className="break-words">
                <span className="font-semibold text-ink">{c.subject}:</span>{" "}
                <a
                  className="text-primary hover:underline"
                  href={c.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  “{c.title}”
                </a>{" "}
                by {c.author},{" "}
                <a
                  className="text-primary hover:underline"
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
                <span className="font-semibold text-ink">{m.subject}:</span> product images ©{" "}
                <a
                  className="text-primary hover:underline"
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
              <span className="font-semibold text-ink">Map &amp; telemetry data:</span> ©
              OpenStreetMap contributors (ODbL). Routing via OpenRouteService / OSRM. Place search
              via Photon &amp; Nominatim. Elevation &amp; weather via Open-Meteo.
            </li>
          </ul>
        </details>
      </div>

      <div className="mx-auto mt-8 flex max-w-[1280px] flex-col justify-between gap-2 border-t border-outline-variant px-5 py-6 text-[12px] text-muted md:flex-row md:px-6">
        <span>© {year} ChargeWise. All rights reserved.</span>
        <span>Range estimates are not guarantees. Always ride with a safety reserve.</span>
      </div>
    </footer>
  );
}
