"use client";

import { useEffect, useRef, useState } from "react";
import { Briefcase, Mail, Newspaper, Route, User, type LucideIcon } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { profile } from "@/lib/data";
import { getDictionary } from "@/lib/dictionary";
import { localePath, type Lang } from "@/lib/i18n";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { cn } from "@/lib/utils";
import { EASE, Plus } from "./Reveal";
import { LangSwitch } from "./LangSwitch";

const sectionIds = ["about", "work", "experience", "articles", "contact"] as const;
const icons: Record<(typeof sectionIds)[number], LucideIcon> = {
  work: Briefcase,
  about: User,
  experience: Route,
  articles: Newspaper,
  contact: Mail,
};

/**
 * @param home true sur l'accueil (ancres locales), false sur les sous-pages.
 */
export function Header({ lang, home = false }: { lang: Lang; home?: boolean }) {
  const t = getDictionary(lang);
  const links = sectionIds.map((id) => ({ id, label: t.nav[id] }));
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<string | null>(null);
  const prefersReduced = useReducedMotion();
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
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

      <header data-theme="ink" className="pointer-events-none fixed inset-x-0 top-0 z-50">
        <div className="section-padding mx-auto flex h-[var(--header-h)] max-w-content items-center justify-between gap-3 md:justify-center">
          {/* Barre flottante : monogramme, sections, langue */}
          <nav
            aria-label={t.header.mainNav}
            className={cn(
              "pointer-events-auto relative z-[70] flex items-center gap-1 rounded-xl border border-white/10 bg-[#111]/80 p-1 shadow-[0_10px_40px_-12px_rgba(0,0,0,0.6)] backdrop-blur-xl transition-transform duration-500 ease-editorial",
              scrolled && "md:scale-[0.98]"
            )}
          >
            <Link
              href={home ? "#top" : localePath(lang, "/")}
              onClick={() => setOpen(false)}
              aria-label={profile.name}
              className="flex h-8 items-center gap-2 rounded-lg bg-[#f2f2f0] px-2 font-display text-[0.8rem] font-semibold tracking-tight text-[#0a0a0a]"
            >
              EB
            </Link>
            <span className="px-2 font-mono text-[0.62rem] uppercase tracking-[0.18em] text-white/80 md:hidden">{profile.name}</span>
            <ul className="hidden items-center gap-1 md:flex">
              {links.map((link) => {
                const Icon = icons[link.id];
                const on = current === link.id;
                return (
                  <li key={link.id}>
                    <a
                      href={href(link.id)}
                      aria-current={on ? "true" : undefined}
                      className={cn(
                        "flex h-8 items-center gap-1.5 rounded-lg px-3 font-mono text-[0.62rem] uppercase tracking-[0.16em] transition-colors duration-300",
                        on
                          ? "bg-[#f2f2f0] text-[#0a0a0a]"
                          : link.id === "contact"
                            ? "bg-white/10 text-white hover:bg-white/15"
                            : "text-white/55 hover:text-white"
                      )}
                    >
                      <Icon aria-hidden className="size-3" strokeWidth={1.6} />
                      {link.label}
                    </a>
                  </li>
                );
              })}
              <li className="ml-1 border-l border-white/10 pl-1">
                <LangSwitch lang={lang} className="h-8 rounded-lg border-0 px-2.5 text-[0.62rem] tracking-[0.16em] text-white" />
              </li>
            </ul>
          </nav>

          <div className="pointer-events-auto flex items-center gap-1 rounded-xl border border-white/10 bg-[#111]/80 p-1 backdrop-blur-xl md:hidden">
            <LangSwitch lang={lang} className="h-8 rounded-lg border-0 px-2.5 text-[0.62rem] tracking-[0.16em] text-white" />
            <button
              ref={toggleRef}
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="relative z-[70] flex h-8 items-center gap-2.5 rounded-lg bg-[#f2f2f0] px-3 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-[#0a0a0a]"
            >
              <span>{open ? t.header.close : t.header.menu}</span>
              <span aria-hidden className="relative block h-2 w-3.5">
                <span
                  className={cn(
                    "absolute left-0 top-0 h-px w-full bg-current transition-transform duration-500 ease-editorial",
                    open && "translate-y-1 rotate-45"
                  )}
                />
                <span
                  className={cn(
                    "absolute bottom-0 left-0 h-px w-full bg-current transition-transform duration-500 ease-editorial",
                    open && "-translate-y-1 -rotate-45"
                  )}
                />
              </span>
            </button>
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
            className="fixed inset-0 z-[60] flex flex-col bg-background md:hidden"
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
                      className="flex items-baseline justify-between py-4"
                      initial={prefersReduced ? false : { y: "100%" }}
                      animate={{ y: "0%" }}
                      transition={{ duration: 0.9, ease: EASE, delay: 0.25 + i * 0.07 }}
                    >
                      <span className="font-display text-[clamp(2.5rem,12vw,4rem)] font-light leading-[1.1] tracking-[-0.045em] text-foreground">{link.label}</span>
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
