import { getContent } from "@/lib/content";
import { getDictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { HeroStage } from "./hero/HeroStage";

/**
 * Ouverture. Le portrait est au centre de la scène ; en paysage le slogan se place à sa gauche et le nom
 * à sa droite, en portrait tout passe sous le menton : le texte ne couvre jamais le visage.
 * L'animation et la souris sont gérées par HeroStage, les entrées de texte par app/hero.css.
 */
export function Hero({ lang }: { lang: Lang }) {
  const t = getDictionary(lang).hero;
  const { profile } = getContent(lang);
  const [first, ...rest] = t.name;

  return (
    <section id="top" aria-label={t.aria} data-theme="dark" data-nofx className="relative bg-background text-foreground">
      <HeroStage welcome={getDictionary(lang).visor.welcome} alt={`${getDictionary(lang).about.portraitAlt} ${profile.name}`}>
        <div className="hero-copy">
          <p className="hero-slogan">
            {t.slogan.map((word, i) => (
              <span key={word} style={{ "--i": i } as React.CSSProperties}>
                {word}{" "}
              </span>
            ))}
          </p>
          <div className="hero-id">
            <h1>
              <span className="sr-only">
                {profile.name}, {t.h1}
              </span>
              <span aria-hidden className="hero-name">
                <span>{first}</span> <span className="hero-ba">{rest.join(" ")}</span>
              </span>
            </h1>
            <p className="hero-role">
              {t.roles.map((r) => (
                <span key={r}>{r}</span>
              ))}
            </p>
            <div className="hero-actions">
              <a href="#work" className="btn btn-solid">
                {t.cta}
              </a>
              <a href="#contact" className="btn btn-line">
                {t.cta2}
              </a>
            </div>
          </div>
        </div>
      </HeroStage>
    </section>
  );
}
