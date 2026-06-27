"use client";

import { useRef, forwardRef, useImperativeHandle } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Stars, PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";

/* ── Moon (delta-based, no THREE.Clock) ─────────────────────────── */
function Moon({ brightnessRef }: { brightnessRef: React.MutableRefObject<number> }) {
  const t = useRef(0);
  const coreRef = useRef<THREE.MeshStandardMaterial>(null);
  const halo1Ref = useRef<THREE.MeshBasicMaterial>(null);
  const halo2Ref = useRef<THREE.MeshBasicMaterial>(null);

  useFrame((_, delta) => {
    t.current += delta;
    const pulse = Math.sin(t.current * 0.45) * 0.12;
    const b = brightnessRef.current;
    if (coreRef.current) {
      coreRef.current.emissiveIntensity = b * (0.7 + pulse);
    }
    if (halo1Ref.current) halo1Ref.current.opacity = b * (0.18 + pulse * 0.05);
    if (halo2Ref.current) halo2Ref.current.opacity = b * (0.07 + pulse * 0.02);
  });

  return (
    <group position={[4.5, 5.5, -16]}>
      {/* Core moon disc */}
      <mesh>
        <sphereGeometry args={[3.0, 64, 64]} />
        <meshStandardMaterial
          ref={coreRef}
          color="#6a1010"
          emissive="#9b1c1c"
          emissiveIntensity={0.7}
          roughness={1}
          metalness={0}
        />
      </mesh>
      {/* Inner glow shell */}
      <mesh>
        <sphereGeometry args={[4.2, 32, 32]} />
        <meshBasicMaterial
          ref={halo1Ref}
          color="#8b0000"
          transparent
          opacity={0.18}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>
      {/* Outer glow shell */}
      <mesh>
        <sphereGeometry args={[7, 32, 32]} />
        <meshBasicMaterial
          ref={halo2Ref}
          color="#5a0808"
          transparent
          opacity={0.07}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>
      {/* Moon key light */}
      <pointLight color="#8b1212" intensity={1.8} distance={60} decay={1.2} />
    </group>
  );
}

/* ── Ground mist planes ─────────────────────────────────────────── */
function GroundMist() {
  const t = useRef(0);
  const refs = [
    useRef<THREE.MeshBasicMaterial>(null),
    useRef<THREE.MeshBasicMaterial>(null),
    useRef<THREE.MeshBasicMaterial>(null),
  ];

  useFrame((_, delta) => {
    t.current += delta;
    refs.forEach((r, i) => {
      if (r.current) {
        r.current.opacity = 0.22 + Math.sin(t.current * 0.2 + i) * 0.05;
      }
    });
  });

  return (
    <>
      {([[-4, -2.2, 0], [0, -2.4, -1], [5, -2.1, -2]] as [number, number, number][]).map(
        ([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[10, 5]} />
            <meshBasicMaterial
              ref={refs[i]}
              color="#130a18"
              transparent
              opacity={0.22}
              depthWrite={false}
            />
          </mesh>
        )
      )}
    </>
  );
}

/* ── Public handle ──────────────────────────────────────────────── */
export interface CrowSceneHandle {
  setMoonBrightness: (v: number) => void;
}

const CrowScene = forwardRef<CrowSceneHandle, { className?: string }>(
  function CrowScene({ className }, ref) {
    const moonBrightnessRef = useRef(0.3);

    useImperativeHandle(ref, () => ({
      setMoonBrightness: (v) => {
        moonBrightnessRef.current = v;
      },
    }));

    return (
      <Canvas
        className={className}
        gl={{
          antialias: true,
          alpha: false,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 0.75,
        }}
      >
        <color attach="background" args={["#030106"]} />
        <fog attach="fog" args={["#030106", 6, 32]} />
        <PerspectiveCamera makeDefault position={[0, 0.5, 6]} fov={55} near={0.1} far={100} />

        {/* Very faint ambient so the scene isn't completely black */}
        <ambientLight intensity={0.015} color="#1a000f" />

        <Stars
          radius={70}
          depth={25}
          count={700}
          factor={1.2}
          saturation={0.1}
          fade
          speed={0.2}
        />

        <Moon brightnessRef={moonBrightnessRef} />
        <GroundMist />
      </Canvas>
    );
  }
);

export default CrowScene;
