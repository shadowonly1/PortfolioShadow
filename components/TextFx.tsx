"use client";

import { useEffect } from "react";

/**
 * Animations de texte sur tout le site, sans toucher aux composants :
 * - titres de cartes, paragraphes, libellés, listes : apparition douce (montée + flou qui se dissipe),
 *   décalée entre éléments voisins ;
 * - chiffres clés : compteur qui monte jusqu'à la valeur.
 * Les titres principaux (h1/h2) ont déjà leur révélation ligne par ligne (RevealText).
 */
const SELECTOR = [
  "main h3",
  "main p",
  "main dt",
  "main li > a",
  "main .kicker",
  "main .label",
  "footer a",
  "footer span",
  "footer p:not([aria-hidden])",
].join(",");

const SKIP = "h1, h2, [aria-hidden='true'], .sr-only, header, nav, form, dialog, [role='dialog'], [data-nofx]";

export function TextFx() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const nodes = Array.from(document.querySelectorAll<HTMLElement>(SELECTOR)).filter(
      (el) => !el.closest(SKIP) && !el.closest("[data-fx-done]") && el.textContent?.trim()
    );

    const reveal = (el: HTMLElement) => {
      el.classList.add("fx-in");
      const done = (ev: TransitionEvent) => {
        if (ev.target !== el || ev.propertyName !== "filter") return;
        el.classList.remove("fx", "fx-in");
        el.removeEventListener("transitionend", done);
      };
      el.addEventListener("transitionend", done);
    };

    const io = new IntersectionObserver(
      (entries) => {
        // Décalage entre éléments qui entrent en même temps.
        let i = 0;
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          el.style.setProperty("--fx-d", `${Math.min(i, 8) * 70}ms`);
          i++;
          reveal(el);
          io.unobserve(el);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.1 }
    );

    for (const el of nodes) {
      el.classList.add("fx");
      io.observe(el);
    }

    // Compteurs des chiffres clés (« 6+ », « 19 », « 22+ », « 01 »).
    const counters = Array.from(document.querySelectorAll<HTMLElement>("dd.text-glow"));
    const co = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          co.unobserve(el);
          const raw = el.textContent ?? "";
          const m = raw.match(/^(\d+)(.*)$/);
          if (!m) continue;
          const target = parseInt(m[1], 10);
          const pad = m[1].length;
          const suffix = m[2];
          const t0 = performance.now();
          const tick = (now: number) => {
            const p = Math.min((now - t0) / 1400, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = String(Math.round(target * eased)).padStart(pad, "0") + suffix;
            if (p < 1) requestAnimationFrame(tick);
            else el.textContent = raw;
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.6 }
    );
    counters.forEach((c) => co.observe(c));

    return () => {
      io.disconnect();
      co.disconnect();
      nodes.forEach((n) => n.classList.remove("fx", "fx-in"));
    };
  }, []);

  return null;
}
