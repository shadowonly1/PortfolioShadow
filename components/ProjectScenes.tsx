"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "framer-motion";
import { scenes, type Scene, type Shot } from "@/lib/scenes";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { cn } from "@/lib/utils";
import { Container } from "./Container";

export type SceneText = { slug: string; href: string; title: string; category: string; summary: string; alt: string; facts: { value: string; label: string }[] };

/** Temps d'arrêt sur chaque scène avant que la suivante ne la recouvre (en hauteurs d'écran). */
const DWELL = 0.45;
const STEP = 1 + DWELL;
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Galerie de projets : une scène par écran. Les scènes sont empilées en `position: sticky`,
 * la suivante monte et recouvre la précédente, qui recule dans le noir. Sans JavaScript, ce sont
 * de simples écrans qui se suivent.
 */
export function ProjectScenes({ items, total, caseStudy, goTo }: { items: SceneText[]; total: number; caseStudy: string; goTo: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [near, setNear] = useState(false);

  // Les captures des trois scènes suivantes se chargent d'avance : aucun cadre vide à l'arrivée.
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "150% 0px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const n = items.length;
  // Position exprimée en scènes : 0 = première en place, 1 = la deuxième en place…
  const pos = useTransform(scrollYProgress, (p) => p * (n - 1));
  useMotionValueEvent(pos, "change", (v) => setActive(Math.min(n - 1, Math.max(0, Math.round(v + 0.15)))));

  const go = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const range = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + (range * i) / (n - 1), behavior: "smooth" });
  };

  return (
    <div ref={ref} data-nofx className="relative">
      {/* Repères de scène, fixes pendant toute la galerie */}
      <nav aria-label={goTo} className="pointer-events-none absolute inset-y-0 right-5 z-30 hidden lg:block">
        <ol className="sticky top-0 flex h-[100svh] flex-col justify-center [&>li]:pointer-events-auto">
          {items.map((it, i) => (
            <li key={it.slug}>
              <button
                type="button"
                onClick={() => go(i)}
                aria-label={`${goTo} ${it.title}`}
                aria-current={active === i ? "true" : undefined}
                className="group flex h-7 w-8 items-center justify-end"
              >
                <span className={cn("block h-px transition-all duration-500 ease-editorial", active === i ? "w-7 bg-foreground" : "w-3 bg-foreground/35 group-hover:w-5 group-hover:bg-foreground/70")} />
              </button>
            </li>
          ))}
        </ol>
      </nav>

      {items.map((item, i) => {
        const scene = scenes.find((s) => s.slug === item.slug);
        return scene ? (
          <SceneView
            key={item.slug}
            item={item}
            scene={scene}
            i={i}
            last={i === n - 1}
            eager={near && i <= active + 3}
            total={total}
            pos={pos}
            caseStudy={caseStudy}
            onFocus={() => active !== i && go(i)}
          />
        ) : null;
      })}
    </div>
  );
}

