"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { profile } from "@/lib/data";
import { getDictionary } from "@/lib/dictionary";
import { localePath, type Lang } from "@/lib/i18n";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { cn } from "@/lib/utils";
import { EASE, Plus } from "./Reveal";
import { LangSwitch } from "./LangSwitch";

const sectionIds = ["about", "work", "services", "experience", "articles", "contact"] as const;

/**
 * @param home true sur l'accueil (ancres locales), false sur les sous-pages.
 */
export function Header({ lang, home = false }: { lang: Lang; home?: boolean }) {
  const t = getDictionary(lang);
  const links = sectionIds.map((id) => ({ id, label: t.nav[id] }));
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const barRef = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<string | null>(null);
  const prefersReduced = useReducedMotion();
  const toggleRef = useRef<HTMLButtonElement>(null);

  // La barre s'efface quand on descend, revient dès qu'on remonte, et son filet mesure la lecture.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > window.innerHeight * 0.5);
        last = y;
      }
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (barRef.current) barRef.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Section à l'écran : son onglet s'allume dans la barre.
  useEffect(() => {
    if (!home) return;
    const targets = sectionIds.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => Boolean(el));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setCurrent(e.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [home]);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // « Articles » est une page à part ; les autres liens sont des ancres de l'accueil.
  const href = (id: string) =>
    id === "articles" ? localePath(lang, "/articles") : home ? `#${id}` : localePath(lang, `/#${id}`);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:bg-accent focus:px-4 focus:py-2 focus:text-accent-ink"
      >
        {t.skip}
      </a>

      <header data-theme="ink" className="pointer-events-none fixed inset-x-0 top-0 z-[70]">
        {/* Filet de lecture : toujours visible, même quand la barre s'efface */}
        <span ref={barRef} aria-hidden className="absolute inset-x-0 top-0 z-10 h-px origin-left scale-x-0 bg-accent" />
        <div
          className={cn(
            "relative transition-[transform,opacity] duration-700 ease-editorial focus-within:translate-y-0 focus-within:opacity-100",
            hidden && !open && "-translate-y-full opacity-0"
          )}
        >
          {/* Pas de panneau flottant : la barre se fond dans l'ombre du haut de l'image. */}
          <div aria-hidden className="absolute inset-x-0 top-0 h-[calc(var(--header-h)*1.7)] bg-gradient-to-b from-background/95 via-background/60 to-transparent" />
          <div aria-hidden className={cn("absolute inset-x-0 top-0 h-[var(--header-h)] border-b bg-background transition-opacity duration-300 lg:hidden", scrolled && !open ? "opacity-100" : "opacity-0")} />
          <div className="section-padding relative mx-auto flex h-[var(--header-h)] max-w-content items-center justify-between gap-6">
            <Link
              href={home ? "#top" : localePath(lang, "/")}
              onClick={() => setOpen(false)}
              className="pointer-events-auto whitespace-nowrap text-[1.05rem] font-semibold uppercase tracking-[-0.03em] text-foreground"
            >
              {profile.name}
            </Link>

            <nav aria-label={t.header.mainNav} className="pointer-events-auto hidden lg:block">
              <ul className="flex items-center gap-8">
                {links.map((link) => {
                  const on = current === link.id;
                  return (
                    <li key={link.id}>
                      <a
                        href={href(link.id)}
                        aria-current={on ? "true" : undefined}
                        className={cn(
                          "relative block py-3 font-mono text-[0.68rem] uppercase tracking-[0.16em] transition-colors duration-300",
                          on ? "text-foreground" : "text-foreground/60 hover:text-foreground"
                        )}
                      >
                        {link.label}
                        <span
                          aria-hidden
                          className={cn("absolute inset-x-0 bottom-1.5 h-px origin-left bg-accent-soft transition-transform duration-700 ease-editorial", on ? "scale-x-100" : "scale-x-0")}
                        />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="pointer-events-auto flex items-center gap-5">
              <LangSwitch lang={lang} className="h-11 border-0 px-0 text-[0.68rem] tracking-[0.14em]" />
              <button
                ref={toggleRef}
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-controls="mobile-menu"
                className="flex h-11 items-center gap-3 font-mono text-[0.68rem] uppercase tracking-[0.16em] text-foreground lg:hidden"
              >
                <span>{open ? t.header.close : t.header.menu}</span>
                <span aria-hidden className="relative block h-2 w-5">
                  <span className={cn("absolute left-0 top-0 h-px w-full bg-current transition-transform duration-500 ease-editorial", open && "translate-y-1 rotate-45")} />
                  <span className={cn("absolute bottom-0 left-0 h-px w-full bg-current transition-transform duration-500 ease-editorial", open && "-translate-y-[3px] -rotate-45")} />
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            data-theme="ink"
            role="dialog"
            aria-modal="true"
            aria-label={t.header.menu}
            className="fixed inset-0 z-[65] flex flex-col overflow-y-auto bg-background lg:hidden"
            initial={prefersReduced ? { opacity: 0 } : { clipPath: "inset(0% 0% 100% 0%)" }}
            animate={prefersReduced ? { opacity: 1 } : { clipPath: "inset(0% 0% 0% 0%)" }}
            exit={prefersReduced ? { opacity: 0 } : { clipPath: "inset(0% 0% 100% 0%)" }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <nav aria-label={t.header.mobileNav} className="section-padding flex flex-1 flex-col justify-center pt-[var(--header-h)]">
              <ul className="border-t">
                {links.map((link, i) => (
                  <li key={link.id} className="overflow-hidden border-b">
                    <motion.a
                      href={href(link.id)}
                      onClick={() => setOpen(false)}
                      className="flex items-baseline justify-between py-3"
                      initial={prefersReduced ? false : { y: "100%" }}
                      animate={{ y: "0%" }}
                      transition={{ duration: 0.9, ease: EASE, delay: 0.25 + i * 0.07 }}
                    >
                      <span className="font-display text-[clamp(2rem,10vw,3.6rem)] font-medium uppercase leading-[1.1] tracking-[-0.045em] text-foreground">{link.label}</span>
                      <span className="label">0{i + 1}</span>
                    </motion.a>
                  </li>
                ))}
              </ul>
            </nav>

            <motion.div
              className="section-padding flex items-end justify-between gap-4 pb-8 pt-6"
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.6 }}
            >
              <div className="flex flex-col gap-1">
                <span className="label">{profile.location}</span>
                <a href={`mailto:${profile.email}`} className="text-sm text-foreground">
                  {profile.email}
                </a>
              </div>
              <span className="label flex items-center gap-2 text-foreground">
                {t.header.available} <Plus />
              </span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
