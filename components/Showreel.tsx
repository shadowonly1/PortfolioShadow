"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { getContent } from "@/lib/content";
import { getDictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { ChapterLabel } from "./ChapterIntro";
import { Container } from "./Container";
import { Headset } from "./visor/Headset";

const I = "/images/";
/** Quatre bandes de pellicule, en vraies captures et vraies créations. [source, largeur / hauteur] */
const reels: [string, number][][] = [
  [["orbits-passager-banniere.jpg", 2.33], ["shadow-ai-live-2.jpg", 1.95], ["aprosi-site-1.jpg", 1.76], ["dawiko-partner-dashboard.jpg", 1.6], ["galsen-shein-1.jpg", 1.76]],
  [["kasly-brand.jpg", 2], ["ebm-desktop-1.jpg", 1.76], ["shadow-design-3.jpg", 2.28], ["orbits-deux-apps.jpg", 1.5], ["nioro-1.png", 2.12]],
  [["galsen-shein-brand.jpg", 1.9], ["kasly-dashboard.jpg", 1.5], ["shadow-ai-live-1.jpg", 1.95], ["orbits-pro-banniere.jpg", 2.33], ["aprosi-tickets-admin-1.jpg", 1.96]],
  [["shadow-design-1.jpg", 2.14], ["dawiko-brand-board.jpg", 1.33], ["aprosi-site-3.jpg", 1.76], ["shadow-ai-live-5.jpg", 1.95], ["fanyris-1.jpg", 2.01]],
];

/**
 * Chapitre 5 : un mur d'écrans incliné, survolé comme par une grue de cinéma. Les bandes glissent
 * en sens contraire avec le défilement pendant que le manifeste s'affiche en bas de cadre.
 */
export function Showreel({ lang }: { lang: Lang }) {
  const t = getDictionary(lang).reel;
  const { statement } = getContent(lang);
  const ref = useRef<HTMLElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const rotate = useTransform(p, [0, 0.5, 1], ["perspective(1400px) rotateX(46deg) rotateZ(-22deg) scale(1.25)", "perspective(1400px) rotateX(32deg) rotateZ(-14deg) scale(1.1)", "perspective(1400px) rotateX(16deg) rotateZ(-6deg) scale(1.02)"]);
  const first = useTransform(p, [0.3, 0.4], [0, 1]);
  const second = useTransform(p, [0.46, 0.56], [0, 1]);

  return (
    <section ref={ref} aria-label={t.aria} data-theme="ink" data-nofx className="relative h-[150svh] lg:h-[220svh] bg-background text-foreground motion-reduce:h-[100svh]">
      <div className="sticky top-0 h-[100svh] min-h-[34rem] overflow-hidden">
        <motion.div
          aria-hidden
          style={still ? { transform: "perspective(1400px) rotateX(32deg) rotateZ(-14deg) scale(1.1)" } : { transform: rotate }}
          className="absolute inset-x-[-35%] inset-y-[-12%] flex flex-col justify-center gap-[1.6vmax] will-change-transform sm:inset-x-[-16%]"
        >
          {reels.map((row, i) => (
            <Reel key={i} row={row} i={i} p={p} still={still} />
          ))}
        </motion.div>
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgb(var(--background))_4%,rgb(var(--background)/0.72)_34%,transparent_66%),linear-gradient(to_bottom,rgb(var(--background)),transparent_26%),radial-gradient(90%_80%_at_60%_40%,transparent_40%,rgb(var(--background)/0.8))]" />

        <Container className="relative flex h-full flex-col justify-between pb-12 pt-[calc(var(--header-h)+1.5rem)] sm:pb-14">
          <ChapterLabel lang={lang} n={5} label={t.label} />
          <Headset show={{ kind: "leader", action: getDictionary(lang).visor.action }} className="mx-auto w-[min(84vw,24rem)] md:w-[min(46vw,72svh,44rem)]" />
          <p className="headline text-[clamp(1.9rem,8.6vw,3.8rem)] md:text-[clamp(3rem,6.4vw,7.2rem)]">
            <motion.span style={{ opacity: still ? 1 : first }} className="block text-foreground/45">
              {statement.first.join(" ")}
            </motion.span>
            <motion.span style={{ opacity: still ? 1 : second }} className="block">
              {statement.second.join(" ")}
            </motion.span>
          </p>
        </Container>
      </div>
    </section>
  );
}

function Reel({ row, i, p, still }: { row: [string, number][]; i: number; p: MotionValue<number>; still: boolean }) {
  const x = useTransform(p, [0, 1], i % 2 ? ["-26%", "4%"] : ["2%", "-28%"]);
  return (
    <motion.div style={{ x: still ? "-8%" : x }} className="flex w-max gap-[1.6vmax] will-change-transform">
      {row.map(([src, ratio]) => (
        <span key={src} style={{ aspectRatio: ratio }} className="relative block h-[25svh] shrink-0 overflow-hidden rounded-[3px] bg-surface sm:h-[27svh]">
          <Image src={I + src} alt="" fill sizes="(min-width: 640px) 34vw, 70vw" className="object-cover object-top" />
        </span>
      ))}
    </motion.div>
  );
}
