"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, SlidersHorizontal } from "lucide-react";
import { DESTINATIONS, type DestinationRegion } from "@/data/destinations";
import {
  DESTINATION_SEASON_MONTHS,
  MONTHS,
  type MonthName,
} from "@/data/keralaJourney";
import { cn } from "@/lib/cn";

const EXPERIENCES = [
  "Adventure",
  "Relaxation",
  "Honeymoon",
  "Family",
  "Spiritual",
  "Heritage",
  "Wildlife",
  "Luxury",
] as const;

const BUDGETS = ["Any INR", "Under ₹40k", "₹40k–₹80k", "₹80k–₹1.5L", "₹1.5L+"] as const;
const DEPARTURES = ["Chennai", "Bengaluru", "Kochi", "Hyderabad", "Mumbai", "Delhi"];

/** Transparent mapping from experience tag to destination keywords & existing travel types */
function destinationExperiences(slug: string, travelTypes: string[], excerpt: string): string[] {
  const tags = new Set<string>(travelTypes);
  const text = excerpt.toLowerCase();
  if (["munnar", "alleppey", "maldives", "bali", "goa", "puducherry", "kodaikanal"].includes(slug)) {
    tags.add("Relaxation");
  }
  if (["madurai", "hampi", "mysore", "rajasthan", "hyderabad", "sri-lanka", "europe", "puducherry"].includes(slug) || text.includes("fort") || text.includes("temple")) {
    tags.add("Heritage");
  }
  if (["coorg", "munnar", "northeast", "uttarakhand", "araku-valley", "kerala"].includes(slug) || text.includes("forest") || text.includes("rainforest")) {
    tags.add("Wildlife");
  }
  return Array.from(tags);
}

