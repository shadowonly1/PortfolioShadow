"use client";

import { useRef } from "react";
import type { CardText } from "@/lib/card";
import { cn } from "@/lib/utils";

/**
 * Cinq lames de lumière projetées par la visière. On en touche une : elle avance, s'ouvre et décrit
 * l'expertise ; les autres reculent. Clavier : ce sont de vrais boutons.
 */
export function ExpertiseInterface({
  t,
  open,
  onOpen,
}: {
  t: CardText;
  open: number | null;
  onOpen: (i: number | null) => void;
}) {
  const root = useRef<HTMLUListElement>(null);
  // L'ensemble s'incline légèrement vers le doigt ou la souris.
  const tilt = (e: React.PointerEvent) => {
    const el = root.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 7}deg`);
    el.style.setProperty("--rx", `${((e.clientY - r.top) / r.height - 0.5) * -5}deg`);
  };

  return (
    <ul
      ref={root}
      aria-label={t.identity.list}
      onPointerMove={tilt}
      onPointerDown={tilt}
      onPointerLeave={() => {
        root.current?.style.setProperty("--ry", "0deg");
        root.current?.style.setProperty("--rx", "0deg");
      }}
      className="holo-stack"
    >
      {t.expertise.map((x, i) => {
        const on = open === i;
        return (
          <li key={x.title} className={cn("holo", on && "holo-on", open !== null && !on && "holo-back")} style={{ "--i": i } as React.CSSProperties}>
            <button
              type="button"
              aria-expanded={on}
              aria-controls={`holo-${i}`}
              onClick={() => onOpen(on ? null : i)}
              className="flex min-h-[2.75rem] w-full items-center justify-between gap-4 px-4 text-left focus-visible:outline-offset-[-3px]"
            >
              <span className="font-display text-[1.06rem] font-medium tracking-[-0.02em]">{x.title}</span>
              <span aria-hidden className="holo-plus" />
            </button>
            <div id={`holo-${i}`} className="holo-body" {...(on ? {} : { "aria-hidden": true })}>
              <div className="overflow-hidden">
                <p className="px-4 text-[0.95rem] leading-snug text-foreground/85">{x.text}</p>
                <p className="px-4 pb-3.5 pt-1.5 font-mono text-[0.75rem] text-accent-soft">{x.stack}</p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
