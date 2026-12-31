"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Cloud, CodeXml, Laptop } from "lucide-react";
import { SiFlutter, SiNextdotjs, SiNodedotjs, SiReact, SiTypescript } from "react-icons/si";
import { VisorScreen } from "@/components/visor/VisorScreen";
import { heroReady, isSplashOn, onReveal } from "@/lib/splash";
import { heroSound } from "@/lib/heroSound";
import type { Intro } from "@/lib/visor/screen";
import type { HeroScene } from "./heroScene";

const STACK = [
  { name: "React", Icon: SiReact, color: "#61DAFB" },
  { name: "Next.js", Icon: SiNextdotjs, color: "#F8FAFC" },
  { name: "Node.js", Icon: SiNodedotjs, color: "#5FA04E" },
  { name: "Flutter", Icon: SiFlutter, color: "#54C5F8" },
  { name: "TypeScript", Icon: SiTypescript, color: "#4A90E2" },
];
const SEEN = "hero-seen";

/**
 * Scène de l'accueil. Tout passe par des références et des attributs : aucun rendu React pendant l'animation.
 * data-step (1 à 4) suit le storyboard ; la feuille de style s'en sert pour faire entrer les textes.
 * Sans WebGL, l'image de secours tient la place et la présentation se joue sur sa visière.
 */
export function HeroStage({ alt, show, children }: { alt: string; show: Intro; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const poster = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLSpanElement>(null);
  const talk = useRef(show);
  const [flat, setFlat] = useState(false); // sans 3D : la présentation se pose sur la photo

  useEffect(() => {
    const el = root.current!;
    const cv = canvas.current!;
    let scene: HeroScene | null = null;
    let gone = false;
    let unhook = () => {};
    const hold = isSplashOn();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN) === "1";
    } catch {}

    const fallback = () => {
      scene?.dispose();
      scene = null;
      el.dataset.step = "4";
      el.dataset.mode = "still";
      setFlat(true);
      heroReady();
    };

    import("./heroScene")
      .then(({ createHeroScene }) =>
        createHeroScene({
          canvas: cv,
          poster: poster.current!,
          root: el,
          still,
          seen,
          hold,
          show: talk.current,
          clock: heroSound.clock,
          onStep: (n) => {
            el.dataset.step = String(n);
            if (n === 4)
              try {
                sessionStorage.setItem(SEEN, "1");
              } catch {}
          },
          onLost: fallback,
        })
      )
      .then((s) => {
        if (gone) return s.dispose();
        scene = s;
        el.dataset.mode = "live";
        heroReady();
        unhook = onReveal(() => s.play());
      })
      .catch(() => {
        if (!gone) fallback();
      });

    // --- Souris et doigt
    const local = (e: PointerEvent): [number, number] => {
      const r = el.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    const onMove = (e: PointerEvent) => {
      const [x, y] = local(e);
      scene?.pointer(x, y);
      if (fine && ring.current) {
        ring.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        el.dataset.cursor = (e.target as Element).closest("a, button") ? "link" : "on";
      }
    };
    const onDown = (e: PointerEvent) => {
      const [x, y] = local(e);
      scene?.pulse(x, y);
      if (!(e.target as Element).closest("a, button")) scene?.skip();
    };
    const onEnd = (e: PointerEvent) => {
      if (e.type === "pointerup" && e.pointerType === "mouse") return;
      scene?.leave();
      delete el.dataset.cursor;
    };
    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerdown", onDown, { passive: true });
    ["pointerleave", "pointerup", "pointercancel"].forEach((n) => el.addEventListener(n, onEnd as EventListener, { passive: true }));

    // Faire défiler ou utiliser le clavier : l'ouverture se termine tout de suite.
    const skip = () => scene?.skip();
    window.addEventListener("scroll", skip, { passive: true });
    window.addEventListener("keydown", skip);

    // Gyroscope : utilisé quand le téléphone l'autorise d'office, jamais de demande à l'écran.
    let zero: number | null = null;
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null) return;
      zero = zero === null ? e.beta : zero + (e.beta - zero) * 0.01; // la position de lecture devient le repos
      scene?.tilt(e.gamma / 26, -(e.beta - zero) / 22);
    };
    if (!fine && !still) window.addEventListener("deviceorientation", onTilt);

    return () => {
      gone = true;
      unhook();
      scene?.dispose();
      window.removeEventListener("scroll", skip);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("deviceorientation", onTilt);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerdown", onDown);
      ["pointerleave", "pointerup", "pointercancel"].forEach((n) => el.removeEventListener(n, onEnd as EventListener));
    };
  }, []);

  return (
    <div ref={root} className="hero-stage" data-step="1" data-mode="wait">
      <div ref={poster} className="hero-poster">
        {/* Même fichier que la texture 3D : un seul téléchargement. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/hero/portrait.webp" alt={alt} width={1208} height={1302} fetchPriority="high" decoding="async" draggable={false} />
        {flat && <VisorScreen show={{ kind: "intro", ...show }} clock={heroSound.clock} className="visor-cover-glass" />}
      </div>
      <canvas ref={canvas} aria-hidden className="hero-canvas" />

      <div aria-hidden className="hero-holo hero-holo-left">
        <Laptop strokeWidth={1.4} />
        <CodeXml strokeWidth={1.4} />
        <Cloud strokeWidth={1.4} />
      </div>
      <ul aria-hidden className="hero-holo hero-holo-right">
        {STACK.map(({ name, Icon, color }) => (
          <li key={name}>
            <Icon style={{ color }} />
            {name}
          </li>
        ))}
      </ul>

      <div aria-hidden className="hero-floor" />
      {children}
      <span ref={ring} aria-hidden className="hero-cursor" />
    </div>
  );
}
