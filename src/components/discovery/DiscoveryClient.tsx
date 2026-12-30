"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Search, X } from "lucide-react";
import {
  DESTINATIONS,
  TRAVEL_TYPES,
  type DestinationRegion,
  type TravelType,
} from "@/data/destinations";
import { PerspectiveCard } from "@/components/ui/PerspectiveCard";
import { cn } from "@/lib/cn";

interface DiscoveryClientProps {
  initialRegion?: string;
  initialType?: string;
  initialState?: string;
}

const REGION_OPTIONS: Array<{ id: "all" | DestinationRegion; label: string }> = [
  { id: "all", label: "All" },
  { id: "south-india", label: "South India" },
  { id: "india", label: "India" },
  { id: "international", label: "International" },
];

const DURATION_OPTIONS = [
  { id: "all", label: "Any length" },
  { id: "short", label: "2–3 Days" },
  { id: "medium", label: "4–5 Days" },
  { id: "long", label: "6+ Days" },
];

export function DiscoveryClient({
  initialRegion = "all",
  initialType = "all",
  initialState = "",
}: DiscoveryClientProps) {
  const validRegion = ["all", "south-india", "india", "international"].includes(
    initialRegion
  )
    ? (initialRegion as "all" | DestinationRegion)
    : "all";

  const validType =
    initialType === "all" || TRAVEL_TYPES.includes(initialType as TravelType)
      ? (initialType as "all" | TravelType)
      : "all";

  const [query, setQuery] = useState(initialState);
  const [region, setRegion] = useState<"all" | DestinationRegion>(validRegion);
  const [travelType, setTravelType] = useState<"all" | TravelType>(validType);
  const [duration, setDuration] = useState("all");

  const results = useMemo(() => {
    return DESTINATIONS.filter((d) => {
      if (region !== "all" && d.region !== region) return false;
      if (travelType !== "all" && !d.travelTypes.includes(travelType)) return false;
      if (duration === "short" && d.durationDays > 3) return false;
      if (duration === "medium" && (d.durationDays < 4 || d.durationDays > 5))
        return false;
      if (duration === "long" && d.durationDays < 6) return false;

      if (query.trim()) {
        const q = query.toLowerCase();
        const hay = `${d.name} ${d.stateOrCountry} ${d.subRegionLabel} ${d.subtitle}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [query, region, travelType, duration]);

  const hasFilters =
    query.trim() !== "" ||
    region !== "all" ||
    travelType !== "all" ||
    duration !== "all";

  const resetAll = () => {
    setQuery("");
    setRegion("all");
    setTravelType("all");
    setDuration("all");
  };

  return (
    <div className="space-y-8">
      <div className="glass space-y-5 rounded-[28px] p-5 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#b8c9cc]/60" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search destinations, states or countries..."
              aria-label="Search destinations"
              className="w-full rounded-full border border-[#f5f3ee]/16 bg-white/[0.07] py-2.5 pl-11 pr-4 text-[15px] text-[#f5f3ee] placeholder:text-[#b8c9cc]/50 focus:border-[#c9b89a]/60 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-[#f5f3ee]/76">
              {results.length} {results.length === 1 ? "destination" : "destinations"}
            </span>
            {hasFilters && (
              <button
                type="button"
                onClick={resetAll}
                className="glass-btn inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium"
              >
                <X className="h-3.5 w-3.5" />
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {REGION_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRegion(opt.id)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-[13px] font-medium transition-all",
                  region === opt.id
                    ? "bg-[#f5f3ee] text-[#101820] shadow-md"
                    : "bg-white/[0.08] text-[#f5f3ee]/80 hover:bg-white/16"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {DURATION_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDuration(opt.id)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-all",
                  duration === opt.id
                    ? "bg-[#c9b89a]/24 text-[#f5f3ee] ring-1 ring-[#c9b89a]/55"
                    : "bg-white/[0.06] text-[#b8c9cc]/80 hover:bg-white/12"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setTravelType("all")}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-all",
              travelType === "all"
                ? "bg-[#c9b89a]/24 text-[#f5f3ee] ring-1 ring-[#c9b89a]/55"
                : "bg-white/[0.06] text-[#b8c9cc]/80 hover:bg-white/12"
            )}
          >
            All styles
          </button>
          {TRAVEL_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setTravelType(type)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-all",
                travelType === type
                  ? "bg-[#c9b89a]/24 text-[#f5f3ee] ring-1 ring-[#c9b89a]/55"
                  : "bg-white/[0.06] text-[#b8c9cc]/80 hover:bg-white/12"
              )}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {results.length === 0 ? (
        <div className="glass flex flex-col items-center justify-center rounded-[28px] py-20 text-center">
          <p className="text-2xl font-semibold text-[#f5f3ee]">No matching destinations</p>
          <p className="mt-2 text-sm text-[#b8c9cc]/80">
            Try clearing a filter to see more journeys.
          </p>
          <button
            type="button"
            onClick={resetAll}
            className="glass-btn-primary mt-6 rounded-full px-6 py-2.5 text-sm font-semibold"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {results.map((dest) => (
            <PerspectiveCard key={dest.slug} maxTilt={3.5} className="rounded-[26px]">
              <Link
                href={`/destinations/${dest.slug}`}
                className="group relative block aspect-[4/3] w-full overflow-hidden rounded-[26px] border border-[#f5f3ee]/16 shadow-[0_20px_50px_rgba(5,11,16,0.38)]"
              >
                <Image
                  src={dest.image}
                  alt={dest.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101820]/65 via-transparent to-transparent" />
                <div className="glass-card-overlay absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between gap-3 rounded-[20px] px-4 py-3.5 transition-all group-hover:bg-[#163638]/55">
                  <div>
                    <h2 className="text-xl font-semibold text-[#f5f3ee]">{dest.name}</h2>
                    <p className="text-[13px] text-[#f5f3ee]/76">
                      {dest.stateOrCountry} · {dest.durationLabel}
                    </p>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/14 text-[#f5f3ee] transition-all group-hover:bg-[#c9b89a] group-hover:text-[#101820]">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            </PerspectiveCard>
          ))}
        </div>
      )}
    </div>
  );
}
