import { getDictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { RevealText } from "./Reveal";
import { Headset } from "./visor/Headset";
import type { VisorShow } from "./visor/VisorScreen";

/** Petite ligne d'ouverture de chapitre : « CHAPITRE 02 — PROJETS ». */
export function ChapterLabel({ lang, n, label, className }: { lang: Lang; n: number; label: string; className?: string }) {
  return (
    <p className={cn("kicker text-accent-soft", className)}>
      {getDictionary(lang).chapter} {String(n).padStart(2, "0")} — {label}
    </p>
  );
}

/** Ouverture de chapitre : libellé, grand titre dont la dernière ligne recule dans l'ombre, et le casque avec son message. */
export function ChapterIntro({ lang, n, label, title, show, className }: { lang: Lang; n: number; label: string; title: string[]; show?: VisorShow; className?: string }) {
  return (
    <header className={cn("relative", className)}>
      {show && <Headset show={show} className="mx-auto mb-12 w-[min(78vw,21rem)] sm:ml-auto sm:mr-0 lg:absolute lg:bottom-[58%] lg:right-0 lg:mb-0 lg:w-[min(32vw,38rem)]" />}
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
