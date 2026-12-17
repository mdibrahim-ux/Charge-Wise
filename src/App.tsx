import { CheckCircle2, Info, Loader2, X, XCircle } from "lucide-react";
import { lazy, Suspense } from "react";
import { Footer } from "./components/Footer";
import { Nav } from "./components/Nav";
import { cx } from "./components/ui";
import { useRoute } from "./lib/router";
import { Landing } from "./pages/Landing";
import { NotFound } from "./pages/NotFound";
import { TripProvider, useTrip } from "./state/TripContext";

// Heavy interactive pages load on demand so the landing page stays fast
const LivePlanner = lazy(() =>
  import("./pages/LivePlanner").then((m) => ({ default: m.LivePlanner })),
);
const Vehicles = lazy(() => import("./pages/Vehicles").then((m) => ({ default: m.Vehicles })));
const Analytics = lazy(() => import("./pages/Analytics").then((m) => ({ default: m.Analytics })));

const PAGES = {
  home: Landing,
  plan: LivePlanner,
  vehicles: Vehicles,
  analytics: Analytics,
  notfound: NotFound,
};

function PageLoading() {
  return (
    <div
      className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-muted"
      role="status"
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-container text-primary">
        <Loader2 size={22} className="animate-spin" />
      </span>
      <span className="text-sm font-medium text-ink-2">Loading ChargeWise…</span>
    </div>
  );
}

function Shell() {
  const route = useRoute();
  const { toastMsg, dismissToast } = useTrip();
  const Page = PAGES[route];
  const isHome = route === "home";

  return (
    <div
      className={cx(
        "min-h-dvh",
        isHome ? "cw-home bg-home-canvas text-home-ink" : "bg-canvas text-ink",
      )}
    >
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main")?.focus();
        }}
        className={cx(
          "sr-only z-[3000] rounded-full px-4 py-2 text-sm font-semibold focus:not-sr-only focus:fixed focus:top-3 focus:left-3",
          isHome ? "bg-home-lime text-home-on-lime" : "bg-primary text-on-primary shadow-elev-2",
        )}
      >
        Skip to content
      </a>

      <Nav route={route} />

      <main
        id="main"
        key={route}
        className={cx("animate-fade-in outline-none", route === "plan" && "pb-16 md:pb-0")}
        tabIndex={-1}
      >
        <Suspense fallback={<PageLoading />}>
          <Page />
        </Suspense>
      </main>

      {route !== "plan" && <Footer dark={isHome} />}

      <div
        className="pointer-events-none fixed inset-x-0 bottom-[max(5rem,calc(4.5rem+env(safe-area-inset-bottom)))] z-[2500] flex justify-center px-4 md:bottom-6"
        aria-live={toastMsg?.tone === "error" ? "assertive" : "polite"}
        role={toastMsg?.tone === "error" ? "alert" : "status"}
      >
        {toastMsg && (
          <div
            key={toastMsg.id}
            className="pointer-events-auto flex max-w-md animate-fade-up items-center gap-3 rounded-2xl bg-inverse-surface py-3 pr-2.5 pl-4 text-[13.5px] font-medium text-inverse-text shadow-elev-3"
          >
            {toastMsg.tone === "success" ? (
              <CheckCircle2
                size={18}
                className="shrink-0 text-secondary-container"
                aria-hidden="true"
              />
            ) : toastMsg.tone === "error" ? (
              <XCircle size={18} className="shrink-0 text-tertiary-container" aria-hidden="true" />
            ) : (
              <Info size={18} className="shrink-0 text-primary-container" aria-hidden="true" />
            )}
            <span className="min-w-0 leading-snug">{toastMsg.text}</span>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-inverse-text/75 transition-colors hover:bg-white/15 hover:text-white"
            >
              <X size={15} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <TripProvider>
      <Shell />
    </TripProvider>
  );
}
