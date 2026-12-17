"use client";

import { Children, useState, type ReactNode } from "react";

/** Sur mobile, n'affiche que les `limit` premiers éléments d'une liste, avec un bouton pour voir le reste ({n} = nombre caché). */
export function ShowMore({ children, limit, moreLabel }: { children: ReactNode; limit: number; moreLabel: string }) {
  const items = Children.toArray(children);
  const [open, setOpen] = useState(false);
  const hidden = items.length - limit;

  return (
    <>
      {items.map((child, i) => (
        <div key={i} className={!open && i >= limit ? "max-sm:hidden" : undefined}>
          {child}
        </div>
      ))}
      {hidden > 0 && !open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-full border border-line/20 py-4 font-mono text-[0.68rem] uppercase tracking-[0.18em] text-foreground transition-colors active:bg-surface sm:hidden"
        >
          {moreLabel.replace("{n}", String(hidden))}
          <span aria-hidden>+</span>
        </button>
      )}
    </>
  );
}
