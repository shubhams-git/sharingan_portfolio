"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { PerspectiveCamera, Environment } from "@react-three/drei";
import * as THREE from "three";

function SceneLighting() {
  return (
    <>
      <ambientLight intensity={0.05} color="#0a0305" />
      <pointLight position={[0, 5, 2]} intensity={0.8} color="#cc1a1a" decay={2} />
      <pointLight position={[-8, 2, -3]} intensity={0.3} color="#3d0000" decay={2} />
      <fog attach="fog" args={["#050305", 10, 40]} />
    </>
  );
}

function MoonMesh() {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.material = meshRef.current
        .material as THREE.MeshStandardMaterial;
      (meshRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity =
        0.6 + Math.sin(clock.getElapsedTime() * 0.5) * 0.1;
    }
  });

  return (
    <mesh ref={meshRef} position={[4, 5, -8]}>
      <sphereGeometry args={[2.2, 32, 32]} />
      <meshStandardMaterial
        color="#9b1c1c"
        emissive="#8b0000"
        emissiveIntensity={0.6}
        roughness={0.9}
        metalness={0.1}
      />
    </mesh>
  );
}

function TreeBranch() {
  return (
    <group position={[3, -0.5, 0]}>
      {/* Main branch */}
      <mesh rotation={[0, 0, -0.3]}>
        <cylinderGeometry args={[0.06, 0.1, 4, 8]} />
        <meshStandardMaterial color="#1a0a0a" roughness={1} />
      </mesh>
      {/* Sub-branch */}
      <mesh position={[0.8, 0.6, 0]} rotation={[0, 0, -0.8]}>
        <cylinderGeometry args={[0.03, 0.05, 1.8, 6]} />
        <meshStandardMaterial color="#1a0a0a" roughness={1} />
      </mesh>
    </group>
  );
}

/* Placeholder crow — will be replaced with a GLTF model */
function CrowPlaceholder() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.position.y =
        -0.5 + Math.sin(clock.getElapsedTime() * 1.5) * 0.03;
    }
  });

  return (
    <group ref={groupRef} position={[3, 0.2, 0]}>
      {/* Body */}
      <mesh>
        <sphereGeometry args={[0.18, 12, 12]} />
        <meshStandardMaterial color="#0a0505" roughness={0.8} metalness={0.3} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 0.2, 0.1]}>
        <sphereGeometry args={[0.1, 12, 12]} />
        <meshStandardMaterial color="#0a0505" roughness={0.8} metalness={0.3} />
      </mesh>
      {/* Eye — will glow red during reveal */}
      <mesh position={[0.06, 0.24, 0.18]}>
        <sphereGeometry args={[0.018, 8, 8]} />
        <meshStandardMaterial
          color="#cc1a1a"
          emissive="#cc1a1a"
          emissiveIntensity={0.0}
        />
      </mesh>
    </group>
  );
}

interface CrowSceneProps {
  className?: string;
}

export default function CrowScene({ className }: CrowSceneProps) {
  return (
    <Canvas
      className={className}
      gl={{ antialias: true, alpha: false, toneMapping: THREE.ACESFilmicToneMapping }}
      shadows
    >
      <PerspectiveCamera makeDefault position={[0, 1, 8]} fov={45} />
      <SceneLighting />
      <MoonMesh />
      <TreeBranch />
      <CrowPlaceholder />
    </Canvas>
  );
}
