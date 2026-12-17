"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { getContent } from "@/lib/content";
import { getDictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { Container } from "./Container";

/**
 * Statement typographique : chaque mot s'allume au fil du scroll,
 * pour que la phrase se lise au rythme de la lecture.
 */
export function Statement({ lang }: { lang: Lang }) {
  const t = getDictionary(lang).statement;
  const { statement } = getContent(lang);
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 75%"] });

  const lines = [...statement.first, ...statement.second];
  const total = lines.reduce((n, l) => n + l.split(" ").length, 0);
  const full = `${statement.first.join(" ")} ${statement.second.join(" ")}`;

  return (
    <section aria-label={t.label} data-theme="ink" className="grid-lines relative overflow-hidden bg-background py-24 text-foreground sm:py-32">
      <Container>
        <div className="flex items-center justify-between">
          <span className="kicker">{t.label}</span>
          <span className="kicker">Dakar · 14.69°N</span>
        </div>
        <div ref={ref} className="mt-8 sm:mt-10">
          <p className="sr-only">{full}</p>
          <p aria-hidden className="font-display text-[clamp(2rem,5vw,4.8rem)] font-light leading-[1.06] tracking-[-0.045em]">
            {lines.map((line, li) => (
              <span key={li} className={li === statement.first.length ? "mt-[0.35em] block" : "block"}>
                {line.split(" ").map((word, wi) => {
                  const index = wordOffset(lines, li) + wi;
                  return (
                    <Word
                      key={wi}
                      word={word}
                      progress={scrollYProgress}
                      range={[index / total, (index + 1) / total]}
                      accent={li >= statement.first.length}
                      still={prefersReduced}
                    />
                  );
                })}
              </span>
            ))}
          </p>
        </div>
        <p className="kicker mt-10">— Elimane Ba, Dakar</p>
      </Container>
    </section>
  );
}

function wordOffset(lines: string[], li: number) {
  return lines.slice(0, li).reduce((n, l) => n + l.split(" ").length, 0);
}

function Word({
  word,
  progress,
  range,
  accent,
  still,
}: {
  word: string;
  progress: MotionValue<number>;
  range: [number, number];
  accent: boolean;
  still: boolean;
}) {
  const opacity = useTransform(progress, range, [0.35, 1]);
  return (
    <motion.span
      style={still ? undefined : { opacity }}
      className={`mr-[0.22em] inline-block ${accent ? "text-muted" : "text-foreground"}`}
    >
      {word}
    </motion.span>
  );
}
