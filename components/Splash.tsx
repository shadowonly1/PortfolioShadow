"use client";

import { useEffect, useRef, useState } from "react";
import { endSplash, isHeroReady, isSplashOn, reveal, SPLASH_SCRIPT, SPLASH_SEEN } from "@/lib/splash";
import { heroSound } from "@/lib/heroSound";
import { boot, GLASS } from "@/lib/visor/screen";

type Text = { focus: string; enter: string; skip: string; loud: string; quiet: string };

/** Temps laissé pour choisir, en secondes. */
const WAIT = 7;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, v: number) => {
  const k = clamp((v - a) / (b - a));
  return k * k * (3 - 2 * k);
};
const image = (src: string) =>
  new Promise<HTMLImageElement>((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = no;
    i.src = src;
  });

/**
 * Écran d'ouverture : le visiteur enfile le casque. Il s'allume dans le noir, ses deux lentilles font
 * la mise au point pendant que l'accueil se charge, puis on plonge dans la vitre et le site apparaît.
 * À la fin, le visiteur choisit d'entrer avec la voix off ou en silence ; sans réponse, il entre en silence.
 * Un clic, une touche, la molette ou « Passer » écourtent l'intro.
 */
export function Splash({ text, name, sound }: { text: Text; name: string; sound: string }) {
  const [gone, setGone] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const lit = useRef<HTMLImageElement>(null);
  const flash = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const words = useRef(text);

  useEffect(() => {
    if (!isSplashOn()) {
      setGone(true);
      return;
    }
    const el = root.current!;
    const cn = cv.current!;
    const g = cn.getContext("2d")!;
    const html = document.documentElement;
    const css = getComputedStyle(html);
    const env = {
      display: css.getPropertyValue("--font-grotesk").trim() || "sans-serif",
      mono: css.getPropertyValue("--font-jb").trim() || "monospace",
    };
    let raf = 0;
    let off = false;
    let mask: HTMLImageElement | null = null;
    let start = 0;
    let last = 0;
    let p = 0; // mise au point, 0 à 1
    let done = 0; // instant où elle est faite
    let dive = 0; // instant où la plongée commence
    let quick = false;
    html.style.overflow = "hidden";
    el.style.animation = "none"; // le script a pris la main : plus besoin du filet de sécurité

    const finish = () => {
      if (off) return;
      off = true;
      cancelAnimationFrame(raf);
      html.style.overflow = "";
      try {
        sessionStorage.setItem(SPLASH_SEEN, "1");
      } catch {}
      reveal();
      endSplash();
      setGone(true);
    };

    const size = () => {
      cn.width = Math.min(1300, Math.max(420, Math.round(cn.clientWidth * Math.min(2, window.devicePixelRatio || 1))));
      cn.height = Math.round((cn.width * GLASS.h) / GLASS.w);
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!start) start = last = now;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = (now - start) / 1000;

      // La mise au point suit le vrai chargement ; au bout de 6 secondes on entre quoi qu'il arrive.
      const goal = Math.min(smooth(0.55, 2.35, t), isHeroReady() || t > 6 ? 1 : 0.86);
      p = Math.max(p, p + (goal - p) * (1 - Math.exp(-9 * dt)));
      if (!done && p > 0.992) {
        done = t;
        el.dataset.ready = "";
      }
      if (!dive && done && t > done + WAIT) dive = t;
      if (dive) delete el.dataset.ready;
      const k = dive ? clamp((t - dive) / (quick ? 0.7 : 1.05)) : 0;

      // Allumage : la lumière fait le tour de la monture
      const on = smooth(0.1, 1.15, t);
      lit.current!.style.setProperty("--a", `${(on * 400).toFixed(1)}deg`);
      const rise = 1 - Math.pow(1 - clamp(t / 1.6), 3);
      // Plongée : le centre de la vitre vient à nous jusqu'à dépasser l'écran
      const cover = 1.5 * Math.max(window.innerWidth / cn.clientWidth, window.innerHeight / (cn.clientHeight * 0.72));
      const zoom = 0.9 + 0.1 * rise - 0.05 * smooth(0, 0.16, k) + (cover - 1) * Math.pow(clamp((k - 0.08) / 0.92), 3.2);
      body.current!.style.transform = `translate3d(0,${((1 - rise) * 26 + Math.sin(t * 1.5) * 5 * (1 - k)).toFixed(2)}px,0) scale(${zoom.toFixed(4)})`;
      flash.current!.style.opacity = String(smooth(0.35, 0.74, k) * 0.9);
      el.style.setProperty("--out", String(smooth(0, 0.2, k)));
      el.style.setProperty("--ui", String(smooth(0.5, 1.1, t) * (1 - smooth(0, 0.2, k))));
      if (k > 0.72) {
        reveal();
        el.style.opacity = String(1 - smooth(0.74, 1, k));
      }

      const s = cn.width / GLASS.w;
      g.setTransform(s, 0, 0, s, 0, 0);
      g.globalAlpha = 1;
      g.shadowBlur = 0;
      g.globalCompositeOperation = "source-over";
      boot(g, { t, p, ready: done ? t - done : -1, dive: k, focus: words.current.focus, enter: words.current.enter }, env);
      g.globalAlpha = 1;
      g.shadowBlur = 0;
      g.globalCompositeOperation = "destination-in";
      if (mask) g.drawImage(mask, 0, 0, GLASS.w, GLASS.h);
      if (k >= 1) finish();
    };

    // Un geste du visiteur : on plonge tout de suite.
    const skip = (e: Event) => {
      if (e.type === "wheel" || e.type === "touchmove") {
        if (e.cancelable) e.preventDefault();
        e.stopPropagation();
      }
      if (dive) return;
      if (!start) return finish();
      // « Entrer avec le son », ou le casque lui-même une fois prêt : la voix part avec la plongée.
      const on = e.type === "click" && (e.target as Element).closest("[data-loud]");
      if (on && (done || on instanceof HTMLButtonElement)) void heroSound.start(sound);
      quick = !done;
      dive = (last - start) / 1000;
    };
    heroSound.preload(sound);
    const events = ["wheel", "touchmove", "click"] as const;
    events.forEach((n) => el.addEventListener(n, skip, { passive: false }));
    const key = (e: KeyboardEvent) => {
      // Tabulation et validation d'un bouton restent à leur place.
      if (e.key === "Tab" || ((e.key === "Enter" || e.key === " ") && (e.target as Element).closest?.("button"))) return;
      skip(e);
    };
    window.addEventListener("keydown", key);
    window.addEventListener("resize", size);

    const late = window.setTimeout(() => !mask && finish(), 3500); // réseau trop lent : pas d'intro. Onglet en arrière-plan : elle attend.
    const fonts = Promise.allSettled([document.fonts?.load(`700 60px ${env.display}`), document.fonts?.load(`500 20px ${env.mono}`)]);
    Promise.all([image("/visor/glass.webp"), image("/visor/headset.webp"), Promise.race([fonts, new Promise((r) => setTimeout(r, 900))])])
      .then(([m]) => {
        if (off) return;
        mask = m;
        size();
        raf = requestAnimationFrame(frame);
      })
      .catch(finish);

    return () => {
      off = true;
      cancelAnimationFrame(raf);
      clearTimeout(late);
      html.style.overflow = "";
      events.forEach((n) => el.removeEventListener(n, skip));
      window.removeEventListener("keydown", key);
      window.removeEventListener("resize", size);
    };
  }, [sound]);

  if (gone) return null;
  return (
    <>
      {/* Avant le premier affichage : décide si l'intro se joue. */}
      <script dangerouslySetInnerHTML={{ __html: SPLASH_SCRIPT }} />
      <div ref={root} className="splash" data-nofx>
        <div ref={flash} aria-hidden className="splash-flash" />
        <div ref={body} aria-hidden data-loud className="splash-body">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/visor/headset.webp" alt="" width={1352} height={790} className="splash-off" fetchPriority="high" draggable={false} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img ref={lit} src="/visor/headset.webp" alt="" width={1352} height={790} className="splash-lit" draggable={false} />
          <canvas ref={cv} className="headset-glass" />
        </div>
        <p aria-hidden className="splash-name">
          {name}
        </p>
        <div className="splash-choice">
          <button type="button" data-loud className="btn btn-solid">
            {text.loud}
          </button>
          <button type="button" className="btn btn-line">
            {text.quiet}
          </button>
        </div>
        <button type="button" className="splash-skip">
          {text.skip}
        </button>
      </div>
    </>
  );
}
