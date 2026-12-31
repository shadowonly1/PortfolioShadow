import { getContent } from "@/lib/content";
import { getDictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { ChapterIntro } from "./ChapterIntro";
import { Container } from "./Container";
import { CraftPanels } from "./CraftPanels";

/** Chapitre 3 : les cinq métiers en façade, puis la méthode sur une seule ligne. */
export function Expertise({ lang }: { lang: Lang }) {
  const t = getDictionary(lang).services;
  const { processSteps } = getContent(lang);

  return (
    <section id="services" data-theme="paper" className="section">
      <Container>
        <ChapterIntro lang={lang} n={3} label={t.label} title={t.title} show={{ kind: "decode", words: getDictionary(lang).visor.crafts.map((name, i) => ({ name, hint: t.crafts[i].tools.slice(0, 3).join(", ") })) }} />
        <div className="mt-10 sm:mt-20 lg:mt-28">
          <CraftPanels crafts={t.crafts} open={t.open} />
        </div>

        <div className="mt-14 sm:mt-20 lg:mt-32">
          <p className="kicker">{t.how}</p>
          <ol className="mt-6 grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-3 lg:grid-cols-6 lg:gap-0">
            {processSteps.map((step) => (
              <li key={step.step} className="border-t border-line/25 pt-4 lg:pr-5">
                <span className="font-mono text-[0.66rem] tabular-nums text-accent-soft">{step.step}</span>
                <h3 className="mt-2 text-xl font-medium tracking-[-0.03em]">{step.title}</h3>
                <p className="mt-1 text-sm leading-snug text-muted">{step.subtitle}</p>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