function SceneView({ item, scene, i, last, eager, total, pos, caseStudy, onFocus }: { item: SceneText; scene: Scene; i: number; last: boolean; eager: boolean; total: number; pos: MotionValue<number>; caseStudy: string; onFocus: () => void }) {
  const still = useReducedMotion();
  // La scène i est recouverte pendant le dernier « écran » du trajet vers i + 1.
  const from = i + DWELL / STEP;
  const scale = useTransform(pos, [from, i + 1], [1, last ? 1 : 0.92]);
  const shade = useTransform(pos, [from, i + 1], [0, last ? 0 : 0.8]);
  const travel = useTransform(pos, [i - 1, i, i + 1], [1, 0, -0.6]);

  return (
    <article
      style={{ "--light": scene.light, "--dwell": last ? "0px" : `${DWELL * 100}svh` } as React.CSSProperties}
      className="relative overflow-hidden bg-background lg:sticky lg:top-0 lg:mb-[var(--dwell)] lg:h-[100svh] lg:min-h-[36rem]"
    >
      <motion.div style={{ scale: still ? 1 : scale }} className="relative origin-top overflow-hidden bg-background max-lg:!transform-none lg:absolute lg:inset-0">
        {/* Lumière du projet */}
        <div aria-hidden className="absolute inset-x-0 top-0 h-[30rem] max-lg:[mask-image:linear-gradient(black_45%,transparent)] lg:h-full" style={{ background: `radial-gradient(75% 85% at ${scene.from}, rgb(var(--light) / 0.42), rgb(var(--light) / 0.1) 48%, transparent 76%)` }} />
        <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-[rgb(var(--light)/0.7)]" />

        {/* Plateau */}
        <div className="relative mx-auto mt-10 aspect-[393/310] w-full max-w-[44rem] max-lg:overflow-hidden max-lg:[mask-image:linear-gradient(black_74%,transparent)] max-lg:landscape:max-w-[26rem] lg:absolute lg:inset-x-0 lg:bottom-[31%] lg:top-[calc(var(--header-h)-1rem)] lg:mx-0 lg:mt-0 lg:aspect-auto lg:w-auto lg:max-w-none">
          <div className="absolute inset-0 lg:[transform:var(--tilt)]" style={{ "--tilt": scene.tilt ?? "none" } as React.CSSProperties}>
            {scene.shots.map((shot, k) => (
              <ShotView key={shot.src} shot={shot} travel={travel} still={still} alt={k === scene.shots.length - 1 ? item.alt : ""} eager={eager} />
            ))}
          </div>
        </div>

        <div aria-hidden className="absolute inset-0 hidden lg:block lg:bg-[linear-gradient(to_top,rgb(var(--background))_20%,rgb(var(--background)/0.88)_31%,transparent_50%),linear-gradient(to_right,rgb(var(--background)/0.85),transparent_42%)]" />

        <Container className="relative flex flex-col justify-between pb-14 pt-5 lg:h-full lg:pb-14 lg:pt-[calc(var(--header-h)+1.5rem)]">
          <p aria-hidden className="hidden items-baseline lg:flex gap-2 font-mono text-[0.7rem] tabular-nums text-foreground/60">
            <span className="font-display text-3xl font-medium tracking-[-0.04em] text-foreground lg:text-5xl">{pad(i + 1)}</span>/ {pad(total)}
          </p>
          <div className="grid items-end gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="kicker text-foreground/80">
                <span aria-hidden className="mr-3 text-accent-soft lg:hidden">{pad(i + 1)}</span>
                {item.category}
              </p>
              <h3 className="headline mt-3 text-[clamp(2.6rem,13vw,4.6rem)] lg:text-[clamp(4rem,min(9.4vw,17svh),10.5rem)]">
                <Link href={item.href} onFocus={onFocus} className="transition-opacity duration-500 hover:opacity-80">
                  {item.title}
                </Link>
              </h3>
            </div>
            <div className="lg:col-span-4 lg:pb-3 lg:pr-10">
              <p className="max-w-xl text-base lg:line-clamp-3 lg:max-w-md lg:text-[0.95rem] leading-relaxed text-foreground/80">{item.summary}</p>
              {item.facts.length > 0 && (
                <dl className="mt-6 grid grid-cols-3 gap-4 lg:mt-5 lg:flex lg:gap-7">
                  {item.facts.map((f) => (
                    <div key={f.label}>
                      <dd className="text-xl font-medium tracking-[-0.03em]">{f.value}</dd>
                      <dt className="mt-0.5 text-[0.8rem] leading-snug text-foreground/65 lg:font-mono lg:text-[0.62rem] lg:uppercase lg:tracking-[0.12em] lg:text-foreground/60">{f.label}</dt>
                    </div>
                  ))}
                </dl>
              )}
              <Link href={item.href} tabIndex={-1} aria-hidden className="btn btn-line mt-7 bg-background/40 max-sm:w-full lg:mt-6">
                {caseStudy} <span aria-hidden>→</span>
              </Link>
            </div>
          </div>
        </Container>
        <motion.div aria-hidden style={still ? { opacity: 0 } : { opacity: shade }} className="max-lg:hidden pointer-events-none absolute inset-0 bg-background" />
      </motion.div>
    </article>
  );
}

function ShotView({ shot, travel, still, alt, eager }: { shot: Shot; travel: MotionValue<number>; still: boolean; alt: string; eager: boolean }) {
  const y = useTransform(travel, (v) => `${(v * shot.depth * 16).toFixed(2)}%`);
  const [x, top, h, r = 0] = shot.at;
  const m = shot.m ?? [0, 0, 0, 0];
  const vars = {
    "--x": `${x}%`, "--y": `${top}%`, "--h": `${h}%`, "--r": `${r}deg`,
    "--mx": `${m[0]}%`, "--my": `${m[1]}%`, "--mh": `${m[2]}%`, "--mr": `${m[3] ?? 0}deg`,
    aspectRatio: String(shot.ratio),
  } as React.CSSProperties;

  return (
    <motion.div
      style={{ ...vars, y: still ? 0 : y }}
      className={cn("absolute max-lg:!transform-none left-[var(--mx)] top-[var(--my)] h-[var(--mh)] lg:left-[var(--x)] lg:top-[var(--y)] lg:h-[var(--h)]", !shot.m && "max-lg:hidden")}
    >
      <div
        className={cn(
          "relative h-full w-full overflow-hidden bg-surfaceRaised shadow-[0_40px_90px_-20px_rgb(0_0_0/0.85)] [transform:rotate(var(--mr))] lg:[transform:rotate(var(--r))]",
          shot.kind === "phone" && "rounded-[clamp(1.1rem,2.4vw,2.1rem)] border-[3px] border-[#16181d] bg-[#16181d] ring-1 ring-white/20 lg:border-[5px]",
          shot.kind === "screen" && "rounded-md ring-1 ring-white/15 lg:rounded-lg",
          shot.kind === "print" && "rounded-sm ring-1 ring-white/10"
        )}
      >
        <Image
          src={shot.src}
          alt={alt}
          fill
          loading={eager ? "eager" : "lazy"}
          sizes={shot.kind === "phone" ? "(min-width: 1024px) 24vw, 50vw" : "(min-width: 1024px) 70vw, 100vw"}
          className={cn("object-cover object-top", shot.kind === "phone" && "rounded-[clamp(0.95rem,2.1vw,1.8rem)]")}
        />
      </div>
    </motion.div>
  );
}
