"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { motion } from "framer-motion";
import { FaBehance, FaGithub, FaInstagram, FaLinkedinIn, FaWhatsapp, FaXTwitter } from "react-icons/fa6";
import { VCARD_PATH, type CardText } from "@/lib/card";
import { profile } from "@/lib/data";
import { localePath, type Lang } from "@/lib/i18n";
import { EASE } from "../Reveal";
import { Dust } from "./Dust";
import { EBMark } from "./EBMark";
import { SoundBars } from "./SoundBars";

const socials = [
  { name: "WhatsApp", href: `https://wa.me/${profile.phone.replace(/\D/g, "")}`, Icon: FaWhatsapp },
  { name: "LinkedIn", href: profile.linkedin, Icon: FaLinkedinIn },
  { name: "Instagram", href: profile.instagram, Icon: FaInstagram },
  { name: "GitHub", href: profile.github, Icon: FaGithub },
  { name: "X", href: profile.twitter, Icon: FaXTwitter },
  { name: "Behance", href: profile.behance, Icon: FaBehance },
];

/** Accueil : les particules de la carte tournent autour du logo, la voix souhaite la bienvenue. */
export function WelcomeScreen({
  t,
  lang,
  playing,
  onVoice,
  onOrbit,
}: {
  t: CardText;
  lang: Lang;
  playing: boolean;
  onVoice: () => void;
  /** Place l'orbite 3D exactement autour du logo. */
  onOrbit: (y: number, radius: number) => void;
}) {
  const box = useRef<HTMLElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const orbit = useRef(onOrbit);
  orbit.current = onOrbit;

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const place = () => {
      const r = mark.current?.getBoundingClientRect();
      const b = el.getBoundingClientRect();
      if (r) orbit.current((r.top + r.height / 2 - b.top) / b.height, Math.min(b.width * 0.4, Math.max(120, b.height * 0.3), 270));
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(el);
    el.addEventListener("scroll", place, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", place);
    };
  }, []);

  // Le titre reçoit le focus : les lecteurs d'écran annoncent l'accueil.
  useEffect(() => {
    const id = window.setTimeout(() => title.current?.focus({ preventScroll: true }), 700);
    return () => clearTimeout(id);
  }, []);

  return (
    <motion.section
      ref={box}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5, ease: EASE }}
      className="card-scroll absolute inset-0 z-20 overflow-y-auto overflow-x-hidden"
    >
      <div className="pointer-events-none absolute inset-0 -z-10">
        <Dust count={24} />
      </div>
      <div className="mx-auto flex min-h-full max-w-[27rem] flex-col px-6 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[max(4.25rem,calc(env(safe-area-inset-top)+3.6rem))]">
        <div className="flex min-h-[9.5rem] flex-1 items-center justify-center pb-5">
          <div ref={mark}>
            <EBMark className="fade-in w-[clamp(4.6rem,22vw,6.4rem)] [--d:0.5s]" />
          </div>
        </div>

        <div className="text-center">
          <p className="fade-in text-[1.05rem] text-accent-soft [--d:0.2s]">{profile.name}</p>
          <h1 ref={title} tabIndex={-1} className="headline mt-3 text-[clamp(2.1rem,min(11vw,7.6svh),3.6rem)] outline-none">
            {t.title.map((line, i) => (
              <span key={line} className="line-mask">
                <span className="line-in" style={{ "--d": `${0.3 + i * 0.14}s` } as React.CSSProperties}>
                  {line}{" "}
                </span>
              </span>
            ))}
          </h1>
          <div className="fade-in [--d:0.8s]">
            <button type="button" onClick={onVoice} className="mt-2 inline-flex h-11 items-center gap-2.5 px-3 text-[0.95rem] text-foreground/75 transition-colors hover:text-foreground">
              <SoundBars on={playing} />
              {playing ? t.voice.stop : t.voice.play}
            </button>
          </div>
        </div>

        <div className="fade-in mt-[clamp(1rem,3.4svh,2.25rem)] [--d:1s]">
          <a href={VCARD_PATH} className="btn btn-solid w-full">
            {t.save}
          </a>
          <a href={localePath(lang, "/")} className="btn btn-line mt-3 w-full">
            {t.portfolio}
          </a>
          <ul aria-label={t.social} className="-mx-2 mt-[clamp(0.5rem,2.4svh,1.5rem)] flex justify-between">
            {socials.map(({ name, href, Icon }) => (
              <li key={name}>
                <a href={href} target="_blank" rel="noopener noreferrer" aria-label={name} className="flex size-12 items-center justify-center text-[1.25rem] text-foreground/75 transition-colors hover:text-foreground">
                  <Icon aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </motion.section>
  );
}
