"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import { DESTINATIONS } from "@/data/destinations";
import { PerspectiveCard } from "@/components/ui/PerspectiveCard";
import { prefersReducedMotion } from "@/lib/webgl";
import { cn } from "@/lib/cn";

gsap.registerPlugin(ScrollTrigger);

export function ExploreIndiaEditorial() {
  const sectionRef = useRef<HTMLElement>(null);
  const india = DESTINATIONS.filter((d) => d.region === "india");

  useEffect(() => {
    if (prefersReducedMotion() || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      const imgs = sectionRef.current!.querySelectorAll(".india-parallax");
      imgs.forEach((img) => {
        gsap.fromTo(
          img,
          { yPercent: -6, scale: 1.09 },
          {
            yPercent: 6,
            scale: 1.09,
            ease: "none",
            scrollTrigger: {
              trigger: img.parentElement,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.7,
            },
          }
        );
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      id="explore-india"
      ref={sectionRef}
      aria-label="Across India"
      className="relative scroll-mt-24 overflow-hidden py-24 sm:py-32"
    >
      {/* Warm sandstone-champagne ambient wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 top-1/4 h-[520px] w-[520px] rounded-full opacity-22 blur-[140px]"
        style={{ background: "radial-gradient(circle, #c9b89a, #5e4632, transparent 70%)" }}
      />

      <div className="relative z-10 mx-auto max-w-[1520px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-[clamp(2.4rem,5vw,4.1rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-[#f5f3ee]">
              Across India
            </h2>
            <p className="mt-2.5 text-[16.5px] text-[#b8c9cc]/88">
              Alpine lakes, warm sandstone forts, emerald islands, and quiet valleys.
            </p>
          </div>
          <Link
            href="/destinations?region=india"
            className="glass-btn inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-[14px] font-medium"
          >
            View all
            <ArrowUpRight className="h-4 w-4 text-[#c9b89a]" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-12 lg:gap-6">
          {india.map((dest, idx) => {
            const isWarm = dest.slug === "rajasthan" || dest.slug === "goa";
            const isAlpine = dest.slug === "kashmir" || dest.slug === "ladakh" || dest.slug === "himachal";
            const overlayTone = isWarm
              ? "glass-sandstone"
              : isAlpine
              ? "glass-alpine"
              : "glass-forest";

            const layout =
              idx === 0
                ? "lg:col-span-7 min-h-[380px]"
                : idx === 1
                ? "lg:col-span-5 min-h-[380px]"
                : idx === 2
                ? "lg:col-span-5 min-h-[340px]"
                : idx === 3
                ? "lg:col-span-7 min-h-[340px]"
                : "lg:col-span-3 min-h-[290px]";

            return (
              <div key={dest.slug} className={layout}>
                <PerspectiveCard maxTilt={3.2} className="h-full rounded-[26px]">
                  <Link
                    href={`/destinations/${dest.slug}`}
                    className="group relative block h-full min-h-[inherit] w-full overflow-hidden rounded-[26px] border border-[#f5f3ee]/16 shadow-[0_22px_52px_rgba(6,12,18,0.4)]"
                  >
                    <Image
                      src={dest.image}
                      alt={dest.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 45vw"
                      className="india-parallax object-cover will-change-transform"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#101820]/62 via-transparent to-transparent" />

                    <div
                      className={cn(
                        "glass-card-overlay absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 rounded-[20px] px-5 py-3.5 transition-all duration-300",
                        overlayTone
                      )}
                    >
                      <div>
                        <h3
                          className={cn(
                            "font-semibold text-[#f5f3ee]",
                            idx < 4 ? "text-2xl" : "text-xl"
                          )}
                        >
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
                </PerspectiveCard>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
