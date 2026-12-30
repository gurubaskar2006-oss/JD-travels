"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Compass } from "lucide-react";
import type { ItineraryDay } from "@/data/destinations";
import { cn } from "@/lib/cn";

interface CinematicItineraryProps {
  destinationName: string;
  days: ItineraryDay[];
  images: string[];
}

export function CinematicItinerary({
  destinationName,
  days,
  images,
}: CinematicItineraryProps) {
  const [activeDayIdx, setActiveDayIdx] = useState(0);
  const current = days[activeDayIdx];
  const currentImg = images[activeDayIdx % images.length] ?? images[0];
  const progressPct = ((activeDayIdx + 1) / Math.max(days.length, 1)) * 100;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-[0.16em] text-[#c9b89a]">
            INTERACTIVE TIMELINE
          </p>
          <h2 className="mt-1 text-3xl font-semibold tracking-[-0.02em] text-[#f5f3ee] sm:text-4xl">
            {destinationName} day by day
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={activeDayIdx === 0}
            onClick={() => setActiveDayIdx((i) => Math.max(0, i - 1))}
            aria-label="Previous day"
            className="glass-btn flex h-9 w-9 items-center justify-center rounded-full disabled:opacity-35"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <span className="min-w-[68px] text-center text-xs font-medium text-[#b8c9cc]">
            {activeDayIdx + 1} / {days.length}
          </span>
          <button
            type="button"
            disabled={activeDayIdx === days.length - 1}
            onClick={() => setActiveDayIdx((i) => Math.min(days.length - 1, i + 1))}
            aria-label="Next day"
            className="glass-btn flex h-9 w-9 items-center justify-center rounded-full disabled:opacity-35"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Horizontal Route Progress Rail */}
      <div className="glass rounded-full p-2">
        <div className="mb-2 h-1 w-full overflow-hidden rounded-full bg-white/10">
          <motion.div
            className="h-full rounded-full bg-[#c9b89a]"
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          {days.map((d, idx) => (
            <button
              key={d.day}
              type="button"
              onClick={() => setActiveDayIdx(idx)}
              className={cn(
                "shrink-0 rounded-full px-4 py-1.5 text-xs font-medium transition-all",
                idx === activeDayIdx
                  ? "bg-[#f5f3ee] text-[#101820]"
                  : "text-[#f5f3ee]/76 hover:bg-white/12"
              )}
            >
              Day {d.day}
            </button>
          ))}
        </div>
      </div>

      {/* Cinematic Active Day Stage */}
      <div className="relative min-h-[380px] overflow-hidden rounded-[28px] border border-[#f5f3ee]/16">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.day}
            initial={{ opacity: 0.2, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.2 }}
            transition={{ duration: 0.55 }}
            className="absolute inset-0"
          >
            <Image
              src={currentImg}
              alt={`Day ${current.day} — ${current.title}`}
              fill
              sizes="(max-width: 1024px) 100vw, 66vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#101820]/90 via-[#101820]/35 to-transparent" />
          </motion.div>
        </AnimatePresence>

        <AnimatePresence mode="wait">
          <motion.div
            key={`content-${current.day}`}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35 }}
            className="glass-card-overlay absolute bottom-4 left-4 right-4 rounded-[22px] p-6 sm:bottom-6 sm:left-6 sm:right-6"
          >
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#c9b89a]">
              <Compass className="h-3.5 w-3.5" />
              Day {current.day} of {days.length}
            </p>
            <h3 className="mt-1.5 text-2xl font-semibold text-[#f5f3ee] sm:text-3xl">
              {current.title}
            </h3>
            <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-[#f5f3ee]/85">
              {current.summary}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {current.highlights.map((h) => (
                <span
                  key={h}
                  className="rounded-full bg-[#163638]/80 px-3.5 py-1 text-xs font-medium text-[#f5f3ee]/90"
                >
                  {h}
                </span>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Accessible Full Readable Day List Underneath (works with zero animations) */}
      <div className="grid gap-3 sm:grid-cols-2">
        {days.map((d, idx) => (
          <button
            key={`list-${d.day}`}
            type="button"
            onClick={() => setActiveDayIdx(idx)}
            className={cn(
              "glass rounded-[20px] p-4 text-left transition-all",
              idx === activeDayIdx
                ? "border-[#c9b89a]/60 bg-[#163638]/45"
                : "hover:bg-white/[0.08]"
            )}
          >
            <p className="text-[11px] font-semibold text-[#c9b89a]">Day {d.day}</p>
            <p className="mt-0.5 text-[15px] font-semibold text-[#f5f3ee]">{d.title}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
