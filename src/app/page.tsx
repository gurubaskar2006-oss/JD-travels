import { CinematicHero } from "@/components/hero/CinematicHero";
import { SouthIndiaShowcase } from "@/components/sections/SouthIndiaShowcase";
import { KeralaJourneyMode } from "@/components/journey/KeralaJourneyMode";
import { InteractiveGlobeSection } from "@/components/globe/InteractiveGlobeSection";
import { ExperienceDiscovery } from "@/components/sections/ExperienceDiscovery";
import { ExploreIndiaEditorial } from "@/components/sections/ExploreIndiaEditorial";
import { InternationalFilmstrip } from "@/components/sections/InternationalFilmstrip";
import { SeasonalCalendar } from "@/components/sections/SeasonalCalendar";
import { ClosingPlanCTA } from "@/components/sections/ClosingPlanCTA";
import { ContactSection } from "@/components/sections/ContactSection";

export default function HomePage() {
  return (
    <>
      <CinematicHero />
      <SouthIndiaShowcase />
      <KeralaJourneyMode compact />
      <InteractiveGlobeSection />
      <ExperienceDiscovery />
      <ExploreIndiaEditorial />
      <InternationalFilmstrip />
      <SeasonalCalendar />
      <ClosingPlanCTA />
      <ContactSection />
    </>
  );
}
