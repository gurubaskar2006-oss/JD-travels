import { CinematicHero } from "@/components/hero/CinematicHero";
import { SouthIndiaShowcase } from "@/components/sections/SouthIndiaShowcase";
import { InteractiveGlobeSection } from "@/components/globe/InteractiveGlobeSection";
import { ExploreIndiaEditorial } from "@/components/sections/ExploreIndiaEditorial";
import { InternationalFilmstrip } from "@/components/sections/InternationalFilmstrip";
import { JourneyStylesStrip } from "@/components/sections/JourneyStylesStrip";
import { ClosingPlanCTA } from "@/components/sections/ClosingPlanCTA";
import { ContactSection } from "@/components/sections/ContactSection";

export default function HomePage() {
  return (
    <>
      <CinematicHero />
      <SouthIndiaShowcase />
      <InteractiveGlobeSection />
      <ExploreIndiaEditorial />
      <InternationalFilmstrip />
      <JourneyStylesStrip />
      <ClosingPlanCTA />
      <ContactSection />
    </>
  );
}
