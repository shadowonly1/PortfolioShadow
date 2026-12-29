"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

type Craft = { id: string; name: string; text: string; tools: string[] };

/**
 * Une vraie image par métier : captures de projets, création graphique, photo.
 * `ratio` : capture d'écran, montrée en entier en haut du volet ; sinon l'image remplit le volet (`pos` = cadrage).
 */
const visuals: Record<string, { src: string; pos?: string; ratio?: number; credit?: string }> = {
  web: { src: "/images/aprosi-site-1.jpg", ratio: 1440 / 816, credit: "aprosi.sn" },
  mobile: { src: "/images/orbits-pro-app-store.jpg", ratio: 1920 / 1280, credit: "Orbits Pro" },
  backend: { src: "/images/shad.png", pos: "object-[50%_22%]" },
  design: { src: "/images/logo/3f1cd391042f41bb0f95600a57bcd616.jpg", pos: "object-[50%_40%]" },
  ai: { src: "/images/shadow-ai-live-2.jpg", ratio: 2000 / 1028, credit: "Shadow AI" },
};

/**
 * Cinq volets côte à côte, comme une façade : chacun laisse voir une bande de son image ; celui
 * qu'on survole, touche ou atteint au clavier s'ouvre et la montre en entier. Sur téléphone, les
 * volets deviennent des étages, tous ouverts.
 */
export function CraftPanels({ crafts, open }: { crafts: Craft[]; open: string }) {
  const [active, setActive] = useState(0);

  return (
    <ul data-nofx className="flex flex-col gap-12 lg:h-[min(80svh,46rem)] lg:flex-row lg:gap-2">
      {crafts.map((c, i) => {
        const on = active === i;
        const v = visuals[c.id];
        return (
          <li
            key={c.id}
            onMouseEnter={() => setActive(i)}
            className={cn("relative min-w-0 overflow-hidden transition-[flex-grow] duration-1000 ease-editorial lg:basis-0 lg:bg-background", on ? "lg:grow-[5.5]" : "lg:grow")}
          >
            {/* L'image garde la largeur du volet ouvert : elle se dévoile sans se déformer. */}
            <div
              style={v.ratio ? { aspectRatio: v.ratio } : undefined}
              className={cn("relative overflow-hidden bg-surface lg:absolute lg:left-1/2 lg:top-0 lg:w-[min(56vw,64rem)] lg:-translate-x-1/2", !v.ratio && "aspect-[4/3] lg:bottom-0 lg:aspect-auto")}
            >
              <Image
                src={v.src}
                alt=""
                fill
                sizes="(min-width: 1024px) 56vw, 100vw"
                className={cn("object-cover transition-[filter,transform] duration-1000 ease-editorial", v.pos, on ? "lg:scale-100" : "lg:scale-105 lg:brightness-[0.45] lg:grayscale")}
              />
              <div
                aria-hidden
                className={cn(
                  "absolute inset-0 hidden lg:block",
                  v.ratio ? "bg-[linear-gradient(to_top,rgb(var(--background))_1%,transparent_34%)]" : "bg-[linear-gradient(to_top,rgb(var(--background))_6%,rgb(var(--background)/0.86)_30%,transparent_62%)]"
                )}
              />
            </div>

            {/* Volet fermé (grand écran) */}
            <button
              type="button"
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
              aria-expanded={on}
              aria-label={`${open} ${c.name}`}
              className={cn("absolute inset-0 z-10 hidden flex-col items-center justify-between py-7 transition-opacity duration-500 lg:flex", on ? "pointer-events-none opacity-0" : "opacity-100 delay-300")}
            >
              <span className="font-mono text-[0.68rem] tabular-nums text-foreground/80">0{i + 1}</span>
              <span className="whitespace-nowrap text-[clamp(1.2rem,1.8vw,1.7rem)] font-medium tracking-[-0.03em] text-foreground [transform:rotate(180deg)] [writing-mode:vertical-rl]">{c.name}</span>
            </button>

            {/* Volet ouvert */}
            <div className={cn("relative pt-6 transition-opacity duration-500 lg:absolute lg:bottom-0 lg:left-0 lg:w-[min(46vw,44rem)] lg:p-8 xl:p-10", on ? "lg:opacity-100 lg:delay-500" : "lg:invisible lg:opacity-0")}>
              <p className="flex gap-4 font-mono text-[0.7rem] tabular-nums text-accent-soft">
                0{i + 1}
                {v.credit && <span className="text-foreground/75">{v.credit}</span>}
              </p>
              <h3 className="mt-3 text-[clamp(1.9rem,3.4vw,3.2rem)] font-medium leading-[1.02] tracking-[-0.045em]">{c.name}</h3>
              <p className="mt-3 max-w-md text-[0.98rem] leading-relaxed text-foreground/85">{c.text}</p>
              <p className="mt-4 font-mono text-[0.74rem] leading-relaxed text-accent-soft">{c.tools.join("  /  ")}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
