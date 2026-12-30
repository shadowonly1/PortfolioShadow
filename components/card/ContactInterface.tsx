"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { FaBehance, FaGithub, FaInstagram, FaLinkedinIn, FaXTwitter } from "react-icons/fa6";
import { PORTFOLIO_LABEL, STUDIO_LABEL, studioUrl, VCARD_PATH, type CardText } from "@/lib/card";
import { profile } from "@/lib/data";
import { localePath, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { EASE } from "../Reveal";
import { Dust } from "./Dust";
import { EBMark } from "./EBMark";

const socials = [
  { name: "LinkedIn", href: profile.linkedin, Icon: FaLinkedinIn },
  { name: "GitHub", href: profile.github, Icon: FaGithub },
  { name: "Instagram", href: profile.instagram, Icon: FaInstagram },
  { name: "X", href: profile.twitter, Icon: FaXTwitter },
  { name: "Behance", href: profile.behance, Icon: FaBehance },
];

const rowClass = "group flex w-full items-center gap-4 border-t border-line/15 py-[clamp(0.6rem,1.7svh,1.2rem)] text-left";

function RowText({ n, title, hint }: { n: string; title: string; hint: string }) {
  return (
    <>
      <span aria-hidden className="w-6 shrink-0 font-mono text-[0.78rem] text-accent-soft">
        {n}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-[clamp(1.3rem,6vw,1.75rem)] font-medium leading-tight tracking-[-0.035em]">{title}</span>
        <span className="block truncate text-[0.9rem] text-muted">{hint}</span>
      </span>
    </>
  );
}

/** Scène 5. L'anneau du portail devient une orbite autour du logo ; trois destinations et le contact. */
export function ContactInterface({
  t,
  lang,
  onOrbit,
  onTick,
}: {
  t: CardText;
  lang: Lang;
  /** Position du logo, pour que l'orbite 3D tourne exactement autour. */
  onOrbit: (y: number, radius: number) => void;
  onTick: () => void;
}) {
  const [open, setOpen] = useState(false);
  const fold = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLElement>(null);
  const orbitRef = useRef(onOrbit);
  orbitRef.current = onOrbit;

  useLayoutEffect(() => {
    const place = () => {
      const r = mark.current?.getBoundingClientRect();
      const box = scroller.current?.getBoundingClientRect();
      if (!r || !box) return;
      orbitRef.current((r.top + r.height / 2 - box.top) / box.height, Math.min(box.width * 0.4, Math.max(130, box.height * 0.235), 230));
    };
    place();
    const el = scroller.current;
    const ro = new ResizeObserver(place);
    if (el) {
      ro.observe(el);
      if (el.firstElementChild) ro.observe(el.firstElementChild);
      el.addEventListener("scroll", place, { passive: true });
    }
    return () => {
      ro.disconnect();
      el?.removeEventListener("scroll", place);
    };
  }, []);

  const phone = profile.phone.replace(/[^\d+]/g, "");
  const channels = [
    { label: "WhatsApp", value: profile.phone, href: `https://wa.me/${phone.replace("+", "")}`, external: true },
    { label: t.universe.call, value: profile.phone, href: `tel:${phone}` },
    { label: t.universe.mail, value: profile.email, href: `mailto:${profile.email}` },
  ];

  return (
    <motion.section
      ref={scroller}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.9, ease: EASE }}
      className="card-scroll absolute inset-0 z-20 overflow-y-auto overflow-x-hidden"
    >
      <div className="relative mx-auto flex min-h-full max-w-[30rem] flex-col justify-end px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[max(5.4rem,calc(env(safe-area-inset-top)+4.8rem))]">
        <div className="flex flex-1 flex-col items-center justify-center pb-9">
          <div ref={mark} className="flex flex-col items-center gap-2">
            <EBMark className="w-[4.3rem]" />
            <p className="text-[0.95rem] leading-none">{profile.name}</p>
          </div>
        </div>

        <h2 tabIndex={-1} data-scene-title className="headline mb-5 text-center text-[clamp(1.75rem,8.6vw,3.1rem)] outline-none">
          {t.universe.title.map((line, i) => (
            <span key={line} className="line-mask">
              <span className="line-in" style={{ "--d": `${0.35 + i * 0.12}s` } as React.CSSProperties}>
                {line}{" "}
              </span>
            </span>
          ))}
        </h2>

        <div className="fade-in [--d:0.8s]">
          <a href={localePath(lang, "/")} className={rowClass}>
            <RowText n="01" title={t.universe.portfolio} hint={PORTFOLIO_LABEL} />
            <span aria-hidden className="text-xl text-accent-soft transition-transform duration-500 group-hover:translate-x-1">→</span>
          </a>
          <a href={studioUrl(lang)} className={rowClass}>
            <RowText n="02" title={t.universe.studio} hint={STUDIO_LABEL} />
            <span aria-hidden className="text-xl text-accent-soft transition-transform duration-500 group-hover:translate-x-1">→</span>
          </a>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="card-contact"
            onClick={() => {
              setOpen(!open);
              onTick();
              // Les coordonnées s'ouvrent sous le doigt : on les amène entièrement à l'écran.
              if (!open) window.setTimeout(() => fold.current?.scrollIntoView({ block: "center", behavior: "smooth" }), 380);
            }}
            className={rowClass}
          >
            <RowText n="03" title={t.universe.contact} hint={t.universe.contactHint} />
            <span aria-hidden className={cn("holo-plus", open && "holo-plus-on")} />
          </button>
          <div ref={fold} id="card-contact" className={cn("fold", open && "fold-on")}>
            <div className="overflow-hidden">
              <ul className="pb-4 pl-10">
                {channels.map((c) => (
                  <li key={c.label}>
                    <a
                      href={c.href}
                      {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="flex min-h-[2.75rem] items-center justify-between gap-4 text-[1rem]"
                    >
                      <span className="text-foreground/75">{c.label}</span>
                      <span className="truncate text-accent-soft">{c.value}</span>
                    </a>
                  </li>
                ))}
                <li className="flex min-h-[2.25rem] items-center text-[0.95rem] text-muted">{t.universe.location}</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="fade-in border-t border-line/15 pt-4 [--d:1s]">
          <a href={VCARD_PATH} className="btn btn-solid w-full">
            {t.universe.save}
          </a>
          <ul aria-label={t.universe.social} className="mt-2 flex justify-between">
            {socials.map(({ name, href, Icon }) => (
              <li key={name}>
                <a href={href} target="_blank" rel="noopener noreferrer" aria-label={name} className="flex size-12 items-center justify-center text-[1.15rem] text-foreground/70 transition-colors hover:text-foreground">
                  <Icon aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="pointer-events-none absolute inset-0 -z-10">
        <Dust count={22} />
      </div>
    </motion.section>
  );
}
