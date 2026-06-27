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

const CrowScene = dynamic(() => import("./CrowScene"), { ssr: false });
const AtmosphereParticles = dynamic(() => import("./AtmosphereParticles"), { ssr: false });
const SharinganCanvas = dynamic(() => import("./SharinganCanvas"), { ssr: false });
const CrowSvg = dynamic(() => import("./CrowSvg"), { ssr: false });
const TreeSilhouette = dynamic(() => import("./TreeSilhouette"), { ssr: false });

interface SplashScreenProps {
  onComplete?: () => void;
}

export default function SplashScreen({ onComplete }: SplashScreenProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const crowWrapRef = useRef<HTMLDivElement>(null);
  const sharinganWrapRef = useRef<HTMLDivElement>(null);
  const eyeGlowRef = useRef<HTMLDivElement>(null);
  const vignetteRef = useRef<HTMLDivElement>(null);
  const bgDimRef = useRef<HTMLDivElement>(null);

  const crowRef = useRef<CrowSvgHandle>(null);
  const sharinganRef = useRef<SharinganCanvasHandle>(null);
  const sceneRef = useRef<CrowSceneHandle>(null);

  const [phase, setPhase] = useState<SplashPhase>("idle");
  const [showParticles, setShowParticles] = useState(false);

  useGSAP(
    () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      /*
        Branch position on screen (tree SVG: height=87vh, viewBox 0 0 580 900,
        right:0 bottom:0). Target SVG coord ≈ (200, 480) = midpoint of perch branch.
        Scale: 87vh/900. Screen x ≈ 79.3vw, branch center ≈ 59.5vh.
        Branch has strokeWidth=18 → top surface is center - 9px.
      */
      const branchX = vw * 0.793;
      const branchY = vh * 0.595 - 9; // upper surface of the perch branch

      /*
        Crow SVG: viewBox 380×200, CSS width=300 → scale 0.789.
        Perch point in SVG (230, 115) → rendered (182, 91).
        Eye in SVG (314, 76)          → rendered (248, 60).
      */
      const crowPerchRX = 182;
      const crowPerchRY = 91;
      const crowEyeRX = 248;
      const crowEyeRY = 60;
      const settleOffset = 14;

      const containerFinalX = branchX - crowPerchRX;
      const containerFinalY = branchY - crowPerchRY;           // before settle
      const containerSettledY = containerFinalY + settleOffset; // after settle

      /* Eye glow centres on the crow's eye after landing + settle */
      const eyeGlowCX = containerFinalX + crowEyeRX;
      const eyeGlowCY = containerSettledY + crowEyeRY;
      const glowSize = 180;

      /* ── Initial GSAP states ──────────────────────────────────── */
      gsap.set(containerRef.current, { opacity: 0 });
      gsap.set(crowWrapRef.current, {
        x: -300,
        y: vh * 0.45 - crowPerchRY,
      });
      gsap.set(sharinganWrapRef.current, { opacity: 0, scale: 0.6 });
      gsap.set(eyeGlowRef.current, {
        opacity: 0,
        scale: 0,
        left: eyeGlowCX - glowSize / 2,
        top: eyeGlowCY - glowSize / 2,
        transformOrigin: "center center",
      });
      gsap.set(vignetteRef.current, { opacity: 0.88 });
      gsap.set(bgDimRef.current, { opacity: 0.78 });

      const tl = gsap.timeline({
        onComplete: () => {
          setPhase("complete");
          onComplete?.();
        },
      });

      /* ── t=0 : Dark scene fades in ───────────────────────────── */
      tl.to(containerRef.current, {
        opacity: 1,
        duration: 1.5,
        ease: "power2.inOut",
        onStart: () => setPhase("crow-enter"),
      });

      /* ── t=1.5 : Particles appear, crow begins flight ────────── */
      tl.call(() => {
        setShowParticles(true);
        crowRef.current?.startFlapping();
      });

      /* ── t=1.5–5.1 : Crow flies left → right along arc ──────── */
      tl.to(
        crowWrapRef.current,
        {
          motionPath: {
            path: [
              { x: -300,                 y: vh * 0.45 - crowPerchRY },
              { x: vw * 0.38,            y: vh * 0.37 - crowPerchRY }, // arc upward
              { x: containerFinalX,      y: containerFinalY },          // land on branch
            ],
            curviness: 1.35,
            type: "thru",
          },
          duration: 3.6,
          ease: "power1.inOut",
        },
        "<"
      );

      /* ── t=5.1 : Crow settles onto branch — elastic impact ────── */
      tl.to(crowWrapRef.current, {
        y: containerSettledY,
        duration: 0.42,
        ease: "elastic.out(1.15, 0.48)",
        onStart: () => {
          setPhase("crow-land");
          crowRef.current?.land();
        },
      });

      /* ── t=5.5 : Atmosphere deepens ─────────────────────────── */
      tl.to(vignetteRef.current, {
        opacity: 0.96,
        duration: 1.4,
        ease: "power1.inOut",
      });

      /* ── t=6.5 : Crow eye ignites ───────────────────────────── */
      tl.to(
        eyeGlowRef.current,
        {
          opacity: 1,
          scale: 1.8,
          duration: 1.2,
          ease: "power2.in",
          onStart: () => setPhase("eye-open"),
        },
        "-=0.6"
      );
      tl.to(
        {},
        {
          duration: 1.2,
          ease: "power2.in",
          onUpdate: function () {
            const p = this.progress();
            crowRef.current?.setEyeGlow(p);
            sceneRef.current?.setMoonBrightness(0.25 + p * 0.55);
          },
        },
        "<"
      );

      /* ── t=7.7 : Eye opens — lids pull back ─────────────────── */
      tl.to(
        {},
        {
          duration: 0.6,
          ease: "power3.out",
          onStart: () => {
            gsap.set(sharinganWrapRef.current, { opacity: 1 });
          },
          onUpdate: function () {
            sharinganRef.current?.openEye(this.progress());
          },
        }
      );

      /* ── t=8.3 : Sharingan reveals ───────────────────────────── */
      tl.to(
        {},
        {
          duration: 2.7,
          ease: "power1.inOut",
          onStart: () => setPhase("sharingan-reveal"),
          onUpdate: function () {
            const p = this.progress();
            sharinganRef.current?.reveal(p);
            if (bgDimRef.current)
              bgDimRef.current.style.opacity = String(0.78 - p * 0.65);
            if (vignetteRef.current)
              vignetteRef.current.style.opacity = String(0.7 + p * 0.18);
            sceneRef.current?.setMoonBrightness(0.8 + p * 0.7);
          },
        }
      );

      /* ── t=11 : Moon at full glory, Sharingan pulses ────────── */
      tl.to(sharinganWrapRef.current, {
        scale: 1.045,
        duration: 1.4,
        ease: "power1.out",
        onStart: () => setPhase("moon-rise"),
      });

      /* ── t=12.4 : Hold then complete ────────────────────────── */
      tl.to({}, { duration: 0.8 });
    },
    { scope: containerRef }
  );

  return (
    <div
      ref={containerRef}
      className="relative w-full h-screen overflow-hidden"
      style={{ background: "#030106" }}
      aria-label="Splash screen"
    >
      {/* ── Layer 0: R3F 3D background (moon, stars, atmosphere) ── */}
      <CrowScene
        ref={sceneRef}
        className="absolute inset-0 w-full h-full"
      />

      {/* ── Layer 1: Dark overlay (fades as scene reveals) ───────── */}
      <div
        ref={bgDimRef}
        className="absolute inset-0 pointer-events-none"
        style={{ background: "#030106", zIndex: 5 }}
      />

      {/* ── Layer 2: Tree silhouette — right side ────────────────── */}
      <TreeSilhouette
        className="absolute bottom-0 right-0 pointer-events-none"
        style={{
          height: "87vh",
          width: "auto",
          zIndex: 10,
        } as React.CSSProperties}
      />

      {/* ── Layer 3: Crow (GSAP MotionPath driven) ──────────────── */}
      <div
        ref={crowWrapRef}
        className="absolute pointer-events-none"
        style={{ top: 0, left: 0, zIndex: 20, willChange: "transform" }}
      >
        <CrowSvg ref={crowRef} />
      </div>

      {/* ── Layer 4: Floating particles ─────────────────────────── */}
      {showParticles && (
        <AtmosphereParticles
          className="absolute inset-0 w-full h-full pointer-events-none"
          visible
          style={{ zIndex: 30 } as React.CSSProperties}
        />
      )}

      {/* ── Layer 5: Eye glow — positioned on crow's eye ─────────── */}
      <div
        ref={eyeGlowRef}
        className="absolute pointer-events-none"
        style={{
          width: 180,
          height: 180,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(255,30,30,0.95) 0%, rgba(200,10,10,0.55) 30%, rgba(120,0,0,0.2) 60%, transparent 75%)",
          filter: "blur(8px)",
          zIndex: 35,
          willChange: "transform, opacity",
        }}
      />

      {/* ── Layer 6: Sharingan canvas — centred on screen ───────── */}
      <div
        ref={sharinganWrapRef}
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
        style={{ zIndex: 40, willChange: "transform, opacity" }}
      >
        <SharinganCanvas
          ref={sharinganRef}
          size={460}
          style={{
            filter: "drop-shadow(0 0 52px rgba(200,20,20,0.8))",
            maxWidth: "min(460px, 72vw)",
            maxHeight: "min(460px, 72vh)",
          } as React.CSSProperties}
        />
      </div>

      {/* ── Layer 7: Vignette ────────────────────────────────────── */}
      <div
        ref={vignetteRef}
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 72% 72% at 50% 50%, transparent 25%, rgba(2,0,5,0.88) 100%)",
          zIndex: 50,
        }}
      />

      {/* ── Layer 8: Film grain ──────────────────────────────────── */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E\")",
          backgroundRepeat: "repeat",
          backgroundSize: "200px 200px",
          opacity: 0.038,
          mixBlendMode: "overlay",
          zIndex: 55,
        }}
      />
    </div>
  );
}
