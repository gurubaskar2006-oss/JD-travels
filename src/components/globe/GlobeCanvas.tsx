"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
} from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { OrbitControls, Stars } from "@react-three/drei";
import * as THREE from "three";
import { createRouteCurve, latLonToVector3 } from "@/lib/geo";
import { getDeviceDprLimit } from "@/lib/webgl";
import { buildBordersTexture } from "./buildBordersTexture";
import {
  ATLAS_LABELS,
  SECONDARY_ISLANDS,
  type GlobeJourney,
  type OriginCity,
} from "./atlasData";

const GLOBE_RADIUS = 1.0;

export interface ProjectedLabel {
  id: string;
  text: string;
  x: number; // exact pin screen X
  y: number; // exact pin screen Y
  labelX: number; // offset label X (for collision-free connectors)
  labelY: number; // offset label Y
  kind: "origin" | "destination" | "ocean" | "continent" | "country" | "city" | "island";
  needsConnector?: boolean;
}

export interface GlobeHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  resetView: () => void;
}

function AtmosphereHalo() {
  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: /* glsl */ `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec3 vNormal;
        void main() {
          float intensity = pow(0.64 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.0);
          gl_FragColor = vec4(0.56, 0.78, 0.82, 1.0) * intensity * 0.68;
        }
      `,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
    });
  }, []);

  useEffect(() => () => material.dispose(), [material]);

  return (
    <mesh material={material} scale={1.11}>
      <sphereGeometry args={[GLOBE_RADIUS, 64, 64]} />
    </mesh>
  );
}

function EarthWithBorders() {
  const [colorMap, normalMap, specularMap] = useLoader(THREE.TextureLoader, [
    "/images/earth/earth-day-alt2.jpg",
    "/images/earth/earth-normal.jpg",
    "/images/earth/earth-spec.jpg",
  ]);

  const bordersMap = useMemo(() => buildBordersTexture(), []);

  useEffect(() => {
    colorMap.colorSpace = THREE.SRGBColorSpace;
    colorMap.anisotropy = 4;
    colorMap.needsUpdate = true;
    return () => {
      bordersMap.dispose();
    };
  }, [colorMap, bordersMap]);

  return (
    <group>
      {/* Real Satellite Earth Surface */}
      <mesh>
        <sphereGeometry args={[GLOBE_RADIUS, 64, 64]} />
        <meshPhongMaterial
          map={colorMap}
          normalMap={normalMap}
          normalScale={new THREE.Vector2(0.45, 0.45)}
          specularMap={specularMap}
          specular={new THREE.Color("#7aa7b0")}
          shininess={14}
          emissive={new THREE.Color("#102229")}
          emissiveIntensity={0.2}
        />
      </mesh>

      {/* Natural Earth Coastlines + Country Borders Layer */}
      <mesh>
        <sphereGeometry args={[GLOBE_RADIUS + 0.0025, 64, 64]} />
        <meshBasicMaterial
          map={bordersMap}
          transparent
          opacity={0.92}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function TravelArc({
  origin,
  journey,
}: {
  origin: OriginCity;
  journey: GlobeJourney;
}) {
  const beaconRef = useRef<THREE.Group>(null);
  const { curve, geometry } = useMemo(() => {
    const start = latLonToVector3(origin.lat, origin.lon, GLOBE_RADIUS + 0.006);
    const end = latLonToVector3(journey.lat, journey.lon, GLOBE_RADIUS + 0.006);
    const angularDist = start.angleTo(end);
    const boost = Math.max(0.08, Math.min(0.42, angularDist * 0.46));
    const c = createRouteCurve(
      { lat: origin.lat, lon: origin.lon },
      { lat: journey.lat, lon: journey.lon },
      GLOBE_RADIUS + 0.006,
      boost
    );
    const geom = new THREE.TubeGeometry(c, 56, 0.0042, 8, false);
    return { curve: c, geometry: geom };
  }, [origin, journey]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame(({ clock }) => {
    if (!beaconRef.current) return;
    const t = (clock.getElapsedTime() * 0.22) % 1;
    const pos = curve.getPointAt(t);
    const next = curve.getPointAt(Math.min(t + 0.02, 1));
    beaconRef.current.position.copy(pos);
    beaconRef.current.lookAt(next);
  });

  return (
    <group>
      <mesh geometry={geometry}>
        <meshBasicMaterial color="#e6d6b8" transparent opacity={0.95} />
      </mesh>
      <group ref={beaconRef}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.013, 0.04, 8]} />
          <meshBasicMaterial color="#f5f3ee" />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.012, 10, 10]} />
          <meshBasicMaterial color="#c9b89a" transparent opacity={0.55} />
        </mesh>
      </group>
    </group>
  );
}

