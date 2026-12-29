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
 * Ouverture. Le film occupe tout l'écran, Elimane à droite, le titre à gauche dans l'ombre.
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
    <section ref={ref} id="top" aria-label={t.aria} data-theme="dark" data-nofx className="relative h-[190svh] bg-background text-foreground motion-reduce:h-[100svh]">
      <div className="sticky top-0 h-[100svh] min-h-[34rem] overflow-hidden">
        <motion.div style={{ scale: still ? 1 : scale }} className="absolute inset-0 origin-[55%_24%] will-change-transform landscape:origin-[68%_26%]">
          <Film name="film1" priority />
        </motion.div>

        {/* Ombres de cadrage : le texte repose sur du noir, jamais sur le visage. */}
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgb(var(--background))_4%,rgb(var(--background)/0.88)_38%,transparent_66%)] landscape:bg-[linear-gradient(to_top,rgb(var(--background))_0%,transparent_38%),linear-gradient(to_right,rgb(var(--background)/0.8),transparent_58%)]" />
        <div aria-hidden className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-background/80 to-transparent" />
        <motion.div aria-hidden style={still ? { opacity: 0 } : { opacity: light }} className="absolute inset-0 bg-[radial-gradient(circle_at_55%_24%,rgb(var(--accent-soft)),rgb(var(--accent)/0.75)_22%,transparent_62%)] landscape:bg-[radial-gradient(circle_at_68%_26%,rgb(var(--accent-soft)),rgb(var(--accent)/0.75)_22%,transparent_62%)]" />
        <motion.div aria-hidden style={still ? { opacity: 0 } : { opacity: dark }} className="absolute inset-0 bg-background" />

        <motion.div style={still ? { y: 0, opacity: 1 } : { y: textY, opacity: textOpacity }} className="absolute inset-0">
          <div aria-hidden className="viewfinder absolute inset-x-4 bottom-4 top-[var(--header-h)] hidden sm:inset-x-8 sm:bottom-8 md:block" />
          <Container className="flex h-full flex-col justify-end pb-8 sm:pb-20 md:pb-[clamp(3.5rem,9svh,6rem)]">
            <div className="grid items-end gap-7 md:px-6 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <p className="fade-in flex flex-wrap items-baseline gap-x-4 gap-y-1 [--d:0.5s]">
                  <span className="text-lg font-medium tracking-[-0.02em] sm:text-xl">{profile.name}</span>
                  <span className="kicker text-accent-soft lg:hidden">{t.roles[0]}</span>
                </p>
                <h1 className="headline mt-4 text-[clamp(2.3rem,11.2vw,4.4rem)] md:text-[clamp(3.4rem,min(6.7vw,13svh),8rem)]">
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
              </div>

              <div className="fade-in flex flex-col gap-6 [--d:1.2s] lg:col-span-4 lg:pb-2">
                <ul className="hidden flex-col gap-2 border-l border-accent pl-4 lg:flex">
                  {t.roles.map((r) => (
                    <li key={r} className="kicker text-foreground">
                      {r}
                    </li>
                  ))}
                </ul>
                <p className="max-w-sm text-[0.98rem] leading-relaxed text-foreground/80">{t.pitch}</p>
                <div className="flex flex-wrap gap-3">
                  <a href="#work" className="btn btn-solid max-sm:flex-1">
                    {t.cta} <span aria-hidden>→</span>
                  </a>
                  <a href="#contact" className="btn btn-line max-sm:flex-1">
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
