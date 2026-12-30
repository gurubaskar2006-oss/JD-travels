import { KeralaJourneyMode } from "@/components/journey/KeralaJourneyMode";
import { KeralaMiniature3D } from "@/components/immersive/KeralaMiniature3D";

export const metadata = {
  title: "Kerala Journey Mode — JD TOURS & TRAVELS",
  description:
    "Real MapLibre geographic Kerala route from Kochi through Munnar, Thekkady, Alleppey, and Marari, plus a procedural 3D Kerala miniature scene.",
};

export default function KeralaJourneyPage() {
  return (
    <div className="min-h-screen pb-20">
      <KeralaJourneyMode />

      {/* Genuine Procedural Three.js Miniature Kerala Scene */}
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
    </div>
  );
}
