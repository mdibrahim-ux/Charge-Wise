import { MotionConfig } from "motion/react";
import { lazy, Suspense } from "react";
import { HomeChargingSection } from "../components/home/HomeChargingSection";
import { HomeFeatureStory } from "../components/home/HomeFeatureStory";
import { HomeFinalCTA } from "../components/home/HomeFinalCTA";
import { HomeHero } from "../components/home/HomeHero";
import { HomeHowItWorks } from "../components/home/HomeHowItWorks";
import { HomeTripPreview } from "../components/home/HomeTripPreview";
import { HomeVehicleShowcase } from "../components/home/HomeVehicleShowcase";
import type { SampleRoute } from "../components/home/sampleRoutes";
import { VEHICLES, type Vehicle } from "../data/vehicles";
import { navigate } from "../lib/router";
import { presetPlanner } from "../state/plannerSession";
import { useTrip } from "../state/TripContext";

const HomeAnalyticsSection = lazy(() =>
  import("../components/home/HomeAnalyticsSection").then((m) => ({
    default: m.HomeAnalyticsSection,
  })),
);

function AnalyticsFallback() {
  return (
    <section className="bg-home-canvas py-20 lg:py-28" aria-label="Loading analytics preview">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-6 lg:px-8">
        <div className="h-[340px] rounded-[26px] border border-home-hairline bg-home-surface" />
      </div>
    </section>
  );
}

export function Landing() {
  const trip = useTrip();

  const launchSample = (sample: SampleRoute) => {
    trip.set({ vehicleId: VEHICLES[sample.vehicleIdx].id });
    presetPlanner(sample.origin, sample.destination);
    navigate("plan");
  };

  const handleSelectVehicle = (vehicle: Vehicle) => {
    trip.set({ vehicleId: vehicle.id });
    navigate("plan");
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="bg-home-canvas text-home-ink">
        <HomeHero />
        <HomeTripPreview onLaunchSample={launchSample} />
        <HomeFeatureStory />
        <HomeHowItWorks />
        <HomeVehicleShowcase onSelectVehicle={handleSelectVehicle} />
        <HomeChargingSection />
        <Suspense fallback={<AnalyticsFallback />}>
          <HomeAnalyticsSection />
        </Suspense>
        <HomeFinalCTA />
      </div>
    </MotionConfig>
  );
}
