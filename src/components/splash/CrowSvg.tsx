"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";
import gsap from "gsap";

export interface CrowSvgHandle {
  startFlapping: () => void;
  stopFlapping: () => void;
  land: () => void;
  setEyeGlow: (intensity: number) => void; // 0–1
}

const CrowSvg = forwardRef<CrowSvgHandle, { className?: string }>(
  function CrowSvg({ className }, ref) {
    const wingTopRef = useRef<SVGPathElement>(null);
    const wingBotRef = useRef<SVGPathElement>(null);
    const bodyGroupRef = useRef<SVGGElement>(null);
    const eyeRef = useRef<SVGCircleElement>(null);
    const glowRef = useRef<SVGCircleElement>(null);
    const flapTweenRef = useRef<gsap.core.Tween | null>(null);

    useImperativeHandle(ref, () => ({
      startFlapping() {
        if (flapTweenRef.current) return;
        gsap.set(wingTopRef.current, { svgOrigin: "200 64" });
        gsap.set(wingBotRef.current, { svgOrigin: "196 114" });
        flapTweenRef.current = gsap.to([wingTopRef.current, wingBotRef.current], {
          scaleY: 0.14,
          scaleX: 0.65,
          duration: 0.19,
          yoyo: true,
          repeat: -1,
          ease: "sine.inOut",
        });
      },

      stopFlapping() {
        flapTweenRef.current?.kill();
        flapTweenRef.current = null;
        gsap.to([wingTopRef.current, wingBotRef.current], {
          scaleY: 1,
          scaleX: 1,
          duration: 0.15,
          svgOrigin: "200 64",
        });
      },

      land() {
        flapTweenRef.current?.kill();
        flapTweenRef.current = null;
        gsap.to(wingTopRef.current, {
          scaleY: 0.06,
          scaleX: 0.28,
          duration: 0.38,
          ease: "power3.out",
          svgOrigin: "200 64",
        });
        gsap.to(wingBotRef.current, {
          scaleY: 0.06,
          scaleX: 0.28,
          duration: 0.38,
          ease: "power3.out",
          svgOrigin: "196 114",
        });
        if (bodyGroupRef.current) {
          gsap.to(bodyGroupRef.current, {
            y: -10,
            duration: 0.14,
            yoyo: true,
            repeat: 1,
            ease: "power2.out",
          });
        }
      },

      setEyeGlow(intensity: number) {
        const clamp = Math.max(0, Math.min(1, intensity));
        const r = Math.floor(clamp * 220);
        const g = Math.floor(clamp * 28);
        const b = Math.floor(clamp * 28);
        if (eyeRef.current) {
          eyeRef.current.setAttribute("fill", `rgb(${r},${g},${b})`);
          (eyeRef.current as unknown as SVGElement & { style: CSSStyleDeclaration }).style.filter =
            clamp > 0.04
              ? `drop-shadow(0 0 ${clamp * 16}px rgba(220,30,30,${clamp * 0.95}))`
              : "none";
        }
        if (glowRef.current) {
          glowRef.current.setAttribute("r", String(4 + clamp * 12));
          glowRef.current.setAttribute(
            "fill",
            `rgba(204,26,26,${(clamp * 0.4).toFixed(3)})`
          );
        }
      },
    }));

    return (
      /*
        viewBox 0 0 380 200 — crow faces RIGHT, wings sweep LEFT.
        CSS width 300px → scale ≈ 0.789.
        Body perch point ≈ SVG (230, 115) → rendered (181, 91).
        Eye ≈ SVG (314, 76) → rendered (247, 60).
      */
      <svg
        viewBox="0 0 380 200"
        width="300"
        height="158"
        className={className}
        style={{ overflow: "visible" }}
        aria-hidden="true"
      >
        <g ref={bodyGroupRef}>
          {/* ── Lower wing (drawn first, behind body) ─────────────── */}
          <path
            ref={wingBotRef}
            d="M 196 114
               C 168 126 134 134 100 136
               C 70 138 42 134 22 126
               C 10 120 6 110 12 106
               C 25 103 52 108 85 114
               C 118 120 152 120 180 116
               C 189 114 194 114 196 114 Z"
            fill="#060208"
          />

          {/* ── Tail feathers ──────────────────────────────────────── */}
          <path
            d="M 148 86 L 118 114
               M 152 91 L 124 119
               M 156 95 L 132 121
               M 160 97 L 144 117"
            stroke="#060208"
            strokeWidth="5.5"
            strokeLinecap="round"
            fill="none"
          />

          {/* ── Upper wing (behind body head area) ─────────────────── */}
          <path
            ref={wingTopRef}
            d="M 200 64
               C 175 48 143 33 108 24
               C 78 16 48 13 22 18
               C 8 22 4 32 8 42
               C 20 44 48 48 82 55
               C 116 62 150 68 178 72
               C 188 73 195 70 200 66 Z"
            fill="#060208"
          />

          {/* ── Body + Head + Beak (top layer, organic silhouette) ──── */}
          <path
            d="M 148 82
               C 150 70 165 63 192 62
               C 218 61 248 65 272 70
               C 280 72 290 70 302 65
               C 315 59 330 57 342 64
               L 366 80
               L 344 96
               C 330 102 314 104 302 100
               C 288 106 270 112 248 114
               C 226 117 200 117 176 113
               C 158 109 146 99 148 87 Z"
            fill="#060208"
          />

          {/* ── Eye glow halo ──────────────────────────────────────── */}
          <circle
            ref={glowRef}
            cx="314"
            cy="76"
            r="4"
            fill="rgba(204,26,26,0)"
          />

          {/* ── Eye ───────────────────────────────────────────────── */}
          <circle
            ref={eyeRef}
            cx="314"
            cy="76"
            r="4.5"
            fill="#0a0305"
          />
        </g>
      </svg>
    );
  }
);

export default CrowSvg;
