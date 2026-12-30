"use client";

import { useEffect, useState } from "react";

/** Vrai quand on descend dans la page : les boutons flottants du téléphone s'effacent pendant la lecture. */
export function useScrollingDown() {
  const [down, setDown] = useState(true);
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 8) return;
      setDown(y > last);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return down;
}