export function ExperienceDiscovery() {
  const [region, setRegion] = useState<"all" | DestinationRegion>("all");
  const [selectedExp, setSelectedExp] = useState<string>("Honeymoon");
  const [month, setMonth] = useState<"Any" | MonthName>("Any");
  const [budget, setBudget] = useState<(typeof BUDGETS)[number]>("Any INR");
  const [departure, setDeparture] = useState("Chennai");
  const [duration, setDuration] = useState<"all" | "short" | "medium" | "long">("all");

  const recommendations = useMemo(() => {
    return DESTINATIONS.map((d) => {
      const season = DESTINATION_SEASON_MONTHS[d.slug];
      const expTags = destinationExperiences(d.slug, d.travelTypes, d.excerpt);
      const reasons: string[] = [];

      if (selectedExp && expTags.includes(selectedExp)) reasons.push(selectedExp);
      if (month !== "Any" && season?.months.includes(month)) reasons.push(`Good in ${month}`);
      if (budget !== "Any INR" && season?.budgetBand === budget) reasons.push(budget);

      return { dest: d, season, expTags, reasons };
    })
      .filter(({ dest, season, expTags }) => {
        if (region !== "all" && dest.region !== region) return false;
        if (selectedExp && !expTags.includes(selectedExp)) return false;
        if (month !== "Any" && !season?.months.includes(month)) return false;
        if (budget !== "Any INR" && season?.budgetBand !== budget) return false;
        if (duration === "short" && dest.durationDays > 3) return false;
        if (duration === "medium" && (dest.durationDays < 4 || dest.durationDays > 5)) return false;
        if (duration === "long" && dest.durationDays < 6) return false;
        return true;
      })
      .slice(0, 6);
  }, [region, selectedExp, month, budget, duration]);

  return (
    <section
      id="experience-discovery"
      aria-label="Experience-based travel discovery"
      className="relative scroll-mt-24 overflow-hidden py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1520px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.16em] text-[#c9b89a]">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              EXPERIENCE DISCOVERY
            </p>
            <h2 className="mt-2 text-[clamp(2.2rem,4.6vw,3.9rem)] font-semibold leading-[1.03] tracking-[-0.03em] text-[#f5f3ee]">
              Filter by how you want to feel
            </h2>
            <p className="mt-2 text-[16px] text-[#b8c9cc]/88">
              Transparent filtering by experience, travel month, duration, and indicative INR budget.
            </p>
          </div>
          <p className="text-xs text-[#b8c9cc]/70">
            Departing from <span className="font-semibold text-[#c9b89a]">{departure}</span> · {recommendations.length} matching sample journeys
          </p>
        </div>

        {/* Interactive Filter Island */}
        <div className="glass mt-8 space-y-5 rounded-[28px] p-5 sm:p-6">
          {/* Experience Pills */}
          <div className="flex flex-wrap gap-1.5">
            {EXPERIENCES.map((exp) => {
              const active = selectedExp === exp;
              return (
                <button
                  key={exp}
                  type="button"
                  onClick={() => setSelectedExp(active ? "" : exp)}
                  className={cn(
                    "rounded-full px-4 py-2 text-[13px] font-medium transition-all",
                    active
                      ? "bg-[#f5f3ee] text-[#101820] shadow-md"
                      : "bg-white/[0.08] text-[#f5f3ee]/80 hover:bg-white/16"
                  )}
                >
                  {exp}
                </button>
              );
            })}
          </div>

          {/* Secondary Selects Row */}
          <div className="grid gap-3 border-t border-white/12 pt-4 sm:grid-cols-2 lg:grid-cols-5">
            <select
              aria-label="Filter region"
              value={region}
              onChange={(e) => setRegion(e.target.value as "all" | DestinationRegion)}
              className="rounded-full border border-white/16 bg-[#101820]/70 px-4 py-2 text-[13px] text-[#f5f3ee] focus:border-[#c9b89a] focus:outline-none"
            >
              <option value="all">All regions</option>
              <option value="south-india">South India</option>
              <option value="india">India</option>
              <option value="international">International</option>
            </select>

            <select
              aria-label="Filter travel month"
              value={month}
              onChange={(e) => setMonth(e.target.value as "Any" | MonthName)}
              className="rounded-full border border-white/16 bg-[#101820]/70 px-4 py-2 text-[13px] text-[#f5f3ee] focus:border-[#c9b89a] focus:outline-none"
            >
              <option value="Any">Any month</option>
              {MONTHS.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>

            <select
              aria-label="Filter duration"
              value={duration}
              onChange={(e) => setDuration(e.target.value as "all" | "short" | "medium" | "long")}
              className="rounded-full border border-white/16 bg-[#101820]/70 px-4 py-2 text-[13px] text-[#f5f3ee] focus:border-[#c9b89a] focus:outline-none"
            >
              <option value="all">Any duration</option>
              <option value="short">2–3 Days</option>
              <option value="medium">4–5 Days</option>
              <option value="long">6+ Days</option>
            </select>

            <select
              aria-label="Filter indicative INR budget"
              value={budget}
              onChange={(e) => setBudget(e.target.value as (typeof BUDGETS)[number])}
              className="rounded-full border border-white/16 bg-[#101820]/70 px-4 py-2 text-[13px] text-[#f5f3ee] focus:border-[#c9b89a] focus:outline-none"
            >
              {BUDGETS.map((b) => (
                <option key={b} value={b}>{b} (indicative)</option>
              ))}
            </select>

            <select
              aria-label="Select departure city"
              value={departure}
              onChange={(e) => setDeparture(e.target.value)}
              className="rounded-full border border-white/16 bg-[#101820]/70 px-4 py-2 text-[13px] text-[#c9b89a] focus:border-[#c9b89a] focus:outline-none"
            >
              {DEPARTURES.map((d) => (
                <option key={d} value={d}>From {d}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Recommendations */}
        {recommendations.length === 0 ? (
          <div className="glass mt-8 rounded-[26px] p-12 text-center">
            <p className="text-xl font-semibold text-[#f5f3ee]">No journeys match every filter</p>
            <p className="mt-1.5 text-sm text-[#b8c9cc]/80">
              Try relaxing the month, budget band, or duration filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setRegion("all");
                setSelectedExp("");
                setMonth("Any");
                setBudget("Any INR");
                setDuration("all");
              }}
              className="glass-btn-primary mt-5 rounded-full px-6 py-2 text-sm font-semibold"
            >
              Show all sample journeys
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {recommendations.map(({ dest, season, reasons }) => (
              <Link
                key={dest.slug}
                href={`/destinations/${dest.slug}`}
                className="glass group flex flex-col overflow-hidden rounded-[26px] transition-all duration-300 hover:border-[#c9b89a]/45"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <Image
                    src={dest.image}
                    alt={dest.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#101820]/70 via-transparent to-transparent" />
                  <span className="absolute right-3 top-3 rounded-full bg-[#101820]/72 px-3 py-1 text-[11px] font-medium text-[#c9b89a] backdrop-blur-md">
                    {season?.budgetBand ?? "Illustrative"}
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-xl font-semibold text-[#f5f3ee]">{dest.name}</h3>
                        <p className="text-xs text-[#b8c9cc]/80">
                          {dest.stateOrCountry} · {dest.durationLabel}
                        </p>
                      </div>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-[#c9b89a]" />
                    </div>
                    <p className="mt-2.5 text-xs leading-relaxed text-[#f5f3ee]/76">
                      {season?.note ?? dest.excerpt}
                    </p>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-1.5 border-t border-white/10 pt-3">
                    {reasons.map((r) => (
                      <span
                        key={r}
                        className="rounded-full bg-[#163638]/75 px-2.5 py-0.5 text-[11px] text-[#f5f3ee]/86"
                      >
                        {r}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        <p className="mt-4 text-center text-[11px] text-[#b8c9cc]/62">
          Indicative INR budget bands and seasonal notes are illustrative demo estimates only — not guaranteed pricing or live availability.
        </p>
      </div>
    </section>
  );
}
