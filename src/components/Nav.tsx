import { ArrowRight, BarChart3, Bike, Compass, Home, Navigation } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { hrefFor, Link, type RouteName } from "../lib/router";
import { Logo } from "./Logo";
import { buttonClass, cx } from "./ui";

type NavRoute = "home" | "plan" | "vehicles" | "analytics";

const DESTINATIONS: { to: NavRoute; label: string; shortLabel: string; icon: ReactNode }[] = [
  { to: "home", label: "Home", shortLabel: "Home", icon: <Home size={18} strokeWidth={2.1} /> },
  {
    to: "plan",
    label: "Plan",
    shortLabel: "Plan",
    icon: <Compass size={18} strokeWidth={2.1} />,
  },
  {
    to: "vehicles",
    label: "Vehicles",
    shortLabel: "Vehicles",
    icon: <Bike size={18} strokeWidth={2.1} />,
  },
  {
    to: "analytics",
    label: "Analytics",
    shortLabel: "Analytics",
    icon: <BarChart3 size={18} strokeWidth={2.1} />,
  },
];

export function Nav({ route }: { route: RouteName }) {
  const [scrolled, setScrolled] = useState(false);
  const dark = route === "home";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (dark) {
    return (
      <>
        <header
          className={cx(
            "sticky top-0 z-[1500] border-b transition-colors duration-200",
            scrolled ? "border-home-border bg-home-canvas/96" : "border-transparent bg-home-canvas",
          )}
        >
          <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-4 px-5 sm:px-6 md:h-[74px] lg:px-8">
            <Link
              to="home"
              className="-ml-1 shrink-0 rounded-full p-1 transition-opacity duration-150 hover:opacity-90"
              ariaCurrent={route === "home"}
            >
              <span className="sr-only">ChargeWise home</span>
              <Logo size={30} dark />
            </Link>

            <nav
              className="hidden items-center gap-1 rounded-full border border-home-hairline bg-home-surface p-1.5 md:flex"
              aria-label="Main navigation"
            >
              {DESTINATIONS.map((item) => {
                const active = route === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    ariaCurrent={active}
                    className={cx(
                      "inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13.5px] font-semibold transition-colors duration-150",
                      active
                        ? "bg-home-elevated text-home-ink"
                        : "text-home-ink-2 hover:bg-home-container hover:text-home-ink",
                    )}
                  >
                    <span
                      className={active ? "text-home-lime" : "text-home-muted"}
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-3">
              <a
                href={hrefFor("plan")}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-home-lime px-5 text-[13.5px] font-bold text-home-on-lime transition-[background-color,transform] duration-150 hover:bg-home-lime-hover active:scale-[0.98]"
              >
                <span>Plan journey</span>
                <ArrowRight size={15} strokeWidth={2.5} aria-hidden="true" />
              </a>
            </div>
          </div>
        </header>

        {/* Charcoal Mobile Bottom Navigation Dock */}
        <nav
          aria-label="Mobile navigation"
          className="fixed inset-x-0 bottom-0 z-[1500] border-t border-home-border bg-home-low pb-[env(safe-area-inset-bottom)] md:hidden"
        >
          <ul className="mx-auto grid h-16 max-w-md grid-cols-4 items-center px-2">
            {DESTINATIONS.map((item) => {
              const active = route === item.to;
              return (
                <li key={item.to} className="flex justify-center">
                  <Link
                    to={item.to}
                    ariaCurrent={active}
                    className="flex min-h-[48px] w-full flex-col items-center justify-center gap-1 rounded-2xl px-1 py-1 text-center"
                  >
                    <span
                      className={cx(
                        "flex h-8 w-14 items-center justify-center rounded-full transition-colors duration-150",
                        active ? "bg-home-lime text-home-on-lime" : "text-home-ink-2",
                      )}
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    <span
                      className={cx(
                        "text-[11px] leading-none font-semibold",
                        active ? "text-home-lime" : "text-home-muted",
                      )}
                    >
                      {item.shortLabel}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </>
    );
  }

  return (
    <>
      <header
        className={cx(
          "sticky top-0 z-[1500] border-b transition-colors duration-200",
          scrolled
            ? "border-outline-variant bg-surface/96 shadow-elev-1"
            : "border-outline-variant/60 bg-canvas/95",
        )}
      >
        <div className="mx-auto flex h-14 max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 md:h-16">
          <Link to="home" className="-ml-1 shrink-0 rounded-full p-1" ariaCurrent={false}>
            <span className="sr-only">ChargeWise home</span>
            <Logo size={28} />
          </Link>

          <nav
            className="hidden items-center gap-1 rounded-full bg-surface-container/90 p-1 md:flex"
            aria-label="Main navigation"
          >
            {DESTINATIONS.map((item) => {
              const active = route === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  ariaCurrent={active}
                  className={cx(
                    "motion-tactile inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13.5px] font-semibold",
                    active
                      ? "bg-primary-container text-on-primary-container shadow-elev-1"
                      : "text-ink-2 hover:bg-surface hover:text-ink",
                  )}
                >
                  <span
                    className={cx(
                      "transition-transform duration-200",
                      active ? "text-primary" : "text-muted",
                    )}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  {item.label === "Plan" ? "Plan Journey" : item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {route !== "plan" ? (
              <a href={hrefFor("plan")} className={buttonClass("primary", "sm")}>
                <Navigation size={14} aria-hidden="true" />
                <span>Plan journey</span>
              </a>
            ) : (
              <span className="hidden items-center gap-1.5 rounded-full bg-secondary-container px-3 py-1.5 text-[12px] font-semibold text-on-secondary-container sm:inline-flex">
                <span className="h-2 w-2 rounded-full bg-secondary" aria-hidden="true" />
                Bengaluru Live
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Material 3 Compact Bottom Navigation Bar for Mobile */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-[1500] border-t border-outline-variant bg-surface pb-[env(safe-area-inset-bottom)] shadow-elev-2 md:hidden"
      >
        <ul className="mx-auto grid h-16 max-w-md grid-cols-4 items-center px-2">
          {DESTINATIONS.map((item) => {
            const active = route === item.to;
            return (
              <li key={item.to} className="flex justify-center">
                <Link
                  to={item.to}
                  ariaCurrent={active}
                  className="flex min-h-[48px] w-full flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1 text-center"
                >
                  <span
                    className={cx(
                      "flex h-8 w-14 items-center justify-center rounded-full transition-colors duration-200",
                      active ? "bg-primary-container text-on-primary-container" : "text-ink-2",
                    )}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span
                    className={cx(
                      "text-[11px] leading-none font-semibold",
                      active ? "text-primary" : "text-muted",
                    )}
                  >
                    {item.shortLabel}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
