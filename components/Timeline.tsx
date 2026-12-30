"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useReducedMotion } from "@/lib/useReducedMotion";

export type TimelineItem = {
  year: string;
  period: string;
  title: string;
  role: string;
  text?: string;
  current?: boolean;
  also?: { label: string; names: string[] };
};

/** Frise verticale : un filet bleu descend avec la lecture et chaque année s'allume à son passage. */
export function Timeline({ items }: { items: TimelineItem[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 60%", "end 60%"] });

  return (
    <ol ref={ref} className="relative mt-10 sm:mt-24 lg:mt-32">
      <span aria-hidden className="absolute bottom-0 left-0 top-0 w-px bg-line/15 lg:left-[41.666%]" />
      <motion.span aria-hidden style={{ scaleY: scrollYProgress }} className="absolute bottom-0 left-0 top-0 w-px origin-top bg-accent lg:left-[41.666%]" />
      {items.map((it) => (
        <Episode key={it.title} it={it} />
      ))}
    </ol>
  );
}

function Episode({ it }: { it: TimelineItem }) {
  const ref = useRef<HTMLLIElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "start 45%"] });
  const opacity = useTransform(scrollYProgress, [0, 1], [0.14, 1]);
  const x = useTransform(scrollYProgress, [0, 1], ["-6%", "0%"]);

  return (
    <li ref={ref} data-nofx className="grid gap-5 pb-14 pl-6 sm:pb-20 last:pb-0 sm:pl-10 lg:grid-cols-12 lg:gap-8 lg:pb-32 lg:pl-0">
      <motion.p
        aria-hidden
        style={still ? { opacity: 1, x: 0 } : { opacity, x }}
        className="text-[clamp(4.6rem,24vw,8rem)] font-medium leading-[0.78] tracking-[-0.075em] tabular-nums lg:col-span-5 lg:text-[clamp(8rem,13.5vw,14rem)]"
      >
        {it.year}
      </motion.p>
      <motion.div style={{ opacity: still ? 1 : opacity }} className="lg:col-span-7 lg:pl-12 lg:pt-1">
        <p className="kicker flex items-center gap-3 text-accent-soft">
          {it.period}
          {it.current && <span aria-hidden className="size-1.5 rounded-full bg-accent motion-safe:animate-pulse-glow" />}
        </p>
        <h3 className="mt-4 text-[clamp(1.8rem,4vw,3.6rem)] font-medium leading-[1.02] tracking-[-0.045em]">{it.title}</h3>
        <p className="mt-3 text-lg text-foreground/80">{it.role}</p>
        {it.text && <p className="mt-4 max-w-xl leading-relaxed text-muted">{it.text}</p>}
        {it.also && it.also.names.length > 0 && (
          <p className="mt-4 max-w-xl leading-relaxed text-muted">
            {it.also.label} : <span className="text-foreground/80">{it.also.names.join(", ")}</span>
          </p>
        )}
      </motion.div>
    </li>
  );
}
