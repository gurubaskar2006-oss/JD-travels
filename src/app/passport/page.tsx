"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Bookmark, Clipboard, Trash2 } from "lucide-react";
import { DESTINATIONS } from "@/data/destinations";

const STORAGE_KEY = "jd_saved_journeys_v1";
const FAV_KEY = "jd_fav_destinations_v1";

interface SavedJourney {
  id: string;
  title: string;
  stops: string[];
  days: number;
  stay: string;
}

export default function PassportPage() {
  const [savedJourneys, setSavedJourneys] = useState<SavedJourney[]>([]);
  const [favSlugs, setFavSlugs] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const sj = window.localStorage.getItem(STORAGE_KEY);
      if (sj) setSavedJourneys(JSON.parse(sj));
      const fv = window.localStorage.getItem(FAV_KEY);
      if (fv) setFavSlugs(JSON.parse(fv));
      else setFavSlugs(["munnar", "madurai", "maldives"]); // Helpful initial sample
    } catch {}
  }, []);

  const removeFav = (slug: string) => {
    const next = favSlugs.filter((s) => s !== slug);
    setFavSlugs(next);
    try {
      window.localStorage.setItem(FAV_KEY, JSON.stringify(next));
    } catch {}
  };

  const removeJourney = (id: string) => {
    const next = savedJourneys.filter((j) => j.id !== id);
    setSavedJourneys(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  const favDestinations = DESTINATIONS.filter((d) => favSlugs.includes(d.slug));

  const copySummary = async () => {
    const text = [
      "JD TOURS & TRAVELS — Digital Travel Passport (Local Browser Summary)",
      `Saved Destinations: ${favDestinations.map((d) => d.name).join(", ") || "None"}`,
      `Draft Journeys: ${savedJourneys.map((j) => `${j.title} (${j.days}d)`).join(" | ") || "None"}`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <div className="min-h-screen pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium tracking-[0.16em] text-[#c9b89a]">
              JD DIGITAL TRAVEL PASSPORT
            </p>
            <h1 className="mt-2 text-[clamp(2.4rem,5vw,4.2rem)] font-semibold leading-[1.03] tracking-[-0.03em] text-[#f5f3ee]">
              Your travel journal
            </h1>
            <p className="mt-2 max-w-xl text-[16px] text-[#b8c9cc]/88">
              Saved destinations and draft itineraries stored locally in your browser (not verified bookings or travel history).
            </p>
          </div>
          <button
            type="button"
            onClick={copySummary}
            className="glass-btn inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium"
          >
            <Clipboard className="h-4 w-4 text-[#c9b89a]" />
            {copied ? "Copied summary" : "Share summary"}
          </button>
        </div>

        {/* Favourite Destinations */}
        <div className="mt-12 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold text-[#f5f3ee]">Bookmarked destinations</h2>
            <Link href="/destinations" className="text-xs font-semibold text-[#c9b89a] hover:text-[#f5f3ee]">
              Add more →
            </Link>
          </div>

          {favDestinations.length === 0 ? (
            <div className="glass rounded-[26px] p-10 text-center text-sm text-[#b8c9cc]">
              No destinations bookmarked yet. Explore our collection to save favourites.
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {favDestinations.map((d) => (
                <div key={d.slug} className="glass overflow-hidden rounded-[26px]">
                  <div className="relative aspect-[16/10] w-full">
                    <Image src={d.image} alt={d.name} fill sizes="33vw" className="object-cover" />
                  </div>
                  <div className="flex items-center justify-between p-5">
                    <div>
                      <h3 className="text-xl font-semibold text-[#f5f3ee]">{d.name}</h3>
                      <p className="text-xs text-[#b8c9cc]/80">{d.stateOrCountry} · {d.durationLabel}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => removeFav(d.slug)}
                        aria-label={`Remove ${d.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-[#b8c9cc] hover:text-white"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                      <Link
                        href={`/plan?destination=${d.slug}`}
                        className="glass-btn-primary flex h-8 w-8 items-center justify-center rounded-full"
                      >
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Saved Journey Drafts */}
        <div className="mt-14 space-y-5">
          <h2 className="text-2xl font-semibold text-[#f5f3ee]">Saved Studio drafts</h2>
          {savedJourneys.length === 0 ? (
            <div className="glass flex flex-col items-center justify-center gap-4 rounded-[26px] p-10 text-center">
              <Bookmark className="h-8 w-8 text-[#c9b89a]" />
              <p className="text-sm text-[#b8c9cc]">
                No saved drafts yet. Customise a route inside JD Journey Studio and tap Save Locally.
              </p>
              <Link href="/plan" className="glass-btn-primary rounded-full px-6 py-2.5 text-sm font-semibold">
                Open JD Journey Studio
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {savedJourneys.map((j) => (
                <div key={j.id} className="glass flex items-center justify-between rounded-[24px] p-5">
                  <div>
                    <h3 className="text-lg font-semibold text-[#f5f3ee]">{j.title}</h3>
                    <p className="text-xs text-[#b8c9cc]/80">{j.days} Days · {j.stay}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => removeJourney(j.id)}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-[#b8c9cc] hover:text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                    <Link
                      href={`/plan?destination=${j.stops[0] ?? "munnar"}`}
                      className="glass-btn rounded-full px-4 py-1.5 text-xs font-medium"
                    >
                      Continue
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
