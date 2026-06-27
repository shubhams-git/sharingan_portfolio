"use client";

import { useRef, useState, useCallback } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { AnimatePresence, motion } from "framer-motion";
import dynamic from "next/dynamic";
import type { SplashPhase } from "@/types";
import type { SharinganCanvasHandle } from "./SharinganCanvas";

gsap.registerPlugin();

/* Dynamic imports for heavy rendering components */
const CrowScene = dynamic(() => import("./CrowScene"), { ssr: false });
const AtmosphereParticles = dynamic(() => import("./AtmosphereParticles"), { ssr: false });
const SharinganCanvas = dynamic(() => import("./SharinganCanvas"), { ssr: false });

interface SplashScreenProps {
  onComplete?: () => void;
}

export default function SplashScreen({ onComplete }: SplashScreenProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sharinganRef = useRef<SharinganCanvasHandle>(null);
  const [phase, setPhase] = useState<SplashPhase>("idle");
  const [showSharingan, setShowSharingan] = useState(false);
  const [particles, setParticles] = useState(false);

  const advancePhase = useCallback((next: SplashPhase) => {
    setPhase(next);
  }, []);

  useGSAP(
    () => {
      const tl = gsap.timeline({
        onComplete: () => {
          advancePhase("complete");
          onComplete?.();
        },
      });

      /* ── Phase 1: Fade in the dark scene ── */
      tl.to(containerRef.current, {
        opacity: 1,
        duration: 1.5,
        ease: "power2.inOut",
        onStart: () => advancePhase("crow-enter"),
      });

      /* ── Phase 2: Crow enters (placeholder — will be driven by R3F / MotionPath) ── */
      tl.to(
        {},
        {
          duration: 3,
          onStart: () => {
            setParticles(true);
          },
        }
      );

      /* ── Phase 3: Crow lands ── */
      tl.to({}, { duration: 1.5, onStart: () => advancePhase("crow-land") });

      /* ── Phase 4: Eye opens → Sharingan reveal ── */
      tl.to(
        {},
        {
          duration: 0.8,
          onStart: () => {
            advancePhase("eye-open");
            setShowSharingan(true);
          },
        }
      );

      tl.to(
        {},
        {
          duration: 2,
          onStart: () => advancePhase("sharingan-reveal"),
          onUpdate: function () {
            sharinganRef.current?.reveal(this.progress());
          },
        }
      );

      /* ── Phase 5: Moon rises, background reveals ── */
      tl.to({}, { duration: 2, onStart: () => advancePhase("moon-rise") });
    },
    { scope: containerRef }
  );

  return (
    <div
      ref={containerRef}
      className="relative w-full h-screen overflow-hidden bg-[#050305] opacity-0"
      aria-label="Splash screen"
    >
      {/* Three.js scene — crow, tree, moon */}
      <CrowScene className="absolute inset-0 w-full h-full" />

      {/* Atmosphere particles overlay */}
      <AtmosphereParticles
        className="absolute inset-0 w-full h-full pointer-events-none"
        visible={particles}
      />

      {/* Sharingan eye canvas — centered, appears on reveal phase */}
      <AnimatePresence>
        {showSharingan && (
          <motion.div
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, ease: "easeIn" }}
          >
            <SharinganCanvas
              ref={sharinganRef}
              size={400}
              className="drop-shadow-[0_0_40px_rgba(204,26,26,0.8)]"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Red vignette glow — intensifies during reveal */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-1000"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 30%, rgba(139,0,0,0.4) 100%)",
          opacity: phase === "sharingan-reveal" || phase === "moon-rise" ? 1 : 0,
        }}
      />
    </div>
  );
}
