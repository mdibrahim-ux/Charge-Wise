import { useEffect, useState, type MouseEvent, type ReactNode } from "react";
import { basePath } from "./asset";

export type RouteName = "home" | "plan" | "vehicles" | "analytics" | "notfound";
type PageRoute = Exclude<RouteName, "notfound">;

const PATHS: Record<PageRoute, string> = {
  home: "/",
  plan: "/plan",
  vehicles: "/vehicles",
  analytics: "/analytics",
};
/** Old URLs that should keep working. */
const ALIASES: Record<string, PageRoute> = {
  "/trip": "plan",
  "/planner": "plan",
  "/home": "home",
  "/index.html": "home",
};

const SITE = "ChargeWise";
export const ROUTE_META: Record<RouteName, { title: string; description: string }> = {
  home: {
    title: `${SITE} — Every Journey. Fully Charged.`,
    description:
      "Plan electric scooter trips across Bengaluru on real roads. ChargeWise estimates range, arrival battery and charging stops for Ather, TVS, Ola and Bajaj EVs, with a safety reserve.",
  },
  plan: {
    title: `Bengaluru EV Trip Planner · ${SITE}`,
    description:
      "Plan an EV two-wheeler journey in Bengaluru with real road routes, OpenStreetMap charging stations, terrain- and weather-aware battery estimates and a configurable safety reserve.",
  },
  vehicles: {
    title: `Compare Electric Scooters · ${SITE}`,
    description:
      "Compare the Ather 450X, Ather Rizta, TVS iQube, Ola S1 Pro and Bajaj Chetak: published manufacturer specifications side by side with real-world range estimates.",
  },
  analytics: {
    title: `Analytics & Range Model · ${SITE}`,
    description:
      "Train a personal machine-learning range model on your own rides and explore EV riding analytics: efficiency, estimate accuracy and charging behaviour.",
  },
  notfound: {
    title: `Page not found · ${SITE}`,
    description:
      "The page you were looking for does not exist. Return to ChargeWise to plan an electric scooter trip in Bengaluru.",
  },
};

function lookup(path: string): RouteName {
  const clean = path.replace(/\/+$/, "") || "/";
  const hit = (Object.keys(PATHS) as PageRoute[]).find((k) => PATHS[k] === clean);
  return hit ?? ALIASES[clean] ?? "notfound";
}

function relativePath() {
  const base = basePath();
  const p = window.location.pathname;
  return p.startsWith(base) ? `/${p.slice(base.length)}` : p;
}

function parse(): RouteName {
  const hash = window.location.hash.replace(/^#/, "");
  if (hash) return lookup(hash.startsWith("/") ? hash : `/${hash}`);
  // Direct visits to a clean path (e.g. /plan) are served by the SPA fallback
  return lookup(relativePath());
}

export const hrefFor = (to: PageRoute) => `#${PATHS[to]}`;

export function navigate(to: PageRoute) {
  const target = hrefFor(to);
  if (window.location.hash === target) {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  window.location.hash = target;
}

function setMeta(selector: string, attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

export function applyRouteMeta(route: RouteName) {
  const m = ROUTE_META[route];
  document.title = m.title;
  setMeta('meta[name="description"]', "name", "description", m.description);
  setMeta('meta[property="og:title"]', "property", "og:title", m.title);
  setMeta('meta[property="og:description"]', "property", "og:description", m.description);
}

export function useRoute() {
  const [route, setRoute] = useState<RouteName>(parse);
  useEffect(() => {
    // Normalise /plan → /#/plan so in-app links and reloads stay consistent
    if (!window.location.hash && relativePath() !== "/") {
      const r = parse();
      if (r !== "notfound") window.history.replaceState(null, "", `${basePath()}${hrefFor(r)}`);
    }
    const on = () => {
      setRoute(parse());
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  useEffect(() => applyRouteMeta(route), [route]);
  return route;
}

export function Link({
  to,
  className,
  children,
  onClick,
  ariaCurrent,
}: {
  to: PageRoute;
  className?: string;
  children: ReactNode;
  onClick?: () => void;
  ariaCurrent?: boolean;
}) {
  return (
    <a
      href={hrefFor(to)}
      className={className}
      aria-current={ariaCurrent ? "page" : undefined}
      onClick={(e: MouseEvent) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        onClick?.();
        // Re-clicking the current page scrolls back to the top instead of doing nothing
        if (window.location.hash === hrefFor(to)) {
          e.preventDefault();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }}
    >
      {children}
    </a>
  );
}
