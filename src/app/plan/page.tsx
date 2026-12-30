import { TripBuilderWizard } from "@/components/planner/TripBuilderWizard";

export const metadata = {
  title: "JD Journey Studio — JD TOURS & TRAVELS",
  description:
    "Customise multi-stop routes, compare sample itineraries, save favourites locally, and preview a structured enquiry.",
};

interface PageProps {
  searchParams: Promise<{ destination?: string }>;
}

export default async function PlanPage({ searchParams }: PageProps) {
  const params = await searchParams;

  return (
    <div className="min-h-screen pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-medium tracking-[0.16em] text-[#c9b89a]">
            JD JOURNEY STUDIO
          </p>
          <h1 className="mt-2 text-[clamp(2.6rem,5.5vw,4.4rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-[#f5f3ee]">
            Shape your journey
          </h1>
          <p className="mt-3 text-[17px] text-[#b8c9cc]/88">
            Add stops, compare itineraries, save favourites locally, and preview your route.
          </p>
        </div>

        <TripBuilderWizard initialDestinationSlug={params.destination} />
      </div>
    </div>
  );
}
