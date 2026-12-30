"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { DESTINATIONS } from "@/data/destinations";
import { cn } from "@/lib/cn";

export function InternationalFilmstrip() {
  const trackRef = useRef<HTMLDivElement>(null);
  const international = DESTINATIONS.filter((d) => d.region === "international");

  const scrollTrack = (dir: -1 | 1) => {
    if (!trackRef.current) return;
    trackRef.current.scrollBy({
      left: dir * Math.max(trackRef.current.clientWidth * 0.72, 340),
      behavior: "smooth",
    });
  };

  return (
    <section
      id="international"
      aria-label="International destinations"
      className="relative scroll-mt-24 overflow-hidden py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1520px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-[clamp(2.4rem,5vw,4.1rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-[#f5f3ee]">
              International
            </h2>
            <p className="mt-2.5 text-[16.5px] text-[#b8c9cc]/88">
              Ocean lagoons, alpine valleys, and global capitals.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => scrollTrack(-1)}
              aria-label="Scroll left"
              className="glass-btn flex h-11 w-11 items-center justify-center rounded-full"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack(1)}
              aria-label="Scroll right"
              className="glass-btn flex h-11 w-11 items-center justify-center rounded-full"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={trackRef}
        className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 sm:px-8 lg:px-[max(3rem,calc((100vw-1520px)/2+3rem))]"
      >
        {international.map((dest) => {
          const tone =
            dest.slug === "switzerland" || dest.slug === "europe"
              ? "glass-alpine"
              : dest.slug === "dubai"
              ? "glass-sandstone"
              : "glass-ocean";

          return (
            <Link
              key={dest.slug}
              href={`/destinations/${dest.slug}`}
              className="group relative flex h-[440px] w-[300px] shrink-0 snap-start overflow-hidden rounded-[28px] border border-[#f5f3ee]/16 shadow-[0_22px_54px_rgba(6,12,18,0.42)] sm:h-[490px] sm:w-[360px]"
            >
              <Image
                src={dest.image}
                alt={dest.name}
                fill
                sizes="(max-width: 640px) 300px, 360px"
                className="object-cover transition-transform duration-[1000ms] ease-out group-hover:scale-106"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#101820]/65 via-transparent to-transparent" />

              <div
                className={cn(
                  "glass-card-overlay absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 rounded-[22px] px-5 py-4 transition-all duration-300",
                  tone
                )}
              >
                <div>
                  <h3 className="text-2xl font-semibold text-[#f5f3ee]">
                    {dest.name}
                  </h3>
                  <p className="mt-0.5 text-[13px] text-[#f5f3ee]/76">
                    {dest.stateOrCountry} · {dest.durationLabel}
                  </p>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/14 text-[#f5f3ee] transition-all duration-300 group-hover:bg-[#c9b89a] group-hover:text-[#101820]">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
