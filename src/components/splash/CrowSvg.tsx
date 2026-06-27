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
    /* Refs to individual SVG parts */
    const wingTopRef = useRef<SVGPathElement>(null);
    const wingBotRef = useRef<SVGPathElement>(null);
    const bodyRef = useRef<SVGGElement>(null);
    const eyeRef = useRef<SVGCircleElement>(null);
    const glowRef = useRef<SVGCircleElement>(null);
    const flapTweenRef = useRef<gsap.core.Tween | null>(null);

    useImperativeHandle(ref, () => ({
      startFlapping() {
        if (flapTweenRef.current) return;
        flapTweenRef.current = gsap.to([wingTopRef.current, wingBotRef.current], {
          scaleY: 0.25,
          scaleX: 0.72,
          duration: 0.22,
          yoyo: true,
          repeat: -1,
          ease: "power1.inOut",
          transformOrigin: "0px 0px",
        });
      },

      stopFlapping() {
        flapTweenRef.current?.kill();
        flapTweenRef.current = null;
        gsap.to([wingTopRef.current, wingBotRef.current], {
          scaleY: 1,
          scaleX: 1,
          duration: 0.15,
        });
      },

      land() {
        flapTweenRef.current?.kill();
        flapTweenRef.current = null;
        /* Fold wings down against body */
        gsap.to(wingTopRef.current, {
          scaleY: 0.18,
          scaleX: 0.45,
          duration: 0.4,
          ease: "elastic.out(1, 0.6)",
          transformOrigin: "0px 0px",
        });
        gsap.to(wingBotRef.current, {
          scaleY: 0.18,
          scaleX: 0.45,
          duration: 0.4,
          ease: "elastic.out(1, 0.6)",
          transformOrigin: "0px 0px",
        });
        /* Slight body settle bob */
        if (bodyRef.current) {
          gsap.to(bodyRef.current, {
            y: -6,
            duration: 0.18,
            yoyo: true,
            repeat: 1,
            ease: "power2.out",
          });
        }
      },

      setEyeGlow(intensity: number) {
        const r = Math.floor(intensity * 204);
        const g = Math.floor(intensity * 26);
        const b = Math.floor(intensity * 26);
        const color = `rgb(${r},${g},${b})`;
        const glowSize = intensity * 14;
        if (eyeRef.current) {
          eyeRef.current.setAttribute("fill", color);
        }
        if (glowRef.current) {
          glowRef.current.setAttribute("r", String(3 + intensity * 9));
          glowRef.current.setAttribute("fill", `rgba(204,26,26,${intensity * 0.35})`);
        }
        /* CSS filter glow on the SVG crow eye */
        if (eyeRef.current) {
          (eyeRef.current as unknown as HTMLElement).style.filter =
            intensity > 0.05
              ? `drop-shadow(0 0 ${glowSize}px rgba(220,30,30,${intensity * 0.9}))`
              : "none";
        }
      },
    }));

    return (
      /*
        Crow viewBox: centred at (0,0)
        Overall size: ~200 × 110
        Faces RIGHT. Wings designed for flight (spread).
      */
      <svg
        viewBox="-100 -55 200 110"
        width="200"
        height="110"
        className={className}
        style={{ overflow: "visible" }}
        aria-hidden="true"
      >
        <g ref={bodyRef}>
          {/* ── Upper wing ─────────────────────────────────────── */}
          <path
            ref={wingTopRef}
            d="M -8 -6
               C -26 -22 -52 -36 -80 -34
               C -62 -24 -40 -14 -10 -4 Z"
            fill="#060208"
          />

          {/* ── Lower wing ─────────────────────────────────────── */}
          <path
            ref={wingBotRef}
            d="M -8 16
               C -28 28 -56 38 -82 34
               C -62 24 -38 14 -10 10 Z"
            fill="#060208"
          />

          {/* ── Body ───────────────────────────────────────────── */}
          <ellipse cx="4" cy="8" rx="34" ry="22" fill="#060208" />

          {/* ── Tail feathers ─────────────────────────────────── */}
          <path
            d="M -28 18 L -46 36
               M -25 20 L -44 40
               M -22 17 L -38 34"
            stroke="#060208"
            strokeWidth="4.5"
            strokeLinecap="round"
            fill="none"
          />

          {/* ── Head ──────────────────────────────────────────── */}
          <circle cx="44" cy="-8" r="16" fill="#060208" />

          {/* ── Beak ──────────────────────────────────────────── */}
          <polygon points="57,-13 82,-8 57,-2" fill="#060208" />

          {/* ── Eye glow halo (hidden until setEyeGlow called) ── */}
          <circle
            ref={glowRef}
            cx="50"
            cy="-11"
            r="3"
            fill="rgba(204,26,26,0)"
          />

          {/* ── Eye ───────────────────────────────────────────── */}
          <circle
            ref={eyeRef}
            cx="50"
            cy="-11"
            r="2.8"
            fill="#0a0305"
          />
        </g>
      </svg>
    );
  }
);

export default CrowSvg;
