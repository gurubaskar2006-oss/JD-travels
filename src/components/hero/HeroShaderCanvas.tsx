"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { getDeviceDprLimit } from "@/lib/webgl";
import type { HeroScene } from "@/data/heroScenes";

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform sampler2D uCurrent;
  uniform sampler2D uNext;
  uniform float uProgress;
  uniform float uTime;
  uniform float uDrift;
  uniform vec2 uMouse;
  uniform vec2 uResolution;
  uniform vec2 uImageSizeCurrent;
  uniform vec2 uImageSizeNext;
  uniform vec3 uTintColor;

  varying vec2 vUv;

  vec2 coverUv(vec2 uv, vec2 res, vec2 img) {
    float rs = res.x / max(res.y, 1.0);
    float is = img.x / max(img.y, 1.0);
    vec2 s = rs < is ? vec2(rs / is, 1.0) : vec2(1.0, is / rs);
    return (uv - 0.5) * s + 0.5;
  }

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    vec2 parallax = (uMouse - 0.5) * 0.028;
    float p = smoothstep(0.0, 1.0, uProgress);

    // Subtle organic displacement field for cinematic liquid transition
    float n = noise(vUv * 4.2 + vec2(uTime * 0.08, -uTime * 0.05));
    float dispStrength = sin(p * 3.14159265) * 0.055;
    vec2 disp = vec2(n - 0.5, noise(vUv * 3.6 + 2.3) - 0.5) * dispStrength;

    // Gentle forward camera zoom
    float zoomA = 1.04 + uDrift * 0.075 + p * 0.06;
    float zoomB = 1.12 - p * 0.07 + uDrift * 0.02;

    vec2 uvA = (vUv - 0.5) / zoomA + 0.5 - parallax + disp;
    vec2 uvB = (vUv - 0.5) / zoomB + 0.5 - parallax * 0.85 - disp * 0.7;

    vec2 cUvA = clamp(coverUv(uvA, uResolution, uImageSizeCurrent), 0.002, 0.998);
    vec2 cUvB = clamp(coverUv(uvB, uResolution, uImageSizeNext), 0.002, 0.998);

    // Slight RGB refraction during peak of transition
    float chroma = dispStrength * 0.08;
    vec3 colA = vec3(
      texture2D(uCurrent, clamp(cUvA + vec2(chroma, 0.0), 0.002, 0.998)).r,
      texture2D(uCurrent, cUvA).g,
      texture2D(uCurrent, clamp(cUvA - vec2(chroma, 0.0), 0.002, 0.998)).b
    );

    vec3 colB = vec3(
      texture2D(uNext, clamp(cUvB - vec2(chroma, 0.0), 0.002, 0.998)).r,
      texture2D(uNext, cUvB).g,
      texture2D(uNext, clamp(cUvB + vec2(chroma, 0.0), 0.002, 0.998)).b
    );

    float wipe = smoothstep(p * 1.45 - 0.45, p * 1.45, vUv.x * 0.65 + n * 0.35);
    vec3 color = mix(colB, colA, wipe);

    // Atmospheric fog drift band near upper-middle horizon
    float fogNoise = noise(vUv * vec2(3.5, 2.2) + vec2(uTime * 0.04, 0.0));
    float fogMask = smoothstep(0.15, 0.65, 1.0 - abs(vUv.y - 0.42) * 1.9) * fogNoise;
    color += uTintColor * fogMask * 0.085;

    // Gentle vignette for editorial readability
    float vig = 1.0 - smoothstep(0.45, 1.25, distance(vUv, vec2(0.54, 0.5)) * 1.15);
    color *= mix(0.68, 1.04, vig);

    // Subtle film warmth lift
    color = pow(max(color, vec3(0.0)), vec3(0.98));

    gl_FragColor = vec4(color, 1.0);
  }
