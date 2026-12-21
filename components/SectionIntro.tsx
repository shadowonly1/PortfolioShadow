import { cn } from "@/lib/utils";
import { Reveal, RevealText } from "./Reveal";

/**
 * En-tête de section :
 *   02 — PROJETS                                   17 PROJETS LIVRÉS
 *   Grand titre en graisse légère,
 *   la ligne du milieu en gris,
 *   la dernière à nouveau pleine.                  [texte d'accompagnement]
 */
export function SectionIntro({
  index,
  label,
  title,
  aside,
  meta,
  className,
  size = "lg",
}: {
  index: string;
  label: string;
  title: string[];
  aside?: React.ReactNode;
  /** Information courte en haut à droite (compteur, coordonnées…). */
  meta?: React.ReactNode;
  className?: string;
  /** lg : titre géant (sections phares) ; md : titre moyen (sections secondaires). */
  size?: "lg" | "md";
}) {
  return (
    <div className={cn("relative", className)}>
      <div className="flex items-baseline justify-between gap-6">
        <span className="kicker whitespace-nowrap">
          <span className="text-accent-soft">{index}</span> — {label}
        </span>
        {meta && <span className="kicker hidden text-right sm:block">{meta}</span>}
      </div>

      <div className="mt-10 grid gap-8 sm:mt-14 lg:grid-cols-12 lg:items-end">
        <RevealText
          lines={title.map((line, i) => (
            <span key={i} className={i % 2 === 1 ? "text-accent-soft" : undefined}>
              {line}
            </span>
          ))}
          className={cn(
            "font-display font-light tracking-[-0.045em] text-foreground lg:col-span-8",
            size === "lg" ? "text-[clamp(2.5rem,5.6vw,5rem)] leading-[1.02]" : "text-[clamp(2.1rem,4.2vw,3.75rem)] leading-[1.04]"
          )}
        />
        {aside && (
          <Reveal delay={0.2} className="max-w-prose text-[0.95rem] leading-relaxed text-muted lg:col-span-4 lg:pb-2">
            {aside}
          </Reveal>
        )}
      </div>
    </div>
  );
}
