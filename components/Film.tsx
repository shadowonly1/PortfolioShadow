"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/useReducedMotion";

type Variant = "1080" | "720" | "portrait";

function pickVariant(): Variant {
  if (window.matchMedia("(orientation: portrait)").matches) return "portrait";
  return window.innerWidth < 1100 ? "720" : "1080";
}

/**
 * Film plein cadre, sans son et sans texte incrusté (les titres sont en HTML, donc bilingues).
 * film4 : le portrait officiel, ses vrais projets défilent dans la visière puis en sortent en hologrammes (à propos).
 * Une image fixe (paysage / portrait) s'affiche tout de suite et reste pour les personnes qui ont
 * réduit les animations ; la vidéo ne se charge et ne joue que lorsqu'elle est proche de l'écran.
 */
export function Film({ name, priority = false }: { name: "film4"; priority?: boolean }) {
  const prefersReduced = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [variant, setVariant] = useState<Variant | null>(null);
  const [playing, setPlaying] = useState(false);
  const [near, setNear] = useState(priority);
  const rootRef = useRef<HTMLDivElement>(null);

  // Le film secondaire ne se télécharge qu'à l'approche de sa section.
  useEffect(() => {
    if (near || !rootRef.current) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "100% 0px" });
    io.observe(rootRef.current);
    return () => io.disconnect();
  }, [near]);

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
  }, [prefersReduced, variant, near]);

  const loading = priority ? ({ fetchPriority: "high" } as const) : ({ loading: "lazy" } as const);
  return (
    <div ref={rootRef} aria-hidden className="absolute inset-0 overflow-hidden bg-background">
      {/* eslint-disable @next/next/no-img-element */}
      <picture>
        <source media="(orientation: portrait)" srcSet={`/videos/${name}-portrait.jpg`} />
        <img src={`/videos/${name}-landscape.jpg`} alt="" decoding="async" {...loading} className="absolute inset-0 h-full w-full object-cover object-[50%_30%]" />
      </picture>
      {/* eslint-enable @next/next/no-img-element */}
      {!prefersReduced && variant && near && (
        <video
          key={variant}
          ref={videoRef}
          src={`/videos/${name}-${variant}.mp4`}
          muted
          loop
          playsInline
          preload="auto"
          onPlaying={() => setPlaying(true)}
          className={`absolute inset-0 h-full w-full object-cover object-[50%_30%] transition-opacity duration-700 ${playing ? "opacity-100" : "opacity-0"}`}
        />
      )}
    </div>
  );
}
