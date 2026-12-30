import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Check,
  Clock,
} from "lucide-react";
import {
  DESTINATIONS,
  getDestinationBySlug,
  getRelatedDestinations,
} from "@/data/destinations";
import { CinematicItinerary } from "@/components/itinerary/CinematicItinerary";
import { SOUTH_INDIA_CULTURE } from "@/data/cultureStories";
import { getJourneyForDestination } from "@/data/journeys";

export function generateStaticParams() {
  return DESTINATIONS.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const dest = getDestinationBySlug(slug);
  if (!dest) return { title: "Destination Not Found — JD TOURS & TRAVELS" };
  return {
    title: `${dest.name} — JD TOURS & TRAVELS`,
    description: dest.excerpt,
  };
}

export default async function DestinationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const dest = getDestinationBySlug(slug);
  if (!dest) notFound();

  const related = getRelatedDestinations(dest, 3);
  const culture = SOUTH_INDIA_CULTURE[dest.stateOrCountry];
  const matchedJourney = getJourneyForDestination(dest.slug);

  return (
    <article className="min-h-screen">
      {/* Full-Bleed Destination Hero */}
      <section className="relative flex min-h-[72svh] w-full flex-col justify-end overflow-hidden">
        <Image
          src={dest.image}
          alt={dest.name}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060f1f] via-[#060f1f]/35 to-[#060f1f]/25" />

        <div className="relative z-10 mx-auto w-full max-w-[1520px] px-5 pb-12 pt-28 sm:px-8 lg:px-12 lg:pb-16">
          <Link
            href="/destinations"
            className="glass-btn mb-8 inline-flex items-center gap-2 rounded-full px-4 py-2 text-[14px] font-medium text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            All destinations
          </Link>

          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div>
              <h1 className="text-[clamp(3.2rem,8vw,6.8rem)] font-semibold leading-[0.95] tracking-[-0.035em] text-white">
                {dest.name}
              </h1>
              <p className="mt-3 text-[clamp(1.1rem,2vw,1.4rem)] text-white/86">
                {dest.subtitle}
              </p>
            </div>

            <div className="glass-strong inline-flex flex-wrap gap-6 rounded-[24px] px-6 py-4">
              <div>
                <p className="text-xs text-white/60">Duration</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[15px] font-medium text-white">
                  <Clock className="h-4 w-4 text-sky-200" />
                  {dest.durationLabel}
                </p>
              </div>
              <div>
                <p className="text-xs text-white/60">Best time</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[15px] font-medium text-white">
                  <Calendar className="h-4 w-4 text-sky-200" />
                  {dest.bestSeason}
                </p>
              </div>
              <div>
                <p className="text-xs text-white/60">Region</p>
                <p className="mt-0.5 text-[15px] font-medium text-white">
                  {dest.stateOrCountry}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="mx-auto max-w-[1520px] px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-12 lg:col-span-8">
            <div className="glass rounded-[28px] p-7 sm:p-9">
              <p className="text-[19px] leading-relaxed text-white/90 sm:text-[22px]">
                {dest.editorialStory}
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {dest.travelTypes.map((type) => (
                  <span
                    key={type}
                    className="rounded-full bg-white/12 px-4 py-1.5 text-[13px] font-medium text-white/88"
                  >
                    {type}
                  </span>
                ))}
              </div>
            </div>

            {/* Cinematic Interactive Day-by-Day Timeline */}
            <CinematicItinerary
              destinationName={dest.name}
              days={dest.itinerary}
              images={dest.galleryImages}
            />

            {/* Local Culture & Storytelling (South India) */}
            {culture && (
              <div className="glass-strong glass-forest rounded-[28px] p-6 sm:p-8 space-y-5">
                <div>
                  <p className="text-xs font-medium tracking-[0.16em] text-[#c9b89a]">
                    LOCAL CULTURE &amp; HERITAGE
                  </p>
                  <h2 className="mt-1 text-2xl font-semibold text-[#f5f3ee]">
                    Experiencing {culture.state}
                  </h2>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 text-sm">
                  <div className="rounded-2xl bg-[#101820]/45 p-4">
                    <p className="text-xs font-semibold text-[#c9b89a]">Cuisine</p>
                    <p className="mt-1 text-[#f5f3ee]/82">{culture.food}</p>
                  </div>
                  <div className="rounded-2xl bg-[#101820]/45 p-4">
                    <p className="text-xs font-semibold text-[#c9b89a]">Traditions &amp; Arts</p>
                    <p className="mt-1 text-[#f5f3ee]/82">{culture.tradition}</p>
                  </div>
                  <div className="rounded-2xl bg-[#101820]/45 p-4">
                    <p className="text-xs font-semibold text-[#c9b89a]">Architecture</p>
                    <p className="mt-1 text-[#f5f3ee]/82">{culture.architecture}</p>
                  </div>
                  <div className="rounded-2xl bg-[#101820]/45 p-4">
                    <p className="text-xs font-semibold text-[#c9b89a]">Crafts &amp; Wellness</p>
                    <p className="mt-1 text-[#f5f3ee]/82">{culture.wellnessOrCraft}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Moodboard Gallery */}
            <div className="grid gap-4 sm:grid-cols-3">
              {dest.galleryImages.map((img, i) => (
                <div
                  key={`${img}-${i}`}
                  className="relative aspect-[4/3] overflow-hidden rounded-[22px] border border-white/15"
                >
                  <Image
                    src={img}
                    alt={`${dest.name} view ${i + 1}`}
                    fill
                    sizes="(max-width: 640px) 100vw, 28vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Sticky Glass Sidebar */}
          <aside className="lg:col-span-4">
            <div className="glass-strong sticky top-24 space-y-6 rounded-[28px] p-7">
              <div>
                <h3 className="text-2xl font-semibold text-white">
                  Tailor {dest.name}
                </h3>
                <p className="mt-1.5 text-sm text-white/70">
                  Illustrative demo itinerary and inclusions.
                </p>
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-white/60">Highlights</p>
                <ul className="space-y-2 text-[14px] text-white/88">
                  {dest.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2 border-t border-white/12 pt-5">
                <p className="text-xs font-semibold text-white/60">Sample inclusions</p>
                <ul className="space-y-1.5 text-[13px] text-white/75">
                  {dest.sampleInclusions.map((inc) => (
                    <li key={inc}>• {inc}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2.5 pt-2">
                <Link
                  href={`/journeys/${matchedJourney.id}`}
                  className="glass-btn-primary flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-[15px] font-semibold"
                >
                  Explore {matchedJourney.name} Journey
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  href={`/plan?destination=${dest.slug}`}
                  className="glass-btn flex w-full items-center justify-center rounded-full px-6 py-3 text-[14px] font-medium text-white"
                >
                  Open in JD Journey Studio
                </Link>
                <Link
                  href="/#globe"
                  className="glass-btn flex w-full items-center justify-center rounded-full px-6 py-2.5 text-[13px] font-medium text-[#b8c9cc]"
                >
                  View on 3D Globe
                </Link>
              </div>
            </div>
          </aside>
        </div>

        {/* Related Destinations */}
        <div className="mt-20 space-y-6">
          <h2 className="text-3xl font-semibold tracking-[-0.02em] text-white">
            More to explore
          </h2>
          <div className="grid gap-5 sm:grid-cols-3">
            {related.map((r) => (
              <Link
                key={r.slug}
                href={`/destinations/${r.slug}`}
                className="group relative block aspect-[4/3] overflow-hidden rounded-[24px] border border-white/15"
              >
                <Image
                  src={r.image}
                  alt={r.name}
                  fill
                  sizes="(max-width: 640px) 100vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="glass-card-overlay absolute bottom-3 left-3 right-3 flex items-center justify-between rounded-[18px] px-4 py-3">
                  <div>
                    <h3 className="text-lg font-semibold text-white">{r.name}</h3>
                    <p className="text-xs text-white/75">{r.stateOrCountry}</p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-white" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
