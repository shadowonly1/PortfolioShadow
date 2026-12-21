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
        </div>
        <ClipReveal className="relative aspect-video w-full overflow-hidden rounded-2xl border border-accent/25 bg-surface shadow-[0_40px_120px_-40px_rgb(var(--accent)/0.7)]">
          <LoopVideo src="/videos/reel.mp4" poster="/videos/reel.jpg" label={label} />
        </ClipReveal>
      </Container>
    </section>
  );
}
