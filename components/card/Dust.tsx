"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/lib/useReducedMotion";

/** Quelques poussières bleues qui montent du noir. Canvas 2D : visible avant même que la 3D soit chargée. */
export function Dust({ count = 34, burst = false }: { count?: number; burst?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const still = useReducedMotion();
  const burstRef = useRef(burst);
  burstRef.current = burst;

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    let w = 0;
    let h = 0;
    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    resize();
    const grains = Array.from({ length: count }, () => ({
      x: Math.random(),
      y: Math.random(),
      z: 0.3 + Math.random() * 0.7,
      p: Math.random() * 6.28,
    }));
    let raf = 0;
    let last = performance.now();
    let push = 0;
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      push += ((burstRef.current ? 1 : 0) - push) * Math.min(1, dt * 3);
      ctx.clearRect(0, 0, w, h);
      for (const g of grains) {
        g.y -= dt * 0.018 * g.z;
        g.x += Math.sin(now / 2600 + g.p) * dt * 0.006;
        g.x += (g.x - 0.5) * push * dt * 2.6;
        g.y += (g.y - 0.42) * push * dt * 2.6;
        if (!burstRef.current && g.y < -0.02) g.y = 1.02;
        const a = (0.25 + 0.45 * Math.sin(now / 1100 + g.p) ** 2) * g.z;
        ctx.fillStyle = `rgba(${g.z > 0.8 ? "167,197,255" : "73,112,255"},${a})`;
        ctx.beginPath();
        ctx.arc(g.x * w, g.y * h, g.z * 1.5, 0, 6.29);
        ctx.fill();
      }
      if (!still) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    const ro = new ResizeObserver(() => {
      resize();
      if (still) raf = requestAnimationFrame(draw);
    });
    ro.observe(canvas);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [count, still]);

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />;
}
