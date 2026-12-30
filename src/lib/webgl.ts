"use client";

export function detectWebGLSupport(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("experimental-webgl");
    return Boolean(gl);
  } catch {
    return false;
  }
}

export function getDeviceDprLimit(): number {
  if (typeof window === "undefined") return 1;
  const cores = navigator.hardwareConcurrency || 4;
  const raw = window.devicePixelRatio || 1;
  if (cores <= 4 || window.innerWidth < 768) {
    return Math.min(raw, 1.4);
  }
  return Math.min(raw, 1.8);
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
