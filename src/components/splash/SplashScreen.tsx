"use client";

import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import dynamic from "next/dynamic";
import type { SplashPhase } from "@/types";
import type { SharinganCanvasHandle } from "./SharinganCanvas";
import type { CrowSvgHandle } from "./CrowSvg";
import type { CrowSceneHandle } from "./CrowScene";

gsap.registerPlugin(MotionPathPlugin);

/* Heavy components — SSR disabled */
const CrowScene = dynamic(() => import("./CrowScene"), { ssr: false });
const AtmosphereParticles = dynamic(() => import("./AtmosphereParticles"), { ssr: false });
const SharinganCanvas = dynamic(() => import("./SharinganCanvas"), { ssr: false });
const CrowSvg = dynamic(() => import("./CrowSvg"), { ssr: false });
const TreeSilhouette = dynamic(() => import("./TreeSilhouette"), { ssr: false });

interface SplashScreenProps {
  onComplete?: () => void;
}

export default function SplashScreen({ onComplete }: SplashScreenProps) {
  /* Container + layer refs */
  const containerRef = useRef<HTMLDivElement>(null);
  const crowWrapRef = useRef<HTMLDivElement>(null);
  const sharinganWrapRef = useRef<HTMLDivElement>(null);
  const eyeGlowRef = useRef<HTMLDivElement>(null);
  const vignetteRef = useRef<HTMLDivElement>(null);
  const bgDimRef = useRef<HTMLDivElement>(null);

  /* Component handles */
  const crowRef = useRef<CrowSvgHandle>(null);
  const sharinganRef = useRef<SharinganCanvasHandle>(null);
  const sceneRef = useRef<CrowSceneHandle>(null);

  const [phase, setPhase] = useState<SplashPhase>("idle");
  const [showParticles, setShowParticles] = useState(false);

  /* ── GSAP Timeline ─────────────────────────────────────────────── */
  useGSAP(
    () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      /* Initial states */
      gsap.set(containerRef.current, { opacity: 0 });
      gsap.set(crowWrapRef.current, { x: -220, y: 0 });
      gsap.set(sharinganWrapRef.current, { opacity: 0, scale: 0.6 });
      gsap.set(eyeGlowRef.current, { opacity: 0, scale: 0 });
      gsap.set(vignetteRef.current, { opacity: 0.9 });
      gsap.set(bgDimRef.current, { opacity: 0.75 });

      const tl = gsap.timeline({
        onComplete: () => {
          setPhase("complete");
          onComplete?.();
        },
      });

      /* ── t=0 : Fade in dark scene ──────────────────────────────── */
      tl.to(containerRef.current, {
        opacity: 1,
        duration: 1.6,
        ease: "power2.inOut",
        onStart: () => setPhase("crow-enter"),
      });

      /* ── t=1.2 : Particles start, crow begins flight ──────────── */
      tl.call(() => {
        setShowParticles(true);
        crowRef.current?.startFlapping();
      }, [], "+=0");

      /* ── t=1.6–5.2 : Crow flies left→right along arc ──────────── */
      tl.to(
        crowWrapRef.current,
        {
          motionPath: {
            path: [
              { x: -220, y: 0 },
              { x: vw * 0.28, y: vh * -0.06 }, // arc upward
              { x: vw * 0.63, y: vh * 0.0 },   // arrive at branch
            ],
            curviness: 1.4,
            type: "thru",
          },
          duration: 3.6,
          ease: "power1.inOut",
        },
        "<"
      );

      /* ── t=5.2 : Crow lands — elastic settle ──────────────────── */
      tl.to(
        crowWrapRef.current,
        {
          y: vh * 0.018,
          duration: 0.45,
          ease: "elastic.out(1.2, 0.5)",
          onStart: () => {
            setPhase("crow-land");
            crowRef.current?.land();
          },
        }
      );

      /* ── t=5.65 : Stillness — vignette deepens ────────────────── */
      tl.to(vignetteRef.current, {
        opacity: 0.95,
        duration: 1.2,
        ease: "power1.inOut",
      });

      /* ── t=6.5 : Eye begins to glow ───────────────────────────── */
      tl.to(
        {},
        {
          duration: 1.2,
          ease: "power2.in",
          onStart: () => setPhase("eye-open"),
          onUpdate: function () {
            const p = this.progress();
            crowRef.current?.setEyeGlow(p);
            sceneRef.current?.setMoonBrightness(0.3 + p * 0.5);
            if (eyeGlowRef.current) {
              eyeGlowRef.current.style.opacity = String(p * 0.8);
              eyeGlowRef.current.style.transform = `scale(${p * 2})`;
            }
          },
        }
      );

      /* ── t=7.7 : Eye OPENS — lid animation ────────────────────── */
      tl.to(
        {},
        {
          duration: 0.65,
          ease: "power3.out",
          onStart: () => {
            gsap.set(sharinganWrapRef.current, { opacity: 1 });
          },
          onUpdate: function () {
            sharinganRef.current?.openEye(this.progress());
          },
        }
      );

      /* ── t=8.35 : SHARINGAN REVEALS ───────────────────────────── */
      tl.to(
        {},
        {
          duration: 2.6,
          ease: "power1.inOut",
          onStart: () => setPhase("sharingan-reveal"),
          onUpdate: function () {
            const p = this.progress();
            sharinganRef.current?.reveal(p);
            /* Background dims reveal the scene */
            if (bgDimRef.current) bgDimRef.current.style.opacity = String(0.75 - p * 0.6);
            /* Vignette shifts to red tint */
            if (vignetteRef.current) {
              vignetteRef.current.style.opacity = String(0.7 + p * 0.15);
            }
            sceneRef.current?.setMoonBrightness(0.8 + p * 0.6);
          },
        }
      );

      /* ── t=10.95 : Moon rises — scene brightens ───────────────── */
      tl.to(
        sharinganWrapRef.current,
        {
          scale: 1.04,
          duration: 1.2,
          ease: "power1.out",
          onStart: () => setPhase("moon-rise"),
        }
      );

      /* ── t=12.15 : Hold, then complete ───────────────────────── */
      tl.to({}, { duration: 1.0 });
    },
    { scope: containerRef }
  );

  return (
    <div
      ref={containerRef}
      className="relative w-full h-screen overflow-hidden"
      style={{ background: "#030106" }}
      aria-label="Splash screen loading"
    >
      {/* ── Layer 0: R3F 3D background (moon, stars, fog) ────── */}
      <CrowScene
        ref={sceneRef}
        className="absolute inset-0 w-full h-full"
      />

      {/* ── Layer 1: Background dim overlay (reveals during animation) */}
      <div
        ref={bgDimRef}
        className="absolute inset-0 pointer-events-none"
        style={{ background: "#030106", zIndex: 5 }}
      />

      {/* ── Layer 2: Tree silhouette (right side) ─────────────── */}
      <TreeSilhouette
        className="absolute bottom-0 right-0 pointer-events-none"
        style={{
          height: "87vh",
          width: "auto",
          zIndex: 10,
        } as React.CSSProperties}
      />

      {/* ── Layer 3: Crow (GSAP-driven) ───────────────────────── */}
      <div
        ref={crowWrapRef}
        className="absolute pointer-events-none"
        style={{
          top: "36vh",
          left: 0,
          zIndex: 20,
          willChange: "transform",
        }}
      >
        <CrowSvg ref={crowRef} />
      </div>

      {/* ── Layer 4: Atmosphere particles ─────────────────────── */}
      {showParticles && (
        <AtmosphereParticles
          className="absolute inset-0 w-full h-full pointer-events-none"
          visible
          style={{ zIndex: 30 } as React.CSSProperties}
        />
      )}

      {/* ── Layer 5: Eye glow (CSS radial, at crow's eye position) */}
      <div
        ref={eyeGlowRef}
        className="absolute pointer-events-none"
        style={{
          width: 120,
          height: 120,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(220,30,30,0.9) 0%, rgba(139,0,0,0.4) 40%, transparent 70%)",
          transform: "scale(0)",
          transformOrigin: "center",
          /* Positioned near crow eye — adjusted dynamically by GSAP */
          top: "calc(36vh - 5px)",
          left: "60px",
          zIndex: 35,
          filter: "blur(6px)",
          willChange: "transform, opacity",
        }}
      />

      {/* ── Layer 6: Sharingan canvas (centred) ───────────────── */}
      <div
        ref={sharinganWrapRef}
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
        style={{ zIndex: 40, willChange: "transform, opacity" }}
      >
        <SharinganCanvas
          ref={sharinganRef}
          size={440}
          style={{
            filter: "drop-shadow(0 0 48px rgba(204,26,26,0.75))",
            maxWidth: "min(440px, 70vw)",
            maxHeight: "min(440px, 70vh)",
          } as React.CSSProperties}
        />
      </div>

      {/* ── Layer 7: Vignette ─────────────────────────────────── */}
      <div
        ref={vignetteRef}
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 75% 75% at 50% 50%, transparent 30%, rgba(3,1,6,0.85) 100%)",
          zIndex: 50,
        }}
      />

      {/* ── Layer 8: Film grain ───────────────────────────────── */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E\")",
          backgroundRepeat: "repeat",
          backgroundSize: "200px 200px",
          opacity: 0.035,
          mixBlendMode: "overlay",
          zIndex: 55,
        }}
      />
    </div>
  );
}
