import type { Lang } from "@/lib/i18n";
import { Container } from "./Container";
import { LoopVideo } from "./LoopVideo";
import { ClipReveal } from "./Reveal";

/** Bande vidéo entre l'à-propos et les projets : les réalisations défilent en paquet, en boucle. */
export function Showreel({ lang }: { lang: Lang }) {
  const label = lang === "fr" ? "Showreel — sélection de projets" : "Showreel — selected projects";
  return (
    <section aria-label={label} data-theme="ink" className="grid-lines relative bg-background pb-8 text-foreground">
      <Container>
        <div className="flex items-baseline justify-between gap-6 pb-5">
          <span className="kicker">Showreel</span>
          <span className="kicker">{lang === "fr" ? "06 projets · 12 s" : "06 projects · 12 s"}</span>
        </div>
        <ClipReveal className="relative aspect-video w-full overflow-hidden rounded-2xl border border-line/10 bg-surface">
          <LoopVideo src="/videos/reel.mp4" poster="/videos/reel.jpg" label={label} />
        </ClipReveal>
      </Container>
    </section>
  );
}
