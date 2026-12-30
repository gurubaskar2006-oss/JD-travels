"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Calendar } from "lucide-react";
import { DESTINATIONS } from "@/data/destinations";
import {
  DESTINATION_SEASON_MONTHS,
  MONTHS,
  type MonthName,
} from "@/data/keralaJourney";
import { cn } from "@/lib/cn";

export function SeasonalCalendar() {
  const [month, setMonth] = useState<MonthName>("Nov");

  const matches = DESTINATIONS.filter((d) =>
    DESTINATION_SEASON_MONTHS[d.slug]?.months.includes(month)
  ).slice(0, 6);

  return (
    <section
      id="seasons"
      aria-label="Interactive seasonal travel calendar"
      className="relative scroll-mt-24 overflow-hidden py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1520px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.16em] text-[#c9b89a]">
              <Calendar className="h-3.5 w-3.5" />
              SEASONAL CALENDAR
            </p>
            <h2 className="mt-2 text-[clamp(2.2rem,4.6vw,3.9rem)] font-semibold leading-[1.03] tracking-[-0.03em] text-[#f5f3ee]">
              Where to go in {month}
            </h2>
            <p className="mt-2 text-[16px] text-[#b8c9cc]/88">
              Select a month for indicative highlights and pleasant travel windows.
            </p>
          </div>
        </div>

        {/* 12-Month Glass Pill Selector */}
        <div className="glass no-scrollbar mt-8 flex max-w-full items-center gap-1 overflow-x-auto rounded-full p-1.5">
          {MONTHS.map((m) => {
            const active = m === month;
            return (
              <button
                key={m}
                type="button"
                onClick={() => setMonth(m)}
                className={cn(
                  "flex-1 shrink-0 rounded-full px-4 py-2 text-[13.5px] font-medium transition-all",
                  active
                    ? "bg-[#f5f3ee] text-[#101820] shadow-md"
                    : "text-[#f5f3ee]/76 hover:bg-white/12 hover:text-[#f5f3ee]"
                )}
              >
                {m}
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {matches.map((dest) => {
            const season = DESTINATION_SEASON_MONTHS[dest.slug];
            return (
              <Link
                key={`${month}-${dest.slug}`}
                href={`/destinations/${dest.slug}`}
                className="glass group flex items-center gap-4 rounded-[24px] p-3.5 transition-all hover:border-[#c9b89a]/45 hover:bg-white/[0.12]"
              >
                <div className="relative h-24 w-28 shrink-0 overflow-hidden rounded-[18px]">
                  <Image
                    src={dest.image}
                    alt={dest.name}
                    fill
                    sizes="120px"
                    className="object-cover transition-transform duration-700 group-hover:scale-106"
                  />
                </div>
                <div className="min-w-0 flex-1 pr-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate text-lg font-semibold text-[#f5f3ee]">
                      {dest.name}
                    </h3>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[#c9b89a]" />
                  </div>
                  <p className="text-xs text-[#c9b89a]/90">{dest.stateOrCountry}</p>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#b8c9cc]/82">
                    {season?.note}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>

        <p className="mt-4 text-center text-[11px] text-[#b8c9cc]/62">
          Indicative seasonal guidance only — weather conditions and travel availability vary each year.
        </p>
      </div>
    </section>
  );
}
