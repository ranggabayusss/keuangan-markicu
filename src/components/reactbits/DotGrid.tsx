import React, { useEffect, useRef } from 'react';
import { usePointerEffectsEnabled } from './pointerUtils';

interface DotGridProps {
  className?: string;
  gap?: number;
  dotSize?: number;
  proximity?: number;
}

/**
 * Refined, ultra-low-opacity ambient micro-dot grid.
 * On fine-pointer desktop devices, dots near the cursor subtly illuminate in executive blue.
 * On touch/reduced-motion devices, renders a lightweight static pattern without pointer listeners.
 */
export const DotGrid: React.FC<DotGridProps> = ({
  className = '',
  gap = 24,
  dotSize = 1.25,
  proximity = 135,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });
  const { canAnimatePointer } = usePointerEffectsEnabled();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;

    const getPalette = () => {
      const isDark = document.documentElement.classList.contains('dark');
      return isDark
        ? {
            base: 'rgba(148, 163, 184, 0.16)',
            active: [96, 165, 250] as const,
            maxAlpha: 0.55,
          }
        : {
            base: 'rgba(100, 116, 139, 0.17)',
            active: [37, 99, 235] as const,
            maxAlpha: 0.45,
          };
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = parent.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;
      ctx.clearRect(0, 0, width, height);

      const palette = getPalette();
      const { x: px, y: py, active } = pointerRef.current;
      const offsetX = (width % gap) / 2 + gap / 2;
      const offsetY = (height % gap) / 2 + gap / 2;

      for (let gx = offsetX; gx < width; gx += gap) {
        for (let gy = offsetY; gy < height; gy += gap) {
          let r = dotSize;
          if (canAnimatePointer && active) {
            const dist = Math.hypot(gx - px, gy - py);
            if (dist < proximity) {
              const t = 1 - dist / proximity;
              r = dotSize + t * 1.1;
              const alpha = Math.min(palette.maxAlpha, 0.18 + t * (palette.maxAlpha - 0.18));
              ctx.fillStyle = `rgba(${palette.active[0]}, ${palette.active[1]}, ${palette.active[2]}, ${alpha.toFixed(3)})`;
              ctx.beginPath();
              ctx.arc(gx, gy, r, 0, Math.PI * 2);
              ctx.fill();
              continue;
            }
          }
          ctx.fillStyle = palette.base;
          ctx.beginPath();
          ctx.arc(gx, gy, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    resize();
    draw();

    const handleResize = () => {
      resize();
      draw();
    };
    window.addEventListener('resize', handleResize);

    const observer = new MutationObserver(() => {
      draw();
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    let onMove: ((e: MouseEvent) => void) | null = null;
    let onLeave: (() => void) | null = null;

    if (canAnimatePointer) {
      onMove = (e: MouseEvent) => {
        const rect = canvas.getBoundingClientRect();
        const inside =
          e.clientX >= rect.left &&
          e.clientX <= rect.right &&
          e.clientY >= rect.top &&
          e.clientY <= rect.bottom;
        pointerRef.current = {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          active: inside,
        };
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(draw);
      };

      onLeave = () => {
        pointerRef.current.active = false;
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(draw);
      };

      window.addEventListener('mousemove', onMove, { passive: true });
      document.addEventListener('mouseleave', onLeave);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      observer.disconnect();
      if (onMove) window.removeEventListener('mousemove', onMove);
      if (onLeave) document.removeEventListener('mouseleave', onLeave);
    };
  }, [canAnimatePointer, gap, dotSize, proximity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
};
