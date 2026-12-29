import { getContent } from "@/lib/content";
import type { Lang } from "@/lib/i18n";
import { Marquee } from "./Marquee";

/** Bande bleue sous le hero : les technologies de la stack défilent en continu, bords taillés en biais. */
export function TechBand({ lang }: { lang: Lang }) {
  const { skillGroups } = getContent(lang);
  const items = Array.from(new Set(skillGroups.flatMap((g) => g.items)));

  return (
    <div role="region" aria-label="Stack" data-nofx className="relative z-20 bg-background px-3 text-accent-ink sm:px-6">
      <div className="bg-accent py-3.5 [clip-path:polygon(0_0,calc(100%-10px)_0,100%_100%,10px_100%)] sm:py-5">
        <Marquee duration={60} className="[mask-image:none]">
          {items.map((item) => (
            <span key={item} className="flex items-center whitespace-nowrap">
              <span className="px-5 text-base font-semibold uppercase tracking-[-0.03em] sm:px-8 sm:text-xl">{item}</span>
              <span aria-hidden className="h-4 w-1.5 -skew-x-[24deg] bg-current sm:h-5" />
            </span>
          ))}
        </Marquee>
      </div>
    </div>
  );
}
