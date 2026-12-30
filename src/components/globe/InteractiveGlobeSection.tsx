"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Globe2,
  Minus,
  Plus,
  RefreshCw,
  RotateCcw,
} from "lucide-react";
import { detectWebGLSupport } from "@/lib/webgl";
import { cn } from "@/lib/cn";
import {
  HERO_JOURNEYS,
  ORIGINS,
  type GlobeJourney,
  type OriginCity,
} from "./atlasData";
import type { GlobeHandle, ProjectedLabel } from "./GlobeCanvas";

const GlobeCanvas = dynamic(() => import("./GlobeCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-[#b8c9cc]">
      <Globe2 className="h-8 w-8 animate-spin text-[#c9b89a]" />
      <span className="text-sm font-medium">Loading geographic atlas…</span>
    </div>
  ),
});

export function InteractiveGlobeSection() {
  const globeRef = useRef<GlobeHandle | null>(null);
  const [origin, setOrigin] = useState<OriginCity>(ORIGINS[0]); // Chennai default
  const [selected, setSelected] = useState<GlobeJourney>(HERO_JOURNEYS[2]); // Chennai → Leh default
  const [autoRotate, setAutoRotate] = useState(false); // Paused by default while viewing a selected route
  const [hasWebGL, setHasWebGL] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [labels, setLabels] = useState<ProjectedLabel[]>([]);

  useEffect(() => {
    setMounted(true);
    setHasWebGL(detectWebGLSupport());
  }, []);

  const handleLabelsProjected = useCallback((next: ProjectedLabel[]) => {
    setLabels(next);
  }, []);

  const handleSelectJourney = useCallback((j: GlobeJourney) => {
    setSelected(j);
    setAutoRotate(false); // Pause rotation automatically when viewing a route
  }, []);

  return (
    <section
      id="globe"
      aria-label="Interactive 3D Geographic Travel Atlas"
      className="relative scroll-mt-24 overflow-hidden py-24 sm:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[720px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-30 blur-[140px]"
        style={{
          background:
            "radial-gradient(circle, rgba(22, 74, 78, 0.72) 0%, rgba(16, 24, 32, 0.16) 62%, transparent 78%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1520px] px-5 sm:px-8 lg:px-12">
        {/* Clean Header + Departure Selector */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center justify-between gap-6 text-center lg:flex-row lg:items-end lg:text-left"
        >
          <div>
            <h2 className="text-[clamp(2.4rem,5vw,4.1rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-[#f5f3ee]">
              Interactive travel atlas
            </h2>
            <p className="mt-2.5 text-[16.5px] text-[#b8c9cc]/88">
              Real coastlines, country borders, and anchored origin-to-destination routes.
            </p>
          </div>

          <div className="glass flex items-center gap-2.5 rounded-full px-4 py-2">
            <span className="text-xs font-medium text-[#b8c9cc]">From</span>
            <select
              aria-label="Select departure city"
              value={origin.id}
              onChange={(e) => {
                const found = ORIGINS.find((c) => c.id === e.target.value);
                if (found) {
                  setOrigin(found);
                  setAutoRotate(false);
                }
              }}
              className="cursor-pointer bg-transparent text-sm font-semibold text-[#c9b89a] focus:outline-none"
            >
              {ORIGINS.map((c) => (
                <option key={c.id} value={c.id} className="bg-[#101820] text-[#f5f3ee]">
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </motion.div>

        {/* ISOLATED GLOBE STAGE (Compact & unobstructed on mobile!) */}
        <div className="glass relative isolate mt-8 h-[350px] w-full overflow-hidden rounded-[28px] sm:h-[520px] lg:h-[620px] lg:rounded-[32px]">
          {/* Layer z-0: WebGL Canvas */}
          <div className="absolute inset-0 z-0">
            {mounted && hasWebGL ? (
              <Suspense
                fallback={
                  <div className="flex h-full items-center justify-center">
                    <Globe2 className="h-8 w-8 animate-spin text-[#c9b89a]" />
                  </div>
                }
              >
                <GlobeCanvas
                  ref={globeRef}
                  origin={origin}
                  journeys={HERO_JOURNEYS}
                  selected={selected}
                  autoRotate={autoRotate}
                  onSelect={handleSelectJourney}
                  onLabelsProjected={handleLabelsProjected}
                  onError={() => setHasWebGL(false)}
                />
              </Suspense>
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
                <Globe2 className="h-12 w-12 text-[#c9b89a]" />
                <p className="text-xl font-semibold text-[#f5f3ee]">
                  Interactive 3D view unavailable
                </p>
                <p className="max-w-sm text-sm text-[#b8c9cc]">
                  Select a journey below to inspect its sample itinerary.
                </p>
              </div>
            )}
          </div>

          {/* Layer z-10: Screen-Space Projected Geographic Labels & Connector Lines */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
          >
            {/* SVG Connector Lines for Close Origin/Destination Pairs */}
            <svg className="absolute inset-0 h-full w-full">
              {labels
                .filter((l) => l.needsConnector)
                .map((l) => (
                  <line
                    key={`line-${l.id}`}
                    x1={l.x}
                    y1={l.y}
                    x2={l.labelX}
                    y2={l.labelY}
                    stroke={l.kind === "origin" ? "rgba(201,184,154,0.8)" : "rgba(245,243,238,0.8)"}
                    strokeWidth={1.2}
                    strokeDasharray="3 2"
                  />
                ))}
            </svg>

            {labels.map((l) => {
              if (l.kind === "origin") {
                return (
                  <div
                    key={l.id}
                    className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border border-[#c9b89a]/75 bg-[#101820]/88 px-3 py-1 text-[12px] font-semibold tracking-wide text-[#c9b89a] shadow-[0_8px_22px_rgba(0,0,0,0.45)] backdrop-blur-md"
                    style={{ left: l.labelX, top: l.labelY }}
                  >
                    ● {l.text}
                  </div>
                );
              }
              if (l.kind === "destination") {
                return (
                  <div
                    key={l.id}
                    className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border border-[#f5f3ee]/70 bg-[#163638]/92 px-3 py-1 text-[12px] font-semibold tracking-wide text-[#f5f3ee] shadow-[0_8px_22px_rgba(0,0,0,0.45)] backdrop-blur-md"
                    style={{ left: l.labelX, top: l.labelY }}
                  >
                    ◆ {l.text}
                  </div>
                );
              }
              if (l.kind === "ocean") {
                return (
                  <span
                    key={l.id}
                    className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-[10px] italic tracking-[0.14em] text-[#b8c9cc]/62"
                    style={{ left: l.labelX, top: l.labelY }}
                  >
                    {l.text}
                  </span>
                );
              }
              if (l.kind === "continent") {
                return (
                  <span
                    key={l.id}
                    className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-[10px] font-semibold tracking-[0.22em] text-[#f5f3ee]/55"
                    style={{ left: l.labelX, top: l.labelY }}
                  >
                    {l.text}
                  </span>
                );
              }
              if (l.kind === "country") {
                return (
                  <span
                    key={l.id}
                    className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-[10.5px] font-medium tracking-[0.04em] text-[#f5f3ee]/78 drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]"
                    style={{ left: l.labelX, top: l.labelY }}
                  >
                    {l.text}
                  </span>
                );
              }
              return (
                <span
                  key={l.id}
                  className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded bg-[#101820]/60 px-1.5 py-0.5 text-[10px] font-medium text-[#b8c9cc]/92 backdrop-blur-sm"
                  style={{ left: l.labelX, top: l.labelY }}
                >
                  {l.text}
                </span>
              );
            })}
          </div>

          {/* Layer z-20: Desktop-only Compact Floating Route Preview (Top-Left) */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`${origin.id}-${selected.id}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.25 }}
              className="glass-strong absolute left-5 top-5 z-20 hidden w-[265px] overflow-hidden rounded-[20px] p-3 lg:block"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[12px]">
                <Image
                  src={selected.image}
                  alt={selected.destinationName}
                  fill
                  sizes="260px"
                  className="object-cover"
                />
              </div>
              <div className="mt-2.5 flex items-center justify-between gap-2 px-0.5">
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-medium text-[#c9b89a]">
                    {origin.name} → {selected.label}
                  </p>
                  <h3 className="truncate text-[15px] font-semibold text-[#f5f3ee]">
                    {selected.destinationName}
                  </h3>
                  <p className="text-[11px] text-[#b8c9cc]/78">
                    {selected.durationLabel}
                  </p>
                </div>
                <Link
                  href={`/destinations/${selected.destinationSlug}`}
                  className="glass-btn-primary inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                  aria-label={`Open ${selected.destinationName}`}
                >
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Layer z-20: Zoom, Auto-Rotate & Reset Controls (Top-Right) */}
          <div className="glass absolute right-3.5 top-3.5 z-20 flex flex-col gap-1 rounded-full p-1.5 sm:right-5 sm:top-5">
            <button
              type="button"
              onClick={() => globeRef.current?.zoomIn()}
              aria-label="Zoom in"
              className="flex h-8 w-8 items-center justify-center rounded-full text-[#f5f3ee] transition hover:bg-white/16"
            >
              <Plus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => globeRef.current?.zoomOut()}
              aria-label="Zoom out"
              className="flex h-8 w-8 items-center justify-center rounded-full text-[#f5f3ee] transition hover:bg-white/16"
            >
              <Minus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setAutoRotate((r) => !r)}
              aria-label="Toggle auto-rotate"
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full transition",
                autoRotate
                  ? "bg-[#c9b89a] text-[#101820]"
                  : "text-[#f5f3ee] hover:bg-white/16"
              )}
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => globeRef.current?.resetView()}
              aria-label="Reset camera view"
              className="flex h-8 w-8 items-center justify-center rounded-full text-[#f5f3ee] transition hover:bg-white/16"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Mobile/Tablet Route Preview Card BELOW the Globe (Zero Obstruction!) */}
        <div className="glass-strong mt-4 flex items-center justify-between gap-3 rounded-[22px] p-3.5 lg:hidden">
          <div className="flex min-w-0 items-center gap-3">
            <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-[12px]">
              <Image
                src={selected.image}
                alt={selected.destinationName}
                fill
                sizes="64px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[11px] font-medium text-[#c9b89a]">
                {origin.name} → {selected.label}
              </p>
              <h3 className="truncate text-base font-semibold text-[#f5f3ee]">
                {selected.destinationName}
              </h3>
              <p className="text-[11px] text-[#b8c9cc]/78">{selected.durationLabel}</p>
            </div>
          </div>
          <Link
            href={`/destinations/${selected.destinationSlug}`}
            className="glass-btn-primary inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
            aria-label={`Open ${selected.destinationName}`}
          >
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {/* CLEAN SEPARATED JOURNEY SELECTOR BELOW THE GLOBE (Zero Overlap!) */}
        <div className="mt-5 flex flex-col items-center gap-3">
          <div className="glass-strong no-scrollbar flex max-w-full items-center gap-1.5 overflow-x-auto rounded-full p-1.5">
            {HERO_JOURNEYS.map((j) => {
              const active = selected.id === j.id;
              return (
                <button
                  key={j.id}
                  type="button"
                  onClick={() => handleSelectJourney(j)}
                  className={cn(
                    "shrink-0 rounded-full px-4 py-2 text-[13.5px] font-medium transition-all",
                    active
                      ? "bg-[#f5f3ee] text-[#101820] shadow-md"
                      : "text-[#f5f3ee]/78 hover:bg-white/12 hover:text-[#f5f3ee]"
                  )}
                >
                  {origin.name} → {j.label}
                </button>
              );
            })}
          </div>
          <p className="text-center text-xs text-[#b8c9cc]/70">
            Illustrative route animation — not a verified direct flight. Labels remain anchored directly to real coordinates on the globe.
          </p>
        </div>
      </div>
    </section>
  );
}
