"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/useReducedMotion";

const SRC = {
  desktop: "/videos/hero-landscape.mp4", // 1920×1080, titres inclus
  compact: "/videos/hero-landscape-720.mp4", // même film en 1280×720 (petits écrans en paysage)
  portrait: "/videos/hero-portrait.mp4", // version verticale 720×1280, recadrée sur le visage, titres centrés
} as const;

type Variant = keyof typeof SRC;

function pickVariant(): Variant {
  if (window.matchMedia("(orientation: portrait)").matches) return "portrait";
  return window.innerWidth < 1100 ? "compact" : "desktop";
}

/**
 * Film du hero : les titres sont dans la vidéo elle-même (pas de texte HTML par-dessus).
 * Deux images fixes (paysage / portrait) s'affichent tout de suite et restent pour les personnes
 * qui ont réduit les animations ; la vidéo ne démarre que lorsqu'elle est visible.
 */
export function HeroVideo() {
  const prefersReduced = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [variant, setVariant] = useState<Variant | null>(null);
  const [playing, setPlaying] = useState(false);

  // Choix de la version selon l'orientation et la largeur, y compris au changement d'orientation.
  useEffect(() => {
    if (prefersReduced) return;
    const update = () => setVariant((prev) => {
      const next = pickVariant();
      if (prev !== next) setPlaying(false);
      return next;
    });
    update();
    const portrait = window.matchMedia("(orientation: portrait)");
    portrait.addEventListener("change", update);
    window.addEventListener("resize", update);
    return () => {
      portrait.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, [prefersReduced]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || prefersReduced || !variant) return;

    // React n'écrit pas l'attribut `muted` dans le HTML serveur : on le force,
    // sinon Safari refuse la lecture automatique.
    video.muted = true;
    video.defaultMuted = true;

    let visible = true;
    const gestures = ["pointerdown", "touchstart", "keydown", "scroll"] as const;
    const retryOnGesture = () => {
      if (visible) tryPlay();
    };
    const removeGestures = () => gestures.forEach((g) => window.removeEventListener(g, retryOnGesture));
    const tryPlay = () =>
      video
        .play()
        .then(removeGestures)
        // Lecture bloquée (économie d'énergie, réglages du navigateur) : on réessaie
        // au premier geste de l'utilisateur ; en attendant, l'image fixe reste affichée.
        .catch(() => gestures.forEach((g) => window.addEventListener(g, retryOnGesture, { passive: true })));

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) tryPlay();
        else video.pause();
      },
      { threshold: 0.05 }
    );
    observer.observe(video);
    return () => {
      observer.disconnect();
      removeGestures();
    };
  }, [prefersReduced, variant]);

  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden bg-background">
      {/* Cadre aux proportions exactes du film : sur un écran plus large, il reste centré et ses bords sont fondus dans le fond. */}
      <div className="relative mx-auto h-full w-full landscape:max-w-[177.78svh] portrait:max-w-[56.25svh] [mask-image:linear-gradient(to_right,transparent,#000_4%,#000_96%,transparent)]">
      {/* eslint-disable @next/next/no-img-element */}
      <img src="/videos/hero-landscape.jpg" alt="" fetchPriority="high" decoding="async" className="absolute inset-0 hidden h-full w-full object-contain landscape:block" />
      <img src="/videos/hero-portrait.jpg" alt="" fetchPriority="high" decoding="async" className="absolute inset-0 hidden h-full w-full object-contain portrait:block" />
      {/* eslint-enable @next/next/no-img-element */}
      {!prefersReduced && variant && (
        <video
          key={variant}
          ref={videoRef}
          src={SRC[variant]}
          className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-700 ${playing ? "opacity-100" : "opacity-0"}`}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          tabIndex={-1}
          disablePictureInPicture
          onPlaying={() => setPlaying(true)}
        />
      )}
      </div>
    </div>
  );
}
