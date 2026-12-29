"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Schema, type CraftId } from "./Schema";

type Craft = { id: string; name: string; text: string; tools: string[] };

/**
 * Cinq piliers côte à côte, comme une façade : celui qu'on survole, touche ou atteint au clavier
 * s'élargit et dessine son schéma. Sur téléphone, les piliers deviennent des étages, tous ouverts.
 */
export function CraftPanels({ crafts, open }: { crafts: Craft[]; open: string }) {
  const [active, setActive] = useState(0);
  const [seen, setSeen] = useState(false);
  const ref = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <ul ref={ref} data-nofx className="flex flex-col border-t lg:h-[min(76svh,44rem)] lg:flex-row lg:border-b lg:border-l">
      {crafts.map((c, i) => {
        const on = active === i;
        return (
          <li
            key={c.id}
            onMouseEnter={() => setActive(i)}
            className={cn(
              "relative min-w-0 overflow-hidden border-b transition-[flex-grow,background-color] duration-1000 ease-editorial lg:basis-0 lg:border-b-0 lg:border-r",
              on ? "lg:grow-[5.5] lg:bg-surface" : "lg:grow"
            )}
          >
            {/* Pilier fermé (grand écran) */}
            <button
              type="button"
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
              aria-expanded={on}
              aria-label={`${open} ${c.name}`}
              className={cn("absolute inset-0 z-10 hidden flex-col items-center justify-between py-7 transition-opacity duration-500 lg:flex", on ? "pointer-events-none opacity-0" : "opacity-100 delay-300")}
            >
              <span className="font-mono text-[0.68rem] tabular-nums text-muted">0{i + 1}</span>
              <span className="whitespace-nowrap text-[clamp(1.2rem,1.8vw,1.7rem)] font-medium tracking-[-0.03em] text-foreground/75 [transform:rotate(180deg)] [writing-mode:vertical-rl]">{c.name}</span>
            </button>

            {/* Pilier ouvert */}
            <div className={cn("flex h-full flex-col justify-between gap-8 py-8 transition-opacity duration-500 lg:w-[min(46vw,44rem)] lg:p-8 xl:p-10", on ? "lg:opacity-100 lg:delay-500" : "lg:invisible lg:opacity-0")}>
              <div className="flex items-start justify-between gap-6">
                <span className="font-mono text-[0.68rem] tabular-nums text-accent-soft">0{i + 1}</span>
                <Schema id={c.id as CraftId} on={seen && on} className="hidden h-auto w-[62%] lg:block" />
                <Schema id={c.id as CraftId} on={seen} className="h-auto w-2/5 lg:hidden" />
              </div>
              <div>
                <h3 className="text-[clamp(1.7rem,3.4vw,3.2rem)] font-medium leading-[1.02] tracking-[-0.045em]">{c.name}</h3>
                <p className="mt-3 max-w-md text-[0.98rem] leading-relaxed text-foreground/75">{c.text}</p>
                <p className="mt-5 font-mono text-[0.74rem] leading-relaxed text-accent-soft">{c.tools.join("  /  ")}</p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
