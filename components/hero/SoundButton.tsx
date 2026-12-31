"use client";

import { useEffect, useSyncExternalStore } from "react";
import { heroSound } from "@/lib/heroSound";

/** Lance ou coupe la présentation avec voix off. S'arrête quand on quitte l'accueil. */
export function SoundButton({ src, play, stop }: { src: string; play: string; stop: string }) {
  const on = useSyncExternalStore(heroSound.subscribe, heroSound.isPlaying, () => false);

  useEffect(() => {
    const leave = () => window.scrollY > window.innerHeight * 0.75 && heroSound.stop();
    window.addEventListener("scroll", leave, { passive: true });
    return () => {
      window.removeEventListener("scroll", leave);
      heroSound.stop();
    };
  }, []);

  return (
    <button type="button" className="hero-sound" data-on={on || undefined} aria-label={on ? stop : play} title={on ? stop : play} onClick={() => (on ? heroSound.stop() : heroSound.start(src))}>
      <span aria-hidden>
        <i />
        <i />
        <i />
        <i />
      </span>
    </button>
  );
}
