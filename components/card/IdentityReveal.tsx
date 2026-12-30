"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import type { CardText } from "@/lib/card";
import { EASE } from "../Reveal";
import { ExpertiseInterface } from "./ExpertiseInterface";

/** Scène 4. Son nom, ses trois métiers, et la visière qui projette ses expertises. */
export function IdentityReveal({ t, onNext, onTick }: { t: CardText; onNext: () => void; onTick: () => void }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.06 }}
      transition={{ duration: 0.8, ease: EASE }}
      className="card-scroll absolute inset-0 z-20 overflow-y-auto overflow-x-hidden bg-background"
    >
      <div className="relative mx-auto flex min-h-full max-w-[30rem] flex-col justify-end px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[23svh] portrait:pt-[max(23svh,39.5vw)] landscape:lg:max-w-5xl landscape:lg:flex-row landscape:lg:items-center landscape:lg:gap-16 landscape:lg:pt-0">
        <motion.div
          aria-hidden
          initial={{ opacity: 0, scale: 1.12 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.6, ease: EASE }}
          className="identity-portrait pointer-events-none absolute inset-x-0 top-0 mx-auto h-[56svh] landscape:lg:inset-x-auto landscape:lg:-left-[16%] landscape:lg:h-full landscape:lg:w-[80%]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/card/visor.webp" alt="" className="h-full w-full -translate-y-[13%] object-cover object-top landscape:lg:translate-y-0 landscape:lg:object-[50%_18%]" />
        </motion.div>
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-background/90 to-transparent landscape:lg:hidden" />
        <div aria-hidden className={`holo-beam ${open !== null ? "opacity-100" : "opacity-60"}`} />

        <div className="relative landscape:lg:flex landscape:lg:w-1/2 landscape:lg:flex-col landscape:lg:justify-end landscape:lg:self-end landscape:lg:pb-16">
          <h2 tabIndex={-1} data-scene-title className="headline text-[clamp(2.7rem,14.2vw,4.6rem)] font-bold outline-none">
            <span className="line-mask">
              <span className="line-in" style={{ "--d": "0.35s" } as React.CSSProperties}>
                Elimane <span className="text-[#4f78ff]">BA</span>
              </span>
            </span>
          </h2>
          <ul className="fade-in mt-2 text-[1rem] leading-[1.38] text-foreground/85 [--d:0.7s]">
            {t.identity.roles.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </div>

        <div className="relative mt-5 landscape:lg:mt-0 landscape:lg:w-1/2">
          <ExpertiseInterface
            t={t}
            open={open}
            onOpen={(i) => {
              setOpen(i);
              onTick();
            }}
          />
          <div className="fade-in mt-4 [--d:1.5s]">
            <button type="button" onClick={onNext} className="btn btn-solid w-full">
              {t.identity.cta} <span aria-hidden>→</span>
            </button>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
