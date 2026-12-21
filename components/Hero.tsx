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
      {/* Le film remplit tout l'écran (desktop et mobile) ; les titres incrustés gardent des marges de sécurité. */}
      <div className="relative h-[100svh] min-h-[32rem] w-full">
        <HeroVideo />
      </div>
    </section>
  );
}
