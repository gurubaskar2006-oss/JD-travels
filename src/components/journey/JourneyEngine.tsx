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
  ChevronDown,
  ChevronUp,
  Compass,
  Map as MapIcon,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { JOURNEYS, type JourneyRegion } from "@/data/journeys";
import { cn } from "@/lib/cn";

const JourneyMapLibre = dynamic(() => import("./JourneyMapLibre"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-[#0b1e26] text-xs text-[#b8c9cc]">
      Loading geographic map…
    </div>
  ),
});

const REGIONS: Array<{ id: JourneyRegion; label: string }> = [
  { id: "south-india", label: "South India" },
  { id: "india", label: "India" },
  { id: "international", label: "International" },
];

type ViewMode = "immersive" | "map";

interface JourneyEngineProps {
  initialJourneyId?: string;
  compact?: boolean;
}

export function JourneyEngine({
  initialJourneyId = "kerala",
  compact = false,
}: JourneyEngineProps) {
  const stageRef = useRef<HTMLDivElement>(null);

  // SINGLE AUTHORITATIVE SOURCE OF TRUTH
  const [selectedJourneyId, setSelectedJourneyId] = useState<string>(initialJourneyId);
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewMode, setViewMode] = useState<ViewMode>("immersive");
  const [isPlaying, setIsPlaying] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Keep synced with dynamic route changes
  useEffect(() => {
    setSelectedJourneyId(initialJourneyId);
    setActiveIndex(0);
    setIsPlaying(false);
    setDetailsOpen(false);
  }, [initialJourneyId]);

  // All state derived strictly from selectedJourneyId
  const journey =
    JOURNEYS.find((j) => j.id === selectedJourneyId) ?? JOURNEYS[0];
  const region = journey.region;
  const regionJourneys = JOURNEYS.filter((j) => j.region === region);
  const stop = journey.stops[activeIndex] ?? journey.stops[0];

  const selectJourney = (id: string) => {
    setSelectedJourneyId(id);
    setActiveIndex(0);
    setIsPlaying(false);
    setDetailsOpen(false);
  };

  const selectRegion = (r: JourneyRegion) => {
    const first = JOURNEYS.find((j) => j.region === r);
    if (first) selectJourney(first.id);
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
    }, 4400);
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
      data-selected-journey={journey.id}
      aria-label="JD Journey Explorer"
      className={cn(
        "relative scroll-mt-28 overflow-hidden",
        compact ? "py-24 sm:py-28" : "pb-24 pt-32 sm:pt-36"
      )}
    >
      <div className="mx-auto max-w-[1520px] px-5 sm:px-8 lg:px-12">
        {/* Clean Header */}
        <div className="flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.16em] text-[#c9b89a]">
              <Compass className="h-3.5 w-3.5" />
              JD JOURNEY EXPLORER
            </p>
            <h2 className="mt-2 text-[clamp(2.2rem,4.6vw,3.9rem)] font-semibold leading-[1.03] tracking-[-0.03em] text-[#f5f3ee]">
              {journey.name}
            </h2>
            <p className="mt-1.5 text-[15.5px] text-[#b8c9cc]/88">
              {journey.durationLabel} · {journey.stops.map((s) => s.name).join(" → ")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Primary Mode Toggle */}
            <div className="glass mr-1 inline-flex rounded-full p-1">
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
                Map View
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

        {/* Region + Journey Selector Bar */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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

        {/* PRIMARY CINEMATIC STAGE */}
        <div
          ref={stageRef}
          className="glass relative isolate mt-5 h-[460px] w-full overflow-hidden rounded-[30px] sm:h-[580px] lg:h-[640px]"
        >
          {/* Mode 1 (PRIMARY): Full-Viewport Cinematic Photographic Scene */}
          {viewMode === "immersive" && (
            <div className="absolute inset-0 z-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${journey.id}-${stop.id}`}
                  initial={{ opacity: 0.25, scale: 1.07 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.2 }}
                  transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                  className="relative h-full w-full"
                >
                  <Image
                    src={stop.image}
                    alt={`${stop.name} — ${journey.name}`}
                    fill
                    priority
                    sizes="100vw"
                    className="object-cover animate-ken-burns"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background: `radial-gradient(60% 50% at 70% 25%, ${journey.accentHex}34, transparent 70%), linear-gradient(180deg, rgba(16,24,32,0.18) 0%, rgba(16,24,32,0.78) 100%)`,
                    }}
                  />
                </motion.div>
              </AnimatePresence>

              {/* Corner Mini Geographic Route Map (click to expand to full Map View!) */}
              <button
                type="button"
                onClick={() => setViewMode("map")}
                aria-label="Open full interactive map"
                className="glass-strong group absolute right-4 top-4 z-20 hidden w-[195px] overflow-hidden rounded-[20px] p-2.5 text-left transition hover:border-[#c9b89a]/60 sm:right-5 sm:top-5 sm:block"
              >
                <div className="flex items-center justify-between px-1 pb-1.5 text-[10px] font-semibold text-[#c9b89a]">
                  <span>{journey.name} Route</span>
                  <MapIcon className="h-3 w-3" />
                </div>
                <div className="relative flex h-[78px] items-center justify-center rounded-[12px] bg-[#0e222b] px-2">
                  <svg viewBox="0 0 180 68" className="h-full w-full">
                    <polyline
                      points={journey.stops
                        .map((_, i) => {
                          const x = 18 + (i / Math.max(journey.stops.length - 1, 1)) * 144;
                          const y = 34 + (i % 2 === 0 ? -10 : 12);
                          return `${x},${y}`;
                        })
                        .join(" ")}
                      fill="none"
                      stroke="rgba(245,243,238,0.35)"
                      strokeWidth="1.5"
                      strokeDasharray="3 3"
                    />
                    {journey.stops.map((s, i) => {
                      const x = 18 + (i / Math.max(journey.stops.length - 1, 1)) * 144;
                      const y = 34 + (i % 2 === 0 ? -10 : 12);
                      const active = i === activeIndex;
                      return (
                        <circle
                          key={s.id}
                          cx={x}
                          cy={y}
                          r={active ? 5 : 3}
                          fill={active ? journey.accentHex : "#f5f3ee"}
                          opacity={active ? 1 : 0.65}
                        />
                      );
                    })}
                  </svg>
                </div>
                <p className="mt-1.5 text-center text-[10px] text-[#b8c9cc]/85 group-hover:text-[#f5f3ee]">
                  Open 3D Map →
                </p>
              </button>

              {/* Minimal Floating Title & Expandable Details Toggle */}
              <div className="absolute bottom-5 left-5 right-5 z-20 flex flex-col items-start justify-between gap-4 sm:bottom-7 sm:left-7 sm:right-7 sm:flex-row sm:items-end">
                <div className="max-w-xl">
                  <p className="text-xs font-semibold tracking-wide" style={{ color: journey.accentHex }}>
                    Day {stop.day} · {stop.area}
                  </p>
                  <h3 className="mt-1 text-[clamp(2rem,4.5vw,3.6rem)] font-semibold leading-[0.98] tracking-[-0.03em] text-[#f5f3ee]">
                    {stop.name}
                  </h3>
                  <p className="mt-1.5 text-[15px] text-[#f5f3ee]/86">{stop.title}</p>

                  <AnimatePresence>
                    {detailsOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        className="glass-strong mt-3.5 rounded-[20px] p-4"
                      >
                        <p className="text-xs leading-relaxed text-[#f5f3ee]/86">{stop.summary}</p>
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {stop.activities.map((a) => (
                            <span
                              key={a}
                              className="rounded-full bg-[#101820]/65 px-2.5 py-0.5 text-[11px] text-[#f5f3ee]/90"
                            >
                              {a}
                            </span>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDetailsOpen((d) => !d)}
                    className="glass-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium"
                  >
                    {detailsOpen ? "Less" : "Details"}
                    {detailsOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
                  </button>
                  <Link
                    href={`/plan?destination=${journey.primaryDestinationSlug}`}
                    className="glass-btn-primary inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold"
                  >
                    Customise
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Mode 2 (FULL UTILITY MAP): Keyed per journey.id so stale South India state is IMPOSSIBLE */}
          {viewMode === "map" && (
            <div className="absolute inset-0 z-10">
              <JourneyMapLibre
                key={journey.id}
                journey={journey}
                activeIndex={activeIndex}
                isPlaying={isPlaying}
                onSelectStop={handleSelectStop}
              />
            </div>
          )}
        </div>

        {/* Day-by-Day Cinematic Timeline Pills */}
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
            {viewMode === "immersive"
              ? "Cinematic photographic preview • Switch to Map View for Esri satellite & 3D terrain."
              : "Illustrative route over real satellite imagery & AWS 3D Terrarium terrain DEM."}
          </p>
        </div>
      </div>
    </section>
  );
}
