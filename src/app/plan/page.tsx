import { TripBuilderWizard } from "@/components/planner/TripBuilderWizard";

export const metadata = {
  title: "Plan Trip — JD TOURS & TRAVELS",
  description: "Build a personalised local travel enquiry preview.",
};

interface PageProps {
  searchParams: Promise<{ destination?: string }>;
}

export default async function PlanPage({ searchParams }: PageProps) {
  const params = await searchParams;

  return (
    <div className="min-h-screen pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-4xl px-5 sm:px-8 lg:px-12">
        <div className="mb-10">
          <h1 className="text-[clamp(2.6rem,5.5vw,4.4rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-white">
            Plan your trip
          </h1>
          <p className="mt-3 text-[17px] text-white/74">
            A calm, four-step builder to generate your enquiry brief locally.
          </p>
        </div>

        <TripBuilderWizard initialDestinationSlug={params.destination} />
      </div>
    </div>
  );
}
