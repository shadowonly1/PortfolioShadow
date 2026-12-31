import { getContent } from "@/lib/content";
import { getDictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { SoundButton } from "./hero/SoundButton";
import { HeroStage } from "./hero/HeroStage";

/**
 * Ouverture. La visière fait la présentation (bienvenue, nom, métier, devise : lib/visor/screen.ts) ;
 * à l'écran il ne reste que les deux boutons, et le son. Le titre complet reste dans la page pour Google
 * et les lecteurs d'écran.
 */
export function Hero({ lang }: { lang: Lang }) {
  const dict = getDictionary(lang);
  const t = dict.hero;
  const { profile } = getContent(lang);

  return (
    <section id="top" aria-label={t.aria} data-theme="dark" data-nofx className="relative bg-background text-foreground">
      <h1 className="sr-only">
        {profile.name}, {t.h1}
      </h1>
      <HeroStage show={{ welcome: dict.visor.welcome, name: t.name, roles: t.roles, slogan: t.slogan }} alt={`${dict.about.portraitAlt} ${profile.name}`}>
        <div className="hero-actions">
          <a href="#work" className="btn btn-solid">
            {t.cta}
          </a>
          <a href="#contact" className="btn btn-line">
            {t.cta2}
          </a>
        </div>
        <SoundButton {...dict.sound} />
      </HeroStage>
    </section>
  );
}
