"use client";

import { useEffect, useRef } from "react";

/**
 * Repli sans WebGL : la même carte en 3D CSS, un demi-tour, puis elle s'efface vers l'accueil.
 * Mouvement réduit : la carte reste posée de face un instant, sans rotation.
 */
export function CardReveal({ still, label, onDone }: { still: boolean; label: string; onDone: () => void }) {
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    const id = window.setTimeout(() => done.current(), still ? 2400 : 5000);
    return () => clearTimeout(id);
  }, [still]);

  return (
    <div role="img" aria-label={label} className="absolute inset-0 z-10 flex items-center justify-center [perspective:1100px]">
      <div className={still ? "card-css card-css-still" : "card-css"}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/card/front.webp" alt="" className="card-face" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/card/back.webp" alt="" className="card-face card-face-back" />
      </div>
    </div>
  );
}
