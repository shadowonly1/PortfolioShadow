"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { getContent } from "@/lib/content";
import { designWorks as designWorksFr, profile } from "@/lib/data";
import { designSizes } from "@/lib/designSizes";
import { getDictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { ChapterLabel } from "./ChapterIntro";
import { Container } from "./Container";
import { EASE, Reveal } from "./Reveal";
import { Headset } from "./visor/Headset";

// Les PNG détourés sont des logos : présentés sur fond, sans recadrage.
const isLogo = (src: string) => src.toLowerCase().endsWith(".png");
const MIN_RATIO = 0.6;
const ratioOf = (src: string) => {
  const [w, h] = designSizes[src] ?? [4, 5];
  return Math.max(w / h, MIN_RATIO);
};
const isClamped = (src: string) => {
  const [w, h] = designSizes[src] ?? [4, 5];
  return w / h < MIN_RATIO;
};

type Category = "identity" | "logo" | "print";
const CATEGORIES: Category[] = ["identity", "logo", "print"];

/** Catégorie déduite de la description française de chaque création. */
const categoryBySrc = new Map<string, Category>(
  designWorksFr.map((w) => {
    const alt = w.alt.toLowerCase();
    const cat: Category = alt.startsWith("logo")
      ? "logo"
      : alt.includes("identité") || alt.includes("mockup")
        ? "identity"
        : "print";
    return [w.src, cat];
  })
);

/** Cartes visibles derrière la carte de tête. */
const DEPTH = 6;
const AUTOPLAY_MS = 3400;
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Design graphique : un paquet de créations en perspective qui monte en diagonale. La carte de tête
 * part vers le bas à gauche, la suivante prend sa place ; défilement automatique, flèches, glisser au
 * doigt ou à la souris, clavier. À gauche, les catégories avec leur nombre de pièces.
 */
export function DesignShowcase({ lang }: { lang: Lang }) {
  const t = getDictionary(lang).design;
  const { designWorks } = getContent(lang);
  // Ordre du paquet : catégorie par catégorie, pour que la liste de gauche suive la lecture.
  const works = useMemo(
    () => CATEGORIES.flatMap((c) => designWorks.filter((w) => categoryBySrc.get(w.src) === c)),
    [designWorks]
  );
  const n = works.length;
  const firstOf = useMemo(
    () => Object.fromEntries(CATEGORIES.map((c) => [c, works.findIndex((w) => categoryBySrc.get(w.src) === c)])) as Record<Category, number>,
    [works]
  );

  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [compact, setCompact] = useState(false);
  const [grid, setGrid] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const deckRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; moved: boolean } | null>(null);
  const lastTrigger = useRef<HTMLElement | null>(null);

  const go = useCallback((step: number) => setIndex((i) => (i + step + n) % n), [n]);
  const current = categoryBySrc.get(works[index]?.src) ?? "identity";

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const small = window.matchMedia("(max-width: 639px)");
    const onSmall = () => setCompact(small.matches);
    onSmall();
    small.addEventListener("change", onSmall);
    const el = deckRef.current;
    if (!el) return () => small.removeEventListener("change", onSmall);
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => {
      io.disconnect();
      small.removeEventListener("change", onSmall);
    };
  }, []);

  // Défilement automatique, seulement quand le paquet est à l'écran et que personne ne le survole.
  useEffect(() => {
    if (!playing || reduced || !inView || hovered || active !== null) return;
    const id = window.setInterval(() => go(1), AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [playing, reduced, inView, hovered, active, go]);

  const close = useCallback(() => {
    setActive(null);
    lastTrigger.current?.focus();
  }, []);

  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") setActive((i) => (i === null ? i : (i + 1) % n));
      if (e.key === "ArrowLeft") setActive((i) => (i === null ? i : (i - 1 + n) % n));
    };
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [active, close, n]);

  const open = (i: number, el: HTMLElement) => {
    lastTrigger.current = el;
    setActive(i);
  };

  return (
    <section id="design" data-theme="paper" className="section overflow-hidden">
      <Container>
        <div className="flex items-baseline justify-between gap-4">
          <ChapterLabel lang={lang} n={6} label={t.label} />
          <span className="kicker hidden sm:block">{t.pieces(n)}</span>
        </div>

        <div className="mt-10 grid gap-10 sm:mt-14 lg:grid-cols-12 lg:gap-8">
          {/* Titre, texte et catégories */}
          <div className="flex min-w-0 flex-col lg:col-span-4">
            <Headset show={{ kind: "vector", from: getDictionary(lang).visor.design[0], to: getDictionary(lang).visor.design[1] }} className="mx-auto mb-10 w-[min(78vw,21rem)] lg:mx-0 lg:mb-12 lg:w-full" />
            <Reveal>
              <h2 className="headline text-[clamp(2.6rem,5.4vw,5rem)]">
                {t.title[0]}
                <br />
                <span className="whitespace-nowrap pl-[0.5em]">
                  {t.title[1]}
                  <sup className="ml-1 align-super font-mono text-[0.22em] font-normal tracking-normal text-muted">({n})</sup>
                </span>
              </h2>
            </Reveal>
            <Reveal delay={0.08}>
              <p className="mt-6 max-w-sm text-[0.95rem] leading-relaxed text-muted">
                {t.aside}{" "}
                <a href={profile.behance} target="_blank" rel="noopener noreferrer" className="link-underline text-foreground">
                  Behance ↗
                </a>
              </p>
            </Reveal>

            <div className="mt-10 lg:mt-auto">
              <p className="label">
                {t.categories} · {t.pieces(n)}
              </p>
              <ul className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:block lg:overflow-visible lg:px-0">
                {CATEGORIES.map((c) => {
                  const count = works.filter((w) => categoryBySrc.get(w.src) === c).length;
                  const on = c === current;
                  return (
                    <li key={c} className="shrink-0">
                      <button
                        type="button"
                        onClick={() => setIndex(firstOf[c])}
                        aria-current={on}
                        className={cn(
                          "group flex w-full items-center gap-3 rounded-full border px-4 py-2 text-sm transition-colors duration-300 lg:rounded-none lg:border-0 lg:px-0 lg:py-1.5",
                          on ? "border-foreground text-foreground" : "border-line/15 text-muted hover:text-foreground"
                        )}
                      >
                        <span
                          aria-hidden
                          className={cn("hidden size-1.5 rounded-full bg-accent transition-opacity duration-300 lg:block", on ? "opacity-100" : "opacity-0")}
                        />
                        <span className="whitespace-nowrap">{t.filters[c]}</span>
                        <span className="ml-auto pl-3 font-mono text-xs tabular-nums text-muted">{pad(count)}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Le paquet en perspective */}
          <div className="min-w-0 lg:col-span-8">
            <div
              ref={deckRef}
              role="region"
              aria-roledescription="carousel"
              aria-label={t.label}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") go(1);
                if (e.key === "ArrowLeft") go(-1);
              }}
              onMouseEnter={() => setHovered(true)}
              onMouseLeave={() => setHovered(false)}
              onPointerDown={(e) => {
                drag.current = { x: e.clientX, moved: false };
              }}
              onPointerMove={(e) => {
                if (drag.current && Math.abs(e.clientX - drag.current.x) > 8) drag.current.moved = true;
              }}
              onPointerUp={(e) => {
                const d = drag.current;
                drag.current = null;
                if (!d) return;
                const dx = e.clientX - d.x;
                if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
              }}
              className="relative h-[min(24rem,96vw)] cursor-grab touch-pan-y select-none outline-none active:cursor-grabbing sm:h-[32rem] lg:h-[38rem]"
              style={{ perspective: "1800px" }}
            >
              {works.map((work, i) => {
                const raw = (i - index + n) % n;
                const passed = raw === n - 1;
                const d = passed ? -1 : raw;
                if (d > DEPTH + 1) return null;
                // Sur téléphone, le paquet monte moins vite pour rester dans l'écran.
                const [sx, sy] = compact ? [7, 11] : [13, 15];
                const style: React.CSSProperties = passed
                  ? {
                      transform: "translate3d(-38%, 36%, 120px) rotateX(9deg) rotateY(-18deg) scale(1.02)",
                      opacity: 0,
                      zIndex: 60,
                      transitionDuration: "900ms, 450ms",
                    }
                  : {
                      transform: `translate3d(${d * sx}%, ${-d * sy}%, ${-d * 70}px) rotateX(9deg) rotateY(-18deg) scale(${1 - d * 0.03})`,
                      opacity: d > DEPTH ? 0 : 1,
                      zIndex: 50 - d,
                    };
                const cat = categoryBySrc.get(work.src) ?? "print";
                return (
                  <figure
                    key={work.src}
                    aria-hidden={d !== 0}
                    className="absolute bottom-[4%] left-0 w-[74%] origin-bottom-left transition-[transform,opacity] duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform sm:w-[62%] lg:w-[58%]"
                    style={style}
                  >
                    <figcaption
                      className={cn(
                        "mb-2 truncate font-mono text-[0.62rem] uppercase tracking-[0.14em] text-muted transition-opacity duration-500",
                        (d > 3 || (compact && d > 1)) && "opacity-0"
                      )}
                    >
                      {pad(i + 1)} · {t.filters[cat]} · {work.alt}
                    </figcaption>
                    <button
                      type="button"
                      tabIndex={d === 0 ? 0 : -1}
                      data-cursor={t.open}
                      aria-label={`${t.enlarge} ${work.alt}`}
                      onClick={(e) => {
                        if (drag.current?.moved) return;
                        if (d === 0) open(i, e.currentTarget);
                        else setIndex(i);
                      }}
                      className="relative block aspect-[4/3] w-full overflow-hidden rounded-xl bg-surface shadow-[0_40px_80px_-30px_rgba(0,0,0,0.45)] ring-1 ring-line/10"
                    >
                      <Image
                        src={work.src}
                        alt={d === 0 ? work.alt : ""}
                        fill
                        draggable={false}
                        sizes="(min-width: 1024px) 40vw, 75vw"
                        loading="eager"
                        className={cn(isLogo(work.src) ? "object-contain p-8 sm:p-12" : "object-cover")}
                      />
                    </button>
                  </figure>
                );
              })}
            </div>

            {/* Commandes */}
            <div className="mt-6 flex items-center justify-center gap-4 sm:justify-end sm:gap-4">
              <span className="label mr-auto hidden sm:inline lg:mr-2">{t.drag}</span>
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label={t.previous}
                className="flex size-11 items-center justify-center rounded-full border border-line/20 text-foreground transition-colors hover:border-foreground"
              >
                <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M13 8H3m4-4L3 8l4 4" /></svg>
              </button>
              <span className="min-w-[3.75rem] text-center font-mono text-xs tabular-nums text-foreground sm:min-w-[4.5rem]" aria-live="polite">
                {pad(index + 1)} / {pad(n)}
              </span>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label={t.following}
                className="flex size-11 items-center justify-center rounded-full bg-accent text-accent-ink shadow-[0_0_24px_-4px_rgb(var(--accent)/0.9)] transition-transform hover:scale-105"
              >
                <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8h10m-4-4 4 4-4 4" /></svg>
              </button>
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? t.pause : t.play}
                aria-pressed={!playing}
                className="flex size-11 items-center justify-center rounded-full border border-line/20 text-foreground transition-colors hover:border-foreground"
              >
                {playing ? (
                  <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden fill="currentColor">
                    <rect x="2" y="1" width="2.6" height="10" rx="0.6" />
                    <rect x="7.4" y="1" width="2.6" height="10" rx="0.6" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden fill="currentColor">
                    <path d="M3 1.5v9l7.5-4.5z" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Toutes les créations, en grille */}
        <div className="mt-10 flex justify-center sm:mt-16">
          <button
            type="button"
            onClick={() => setGrid((v) => !v)}
            aria-expanded={grid}
            className="group flex items-center gap-3 border px-6 max-sm:w-full max-sm:justify-center py-3.5 font-mono text-label uppercase text-foreground transition-colors duration-500 hover:border-foreground"
          >
            {grid ? t.collapse : t.grid(n)}
            <span aria-hidden className={cn("transition-transform duration-500", grid && "rotate-45")}>
              +
            </span>
          </button>
        </div>

        {grid && (
          <ul className="mt-10 columns-2 gap-3 sm:gap-4 lg:columns-3 lg:gap-6">
            {works.map((work, i) => (
              <Reveal as="li" key={work.src} delay={(i % 3) * 0.06} className="mb-3 break-inside-avoid sm:mb-4 lg:mb-6">
                <button
                  type="button"
                  data-cursor={t.open}
                  onClick={(e) => open(i, e.currentTarget)}
                  className="group relative block w-full overflow-hidden bg-surface text-left"
                  aria-label={`${t.enlarge} ${work.alt}`}
                >
                  <div className="relative w-full" style={{ aspectRatio: ratioOf(work.src) }}>
                    <Image
                      src={work.src}
                      alt={work.alt}
                      fill
                      sizes="(min-width: 1024px) 30vw, 50vw"
                      className={cn(
                        "transition-transform duration-1000 ease-editorial group-hover:scale-[1.04]",
                        isLogo(work.src) ? "object-contain p-8 sm:p-12" : isClamped(work.src) ? "object-contain" : "object-cover"
                      )}
                    />
                  </div>
                </button>
              </Reveal>
            ))}
          </ul>
        )}
      </Container>

      <AnimatePresence>
        {active !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={works[active].alt}
            className="fixed inset-0 z-[90] flex flex-col bg-background/95 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            onClick={close}
          >
            <div className="section-padding flex h-[var(--header-h)] items-center justify-between font-mono text-label uppercase">
              <span className="text-muted">
                {pad(active + 1)} / {pad(n)}
              </span>
              <button type="button" onClick={close} autoFocus className="text-foreground">
                {t.close}
              </button>
            </div>
            <div className="relative mx-4 mb-4 flex-1 sm:mx-12" onClick={(e) => e.stopPropagation()}>
              <Image key={works[active].src} src={works[active].src} alt={works[active].alt} fill sizes="100vw" className="object-contain" />
            </div>
            <div className="section-padding flex items-center justify-between pb-6 font-mono text-label uppercase" onClick={(e) => e.stopPropagation()}>
              <button type="button" onClick={() => setActive((active - 1 + n) % n)} className="text-muted transition-colors hover:text-foreground">
                {t.prev}
              </button>
              <span className="hidden text-foreground sm:inline">{works[active].alt}</span>
              <button type="button" onClick={() => setActive((active + 1) % n)} className="text-muted transition-colors hover:text-foreground">
                {t.next}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
