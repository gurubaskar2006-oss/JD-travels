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
import {
  JOURNEYS,
  type JourneyDefinition,
  type JourneyRegion,
} from "@/data/journeys";
import { cn } from "@/lib/cn";

const JourneyMapLibre = dynamic(() => import("./JourneyMapLibre"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-[#0e222b] text-sm text-[#b8c9cc]">
      Loading geographic map…
    </div>
  ),
});

const REGIONS: Array<{ id: JourneyRegion; label: string }> = [
  { id: "south-india", label: "South India" },
  { id: "india", label: "India" },
  { id: "international", label: "International" },
];

interface JourneyEngineProps {
  initialJourneyId?: string;
  compact?: boolean;
}

export function JourneyEngine({
  initialJourneyId = "kerala",
  compact = false,
}: JourneyEngineProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const initialJourney =
    JOURNEYS.find((j) => j.id === initialJourneyId) ?? JOURNEYS[0];

  const [region, setRegion] = useState<JourneyRegion>(initialJourney.region);
  const [journeyId, setJourneyId] = useState<string>(initialJourney.id);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const regionJourneys = JOURNEYS.filter((j) => j.region === region);
  const journey: JourneyDefinition =
    JOURNEYS.find((j) => j.id === journeyId) ?? regionJourneys[0] ?? JOURNEYS[0];
  const stop = journey.stops[activeIndex] ?? journey.stops[0];

  const selectRegion = (r: JourneyRegion) => {
    setRegion(r);
    setIsPlaying(false);
    const first = JOURNEYS.find((j) => j.region === r);
    if (first) {
      setJourneyId(first.id);
      setActiveIndex(0);
    }
  };

  const selectJourney = (id: string) => {
    setJourneyId(id);
    setActiveIndex(0);
    setIsPlaying(false);
  };

  const handleSelectStop = useCallback((idx: number) => {
    setIsPlaying(false);
    setActiveIndex(idx);
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const t = window.setInterval(() => {
      setActiveIndex((cur) => {
        if (cur >= journey.stops.length - 1) {
          setIsPlaying(false);
          return cur;
        }
        return cur + 1;
      });
    }, 4200);
    return () => window.clearInterval(t);
  }, [isPlaying, journey.stops.length]);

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
      aria-label="JD Journey Explorer"
      className={cn(
        "relative scroll-mt-24 overflow-hidden",
        compact ? "py-20 sm:py-28" : "pb-24 pt-28 sm:pt-32"
      )}
    >
      <div className="mx-auto max-w-[1520px] px-5 sm:px-8 lg:px-12">
        {/* Dynamic Header */}
        <div className="flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.16em] text-[#c9b89a]">
              <Compass className="h-3.5 w-3.5" />
              JD JOURNEY EXPLORER
            </p>
            <h2 className="mt-2 text-[clamp(2.2rem,4.6vw,3.9rem)] font-semibold leading-[1.03] tracking-[-0.03em] text-[#f5f3ee]">
              {journey.name} · {journey.durationLabel}
            </h2>
            <p className="mt-2 text-[16px] text-[#b8c9cc]/88">
              Choose any region and destination to fly through its geographic itinerary.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleSelectStop(Math.max(0, activeIndex - 1))}
              disabled={activeIndex === 0}
              aria-label="Previous stop"
              className="glass-btn flex h-10 w-10 items-center justify-center rounded-full disabled:opacity-35"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (activeIndex === journey.stops.length - 1 && !isPlaying) {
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
                handleSelectStop(Math.min(journey.stops.length - 1, activeIndex + 1))
              }
              disabled={activeIndex === journey.stops.length - 1}
              aria-label="Next stop"
              className="glass-btn flex h-10 w-10 items-center justify-center rounded-full disabled:opacity-35"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => handleSelectStop(0)}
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

        {/* Region + Journey Selector Bar */}
        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="glass inline-flex w-fit gap-1 rounded-full p-1">
            {REGIONS.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => selectRegion(r.id)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-medium transition-all",
                  region === r.id
                    ? "bg-[#f5f3ee] text-[#101820]"
                    : "text-[#f5f3ee]/78 hover:bg-white/12"
                )}
              >
                {r.label}
              </button>
            ))}
          </div>

          <div className="glass no-scrollbar flex max-w-full items-center gap-1 overflow-x-auto rounded-full p-1">
            {regionJourneys.map((j) => (
              <button
                key={j.id}
                type="button"
                onClick={() => selectJourney(j.id)}
                className={cn(
                  "shrink-0 rounded-full px-4 py-1.5 text-xs font-medium transition-all",
                  j.id === journey.id
                    ? "bg-[#c9b89a] text-[#101820]"
                    : "text-[#f5f3ee]/80 hover:bg-white/12"
                )}
              >
                {j.name}
              </button>
            ))}
          </div>
        </div>

        {/* Map Stage */}
        <div
          ref={stageRef}
          className="glass relative isolate mt-5 h-[430px] w-full overflow-hidden rounded-[30px] sm:h-[540px] lg:h-[600px]"
        >
          <JourneyMapLibre
            journey={journey}
            activeIndex={activeIndex}
            onSelectStop={handleSelectStop}
          />

          {/* Compact Desktop Floating Glass Stop Info */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`${journey.id}-${stop.id}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.28 }}
              className="glass-strong glass-forest absolute bottom-4 left-4 hidden w-[340px] rounded-[24px] p-5 lg:block"
            >
              <p className="text-[11px] font-semibold text-[#c9b89a]">
                Day {stop.day} · {stop.name} · {stop.area}
              </p>
              <h3 className="mt-1 text-xl font-semibold text-[#f5f3ee]">{stop.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#f5f3ee]/84">{stop.summary}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {stop.activities.map((a) => (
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
                  href={`/plan?destination=${journey.primaryDestinationSlug}`}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#c9b89a] hover:text-[#f5f3ee]"
                >
                  Open in Studio
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Mobile/Tablet Clean Stop Panel BELOW the Map */}
        <div className="glass-strong glass-forest mt-4 rounded-[24px] p-5 lg:hidden">
          <p className="text-xs font-semibold text-[#c9b89a]">
            Day {stop.day} · {stop.name} · {stop.area}
          </p>
          <h3 className="mt-1 text-xl font-semibold text-[#f5f3ee]">{stop.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-[#f5f3ee]/84">{stop.summary}</p>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-xs text-[#b8c9cc]/80">{stop.stayStyle}</span>
            <Link
              href={`/plan?destination=${journey.primaryDestinationSlug}`}
              className="text-xs font-semibold text-[#c9b89a]"
            >
              Open in Studio →
            </Link>
          </div>
        </div>

        {/* Horizontal Day Stop Pills */}
        <div className="mt-4 flex flex-col items-center gap-2">
          <div className="glass no-scrollbar flex max-w-full items-center gap-1.5 overflow-x-auto rounded-full p-1.5">
            {journey.stops.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => handleSelectStop(idx)}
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
            Illustrative {journey.name} route using Natural Earth local base + OpenStreetMap tiles.
          </p>
        </div>
      </div>
    </section>
  );
}
