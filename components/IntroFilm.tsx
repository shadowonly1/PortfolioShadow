import type { Lang } from "@/lib/i18n";
import { Container } from "./Container";
import { LoopVideo } from "./LoopVideo";
import { ClipReveal } from "./Reveal";

/** Film de présentation (19 s, sans son) juste avant le showreel des projets. */
export function IntroFilm({ lang }: { lang: Lang }) {
  const label = lang === "fr" ? "Film de présentation — Elimane Ba" : "Introduction film — Elimane Ba";
  return (
    <section aria-label={label} data-theme="ink" className="grid-lines relative bg-background pb-8 text-foreground">
      <Container>
        <div className="flex items-baseline justify-between gap-6 pb-5">
          <span className="kicker">{lang === "fr" ? "Présentation" : "Introduction"}</span>
          <span className="kicker">{lang === "fr" ? "Développeur & Designer · 19 s" : "Developer & Designer · 19 s"}</span>
        </div>
        <ClipReveal className="relative aspect-video w-full overflow-hidden rounded-2xl border border-line/10 bg-surface">
          <LoopVideo src="/videos/intro.mp4" poster="/videos/intro.jpg" label={label} />
        </ClipReveal>
      </Container>
    </section>
  );
}
