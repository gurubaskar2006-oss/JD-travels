"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Compass,
  MapPin,
  Pause,
  Play,
} from "lucide-react";
import { KERALA_JOURNEY_STOPS } from "@/data/keralaJourney";
import { cn } from "@/lib/cn";

/** Projects geographic Kerala coordinates cleanly inside our responsive SVG route diagram */
function projectKerala(lat: number, lon: number): { x: number; y: number } {
  // Bounds around Kochi → Munnar → Thekkady → Alleppey → Marari
  const minLon = 76.02;
  const maxLon = 77.42;
  const minLat = 9.25;
  const maxLat = 10.35;
  const x = ((lon - minLon) / (maxLon - minLon)) * 280 + 40;
  const y = ((maxLat - lat) / (maxLat - minLat)) * 280 + 36;
  return { x, y };
}

export function KeralaJourneyMode({ compact = false }: { compact?: boolean }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const stop = KERALA_JOURNEY_STOPS[activeIndex];
  const points = KERALA_JOURNEY_STOPS.map((s) => projectKerala(s.lat, s.lon));

  // Build full & active SVG route path strings
  const fullPath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  const activePath = points
    .slice(0, activeIndex + 1)
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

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
    }, 3600);
    return () => window.clearInterval(t);
  }, [isPlaying]);

  return (
    <section
      id="journey-mode"
      aria-label="JD Journey Mode — Interactive Kerala Route"
      className={cn("relative overflow-hidden", compact ? "py-20 sm:py-28" : "pb-24 pt-28 sm:pt-32")}
    >
      <div className="mx-auto max-w-[1520px] px-5 sm:px-8 lg:px-12">
        {/* Header */}
        <div className="mb-8 flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.16em] text-[#c9b89a]">
              <Compass className="h-3.5 w-3.5" />
              JD JOURNEY MODE
            </p>
            <h2 className="mt-2 text-[clamp(2.2rem,4.6vw,3.9rem)] font-semibold leading-[1.03] tracking-[-0.03em] text-[#f5f3ee]">
              Five days across Kerala
            </h2>
            <p className="mt-2 text-[16px] text-[#b8c9cc]/88">
              Follow an illustrative route from Fort Kochi into the Western Ghats, spice forests, and calm backwaters.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setActiveIndex((i) => Math.max(0, i - 1));
              }}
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
              onClick={() => {
                setIsPlaying(false);
                setActiveIndex((i) => Math.min(KERALA_JOURNEY_STOPS.length - 1, i + 1));
              }}
              disabled={activeIndex === KERALA_JOURNEY_STOPS.length - 1}
              aria-label="Next stop"
              className="glass-btn flex h-10 w-10 items-center justify-center rounded-full disabled:opacity-35"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Interactive Split Stage */}
        <div className="glass relative overflow-hidden rounded-[32px] p-4 sm:p-6">
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left: Geographic Kerala Route Diagram */}
            <div className="glass-forest relative flex flex-col justify-between rounded-[24px] border border-[#f5f3ee]/14 p-5 lg:col-span-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#c9b89a]">
                  Interactive Route Diagram
                </span>
                <span className="text-[11px] text-[#b8c9cc]/70">
                  Day {stop.day} of {KERALA_JOURNEY_STOPS.length}
                </span>
              </div>

              <svg
                viewBox="0 0 360 350"
                className="my-2 h-[260px] w-full sm:h-[310px]"
                role="img"
                aria-label="Kerala route diagram showing Kochi, Munnar, Thekkady, Alleppey, and Marari"
              >
                {/* Soft subtle contour rings suggesting Western Ghats terrain */}
                <ellipse cx="268" cy="118" rx="74" ry="52" fill="rgba(201,184,154,0.06)" />
                <ellipse cx="268" cy="118" rx="44" ry="30" fill="rgba(201,184,154,0.08)" />
                <text x="232" y="64" fill="rgba(184,201,204,0.45)" fontSize="9.5" letterSpacing="1.6">
                  WESTERN GHATS
                </text>
                <text x="16" y="218" fill="rgba(184,201,204,0.42)" fontSize="9.5" fontStyle="italic" letterSpacing="1.4">
                  Arabian Sea
                </text>

                {/* Planned Full Path (dashed Mist) */}
                <path
                  d={fullPath}
                  fill="none"
                  stroke="rgba(184,201,204,0.34)"
                  strokeWidth="2"
                  strokeDasharray="5 5"
                />

                {/* Active Illuminated Route Segment (Champagne) */}
                <motion.path
                  d={activePath}
                  fill="none"
                  stroke="#c9b89a"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={false}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.6 }}
                />

                {/* Clickable Stop Pins + Readable Labels */}
                {KERALA_JOURNEY_STOPS.map((s, idx) => {
                  const pt = points[idx];
                  const active = idx === activeIndex;
                  const passed = idx < activeIndex;
                  const labelRight = s.lon > 76.7;
                  return (
                    <g
                      key={s.id}
                      onClick={() => {
                        setIsPlaying(false);
                        setActiveIndex(idx);
                      }}
                      className="cursor-pointer"
                    >
                      {active && (
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r="13"
                          fill="rgba(201,184,154,0.22)"
                        />
                      )}
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={active ? 6.5 : 4.5}
                        fill={active ? "#f5f3ee" : passed ? "#c9b89a" : "rgba(184,201,204,0.65)"}
                        stroke="#101820"
                        strokeWidth="1.5"
                      />
                      <text
                        x={labelRight ? pt.x - 12 : pt.x + 12}
                        y={idx === 4 ? pt.y - 10 : pt.y + 4}
                        textAnchor={labelRight ? "end" : "start"}
                        fill={active ? "#f5f3ee" : "rgba(245,243,238,0.72)"}
                        fontSize={active ? "12.5" : "11"}
                        fontWeight={active ? "600" : "400"}
                      >
                        {s.name}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Horizontal Stop Selector */}
              <div className="flex flex-wrap gap-1.5">
                {KERALA_JOURNEY_STOPS.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setActiveIndex(idx);
                    }}
                    className={cn(
                      "rounded-full px-3 py-1 text-xs font-medium transition-all",
                      idx === activeIndex
                        ? "bg-[#f5f3ee] text-[#101820]"
                        : "bg-white/10 text-[#f5f3ee]/76 hover:bg-white/18"
                    )}
                  >
                    D{s.day} · {s.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Right: Full-Bleed Photographic Environment + Glass Details */}
            <div className="relative min-h-[420px] overflow-hidden rounded-[24px] border border-[#f5f3ee]/16 lg:col-span-8 lg:min-h-[480px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={stop.id}
                  initial={{ opacity: 0.25, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.2 }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0"
                >
                  <Image
                    src={stop.image}
                    alt={`${stop.name} — ${stop.region}`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 66vw"
                    className="object-cover"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background: `linear-gradient(180deg, rgba(16,24,32,0.18) 0%, ${stop.tint} 100%)`,
                    }}
                  />
                </motion.div>
              </AnimatePresence>

              {/* Floating Glass Day Card */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={`card-${stop.id}`}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.4 }}
                  className="glass-card-overlay glass-forest absolute bottom-4 left-4 right-4 rounded-[22px] p-5 sm:bottom-6 sm:left-6 sm:right-6 sm:p-6"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#c9b89a]">
                        <MapPin className="h-3.5 w-3.5" />
                        <span>Day {stop.day} · {stop.name} ({stop.region})</span>
                        <span className="text-[#b8c9cc]/70">• {stop.distanceFromPrev}</span>
                        <span className="text-[#b8c9cc]/70">• {stop.elevation}</span>
                      </div>
                      <h3 className="text-2xl font-semibold text-[#f5f3ee] sm:text-3xl">
                        {stop.title}
                      </h3>
                    </div>

                    <span className="shrink-0 rounded-full bg-white/14 px-3.5 py-1 text-xs font-medium text-[#f5f3ee]">
                      {stop.stayStyle}
                    </span>
                  </div>

                  <p className="mt-3 max-w-2xl text-[14.5px] leading-relaxed text-[#f5f3ee]/86">
                    {stop.summary}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/14 pt-4">
                    <div className="flex flex-wrap gap-2">
                      {stop.activities.map((a) => (
                        <span
                          key={a}
                          className="rounded-full bg-[#101820]/45 px-3 py-1 text-xs text-[#f5f3ee]/85"
                        >
                          {a}
                        </span>
                      ))}
                    </div>

                    <Link
                      href="/plan?destination=munnar"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#c9b89a] hover:text-[#f5f3ee]"
                    >
                      Customise in Studio
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <p className="mt-3 text-center text-[11px] text-[#b8c9cc]/65">
            Illustrative 5-day Kerala route diagram using approximate geographic coordinates and sample pacing. Not a real-time booking map.
          </p>
        </div>
      </div>
    </section>
  );
}
