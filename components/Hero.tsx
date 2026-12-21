import { getContent } from "@/lib/content";
import { getDictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { HeroVideo } from "./HeroVideo";

/**
 * Hero = le film seul : nom, métier et accroche sont incrustés dans la vidéo.
 * Le titre reste dans le HTML (invisible) pour le référencement et les lecteurs d'écran.
 */
export function Hero({ lang }: { lang: Lang }) {
  const t = getDictionary(lang).hero;
  const { profile } = getContent(lang);

  return (
    <section
      id="top"
      aria-label={t.aria}
      // Toujours sombre, même en mode clair : la vidéo est tournée sur fond noir.
      data-theme="dark"
      className="relative isolate overflow-hidden bg-background text-foreground"
    >
      <h1 className="sr-only">
        {profile.name} — {t.h1}
      </h1>
      {/* La hauteur suit le format de la vidéo (16:9 en paysage, 9:16 en portrait), sans dépasser l'écran. */}
      <div className="relative h-[min(100svh,56.25vw)] w-full portrait:h-[min(100svh,177.78vw)]">
        <HeroVideo />
      </div>
    </section>
  );
}
