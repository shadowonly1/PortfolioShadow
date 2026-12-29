"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useReducedMotion } from "@/lib/useReducedMotion";

/**
 * Texte qui sort de l'ombre, comme sur Shadow Design : chaque mot s'allume au rythme du défilement.
 * Les mots entourés de *astérisques* s'allument en bleu glacier.
 */
export function LightText({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 50%"] });
  const words = text.split(/\s+/);

  return (
    <p ref={ref} data-nofx className={className}>
      {words.map((w, i) => (
        <Word key={i} word={w} progress={scrollYProgress} range={[i / words.length, Math.min(1, (i + 2) / words.length)]} still={still} />
      ))}
    </p>
  );
}

function Word({ word, progress, range, still }: { word: string; progress: MotionValue<number>; range: [number, number]; still: boolean }) {
  const opacity = useTransform(progress, range, [0.16, 1]);
  const lit = word.includes("*");
  return (
    <motion.span style={{ opacity: still ? 1 : opacity }} className={lit ? "text-accent-soft" : undefined}>
      {word.replace(/\*/g, "")}{" "}
    </motion.span>
  );
}
