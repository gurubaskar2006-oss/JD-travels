import { notFound } from "next/navigation";
import { JourneyEngine } from "@/components/journey/JourneyEngine";
import { KeralaMiniature3D } from "@/components/immersive/KeralaMiniature3D";
import { getJourneyById, JOURNEYS } from "@/data/journeys";

export function generateStaticParams() {
  return JOURNEYS.map((j) => ({ id: j.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const journey = getJourneyById(id);
  if (!journey) return { title: "Journey Not Found — JD TOURS & TRAVELS" };
  return {
    title: `${journey.name} Journey — JD TOURS & TRAVELS`,
    description: `Interactive geographic route and day-by-day itinerary for ${journey.name}.`,
  };
}

export default async function DynamicJourneyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const journey = getJourneyById(id);
  if (!journey) notFound();

  return (
    <div className="min-h-screen pb-20">
      <JourneyEngine initialJourneyId={journey.id} />

      {journey.id === "kerala" && (
        <section className="mx-auto max-w-[1520px] px-5 pt-6 sm:px-8 lg:px-12">
          <div className="mb-6">
            <p className="text-xs font-medium tracking-[0.16em] text-[#c9b89a]">
              MINIATURE 3D INTERPRETATION
            </p>
            <h2 className="mt-1.5 text-[clamp(1.9rem,3.6vw,3rem)] font-semibold tracking-[-0.02em] text-[#f5f3ee]">
              Sculpted Kerala landscape
            </h2>
            <p className="mt-1.5 max-w-xl text-sm text-[#b8c9cc]/85">
              Procedural Three.js terrain depicting rolling tea hills, winding ghat roads, and a gently drifting backwater houseboat.
            </p>
          </div>
          <KeralaMiniature3D />
        </section>
      )}
    </div>
  );
}
