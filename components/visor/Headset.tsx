"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { VisorScreen, type VisorShow } from "./VisorScreen";

/** Le casque de la photo, seul : il flotte, s'incline vers la souris et affiche le message de la section. */
export function Headset({ show, className }: { show: VisorShow; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current!;
    if (!window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    let raf = 0;
    let on = false;
    let x = 0;
    let y = 0;
    let tx = 0;
    let ty = 0;
    const tick = () => {
      x += (tx - x) * 0.09;
      y += (ty - y) * 0.09;
      el.style.setProperty("--rx", `${(-y * 11).toFixed(2)}deg`);
      el.style.setProperty("--ry", `${(x * 17).toFixed(2)}deg`);
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.002 ? requestAnimationFrame(tick) : 0;
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, ((e.clientX - r.left - r.width / 2) / window.innerWidth) * 1.8));
      ty = Math.max(-1, Math.min(1, ((e.clientY - r.top - r.height / 2) / window.innerHeight) * 1.8));
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting === on) return;
      on = e.isIntersecting;
      if (on) window.addEventListener("pointermove", move, { passive: true });
      else window.removeEventListener("pointermove", move);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  return (
    <div ref={ref} aria-hidden data-nofx className={cn("headset", className)}>
      <div className="headset-float">
        <div className="headset-body">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/visor/headset.webp" alt="" width={1352} height={790} loading="lazy" decoding="async" draggable={false} />
          <VisorScreen show={show} className="headset-glass" />
        </div>
      </div>
    </div>
  );
}
