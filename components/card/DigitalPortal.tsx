"use client";

import { motion } from "framer-motion";
import type { CardText } from "@/lib/card";
import { Dust } from "./Dust";
import { EBMark } from "./EBMark";

/** Scène 1. Noir, une impulsion bleue, le monogramme. Tout l'écran est le bouton d'entrée. */
export function DigitalPortal({ t, leaving, onEnter }: { t: CardText; leaving: boolean; onEnter: () => void }) {
  return (
    <motion.section
      className="absolute inset-0 z-20"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Dust burst={leaving} />
      <button
        type="button"
        onClick={onEnter}
        disabled={leaving}
        className="absolute inset-0 flex w-full flex-col items-center justify-between text-center focus-visible:outline-offset-[-8px]"
      >
        <span aria-hidden className="h-[clamp(3rem,14svh,6rem)]" />
        <span className={`flex flex-col items-center transition-[transform,opacity] duration-700 ease-editorial ${leaving ? "scale-[1.35] opacity-0" : ""}`}>
          <span className="relative flex w-[min(38vw,11rem,40svh)] items-center justify-center">
            <span aria-hidden className="gate-pulse" />
            <span aria-hidden className="gate-pulse [animation-delay:1.9s]" />
            <EBMark className="fade-in relative w-full [--d:0.7s]" />
          </span>
          <h1 className="headline mt-[clamp(1.25rem,8.4svh,3.5rem)] text-[clamp(1.5rem,min(10.4vw,9svh),4.6rem)]">
            {t.gate.title.map((line, i) => (
              <span key={line} className="line-mask">
                <span className="line-in" style={{ "--d": `${1.25 + i * 0.13}s` } as React.CSSProperties}>
                  {line}{" "}
                </span>
              </span>
            ))}
          </h1>
        </span>
        <span
          className={`fade-in flex flex-col items-center gap-4 pb-[max(clamp(1rem,6svh,2.5rem),calc(env(safe-area-inset-bottom)+1rem))] [--d:2.1s] ${leaving ? "invisible" : ""}`}
        >
          <span className="text-[1.05rem] text-foreground">{t.gate.enter}</span>
          <span aria-hidden className="visor-line" />
        </span>
      </button>
    </motion.section>
  );
}