`;

interface PlaneProps {
  scenes: HeroScene[];
  activeIndex: number;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
}

function HeroShaderPlane({ scenes, activeIndex, mouseRef }: PlaneProps) {
  const { viewport, size } = useThree();
  const texturesRef = useRef<Record<string, THREE.Texture>>({});
  const currentIndexRef = useRef(activeIndex);
  const targetIndexRef = useRef(activeIndex);
  const progressRef = useRef(0);
  const driftRef = useRef(0);
  const smoothMouseRef = useRef(new THREE.Vector2(0.5, 0.5));
  const tintTargetRef = useRef(new THREE.Color(scenes[activeIndex].accentHex));

  const fallbackTexture = useMemo(() => {
    const data = new Uint8Array([14, 17, 20, 255]);
    const tex = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat);
    tex.needsUpdate = true;
    return tex;
  }, []);

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms: {
        uCurrent: { value: fallbackTexture },
        uNext: { value: fallbackTexture },
        uProgress: { value: 0 },
        uTime: { value: 0 },
        uDrift: { value: 0 },
        uMouse: { value: new THREE.Vector2(0.5, 0.5) },
        uResolution: { value: new THREE.Vector2(1440, 900) },
        uImageSizeCurrent: { value: new THREE.Vector2(1600, 1000) },
        uImageSizeNext: { value: new THREE.Vector2(1600, 1000) },
        uTintColor: { value: new THREE.Color(scenes[0].accentHex) },
      },
      depthWrite: false,
      depthTest: false,
    });
  }, [fallbackTexture, scenes]);

  // Preload all 6 scene textures once
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    let mounted = true;

    scenes.forEach((scene, i) => {
      if (texturesRef.current[scene.id]) return;
      loader.load(
        scene.image,
        (tex) => {
          if (!mounted) {
            tex.dispose();
            return;
          }
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.generateMipmaps = false;
          texturesRef.current[scene.id] = tex;

          if (i === currentIndexRef.current && material.uniforms.uCurrent.value === fallbackTexture) {
            const img = tex.image as HTMLImageElement;
            material.uniforms.uCurrent.value = tex;
            material.uniforms.uNext.value = tex;
            material.uniforms.uImageSizeCurrent.value.set(img.width || 1600, img.height || 1000);
            material.uniforms.uImageSizeNext.value.set(img.width || 1600, img.height || 1000);
          }
        },
        undefined,
        () => {
          // Fail gracefully, shader keeps prior texture
        }
      );
    });

    return () => {
      mounted = false;
      Object.values(texturesRef.current).forEach((t) => t.dispose());
      texturesRef.current = {};
      fallbackTexture.dispose();
      material.dispose();
    };
  }, [scenes, material, fallbackTexture]);

  // Trigger shader transition on scene change
  useEffect(() => {
    if (activeIndex === targetIndexRef.current) return;
    const prevScene = scenes[currentIndexRef.current];
    const nextScene = scenes[activeIndex];
    const prevTex = texturesRef.current[prevScene.id];
    const nextTex = texturesRef.current[nextScene.id];

    if (prevTex) {
      const img = prevTex.image as HTMLImageElement;
      material.uniforms.uCurrent.value = prevTex;
      material.uniforms.uImageSizeCurrent.value.set(img.width || 1600, img.height || 1000);
    }
    if (nextTex) {
      const img = nextTex.image as HTMLImageElement;
      material.uniforms.uNext.value = nextTex;
      material.uniforms.uImageSizeNext.value.set(img.width || 1600, img.height || 1000);
    }

    targetIndexRef.current = activeIndex;
    progressRef.current = 0;
    driftRef.current = 0;
    tintTargetRef.current.set(nextScene.accentHex);
  }, [activeIndex, scenes, material]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    material.uniforms.uTime.value += delta;
    material.uniforms.uResolution.value.set(size.width, size.height);

    // Smooth pointer parallax
    smoothMouseRef.current.x += (mouseRef.current.x - smoothMouseRef.current.x) * delta * 3.5;
    smoothMouseRef.current.y += (mouseRef.current.y - smoothMouseRef.current.y) * delta * 3.5;
    material.uniforms.uMouse.value.copy(smoothMouseRef.current);

    // Slow ambient Ken Burns camera drift
    driftRef.current = Math.min(driftRef.current + delta * 0.09, 1.0);
    material.uniforms.uDrift.value = driftRef.current;

    // Smooth tint interpolation
    material.uniforms.uTintColor.value.lerp(tintTargetRef.current, delta * 1.8);

    // Advance transition wipe when changing scenes
    if (currentIndexRef.current !== targetIndexRef.current) {
      const nextScene = scenes[targetIndexRef.current];
      const nextTex = texturesRef.current[nextScene.id];
      if (nextTex && material.uniforms.uNext.value !== nextTex) {
        const img = nextTex.image as HTMLImageElement;
        material.uniforms.uNext.value = nextTex;
        material.uniforms.uImageSizeNext.value.set(img.width || 1600, img.height || 1000);
      }

      progressRef.current = Math.min(progressRef.current + delta * 0.85, 1.0);
      material.uniforms.uProgress.value = progressRef.current;

      if (progressRef.current >= 1.0) {
        currentIndexRef.current = targetIndexRef.current;
        if (nextTex) {
          const img = nextTex.image as HTMLImageElement;
          material.uniforms.uCurrent.value = nextTex;
          material.uniforms.uImageSizeCurrent.value.set(img.width || 1600, img.height || 1000);
        }
        material.uniforms.uProgress.value = 0;
        progressRef.current = 0;
      }
    }
  });

  return (
    <mesh material={material} scale={[viewport.width, viewport.height, 1]}>
      <planeGeometry args={[1, 1, 1, 1]} />
    </mesh>
  );
}

interface HeroShaderCanvasProps {
  scenes: HeroScene[];
  activeIndex: number;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  onError?: () => void;
}

export default function HeroShaderCanvas({
  scenes,
  activeIndex,
  mouseRef,
  onError,
}: HeroShaderCanvasProps) {
  const dpr = useMemo(() => getDeviceDprLimit(), []);

  return (
    <Canvas
      dpr={[1, dpr]}
      orthographic
      camera={{ position: [0, 0, 1], zoom: 1 }}
      gl={{
        antialias: false,
        alpha: false,
        powerPreference: "high-performance",
        preserveDrawingBuffer: false,
      }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          onError?.();
        });
      }}
      className="h-full w-full"
    >
      <HeroShaderPlane scenes={scenes} activeIndex={activeIndex} mouseRef={mouseRef} />
    </Canvas>
  );
}
