import { getDictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { RevealText } from "./Reveal";

/** Petite ligne d'ouverture de chapitre : « CHAPITRE 02 — PROJETS ». */
export function ChapterLabel({ lang, n, label, className }: { lang: Lang; n: number; label: string; className?: string }) {
  return (
    <p className={cn("kicker text-accent-soft", className)}>
      {getDictionary(lang).chapter} {String(n).padStart(2, "0")} — {label}
    </p>
  );
}

/** Ouverture de chapitre : libellé, puis grand titre dont la dernière ligne recule dans l'ombre. */
export function ChapterIntro({ lang, n, label, title, className }: { lang: Lang; n: number; label: string; title: string[]; className?: string }) {
  return (
    <header className={className}>
      <ChapterLabel lang={lang} n={n} label={label} />
      <RevealText
        lines={title.map((line, i) => (
          <span key={i} className={i === title.length - 1 && title.length > 1 ? "text-foreground/40" : undefined}>
            {line}
          </span>
        ))}
        className="headline mt-8 text-[clamp(2.1rem,6.4vw,6.4rem)] sm:mt-10"
      />
    </header>
  );
}
