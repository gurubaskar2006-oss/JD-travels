"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { DESTINATIONS } from "@/data/destinations";
import { PerspectiveCard } from "@/components/ui/PerspectiveCard";
import { cn } from "@/lib/cn";

const STATES = [
  "All",
  "Kerala",
  "Tamil Nadu",
  "Karnataka",
  "Andhra Pradesh",
  "Telangana",
  "Puducherry",
];

export function SouthIndiaShowcase() {
  const [selectedState, setSelectedState] = useState("All");

  const southIndia = DESTINATIONS.filter((d) => d.region === "south-india");
  const visible =
    selectedState === "All"
      ? southIndia.slice(0, 7)
      : southIndia.filter((d) => d.stateOrCountry === selectedState);

  return (
    <section
      id="south-india"
      aria-label="South India"
      className="relative scroll-mt-24 overflow-hidden py-24 sm:py-32"
    >
      {/* Forest-petrol atmospheric glow matching Kerala & Western Ghats */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-24 h-[520px] w-[520px] rounded-full opacity-35 blur-[135px]"
        style={{ background: "radial-gradient(circle, #1f5c52, #163638, transparent 72%)" }}
      />

      <div className="relative z-10 mx-auto max-w-[1520px] px-5 sm:px-8 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end"
        >
          <div>
            <h2 className="text-[clamp(2.4rem,5vw,4.1rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-[#f5f3ee]">
              South India
            </h2>
            <p className="mt-2.5 text-[16.5px] text-[#b8c9cc]/88">
              Forest highlands, sacred temples, and serene backwaters.
            </p>
          </div>

          <div className="glass glass-forest no-scrollbar flex max-w-full items-center gap-1 overflow-x-auto rounded-full p-1.5">
            {STATES.map((state) => {
              const active = selectedState === state;
              return (
                <button
                  key={state}
                  type="button"
                  onClick={() => setSelectedState(state)}
                  className={cn(
                    "shrink-0 rounded-full px-4 py-1.5 text-[13px] font-medium transition-all duration-300",
                    active
                      ? "bg-[#f5f3ee] text-[#101820] shadow-md"
                      : "text-[#f5f3ee]/76 hover:bg-white/12 hover:text-[#f5f3ee]"
                  )}
                >
                  {state}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Staggered Asymmetric Bento Gallery with Clip-Path Reveal */}
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-12 lg:gap-6">
          {visible.map((dest, idx) => {
            const isHeroTile = selectedState === "All" && idx === 0;
            const isWideTile = selectedState === "All" && (idx === 1 || idx === 2);
            const spanClass = isHeroTile
              ? "sm:col-span-2 lg:col-span-6 lg:row-span-2 min-h-[420px] lg:min-h-[600px]"
              : isWideTile
              ? "lg:col-span-6 min-h-[288px]"
              : "lg:col-span-3 min-h-[300px]";

            return (
              <motion.div
                key={`${selectedState}-${dest.slug}`}
                initial={{ opacity: 0, clipPath: "inset(8% 0% 0% 0% round 26px)" }}
                whileInView={{ opacity: 1, clipPath: "inset(0% 0% 0% 0% round 26px)" }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.65, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                className={cn("h-full", spanClass)}
              >
                <PerspectiveCard maxTilt={3.2} className="h-full rounded-[26px]">
                  <Link
                    href={`/destinations/${dest.slug}`}
                    className="group relative block h-full min-h-[inherit] w-full overflow-hidden rounded-[26px] border border-[#f5f3ee]/16 shadow-[0_22px_52px_rgba(6,12,18,0.42)]"
                  >
                    <Image
                      src={dest.image}
                      alt={dest.name}
                      fill
                      sizes={
                        isHeroTile
                          ? "(max-width: 1024px) 100vw, 50vw"
                          : "(max-width: 640px) 100vw, 33vw"
                      }
                      className="object-cover transition-transform duration-[950ms] ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#101820]/65 via-transparent to-transparent" />

                    <div className="glass-card-overlay glass-forest absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 rounded-[20px] px-5 py-3.5 transition-all duration-300 group-hover:bg-[#163638]/68">
                      <div>
                        <h3
                          className={cn(
                            "font-semibold text-[#f5f3ee]",
                            isHeroTile ? "text-3xl" : "text-xl"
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
              </motion.div>
            );
          })}
        </div>

        <div className="mt-8 flex justify-end">
          <Link
            href="/destinations?region=south-india"
            className="glass-btn inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-[14px] font-medium"
          >
            All South India
            <ArrowUpRight className="h-4 w-4 text-[#c9b89a]" />
          </Link>
        </div>
      </div>
    </section>
  );
}
