"use client";

import { useCallback } from "react";
import Particles, { ParticlesProvider } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";
import type { Engine, ISourceOptions } from "@tsparticles/engine";

const particleOptions: ISourceOptions = {
  background: { color: { value: "transparent" } },
  fpsLimit: 60,
  particles: {
    number: { value: 60, density: { enable: true } },
    color: { value: ["#8b0000", "#3d0000", "#cc1a1a", "#1a0a0a"] },
    shape: { type: "circle" },
    opacity: {
      value: { min: 0.05, max: 0.4 },
      animation: { enable: true, speed: 0.4, sync: false },
    },
    size: {
      value: { min: 0.5, max: 2.5 },
      animation: { enable: true, speed: 1, sync: false },
    },
    move: {
      enable: true,
      speed: { min: 0.2, max: 0.8 },
      direction: "top",
      random: true,
      straight: false,
      outModes: { default: "out" },
    },
    twinkle: {
      particles: { enable: true, frequency: 0.03, opacity: 0.5 },
    },
  },
  detectRetina: true,
};

interface AtmosphereParticlesProps {
  className?: string;
  visible?: boolean;
  style?: React.CSSProperties;
}

export default function AtmosphereParticles({
  className,
  visible = true,
  style,
}: AtmosphereParticlesProps) {
  const initEngine = useCallback(async (engine: Engine) => {
    await loadSlim(engine);
  }, []);

  if (!visible) return null;

  return (
    <div style={style}>
      <ParticlesProvider init={initEngine}>
        <Particles
          id="atmosphere-particles"
          className={className}
          options={particleOptions}
        />
      </ParticlesProvider>
    </div>
  );
}
