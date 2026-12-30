"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Compass,
  Map as MapIcon,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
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
    <div className="flex h-full w-full items-center justify-center bg-[#0b1e26] text-sm text-[#b8c9cc]">
      Loading 3D satellite terrain…
    </div>
  ),
});

const REGIONS: Array<{ id: JourneyRegion; label: string }> = [
  { id: "south-india", label: "South India" },
  { id: "india", label: "India" },
  { id: "international", label: "International" },
];

type ViewMode = "map" | "immersive";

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
  const [viewMode, setViewMode] = useState<ViewMode>("map");
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Sync cleanly if route param changes
  useEffect(() => {
    const found = JOURNEYS.find((j) => j.id === initialJourneyId);
    if (found) {
      setRegion(found.region);
      setJourneyId(found.id);
      setActiveIndex(0);
      setIsPlaying(false);
    }
  }, [initialJourneyId]);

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
    const found = JOURNEYS.find((j) => j.id === id);
    if (!found) return;
    setRegion(found.region);
    setJourneyId(found.id);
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
        "relative scroll-mt-28 overflow-hidden",
        compact ? "py-24 sm:py-28" : "pb-24 pt-32 sm:pt-36"
      )}
    >
      <div className="mx-auto max-w-[1520px] px-5 sm:px-8 lg:px-12">
        {/* Header & Playback Controls */}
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
              Switch between 3D satellite terrain and destination-specific cinematic staging.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Distinct Mode Switcher */}
            <div className="glass mr-1 inline-flex rounded-full p-1">
              <button
                type="button"
                onClick={() => setViewMode("map")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all",
                  viewMode === "map"
                    ? "bg-[#f5f3ee] text-[#101820]"
                    : "text-[#f5f3ee]/78 hover:bg-white/12"
                )}
              >
                <MapIcon className="h-3.5 w-3.5" />
                3D Map
              </button>
              <button
                type="button"
                onClick={() => setViewMode("immersive")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all",
                  viewMode === "immersive"
                    ? "bg-[#c9b89a] text-[#101820]"
                    : "text-[#f5f3ee]/78 hover:bg-white/12"
                )}
              >
                <Sparkles className="h-3.5 w-3.5" />
                Immersive
              </button>
            </div>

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
              {isPlaying ? "Pause" : "Play"}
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
              aria-label="Toggle fullscreen"
              className="glass-btn hidden h-10 w-10 items-center justify-center rounded-full sm:flex"
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Region + Journey Selector Bar (well below floating header) */}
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

        {/* Dual-Mode Stage */}
        <div
          ref={stageRef}
          className="glass relative isolate mt-5 h-[430px] w-full overflow-hidden rounded-[30px] sm:h-[540px] lg:h-[600px]"
        >
          {/* Mode A: Real 3D Satellite Terrain Map (kept mounted so camera state persists) */}
          <div
            className={cn(
              "absolute inset-0 transition-opacity duration-500",
              viewMode === "map" ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0"
            )}
          >
            <JourneyMapLibre
              journey={journey}
              activeIndex={activeIndex}
              isPlaying={isPlaying}
              onSelectStop={handleSelectStop}
            />
          </div>

          {/* Mode B: Destination-Specific Immersive Cinematic Stage */}
          <div
            className={cn(
              "absolute inset-0 transition-opacity duration-500",
              viewMode === "immersive" ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0"
            )}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={`${journey.id}-${stop.id}`}
                initial={{ opacity: 0.2, scale: 1.06 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.15 }}
                transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                className="relative h-full w-full"
              >
                <Image
                  src={stop.image}
                  alt={`${stop.name} — ${journey.name}`}
                  fill
                  sizes="100vw"
                  className="object-cover animate-ken-burns"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background: `radial-gradient(65% 55% at 70% 30%, ${journey.accentHex}38, transparent 70%), linear-gradient(180deg, rgba(16,24,32,0.22) 0%, rgba(16,24,32,0.72) 100%)`,
                  }}
                />
                <div className="pointer-events-none absolute right-5 top-5 rounded-full bg-[#101820]/70 px-3.5 py-1 text-[10.5px] font-medium text-[#c9b89a] backdrop-blur-md">
                  Cinematic Photographic View · Day {stop.day}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Compact Desktop Floating Glass Stop Card */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`info-${journey.id}-${stop.id}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.28 }}
              className="glass-strong absolute bottom-4 left-4 z-20 hidden w-[340px] rounded-[24px] p-5 lg:block"
            >
              <p className="text-[11px] font-semibold" style={{ color: journey.accentHex }}>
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

        {/* Mobile/Tablet Clean Stop Panel BELOW the Stage */}
        <div className="glass-strong mt-4 rounded-[24px] p-5 lg:hidden">
          <p className="text-xs font-semibold" style={{ color: journey.accentHex }}>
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
            Illustrative {journey.name} route • Satellite imagery with 3D elevation DEM (Map View) &amp; photographic staging (Immersive View).
          </p>
        </div>
      </div>
    </section>
  );
}
