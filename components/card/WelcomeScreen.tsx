"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { FaBehance, FaGithub, FaInstagram, FaLinkedinIn, FaWhatsapp, FaXTwitter } from "react-icons/fa6";
import { VCARD_PATH, type CardText } from "@/lib/card";
import { profile } from "@/lib/data";
import { localePath, type Lang } from "@/lib/i18n";
import { EASE } from "../Reveal";

const socials = [
  { name: "WhatsApp", href: `https://wa.me/${profile.phone.replace(/\D/g, "")}`, Icon: FaWhatsapp },
  { name: "LinkedIn", href: profile.linkedin, Icon: FaLinkedinIn },
  { name: "Instagram", href: profile.instagram, Icon: FaInstagram },
  { name: "GitHub", href: profile.github, Icon: FaGithub },
  { name: "X", href: profile.twitter, Icon: FaXTwitter },
  { name: "Behance", href: profile.behance, Icon: FaBehance },
];

/** Accueil : le titre et les actions, posés sous le portrait (voir WelcomePortrait). */
export function WelcomeScreen({ t, lang }: { t: CardText; lang: Lang }) {
  const title = useRef<HTMLHeadingElement>(null);

  // Le titre reçoit le focus : les lecteurs d'écran annoncent l'accueil.
  useEffect(() => {
    const id = window.setTimeout(() => title.current?.focus({ preventScroll: true }), 700);
    return () => clearTimeout(id);
  }, []);

  return (
    <motion.section exit={{ opacity: 0 }} transition={{ duration: 0.5, ease: EASE }} className="card-scroll absolute inset-0 z-20 overflow-y-auto overflow-x-hidden">
      <div className="mx-auto flex min-h-full max-w-[27rem] flex-col justify-end px-6 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-[38svh]">
        <h1 ref={title} tabIndex={-1} className="text-center outline-none">
          <span className="fade-in block text-[clamp(1.15rem,5.4vw,1.5rem)] font-medium tracking-[-0.02em] [--d:0.7s]">{t.greeting} </span>
          <span
            // « UNIVERSE. » a deux signes de plus que « UNIVERS » : chaque langue remplit la largeur sans déborder.
            className={`headline mt-1 block ${lang === "en" ? "text-[clamp(2.4rem,min(18.8vw,11.6svh),5.2rem)]" : "text-[clamp(2.6rem,min(21.6vw,13svh),6rem)]"} font-bold !leading-[0.9] !tracking-[-0.055em]`}
          >
            {t.title.map((line, i) => (
              <span key={line} className="line-mask">
                <span className="line-in welcome-type" style={{ "--d": `${0.85 + i * 0.16}s` } as React.CSSProperties}>
                  {line}{" "}
                </span>
              </span>
            ))}
          </span>
        </h1>

        <div className="fade-in mt-[clamp(0.8rem,2.4svh,1.75rem)] [--d:1.35s]">
          <a href={VCARD_PATH} className="btn btn-solid welcome-save w-full">
            {t.save}
          </a>
          <a href={localePath(lang, "/")} className="btn btn-line mt-2.5 w-full bg-background/40">
            {t.portfolio}
          </a>
          <ul aria-label={t.social} className="-mx-2 mt-[clamp(0.25rem,1.6svh,1rem)] flex justify-between">
            {socials.map(({ name, href, Icon }) => (
              <li key={name}>
                <a href={href} target="_blank" rel="noopener noreferrer" aria-label={name} className="flex size-12 items-center justify-center text-[1.25rem] text-foreground/80 transition-colors hover:text-foreground">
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
