import { KeralaJourneyMode } from "@/components/journey/KeralaJourneyMode";

export const metadata = {
  title: "Kerala Journey Mode — JD TOURS & TRAVELS",
  description:
    "Interactive 5-day Kerala geographic journey from Kochi through Munnar, Thekkady, Alleppey, and Marari.",
};

export default function KeralaJourneyPage() {
  return (
    <div className="min-h-screen">
      <KeralaJourneyMode />
    </div>
  );
}