function PulsePin({
  lat,
  lon,
  color,
  size = 0.015,
  pulse = true,
  onClick,
}: {
  lat: number;
  lon: number;
  color: string;
  size?: number;
  pulse?: boolean;
  onClick?: () => void;
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const pos = useMemo(
    () => latLonToVector3(lat, lon, GLOBE_RADIUS + 0.009),
    [lat, lon]
  );
  const quaternion = useMemo(() => {
    const q = new THREE.Quaternion();
    q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), pos.clone().normalize());
    return q;
  }, [pos]);

  useFrame(({ clock }) => {
    if (!pulse || !ringRef.current) return;
    const s = 1 + ((clock.getElapsedTime() * 0.85) % 1) * 1.9;
    ringRef.current.scale.set(s, s, 1);
    const mat = ringRef.current.material as THREE.MeshBasicMaterial;
    mat.opacity = (1 - ((clock.getElapsedTime() * 0.85) % 1)) * 0.72;
  });

  return (
    <group position={pos} quaternion={quaternion}>
      <mesh
        onClick={(e) => {
          if (!onClick) return;
          e.stopPropagation();
          onClick();
        }}
        onPointerOver={() => {
          if (onClick) document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "auto";
        }}
      >
        <sphereGeometry args={[size, 14, 14]} />
        <meshBasicMaterial color={color} />
      </mesh>
      {pulse && (
        <mesh ref={ringRef}>
          <ringGeometry args={[size * 1.15, size * 1.45, 24]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.6}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
}

const GlobeScene = forwardRef<
  GlobeHandle,
  {
    origin: OriginCity;
    journeys: GlobeJourney[];
    selected: GlobeJourney;
    autoRotate: boolean;
    onSelect: (j: GlobeJourney) => void;
    onLabelsProjected: (labels: ProjectedLabel[]) => void;
  }
>(function GlobeScene(
  { origin, journeys, selected, autoRotate, onSelect, onLabelsProjected },
  ref
) {
  const { camera, size } = useThree();
  const controlsRef = useRef<React.ComponentRef<typeof OrbitControls>>(null);
  const userInteractingRef = useRef(false);
  const shouldLerpRef = useRef(true);
  const desiredPosRef = useRef(new THREE.Vector3());
  const lastEmitRef = useRef(0);

  const computeTargetPos = (o: OriginCity, j: GlobeJourney) => {
    const vO = latLonToVector3(o.lat, o.lon, 1).normalize();
    const vD = latLonToVector3(j.lat, j.lon, 1).normalize();
    const mid = vO.clone().add(vD).normalize();
    const angle = vO.angleTo(vD);
    // Fit both endpoints cleanly with generous viewport padding
    const dist = Math.max(j.regionalZoom, Math.min(4.65, 2.35 + angle * 1.9));
    return mid.multiplyScalar(dist);
  };

  useEffect(() => {
    desiredPosRef.current.copy(computeTargetPos(origin, selected));
    shouldLerpRef.current = true;
  }, [origin, selected]);

  useImperativeHandle(ref, () => ({
    zoomIn: () => {
      const len = camera.position.length();
      camera.position.setLength(Math.max(1.85, len - 0.45));
      shouldLerpRef.current = false;
    },
    zoomOut: () => {
      const len = camera.position.length();
      camera.position.setLength(Math.min(5.6, len + 0.45));
      shouldLerpRef.current = false;
    },
    resetView: () => {
      desiredPosRef.current.copy(computeTargetPos(origin, selected));
      shouldLerpRef.current = true;
    },
  }));

  useFrame(({ clock }, rawDelta) => {
    if (shouldLerpRef.current && !userInteractingRef.current) {
      const delta = Math.min(rawDelta, 0.05);
      camera.position.lerp(desiredPosRef.current, delta * 2.6);
      camera.lookAt(0, 0, 0);
      if (camera.position.distanceTo(desiredPosRef.current) < 0.015) {
        shouldLerpRef.current = false;
      }
    }

    // Throttle DOM overlay projection slightly (~30-45fps) for silky perf
    const now = clock.getElapsedTime();
    if (now - lastEmitRef.current < 0.025) return;
    lastEmitRef.current = now;

    const camDist = camera.position.length();
    const camPos = camera.position;
    const projected: ProjectedLabel[] = [];
    const placedBoxes: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];

    const projectPoint = (lat: number, lon: number) => {
      const world = latLonToVector3(lat, lon, GLOBE_RADIUS + 0.014);
      const normal = world.clone().normalize();
      const toCam = camPos.clone().sub(world).normalize();
      const facing = normal.dot(toCam);
      if (facing < 0.14) return null; // Behind horizon — hide cleanly

      const ndc = world.clone().project(camera);
      const x = (ndc.x * 0.5 + 0.5) * size.width;
      const y = (-ndc.y * 0.5 + 0.5) * size.height;
      if (x < -40 || x > size.width + 40 || y < -20 || y > size.height + 20) return null;
      return { x, y };
    };

    const overlaps = (box: { x1: number; y1: number; x2: number; y2: number }) =>
      placedBoxes.some(
        (b) => !(box.x2 < b.x1 || box.x1 > b.x2 || box.y2 < b.y1 || box.y1 > b.y2)
      );

    // 1. PRIORITY: Active Origin & Destination Labels (ALWAYS VISIBLE ON GLOBE)
    const pOrigin = projectPoint(origin.lat, origin.lon);
    const pDest = projectPoint(selected.lat, selected.lon);

    if (pOrigin && pDest) {
      const dx = pDest.x - pOrigin.x;
      const dy = pDest.y - pOrigin.y;
      const distPx = Math.hypot(dx, dy);
      const close = distPx < 135;

      // Push close domestic pairs cleanly apart with connector lines
      const originLabelX = close ? pOrigin.x + 56 : pOrigin.x + 14;
      const originLabelY = close ? pOrigin.y - 34 : pOrigin.y - 24;
      const destLabelX = close ? pDest.x - 62 : pDest.x + 14;
      const destLabelY = close ? pDest.y + 38 : pDest.y - 24;

      projected.push({
        id: `origin-${origin.id}`,
        text: origin.name,
        x: pOrigin.x,
        y: pOrigin.y,
        labelX: originLabelX,
        labelY: originLabelY,
        kind: "origin",
        needsConnector: close,
      });
      placedBoxes.push({
        x1: originLabelX - 50,
        y1: originLabelY - 18,
        x2: originLabelX + 85,
        y2: originLabelY + 18,
      });

      projected.push({
        id: `dest-${selected.id}`,
        text: selected.shortName,
        x: pDest.x,
        y: pDest.y,
        labelX: destLabelX,
        labelY: destLabelY,
        kind: "destination",
        needsConnector: close,
      });
      placedBoxes.push({
        x1: destLabelX - 55,
        y1: destLabelY - 18,
        x2: destLabelX + 115,
        y2: destLabelY + 18,
      });
    } else {
      if (pOrigin) {
        projected.push({
          id: `origin-${origin.id}`,
          text: origin.name,
          x: pOrigin.x,
          y: pOrigin.y,
          labelX: pOrigin.x + 14,
          labelY: pOrigin.y - 22,
          kind: "origin",
        });
      }
      if (pDest) {
        projected.push({
          id: `dest-${selected.id}`,
          text: selected.shortName,
          x: pDest.x,
          y: pDest.y,
          labelX: pDest.x + 14,
          labelY: pDest.y - 22,
          kind: "destination",
        });
      }
    }

    // 2. Zoom-aware Geographic Reference Labels (collision-culled)
    for (const item of ATLAS_LABELS) {
      if (item.minZoom !== undefined && camDist > item.minZoom) continue;
      if (item.maxZoom !== undefined && camDist < item.maxZoom) continue;
      const p = projectPoint(item.lat, item.lon);
      if (!p) continue;
      const halfW = item.text.length * 4.2 + 8;
      const box = { x1: p.x - halfW, y1: p.y - 10, x2: p.x + halfW, y2: p.y + 10 };
      if (overlaps(box)) continue;
      placedBoxes.push(box);
      projected.push({
        id: item.id,
        text: item.text,
        x: p.x,
        y: p.y,
        labelX: p.x,
        labelY: p.y,
        kind: item.kind,
      });
    }

    onLabelsProjected(projected);
  });

  return (
    <>
      <ambientLight intensity={1.38} color="#eef3f5" />
      <hemisphereLight args={["#f5f3ee", "#163638", 0.9]} />
      <directionalLight position={[5, 3.5, 5]} intensity={1.95} color="#fffaf0" />
      <directionalLight position={[-4.5, 1.5, -3.5]} intensity={0.78} color="#8ab0b5" />

      <Stars radius={42} depth={25} count={700} factor={1.6} fade speed={0.18} />

      <group>
        <EarthWithBorders />
        <AtmosphereHalo />

        {/* Origin Pin (Champagne) */}
        <PulsePin lat={origin.lat} lon={origin.lon} color="#c9b89a" size={0.017} pulse />

        {/* Active Destination Pin (Pearl) */}
        <PulsePin lat={selected.lat} lon={selected.lon} color="#f5f3ee" size={0.019} pulse />

        {/* Subtle Unselected Journey Dots */}
        {journeys
          .filter((j) => j.id !== selected.id)
          .map((j) => (
            <PulsePin
              key={j.id}
              lat={j.lat}
              lon={j.lon}
              color="#b8c9cc"
              size={0.0085}
              pulse={false}
              onClick={() => onSelect(j)}
            />
          ))}

        {/* Small Island Reference Dots (Sri Lanka, Andaman, Singapore, Bali) */}
        {SECONDARY_ISLANDS.map((isl) => (
          <PulsePin
            key={isl.id}
            lat={isl.lat}
            lon={isl.lon}
            color="#9cb5b8"
            size={0.007}
            pulse={false}
          />
        ))}

        {/* Animated Great-Circle Travel Arc */}
        <TravelArc origin={origin} journey={selected} />
      </group>

      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        enableDamping
        dampingFactor={0.07}
        autoRotate={autoRotate}
        autoRotateSpeed={0.32}
        minDistance={1.85}
        maxDistance={5.6}
        rotateSpeed={0.48}
        zoomSpeed={0.65}
        onStart={() => {
          userInteractingRef.current = true;
          shouldLerpRef.current = false;
        }}
        onEnd={() => {
          userInteractingRef.current = false;
        }}
      />
    </>
  );
});

export interface GlobeCanvasProps {
  origin: OriginCity;
  journeys: GlobeJourney[];
  selected: GlobeJourney;
  autoRotate: boolean;
  onSelect: (j: GlobeJourney) => void;
  onLabelsProjected: (labels: ProjectedLabel[]) => void;
  onError?: () => void;
}

const GlobeCanvas = forwardRef<GlobeHandle, GlobeCanvasProps>(function GlobeCanvas(
  { origin, journeys, selected, autoRotate, onSelect, onLabelsProjected, onError },
  ref
) {
  const dpr = useMemo(() => getDeviceDprLimit(), []);
  const initialPos = useMemo(() => {
    const p = latLonToVector3(16, 76, 3.85);
    return [p.x, p.y, p.z] as [number, number, number];
  }, []);

  return (
    <Canvas
      dpr={[1, dpr]}
      camera={{ position: initialPos, fov: 34, near: 0.1, far: 100 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          onError?.();
        });
      }}
      className="h-full w-full"
    >
      <GlobeScene
        ref={ref}
        origin={origin}
        journeys={journeys}
        selected={selected}
        autoRotate={autoRotate}
        onSelect={onSelect}
        onLabelsProjected={onLabelsProjected}
      />
    </Canvas>
  );
});

export default GlobeCanvas;
