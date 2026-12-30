"use client";

import { useEffect, useRef } from "react";

/**
 * Repli de la scène 2 sans WebGL : la même carte en 3D CSS, un demi-tour, puis l'iris s'ouvre.
 * Mouvement réduit : la carte reste posée de face un instant, sans rotation.
 */
export function CardReveal({
  still,
  label,
  onPortal,
  onOpened,
}: {
  still: boolean;
  label: string;
  onPortal: (radius: number) => void;
  onOpened: () => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const live = useRef({ onPortal, onOpened });
  live.current = { onPortal, onOpened };

  useEffect(() => {
    const start = performance.now();
    const at = still ? 2.2 : 4.6;
    const span = still ? 0.01 : 1.3;
    let raf = 0;
    const tick = (now: number) => {
      const t = (now - start) / 1000;
      const o = Math.min(1, Math.max(0, (t - at) / span));
      // La carte s'efface pendant que le portail s'ouvre sur le visage.
      if (box.current) box.current.style.opacity = String(Math.max(0, 1 - o * 3));
      if (o > 0) live.current.onPortal(Math.hypot(window.innerWidth, window.innerHeight) * 0.6 * o * o * (3 - 2 * o));
      if (o >= 1) live.current.onOpened();
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [still]);

  return (
    <div ref={box} role="img" aria-label={label} className="absolute inset-0 z-10 flex items-center justify-center [perspective:1100px]">
      <div className={still ? "card-css card-css-still" : "card-css"}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/card/front.webp" alt="" className="card-face" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/card/back.webp" alt="" className="card-face card-face-back" />
      </div>
    </div>
  );
}
