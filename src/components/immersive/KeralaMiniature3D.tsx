"use client";

import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";

const LANDMARKS = [
  {
    id: "tea-hills",
    title: "Munnar Tea Ridges",
    note: "Artistic procedural heightfield representing rolling Western Ghats terraces.",
    pos: [-1.4, 0.72, -1.2] as [number, number, number],
  },
  {
    id: "ghat-road",
    title: "Winding Mountain Road",
    note: "Curved elevated pass descending from misty plantations toward valley forests.",
    pos: [0.3, 0.36, -0.35] as [number, number, number],
  },
  {
    id: "houseboat",
    title: "Backwater Kettuvallam",
    note: "Miniature handcrafted timber boat drifting along Kerala’s calm lagoon channel.",
    pos: [0.25, 0.16, 1.15] as [number, number, number],
  },
];

function TeaTerrain() {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(7.2, 5.4, 54, 42);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      // Carve calm backwater river channel along foreground (z > 0.65)
      const river = z > 0.55 ? Math.max(0, 1 - Math.abs(z - 1.15) * 1.45) : 0;
      const hill =
        (Math.sin(x * 0.9) * Math.cos(z * 0.85) * 0.38 +
          Math.sin(x * 0.45 + 1.1) * 0.48 +
          Math.max(0, -z) * 0.42) *
        (1 - river * 0.92);
      pos.setY(i, Math.max(-0.08, hill - river * 0.25));
    }
    g.computeVertexNormals();
    return g;
  }, []);

  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial color="#2c5d4d" roughness={0.86} flatShading />
    </mesh>
  );
}

function WindingRoad() {
  const geo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.4, 0.62, -1.6),
      new THREE.Vector3(-1.1, 0.55, -0.9),
      new THREE.Vector3(0.2, 0.34, -0.3),
      new THREE.Vector3(1.5, 0.28, 0.1),
      new THREE.Vector3(2.4, 0.16, 0.5),
    ]);
    return new THREE.TubeGeometry(curve, 48, 0.06, 6, false);
  }, []);
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial color="#b9ae9a" roughness={0.9} />
    </mesh>
  );
}

function Houseboat() {
  const boatRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!boatRef.current) return;
    const t = clock.getElapsedTime();
    boatRef.current.position.x = Math.sin(t * 0.24) * 1.25;
    boatRef.current.position.y = 0.06 + Math.sin(t * 1.4) * 0.015;
    boatRef.current.rotation.z = Math.sin(t * 1.1) * 0.025;
  });

  return (
    <group ref={boatRef} position={[0, 0.06, 1.15]}>
      {/* Hull */}
      <mesh>
        <boxGeometry args={[0.72, 0.09, 0.24]} />
        <meshStandardMaterial color="#4b2f1f" roughness={0.8} />
      </mesh>
      {/* Curved thatched bamboo canopy */}
      <mesh position={[0, 0.12, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.13, 0.13, 0.44, 12, 1, false, 0, Math.PI]} />
        <meshStandardMaterial color="#c9b89a" roughness={0.9} />
      </mesh>
    </group>
  );
}

function MiniatureTrees() {
  const treeCoords: Array<[number, number, number]> = [
    [-2.2, 0.65, -0.9], [-1.8, 0.72, -1.4], [-0.9, 0.58, -1.5],
    [0.9, 0.48, -1.1], [1.6, 0.42, -0.8], [-1.5, 0.36, 0.1],
    [1.1, 0.26, 0.25], [2.1, 0.22, -0.3], [-2.1, 0.25, 0.3],
  ];
  return (
    <group>
      {treeCoords.map(([x, y, z], i) => (
        <group key={i} position={[x, y, z]}>
          <mesh position={[0, 0.08, 0]}>
            <cylinderGeometry args={[0.022, 0.03, 0.16, 6]} />
            <meshStandardMaterial color="#4e3829" />
          </mesh>
          <mesh position={[0, 0.22, 0]}>
            <coneGeometry args={[0.12, 0.26, 6]} />
            <meshStandardMaterial color={i % 2 === 0 ? "#1f4d3f" : "#3a735c"} flatShading />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function KeralaMiniature3D() {
  const [selected, setSelected] = useState(LANDMARKS[0]);

  return (
    <div className="glass relative overflow-hidden rounded-[30px] p-4 sm:p-5">
      <div className="relative h-[380px] w-full overflow-hidden rounded-[22px] bg-[#101c22] sm:h-[460px]">
        <Canvas camera={{ position: [4.2, 2.8, 4.8], fov: 36 }} dpr={[1, 1.5]}>
          <ambientLight intensity={0.95} color="#dbeafe" />
          <directionalLight position={[5, 6, 4]} intensity={1.7} color="#fff4dd" />
          <directionalLight position={[-4, 2, -4]} intensity={0.5} color="#6da6a1" />
          <fog attach="fog" args={["#13232a", 7, 15]} />

          <TeaTerrain />
          <WindingRoad />
          <MiniatureTrees />
          <Houseboat />

          {/* Calm Backwater Plane */}
          <mesh position={[0, -0.02, 1.25]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[7.2, 2.4]} />
            <meshStandardMaterial color="#1f636b" roughness={0.18} metalness={0.35} transparent opacity={0.88} />
          </mesh>

          {/* Interactive Landmark Pins */}
          {LANDMARKS.map((lm) => (
            <mesh
              key={lm.id}
              position={lm.pos}
              onClick={() => setSelected(lm)}
              onPointerOver={() => { document.body.style.cursor = "pointer"; }}
              onPointerOut={() => { document.body.style.cursor = "auto"; }}
            >
              <sphereGeometry args={[selected.id === lm.id ? 0.13 : 0.09, 14, 14]} />
              <meshBasicMaterial color={selected.id === lm.id ? "#f5f3ee" : "#c9b89a"} />
            </mesh>
          ))}

          <OrbitControls
            enablePan={false}
            minDistance={3.2}
            maxDistance={8.5}
            maxPolarAngle={Math.PI / 2.2}
            autoRotate
            autoRotateSpeed={0.35}
          />
        </Canvas>

        {/* Artistic Interpretation Note */}
        <div className="pointer-events-none absolute left-4 top-4 rounded-full bg-[#101820]/75 px-3.5 py-1 text-[10.5px] font-medium text-[#b8c9cc] backdrop-blur-md">
          Artistic 3D Miniature · Drag to orbit
        </div>
      </div>

      {/* Landmark Switcher Bar */}
      <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-lg font-semibold text-[#f5f3ee]">{selected.title}</h3>
          <p className="text-xs text-[#b8c9cc]/85">{selected.note}</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {LANDMARKS.map((lm) => (
            <button
              key={lm.id}
              type="button"
              onClick={() => setSelected(lm)}
              className={
                selected.id === lm.id
                  ? "rounded-full bg-[#f5f3ee] px-3.5 py-1.5 text-xs font-semibold text-[#101820]"
                  : "rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-[#f5f3ee]/80 hover:bg-white/18"
              }
            >
              {lm.title}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
