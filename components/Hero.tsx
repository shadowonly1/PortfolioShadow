"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { getContent } from "@/lib/content";
import { getDictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { Container } from "./Container";
import { Film } from "./Film";

/**
 * Ouverture. Le film est cadré au centre : en paysage on le décale vers la droite pour laisser
 * toute la colonne de gauche au texte, qui ne passe jamais sur le visage.
 * Au défilement, la caméra plonge vers la visière du casque : l'image grossit, la lumière bleue
 * envahit le cadre puis s'éteint sur le noir, et le chapitre suivant commence « à l'intérieur ».
 */
export function Hero({ lang }: { lang: Lang }) {
  const t = getDictionary(lang).hero;
  const { profile } = getContent(lang);
  const ref = useRef<HTMLElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });

  const scale = useTransform(p, [0, 1], [1, 2.6]);
  const textY = useTransform(p, [0, 0.55], ["0%", "-18%"]);
  const textOpacity = useTransform(p, [0, 0.45], [1, 0]);
  const light = useTransform(p, [0.25, 0.7, 1], [0, 0.85, 0]);
  const dark = useTransform(p, [0.6, 1], [0, 1]);

  return (
    <section ref={ref} id="top" aria-label={t.aria} data-theme="dark" data-nofx className="relative h-[100svh] min-h-[34rem] bg-background lg:h-[190svh] text-foreground motion-reduce:h-[100svh]">
      <div className="sticky top-0 h-[100svh] min-h-[34rem] overflow-hidden">
        <motion.div style={{ scale: still ? 1 : scale }} className="absolute inset-0 origin-[50%_33%] max-lg:!transform-none lg:will-change-transform landscape:origin-[68%_38%]">
          <div className="absolute inset-0 portrait:-translate-y-[4%] landscape:translate-x-[18%]">
            <Film name="film1" priority />
          </div>
        </motion.div>

        {/* Lumière bleue rasante sur le bord droit, puis ombres de cadrage sous le texte. */}
        <div aria-hidden className="absolute inset-0 hidden bg-[radial-gradient(48%_95%_at_108%_50%,rgb(var(--accent)/0.24),rgb(var(--accent)/0.07)_55%,transparent)] landscape:block" />
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgb(var(--background))_24%,rgb(var(--background)/0.75)_40%,transparent_56%)] landscape:bg-[linear-gradient(to_right,rgb(var(--background))_18%,rgb(var(--background)/0.75)_38%,transparent_54%),linear-gradient(to_top,rgb(var(--background)),transparent_22%)]" />
        <motion.div aria-hidden style={still ? { opacity: 0 } : { opacity: light }} className="max-lg:hidden absolute inset-0 bg-[radial-gradient(circle_at_50%_33%,rgb(var(--accent-soft)),rgb(var(--accent)/0.75)_22%,transparent_62%)] landscape:bg-[radial-gradient(circle_at_68%_38%,rgb(var(--accent-soft)),rgb(var(--accent)/0.75)_22%,transparent_62%)]" />
        <motion.div aria-hidden style={still ? { opacity: 0 } : { opacity: dark }} className="max-lg:hidden absolute inset-0 bg-background" />

        <motion.div style={still ? { y: 0, opacity: 1 } : { y: textY, opacity: textOpacity }} className="absolute inset-0 max-lg:!transform-none max-lg:!opacity-100">
          <div aria-hidden className="viewfinder absolute inset-x-4 bottom-4 top-[var(--header-h)] hidden sm:inset-x-8 sm:bottom-8 md:block" />
          <Container className="flex h-full flex-col justify-end pb-8 sm:pb-20 md:pb-[clamp(3.5rem,9svh,6rem)]">
            <div className="md:px-6 landscape:max-w-[46rem] landscape:lg:max-w-[52vw]">
              <p className="fade-in kicker text-accent-soft max-lg:landscape:max-w-[20rem] [--d:0.5s]">
                {profile.name} — {t.role}
              </p>
              <h1 className="headline mt-5 text-[clamp(2.6rem,13.2vw,5.4rem)] md:text-[clamp(2.8rem,min(6.6vw,14svh),7.4rem)]">
                <span className="sr-only">
                  {profile.name}, {t.h1}.{" "}
                </span>
                {t.lines.map((line, i) => (
                  <span key={line} className="line-mask">
                    <span className="line-in" style={{ "--d": `${0.55 + i * 0.12}s` } as React.CSSProperties}>
                      {line}{" "}
                    </span>
                  </span>
                ))}
              </h1>
              <div className="fade-in mt-6 [--d:1.2s] sm:mt-[clamp(1rem,3.4svh,2rem)]">
                <p className="max-w-lg text-[0.98rem] leading-relaxed text-foreground/80 sm:text-[1.05rem]">{t.pitch}</p>
                <div className="mt-6 flex gap-3 sm:mt-[clamp(1rem,3.4svh,2rem)]">
                  <a href="#work" className="btn btn-solid max-sm:flex-1 max-sm:gap-2 max-sm:px-2 max-sm:tracking-[0.08em]">
                    {t.cta} <span aria-hidden>→</span>
                  </a>
                  <a href="#contact" className="btn btn-line max-sm:flex-1 max-sm:px-2 max-sm:tracking-[0.08em]">
                    {t.cta2}
                  </a>
                </div>
              </div>
            </div>
          </Container>
        </motion.div>
      </div>
    </section>
  );
}
