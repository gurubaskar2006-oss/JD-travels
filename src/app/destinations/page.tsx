import { DiscoveryClient } from "@/components/discovery/DiscoveryClient";

export const metadata = {
  title: "Discover — JD TOURS & TRAVELS",
  description:
    "Explore South India, India, and international journeys filtered by region, state, duration, and style.",
};

interface PageProps {
  searchParams: Promise<{ region?: string; type?: string; state?: string }>;
}

export default async function DestinationsPage({ searchParams }: PageProps) {
  const params = await searchParams;

  return (
    <div className="min-h-screen pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-[1520px] px-5 sm:px-8 lg:px-12">
        <div className="mb-10 max-w-2xl">
          <h1 className="text-[clamp(2.6rem,5.5vw,4.5rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-[#f5f3ee]">
            {params.state ? params.state : "Discover destinations"}
          </h1>
          <p className="mt-3 text-[17px] text-[#b8c9cc]/88">
            Filter across South India, India, and international escapes.
          </p>
        </div>

        <DiscoveryClient
          initialRegion={params.region}
          initialType={params.type}
          initialState={params.state}
        />
      </div>
    </div>
  );
}
