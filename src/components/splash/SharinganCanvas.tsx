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

/* Draws one Mangekyou sickle blade centred on `angle`. */
function drawBlade(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  R: number,
  angle: number
) {
  const Ri = R * 0.245;
  const Ro = R * 0.875;

  const iStartA = angle - 0.18;
  const iEndA = angle + 0.22;
  const oStartA = angle + 0.27;
  const oEndA = angle + 1.22;

  ctx.beginPath();
  ctx.moveTo(cx + Ri * Math.cos(iStartA), cy + Ri * Math.sin(iStartA));

  // inner → outer leading edge bezier
  ctx.bezierCurveTo(
    cx + R * 0.50 * Math.cos(iStartA + 0.24),
    cy + R * 0.50 * Math.sin(iStartA + 0.24),
    cx + Ro * 0.76 * Math.cos(oStartA - 0.14),
    cy + Ro * 0.76 * Math.sin(oStartA - 0.14),
    cx + Ro * Math.cos(oStartA),
    cy + Ro * Math.sin(oStartA)
  );

  // outer arc (the wide leading face of the blade)
  ctx.arc(cx, cy, Ro, oStartA, oEndA, false);

  // outer → inner trailing edge bezier
  ctx.bezierCurveTo(
    cx + R * 0.73 * Math.cos(oEndA + 0.19),
    cy + R * 0.73 * Math.sin(oEndA + 0.19),
    cx + Ri * 1.62 * Math.cos(iEndA + 0.26),
    cy + Ri * 1.62 * Math.sin(iEndA + 0.26),
    cx + Ri * Math.cos(iEndA),
    cy + Ri * Math.sin(iEndA)
  );

  // close with inner arc counter-clockwise
  ctx.arc(cx, cy, Ri, iEndA, iStartA, true);
  ctx.closePath();
}

const SharinganCanvas = forwardRef<SharinganCanvasHandle, SharinganCanvasProps>(
  function SharinganCanvas({ size = 460, className, style }, ref) {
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
      const R = Math.min(W, H) * 0.432;

      ctx.clearRect(0, 0, W, H);
      if (eyeOpen <= 0 && rev <= 0) return;

      /* ── Eye shape: almond clip that grows as eye opens ─────── */
      const eyeW = R * 1.12;
      const eyeH = R * (0.42 + eyeOpen * 0.44);

      const eyeClip = new Path2D();
      eyeClip.moveTo(cx - eyeW, cy);
      eyeClip.bezierCurveTo(
        cx - eyeW * 0.52, cy - eyeH,
        cx + eyeW * 0.52, cy - eyeH,
        cx + eyeW, cy
      );
      eyeClip.bezierCurveTo(
        cx + eyeW * 0.52, cy + eyeH,
        cx - eyeW * 0.52, cy + eyeH,
        cx - eyeW, cy
      );
      eyeClip.closePath();

      ctx.save();
      ctx.clip(eyeClip);

      /* ── Iris radial gradient ────────────────────────────────── */
      const iris = ctx.createRadialGradient(cx, cy, R * 0.04, cx, cy, R);
      iris.addColorStop(0.00, "#140003");
      iris.addColorStop(0.28, "#3c0000");
      iris.addColorStop(0.58, "#760000");
      iris.addColorStop(0.84, "#a80000");
      iris.addColorStop(1.00, "#cc1c1c");
      ctx.fillStyle = iris;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.2, 0, Math.PI * 2);
      ctx.fill();

      /* ── 3 Mangekyou blades ──────────────────────────────────── */
      if (rev > 0.04) {
        ctx.save();
        ctx.globalAlpha = Math.min((rev - 0.04) * 1.25, 1);
        ctx.shadowColor = "#ff1a1a";
        ctx.shadowBlur = 20 * rev;

        for (let i = 0; i < 3; i++) {
          const base = (i / 3) * Math.PI * 2 - Math.PI / 2;
          drawBlade(ctx, cx, cy, R, base);
          ctx.fillStyle = "#040107";
          ctx.fill();
          ctx.strokeStyle = `rgba(100,0,0,${0.6 + rev * 0.4})`;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
        ctx.restore();
      }

      /* ── Outer ring ──────────────────────────────────────────── */
      if (rev > 0.02) {
        ctx.save();
        ctx.globalAlpha = Math.min(rev * 1.8, 1);
        ctx.shadowColor = "#ff2020";
        ctx.shadowBlur = 26 * rev;
        ctx.beginPath();
        ctx.arc(cx, cy, R * 0.875, 0, Math.PI * 2);
        ctx.strokeStyle = "#bb1818";
        ctx.lineWidth = R * 0.048;
        ctx.stroke();
        ctx.restore();
      }

      /* ── Inner ring ──────────────────────────────────────────── */
      if (rev > 0.25) {
        ctx.save();
        ctx.globalAlpha = Math.min((rev - 0.25) * 2.2, 1);
        ctx.shadowColor = "#ff2020";
        ctx.shadowBlur = 14 * rev;
        ctx.beginPath();
        ctx.arc(cx, cy, R * 0.245, 0, Math.PI * 2);
        ctx.strokeStyle = "#cc1818";
        ctx.lineWidth = R * 0.032;
        ctx.stroke();
        ctx.restore();
      }

      /* ── Pupil ───────────────────────────────────────────────── */
      ctx.save();
      if (rev > 0) {
        ctx.shadowColor = "#ff0808";
        ctx.shadowBlur = 32 * rev;
      }
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.155, 0, Math.PI * 2);
      const pupilG = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.155);
      pupilG.addColorStop(0, "#020104");
      pupilG.addColorStop(1, "#080208");
      ctx.fillStyle = pupilG;
      ctx.fill();
      ctx.restore();

      ctx.restore(); // end eye clip

      /* ── Eyelids — black rectangles that reveal the iris ────── */
      const topEdge = cy - eyeH - 2;
      ctx.fillStyle = "#030106";
      ctx.fillRect(cx - eyeW - 4, 0, eyeW * 2 + 8, Math.max(0, topEdge));

      const botEdge = cy + eyeH + 2;
      ctx.fillStyle = "#030106";
      ctx.fillRect(cx - eyeW - 4, botEdge, eyeW * 2 + 8, H - botEdge + 2);

      /* ── Radial edge glow (expands during reveal) ────────────── */
      if (rev > 0) {
        const gGrad = ctx.createRadialGradient(cx, cy, R * 0.55, cx, cy, R * 1.35);
        gGrad.addColorStop(0, "transparent");
        gGrad.addColorStop(1, `rgba(160,8,8,${rev * 0.5})`);
        ctx.fillStyle = gGrad;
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

    useEffect(() => { draw(); }, [draw]);

    return (
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        className={className}
        style={style}
      />
    );
  }
);

export default SharinganCanvas;
