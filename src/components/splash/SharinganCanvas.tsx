"use client";

import { useRef, useEffect, forwardRef, useImperativeHandle } from "react";

export interface SharinganCanvasHandle {
  reveal: (progress: number) => void;
  reset: () => void;
}

interface SharinganCanvasProps {
  size?: number;
  className?: string;
}

const SharinganCanvas = forwardRef<SharinganCanvasHandle, SharinganCanvasProps>(
  function SharinganCanvas({ size = 400, className }, ref) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useImperativeHandle(ref, () => ({
      reveal(progress: number) {
        drawSharingan(progress);
      },
      reset() {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      },
    }));

    function drawSharingan(progress: number) {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;
      const R = Math.min(w, h) * 0.45;

      ctx.clearRect(0, 0, w, h);
      ctx.globalAlpha = progress;

      // Outer ring
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.strokeStyle = "#cc1a1a";
      ctx.lineWidth = R * 0.06;
      ctx.stroke();

      // Iris fill
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.9);
      grad.addColorStop(0, "#3d0000");
      grad.addColorStop(0.6, "#8b0000");
      grad.addColorStop(1, "#cc1a1a");
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.9, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      // Pupil
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.18, 0, Math.PI * 2);
      ctx.fillStyle = "#050305";
      ctx.fill();

      // 3 Tomoe (magatama)
      const tomoeAngle = (Math.PI * 2) / 3;
      const tomoeR = R * 0.55;
      const tomoeSize = R * 0.12;
      for (let i = 0; i < 3; i++) {
        const angle = i * tomoeAngle - Math.PI / 2;
        const tx = cx + Math.cos(angle) * tomoeR;
        const ty = cy + Math.sin(angle) * tomoeR;
        ctx.beginPath();
        ctx.arc(tx, ty, tomoeSize, 0, Math.PI * 2);
        ctx.fillStyle = "#050305";
        ctx.fill();
        // tail
        ctx.beginPath();
        ctx.arc(tx, ty, tomoeSize * 0.55, angle + Math.PI * 0.6, angle + Math.PI * 1.5);
        ctx.strokeStyle = "#050305";
        ctx.lineWidth = tomoeSize * 0.8;
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
    }

    useEffect(() => {
      drawSharingan(0);
    }, [size]);

    return (
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        className={className}
        style={{ imageRendering: "crisp-edges" }}
      />
    );
  }
);

export default SharinganCanvas;
