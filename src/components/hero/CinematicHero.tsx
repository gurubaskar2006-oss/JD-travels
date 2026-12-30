"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Globe2, Pause, Play } from "lucide-react";
import { HERO_SCENES } from "@/data/heroScenes";
import { detectWebGLSupport, prefersReducedMotion } from "@/lib/webgl";
import { cn } from "@/lib/cn";

gsap.registerPlugin(ScrollTrigger);

const HeroShaderCanvas = dynamic(() => import("./HeroShaderCanvas"), {
  ssr: false,
});

const AUTOPLAY_MS = 7400;

export function CinematicHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({ x: 0.5, y: 0.5 });

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [useWebGL, setUseWebGL] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [progress, setProgress] = useState(0);

  const scene = HERO_SCENES[activeIndex];

  useEffect(() => {
    const reduced = prefersReducedMotion();
    setReducedMotion(reduced);
    if (reduced) {
      setIsPlaying(false);
      setUseWebGL(false);
      return;
    }
    setUseWebGL(detectWebGLSupport());
  }, []);

  // Scroll-driven cinematic camera zoom & depth separation
  useEffect(() => {
    if (prefersReducedMotion() || !sectionRef.current || !bgRef.current || !contentRef.current) {
      return;
    }
    const ctx = gsap.context(() => {
      gsap.to(bgRef.current, {
        scale: 1.18,
        yPercent: 10,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 0.65,
        },
      });
      gsap.to(contentRef.current, {
        yPercent: -26,
        opacity: 0,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "75% top",
          scrub: 0.55,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--env-primary", scene.accentHex);
    root.style.setProperty("--env-glow", scene.glowRgba);
  }, [scene]);

  const goTo = useCallback((idx: number) => {
    setActiveIndex((idx + HERO_SCENES.length) % HERO_SCENES.length);
    setProgress(0);
  }, []);

  useEffect(() => {
    if (!isPlaying || reducedMotion) return;
    const stepMs = 80;
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        const next = prev + (stepMs / AUTOPLAY_MS) * 100;
        if (next >= 100) {
          setActiveIndex((cur) => (cur + 1) % HERO_SCENES.length);
          return 0;
        }
        return next;
      });
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, reducedMotion]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "ArrowRight") goTo(activeIndex + 1);
      if (e.key === "ArrowLeft") goTo(activeIndex - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, goTo]);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    mouseRef.current = {
      x: e.clientX / Math.max(window.innerWidth, 1),
      y: 1.0 - e.clientY / Math.max(window.innerHeight, 1),
    };
  };

  return (
    <section
      id="hero"
      ref={sectionRef}
      aria-label="Featured destinations"
      onPointerMove={handlePointerMove}
      className="relative flex h-[100svh] min-h-[660px] w-full flex-col justify-end overflow-hidden bg-[#101820]"
    >
      {/* Scroll-Zoom Background Stage */}
      <div ref={bgRef} className="absolute inset-0 z-0 will-change-transform">
        <Image
          key={scene.id}
          src={scene.image}
          alt={scene.title}
          fill
          priority
          sizes="100vw"
          className={cn(
            "object-cover object-center",
            !reducedMotion && !useWebGL && "animate-ken-burns"
          )}
        />
        {useWebGL && (
          <div className="absolute inset-0">
            <HeroShaderCanvas
              scenes={HERO_SCENES}
              activeIndex={activeIndex}
              mouseRef={mouseRef}
              onError={() => setUseWebGL(false)}
            />
          </div>
        )}
      </div>

      {/* Atmospheric Environmental Grading */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            "linear-gradient(180deg, rgba(16,24,32,0.42) 0%, rgba(16,24,32,0.14) 45%, rgba(16,24,32,0.78) 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] transition-all duration-[1400ms]"
        style={{
          background: `radial-gradient(65% 48% at 50% 88%, ${scene.glowRgba}, transparent 72%)`,
        }}
      />

      {/* Scroll-Parallax Foreground Content */}
      <div
        ref={contentRef}
        className="relative z-10 mx-auto flex w-full max-w-[1480px] flex-col items-center px-5 pb-10 text-center will-change-transform sm:px-8 sm:pb-12 lg:px-12"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={scene.id}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center gap-5"
          >
            <h1 className="text-[clamp(3.6rem,10.5vw,7.8rem)] font-semibold leading-[0.94] tracking-[-0.035em] text-[#f5f3ee] drop-shadow-[0_12px_40px_rgba(6,12,18,0.52)]">
              {scene.title}
            </h1>

            <p className="max-w-xl text-[clamp(1.05rem,2vw,1.35rem)] font-normal leading-snug text-[#f5f3ee]/88 drop-shadow-[0_6px_22px_rgba(6,12,18,0.45)]">
              {scene.subtitle}
            </p>

            <div className="mt-2 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                href={scene.exploreHref}
                className="glass-btn-primary inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-[15px] font-semibold"
              >
                Explore {scene.title}
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="/#globe"
                className="glass-btn inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-[15px] font-medium"
              >
                <Globe2 className="h-4 w-4 text-[#c9b89a]" />
                Explore Globe
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Compact Floating Glass Scene-Switcher Island */}
        <div className="glass-strong no-scrollbar mt-12 flex max-w-full items-center gap-1 overflow-x-auto rounded-full p-1.5">
          {HERO_SCENES.map((item, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => goTo(idx)}
                aria-pressed={active}
                className={cn(
                  "relative shrink-0 overflow-hidden rounded-full px-4 py-2 text-[13px] font-medium transition-colors duration-300 sm:px-5",
                  active ? "text-[#f5f3ee]" : "text-[#b8c9cc]/80 hover:text-[#f5f3ee]"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="hero-active-pill"
                    transition={{ type: "spring", stiffness: 360, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-white/18 shadow-[inset_0_1px_0_rgba(245,243,238,0.34)]"
                  />
                )}
                {active && isPlaying && (
                  <span
                    className="absolute bottom-0 left-3.5 right-3.5 h-[2px] origin-left rounded-full bg-[#c9b89a]"
                    style={{ transform: `scaleX(${Math.min(progress / 100, 1)})` }}
                  />
                )}
                <span className="relative z-10">{item.title}</span>
              </button>
            );
          })}

          <div className="mx-1 h-5 w-px shrink-0 bg-white/16" />

          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? "Pause sequence" : "Play sequence"}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#f5f3ee] transition hover:bg-white/22"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>
    </section>
  );
}
