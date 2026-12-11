"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Rangée à faire glisser au doigt (mobile) : défilement horizontal aimanté, la carte suivante dépasse
 * pour inviter au geste, et un compteur indique où l'on en est. Au-delà de `breakpoint`, on n'affiche
 * rien : le composant parent garde sa grille.
 */
export function SwipeRow({
  children,
  className,
  itemClassName = "w-[84%]",
  label,
}: {
  children: ReactNode;
  className?: string;
  itemClassName?: string;
  label?: string;
}) {
  const items = Children.toArray(children);
  const ref = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onScroll = () => {
      const first = el.firstElementChild as HTMLElement | null;
      if (!first) return;
      const step = first.offsetWidth + parseFloat(getComputedStyle(el).columnGap || "0");
      setIndex(Math.max(0, Math.min(items.length - 1, Math.round(el.scrollLeft / step))));
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [items.length]);

  return (
    <div className={cn("-mx-4", className)}>
      <ul
        ref={ref}
        aria-label={label}
        className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain scroll-px-4 px-4 pb-1"
      >
        {items.map((child, i) => (
          <li key={i} className={cn("shrink-0 snap-start", itemClassName)}>
            {child}
          </li>
        ))}
      </ul>
      {items.length > 1 && (
        <div className="mt-4 flex items-center gap-3 px-4" aria-hidden>
          <span className="font-mono text-xs tabular-nums text-muted">
            {String(index + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
          </span>
          <span className="relative h-px flex-1 bg-line/15">
            <span
              className="absolute inset-y-0 left-0 bg-foreground transition-[width] duration-300 ease-out"
              style={{ width: `${((index + 1) / items.length) * 100}%` }}
            />
          </span>
        </div>
      )}
    </div>
  );
}
