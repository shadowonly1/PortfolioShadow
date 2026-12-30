"use client";

import { useLayoutEffect, useRef } from "react";
import { motion } from "framer-motion";
import { EASE } from "../Reveal";
import type { PortraitBox } from "./cardScene";

/**
 * Le portrait de l'accueil, sous la scène 3D : la silhouette est détourée, l'anneau de particules
 * tourne vraiment autour de la tête et l'univers se dessine dans la vitre de la visière.
 */
export function WelcomePortrait({ alt, onPlace }: { alt: string; onPlace: (box: PortraitBox) => void }) {
  const frame = useRef<HTMLDivElement>(null);
  const place = useRef(onPlace);
  place.current = onPlace;

  useLayoutEffect(() => {
    const el = frame.current;
    if (!el) return;
    // offset* et non getBoundingClientRect : la mesure ignore l'animation d'entrée.
    const send = () => place.current({ cx: el.offsetLeft + el.offsetWidth / 2, top: el.offsetTop, width: el.offsetWidth });
    send();
    const ro = new ResizeObserver(send);
    ro.observe(el);
    if (el.offsetParent) ro.observe(el.offsetParent);
    return () => ro.disconnect();
  }, []);

  return (
    <motion.div className="absolute inset-0 z-[5]" exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
      <motion.div aria-hidden initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 2, ease: "easeOut" }} className="welcome-halo absolute inset-0" />
      <div ref={frame} className="welcome-portrait">
        <motion.img
          src="/card/portrait.webp"
          alt={alt}
          width={1400}
          height={1149}
          draggable={false}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.5, ease: EASE }}
          className="h-full w-full max-w-none origin-[50%_43%]"
        />
      </div>
    </motion.div>
  );
}
