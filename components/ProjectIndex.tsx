"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/utils";

export type IndexRow = { slug: string; href: string; title: string; category: string; image?: string; logo?: boolean };

/**
 * Le reste de la collection : une table des matières. Sur grand écran, l'image du projet survolé
 * (ou atteint au clavier) apparaît dans le cadre de droite ; sur téléphone, chaque ligne a sa vignette.
 */
export function ProjectIndex({ rows, start, title }: { rows: IndexRow[]; start: number; title: string }) {
  const [active, setActive] = useState(0);
  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
      <div className="lg:col-span-7">
        <h3 className="kicker">{title}</h3>
        <ol className="mt-5 border-t">
          {rows.map((row, i) => (
            <li key={row.slug} className="border-b">
              <Link
                href={row.href}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                className="group flex items-center gap-4 py-4 sm:gap-6 sm:py-5"
              >
                <span className="relative block aspect-[4/3] w-20 shrink-0 overflow-hidden bg-surface lg:hidden">
                  {row.image && <Image src={row.image} alt="" fill sizes="80px" className={cn(row.logo ? "object-contain" : "object-cover object-left-top")} />}
                </span>
                <span className="hidden w-8 font-mono text-[0.68rem] tabular-nums text-muted lg:block">{String(start + i).padStart(2, "0")}</span>
                <span className="min-w-0 flex-1 lg:flex lg:items-baseline lg:justify-between lg:gap-6">
                  <span className={cn("block text-xl font-medium leading-tight tracking-[-0.035em] transition-[transform,color] duration-700 ease-editorial sm:text-3xl lg:text-foreground/50 lg:group-hover:translate-x-3", active === i && "lg:text-foreground")}>
                    {row.title}
                  </span>
                  <span className="kicker mt-1.5 block lg:mt-0 lg:text-right">{row.category}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
      <div aria-hidden className="hidden lg:col-span-5 lg:block">
        <div className="sticky top-[calc(50svh-9rem)] aspect-[4/3] overflow-hidden bg-surface">
          {rows.map((row, i) => row.image && (
            <Image
              key={row.slug}
              src={row.image}
              alt=""
              fill
              sizes="38vw"
              className={cn(
                "transition-[opacity,clip-path,transform] duration-700 ease-editorial",
                row.logo ? "object-contain" : "object-cover object-left-top",
                active === i ? "scale-100 opacity-100 [clip-path:inset(0)]" : "scale-105 opacity-0 [clip-path:inset(0_0_100%_0)]"
              )}
            />
          ))}
          {/* Projet encore sans visuel : son nom tient lieu d'image. */}
          {!rows[active].image && <p className="headline absolute inset-0 flex items-end p-8 text-5xl text-accent-soft">{rows[active].title}</p>}
        </div>
      </div>
    </div>
  );
}
