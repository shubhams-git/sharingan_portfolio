"use client";

import {
  useRef,
  useEffect,
  forwardRef,
  useImperativeHandle,
  useCallback,
} from "react";

export interface SharinganCanvasHandle {
  openEye: (progress: number) => void;
  reveal: (progress: number) => void;
  reset: () => void;
}

interface SharinganCanvasProps {
  size?: number;
  className?: string;
  style?: React.CSSProperties;
}

const SharinganCanvas = forwardRef<SharinganCanvasHandle, SharinganCanvasProps>(
  function SharinganCanvas({ size = 440, className, style }, ref) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const stateRef = useRef({ eyeOpen: 0, reveal: 0 });

    const draw = useCallback(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const { eyeOpen, reveal: rev } = stateRef.current;
      const W = canvas.width;
      const H = canvas.height;
      const cx = W / 2;
      const cy = H / 2;
      const R = Math.min(W, H) * 0.43;

      ctx.clearRect(0, 0, W, H);
      if (eyeOpen <= 0 && rev <= 0) return;

      /* ── Almond eye clip — taller as eye opens ─────────────── */
      const eyeW = R * 1.15;
      const eyeH = R * (0.45 + eyeOpen * 0.42);
      const eyeClip = new Path2D();
      eyeClip.moveTo(cx - eyeW, cy);
      eyeClip.bezierCurveTo(
        cx - eyeW * 0.5, cy - eyeH,
        cx + eyeW * 0.5, cy - eyeH,
        cx + eyeW, cy
      );
      eyeClip.bezierCurveTo(
        cx + eyeW * 0.5, cy + eyeH,
        cx - eyeW * 0.5, cy + eyeH,
        cx - eyeW, cy
      );
      eyeClip.closePath();

      ctx.save();
      ctx.clip(eyeClip);

      /* ── Iris gradient ──────────────────────────────────────── */
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
      grad.addColorStop(0, "#200005");
      grad.addColorStop(0.35, "#5a0000");
      grad.addColorStop(0.72, "#8b0000");
      grad.addColorStop(1, "#cc1a1a");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.25, 0, Math.PI * 2);
      ctx.fill();

      if (rev > 0.05) {
        /* ── Outer ring ──────────────────────────────────────── */
        ctx.save();
        ctx.globalAlpha = Math.min(rev * 2, 1);
        ctx.shadowColor = "#ff2222";
        ctx.shadowBlur = 24 * rev;
        ctx.beginPath();
        ctx.arc(cx, cy, R * 0.92, 0, Math.PI * 2);
        ctx.strokeStyle = "#cc1a1a";
        ctx.lineWidth = R * 0.055;
        ctx.stroke();
        ctx.restore();

        /* ── 3 Mangekyou sickle blades ──────────────────────── */
        ctx.save();
        ctx.globalAlpha = Math.min((rev - 0.15) * 1.5, 1);
        ctx.shadowColor = "#ff2222";
        ctx.shadowBlur = 18 * rev;
        const innerR = R * 0.21;
        const outerR = R * 0.87;
        const halfRoot = 0.22 * Math.PI;
        const tipOffset = 0.42 * Math.PI;
        for (let i = 0; i < 3; i++) {
          const base = (i / 3) * Math.PI * 2 - Math.PI / 2;
          ctx.beginPath();
          ctx.moveTo(
            cx + innerR * Math.cos(base - halfRoot),
            cy + innerR * Math.sin(base - halfRoot)
          );
          ctx.bezierCurveTo(
            cx + outerR * 0.55 * Math.cos(base - halfRoot * 0.4),
            cy + outerR * 0.55 * Math.sin(base - halfRoot * 0.4),
            cx + outerR * Math.cos(base - tipOffset * 0.15),
            cy + outerR * Math.sin(base - tipOffset * 0.15),
            cx + outerR * Math.cos(base + tipOffset),
            cy + outerR * Math.sin(base + tipOffset)
          );
          ctx.bezierCurveTo(
            cx + outerR * 0.6 * Math.cos(base + tipOffset + halfRoot * 0.5),
            cy + outerR * 0.6 * Math.sin(base + tipOffset + halfRoot * 0.5),
            cx + innerR * 1.3 * Math.cos(base + halfRoot * 1.1),
            cy + innerR * 1.3 * Math.sin(base + halfRoot * 1.1),
            cx + innerR * Math.cos(base + halfRoot),
            cy + innerR * Math.sin(base + halfRoot)
          );
          ctx.closePath();
          ctx.fillStyle = "#050208";
          ctx.fill();
          ctx.strokeStyle = "#8b0000";
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
        ctx.restore();

        /* ── Inner ring ─────────────────────────────────────── */
        if (rev > 0.3) {
          ctx.save();
          ctx.globalAlpha = Math.min((rev - 0.3) * 2, 1);
          ctx.beginPath();
          ctx.arc(cx, cy, R * 0.22, 0, Math.PI * 2);
          ctx.strokeStyle = "#cc1a1a";
          ctx.lineWidth = R * 0.03;
          ctx.stroke();
          ctx.restore();
        }

        /* ── Pupil ──────────────────────────────────────────── */
        ctx.save();
        ctx.shadowColor = "#ff0000";
        ctx.shadowBlur = 30 * rev;
        ctx.beginPath();
        ctx.arc(cx, cy, R * 0.17, 0, Math.PI * 2);
        ctx.fillStyle = "#030106";
        ctx.fill();
        ctx.restore();
      }

      ctx.restore(); // end eye clip

      /* ── Eyelids (drawn over the iris) ─────────────────────── */
      const topLidBottom = cy - eyeH;
      ctx.fillStyle = "#030106";
      ctx.fillRect(cx - eyeW - 4, 0, eyeW * 2 + 8, topLidBottom);

      const botLidTop = cy + eyeH;
      ctx.fillStyle = "#030106";
      ctx.fillRect(cx - eyeW - 4, botLidTop, eyeW * 2 + 8, H - botLidTop);

      /* ── Edge glow ──────────────────────────────────────────── */
      if (rev > 0) {
        const glow = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 1.3);
        glow.addColorStop(0, "transparent");
        glow.addColorStop(1, `rgba(180, 10, 10, ${rev * 0.45})`);
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(cx, cy, R * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }, []);

    useImperativeHandle(ref, () => ({
      openEye(progress: number) {
        stateRef.current.eyeOpen = Math.max(0, Math.min(1, progress));
        draw();
      },
      reveal(progress: number) {
        stateRef.current.reveal = Math.max(0, Math.min(1, progress));
        draw();
      },
      reset() {
        stateRef.current = { eyeOpen: 0, reveal: 0 };
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        ctx?.clearRect(0, 0, canvas.width, canvas.height);
      },
    }));

    useEffect(() => {
      draw();
    }, [draw]);

    return (
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        className={className}
        style={{ imageRendering: "crisp-edges", ...style }}
      />
    );
  }
);

export default SharinganCanvas;
