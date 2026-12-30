"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Compass,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import { KERALA_JOURNEY_STOPS } from "@/data/keralaJourney";
import { cn } from "@/lib/cn";

const KeralaMapLibre = dynamic(() => import("./KeralaMapLibre"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-[#101820] text-sm text-[#b8c9cc]">
      Loading Kerala geographic map…
    </div>
  ),
});

export function KeralaJourneyMode({ compact = false }: { compact?: boolean }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const stop = KERALA_JOURNEY_STOPS[activeIndex];

  const handleSelect = useCallback((idx: number) => {
    setIsPlaying(false);
    setActiveIndex(idx);
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const t = window.setInterval(() => {
      setActiveIndex((cur) => {
        if (cur >= KERALA_JOURNEY_STOPS.length - 1) {
          setIsPlaying(false);
          return cur;
        }
        return cur + 1;
      });
    }, 4400);
    return () => window.clearInterval(t);
  }, [isPlaying]);

  const toggleFullscreen = async () => {
    if (!stageRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await stageRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {}
  };

  return (
    <section
      id="journey-mode"
      aria-label="JD Journey Mode — Real Geographic Kerala Map"
      className={cn(
        "relative scroll-mt-24 overflow-hidden",
        compact ? "py-20 sm:py-28" : "pb-24 pt-28 sm:pt-32"
      )}
    >
      <div className="mx-auto max-w-[1520px] px-5 sm:px-8 lg:px-12">
        {/* Header & Playback Controls */}
        <div className="mb-7 flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.16em] text-[#c9b89a]">
              <Compass className="h-3.5 w-3.5" />
              JD JOURNEY MODE
            </p>
            <h2 className="mt-2 text-[clamp(2.2rem,4.6vw,3.9rem)] font-semibold leading-[1.03] tracking-[-0.03em] text-[#f5f3ee]">
              Five days across Kerala
            </h2>
            <p className="mt-2 text-[16px] text-[#b8c9cc]/88">
              Interactive geographic flight from Kochi through Munnar, Thekkady, Alleppey, and Marari.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleSelect(Math.max(0, activeIndex - 1))}
              disabled={activeIndex === 0}
              aria-label="Previous stop"
              className="glass-btn flex h-10 w-10 items-center justify-center rounded-full disabled:opacity-35"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (activeIndex === KERALA_JOURNEY_STOPS.length - 1 && !isPlaying) {
                  setActiveIndex(0);
                }
                setIsPlaying((p) => !p);
              }}
              className="glass-btn-primary inline-flex h-10 items-center gap-2 rounded-full px-5 text-[13.5px] font-semibold"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {isPlaying ? "Pause" : "Play Journey"}
            </button>
            <button
              type="button"
              onClick={() =>
                handleSelect(Math.min(KERALA_JOURNEY_STOPS.length - 1, activeIndex + 1))
              }
              disabled={activeIndex === KERALA_JOURNEY_STOPS.length - 1}
              aria-label="Next stop"
              className="glass-btn flex h-10 w-10 items-center justify-center rounded-full disabled:opacity-35"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => handleSelect(0)}
              aria-label="Restart journey"
              className="glass-btn flex h-10 w-10 items-center justify-center rounded-full"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label="Toggle fullscreen map"
              className="glass-btn hidden h-10 w-10 items-center justify-center rounded-full sm:flex"
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Map Stage */}
        <div
          ref={stageRef}
          className="glass relative isolate h-[460px] w-full overflow-hidden rounded-[30px] sm:h-[560px] lg:h-[620px]"
        >
          <KeralaMapLibre
            stops={KERALA_JOURNEY_STOPS}
            activeIndex={activeIndex}
            onSelectStop={handleSelect}
          />

          {/* Compact Desktop Floating Glass Info Card (never obstructs whole map) */}
          <AnimatePresence mode="wait">
            <motion.div
              key={stop.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.3 }}
              className="glass-strong glass-forest absolute bottom-4 left-4 hidden w-[340px] rounded-[24px] p-5 lg:block"
            >
              <p className="text-[11px] font-semibold text-[#c9b89a]">
                Day {stop.day} · {stop.name} · {stop.region}
              </p>
              <h3 className="mt-1 text-xl font-semibold text-[#f5f3ee]">{stop.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#f5f3ee]/82">{stop.summary}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {stop.activities.slice(0, 2).map((a) => (
                  <span
                    key={a}
                    className="rounded-full bg-[#101820]/60 px-2.5 py-0.5 text-[10.5px] text-[#f5f3ee]/88"
                  >
                    {a}
                  </span>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-white/14 pt-3">
                <span className="text-[11px] text-[#b8c9cc]/85">{stop.stayStyle}</span>
                <Link
                  href="/plan?destination=munnar"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#c9b89a] hover:text-[#f5f3ee]"
                >
                  Customise
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Mobile/Tablet Clean Stop Panel BELOW the Map (Zero Map Obstruction) */}
        <div className="glass-strong glass-forest mt-4 rounded-[24px] p-5 lg:hidden">
          <p className="text-xs font-semibold text-[#c9b89a]">
            Day {stop.day} · {stop.name} · {stop.region}
          </p>
          <h3 className="mt-1 text-xl font-semibold text-[#f5f3ee]">{stop.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-[#f5f3ee]/84">{stop.summary}</p>
          <p className="mt-2 text-xs text-[#b8c9cc]/80">{stop.stayStyle}</p>
        </div>

        {/* Horizontal Day Switcher Pills */}
        <div className="mt-4 flex flex-col items-center gap-2.5">
          <div className="glass no-scrollbar flex max-w-full items-center gap-1.5 overflow-x-auto rounded-full p-1.5">
            {KERALA_JOURNEY_STOPS.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => handleSelect(idx)}
                className={cn(
                  "shrink-0 rounded-full px-4 py-1.5 text-[13px] font-medium transition-all",
                  idx === activeIndex
                    ? "bg-[#f5f3ee] text-[#101820] shadow-md"
                    : "text-[#f5f3ee]/78 hover:bg-white/12"
                )}
              >
                Day {s.day} · {s.name}
              </button>
            ))}
          </div>
          <p className="text-center text-[11px] text-[#b8c9cc]/68">
            Real geographic map tiles with illustrative connecting route lines (not verified live road routing).
          </p>
        </div>
      </div>
    </section>
  );
}
