"use client";

import { useEffect, useMemo, useRef } from "react";
import { decode, GLASS, intro, journeyWords, leader, neon, odometer, prompt, thanks, vector, type Intro, type Program } from "@/lib/visor/screen";

/** Ce qu'affiche un casque : des données simples, passées depuis le serveur. */
export type VisorShow =
  | ({ kind: "intro" } & Intro)
  | { kind: "words"; words: string[] }
  | { kind: "neon"; items: { name: string; light: string }[]; live: string }
  | { kind: "decode"; words: { name: string; hint: string }[] }
  | { kind: "odometer"; stops: { year: number; name: string }[] }
  | { kind: "leader"; action: string }
  | { kind: "vector"; from: string; to: string }
  | { kind: "thanks"; word: string; names: string[] }
  | { kind: "prompt"; lines: string[]; ask: string; yes: string };

const build = (s: VisorShow): Program => {
  switch (s.kind) {
    case "intro":
      return intro(s);
    case "words":
      return journeyWords(s.words);
    case "neon":
      return neon(s.items, s.live);
    case "decode":
      return decode(s.words);
    case "odometer":
      return odometer(s.stops);
    case "leader":
      return leader(s.action);
    case "vector":
      return vector(s.from, s.to);
    case "thanks":
      return thanks(s.word, s.names);
    case "prompt":
      return prompt(s.lines, s.ask, s.yes);
  }
};

let glass: Promise<HTMLImageElement> | null = null;
const loadGlass = () =>
  (glass ??= new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = no;
    i.src = "/visor/glass.webp";
  }));

/**
 * La vitre animée. Le parent la place exactement sur celle de la photo ; le masque laisse visibles
 * le filet lumineux et la monture. L'animation repart du début à chaque arrivée dans l'écran,
 * et s'arrête dès qu'on la quitte.
 */
export function VisorScreen({ show, clock, className }: { show: VisorShow; clock?: () => number | null; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const key = JSON.stringify(show);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const program = useMemo(() => build(show), [key]);

  useEffect(() => {
    const cv = ref.current!;
    const g = cv.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const touch = window.matchMedia("(hover: none)").matches;
    const css = getComputedStyle(document.documentElement);
    const env = {
      display: css.getPropertyValue("--font-grotesk").trim() || "sans-serif",
      mono: css.getPropertyValue("--font-jb").trim() || "monospace",
    };
    let raf = 0;
    let start = 0;
    let last = 0;
    let mask: HTMLImageElement | null = null;
    let seen = false;
    let gone = false;

    const size = () => {
      const w = Math.min(1100, Math.max(320, Math.round(cv.clientWidth * Math.min(2, window.devicePixelRatio || 1))));
      if (cv.width === w) return;
      cv.width = w;
      cv.height = Math.round((w * GLASS.h) / GLASS.w);
    };
    const paint = (t: number) => {
      const k = cv.width / GLASS.w;
      g.setTransform(k, 0, 0, k, 0, 0);
      g.globalAlpha = 1;
      g.shadowBlur = 0;
      g.globalCompositeOperation = "source-over";
      g.clearRect(0, 0, GLASS.w, GLASS.h);
      const cover = t < 0 ? 0 : program.draw(g, t % program.loop, env) ?? 1;
      g.shadowBlur = 0;
      g.globalCompositeOperation = "destination-in";
      g.globalAlpha = cover;
      if (mask) g.drawImage(mask, 0, 0, GLASS.w, GLASS.h);
      g.globalAlpha = 1;
      g.globalCompositeOperation = "source-over";
    };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (now - last < (touch ? 31 : 15)) return; // 30 images par seconde suffisent sur téléphone
      last = now;
      if (!start) start = now;
      const voice = clock?.();
      if (typeof voice === "number") start = now - voice * 1000;
      paint((now - start) / 1000);
    };
    const run = () => {
      cancelAnimationFrame(raf);
      if (!seen || !mask || document.hidden) return;
      size();
      if (still) return paint(program.still);
      raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !seen) start = 0;
        seen = e.isIntersecting;
        run();
      },
      { rootMargin: "-8% 0px" }
    );
    // Une police de secours absente de l'appareil fait échouer load() : on continue quand même.
    const fonts = Promise.allSettled([document.fonts?.load(`700 60px ${env.display}`), document.fonts?.load(`500 20px ${env.mono}`)]);
    Promise.all([loadGlass(), fonts])
      .then(([m]) => {
        if (gone) return;
        mask = m;
        io.observe(cv);
      })
      .catch(() => undefined); // la photo garde son code d'origine
    const ro = new ResizeObserver(() => {
      size();
      if (still && mask) paint(program.still);
    });
    ro.observe(cv);
    document.addEventListener("visibilitychange", run);
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", run);
    };
  }, [program, clock]);

  return <canvas ref={ref} aria-hidden className={className} />;
}
