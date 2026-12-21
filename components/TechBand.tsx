import { getContent } from "@/lib/content";
import type { Lang } from "@/lib/i18n";
import { Marquee } from "./Marquee";

/** Bande bleue sous le hero : les technologies de la stack défilent en continu. */
export function TechBand({ lang }: { lang: Lang }) {
  const { skillGroups } = getContent(lang);
  const items = Array.from(new Set(skillGroups.flatMap((g) => g.items)));

  return (
    <div
      data-theme="dark"
      aria-label="Stack"
      className="relative z-20 overflow-hidden bg-background py-3 sm:py-4"
    >
      <div className="relative -rotate-[0.6deg] scale-[1.02] border-y border-white/20 bg-gradient-to-r from-[#1d4ed8] via-[#2f6bff] to-[#1d4ed8] py-3 shadow-[0_0_60px_-8px_rgb(47_107_255/0.85)] sm:py-4">
        <Marquee duration={60} className="[mask-image:none]">
          {items.map((item) => (
            <span key={item} className="flex items-center whitespace-nowrap">
              <span className="px-5 font-display text-sm font-bold uppercase tracking-[-0.01em] text-white sm:px-8 sm:text-xl">
                {item}
              </span>
              <span aria-hidden className="text-white/70">✦</span>
            </span>
          ))}
        </Marquee>
      </div>
    </div>
  );
}
