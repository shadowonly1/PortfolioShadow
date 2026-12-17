import { getContent } from "@/lib/content";
import { getDictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { Container } from "./Container";
import { Reveal } from "./Reveal";
import { SectionIntro } from "./SectionIntro";

/**
 * Expertise : une phrase en trois temps, la méthode en six étapes numérotées, puis ce que je livre,
 * chaque ligne posée sur la grille, et un grand mot en filigrane pour clore la section.
 */
export function Expertise({ lang }: { lang: Lang }) {
  const dict = getDictionary(lang);
  const t = dict.services;
  const { services, processSteps } = getContent(lang);

  return (
    <section id="services" data-theme="ink" className="section grid-lines overflow-hidden pb-0 sm:pb-0 lg:pb-0">
      <Container>
        <SectionIntro
          index="03"
          label={t.label}
          title={t.title}
          meta={`${String(processSteps.length).padStart(2, "0")} ${lang === "fr" ? "étapes" : "steps"} · ${String(services.length).padStart(2, "0")} services`}
        />

        <div className="mt-16 grid gap-8 sm:mt-24 lg:grid-cols-4 lg:gap-0">
          <p className="kicker pt-1">{t.how}</p>
          <ol className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:col-span-3 lg:grid-cols-3">
            {processSteps.map((step, i) => (
              <Reveal as="li" key={step.step} delay={(i % 3) * 0.06} className="lg:pr-8">
                <span className="font-mono text-[0.65rem] text-muted">{step.step}</span>
                <h3 className="mt-2 text-lg font-medium text-foreground">{step.title}</h3>
                <p className="mt-2 text-[0.92rem] leading-relaxed text-muted">{step.description}</p>
              </Reveal>
            ))}
          </ol>
        </div>

        <div className="mt-20 grid gap-8 border-t pt-10 sm:mt-24 lg:grid-cols-4 lg:gap-0">
          <p className="kicker pt-1">{t.deliver}</p>
          <ul className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:col-span-3 lg:grid-cols-3">
            {services.map((service, i) => (
              <Reveal as="li" key={service.title} delay={(i % 3) * 0.06} className="lg:pr-8">
                <span className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-muted">{service.stack.slice(0, 2).join(" · ")}</span>
                <h3 className="mt-2 text-[1.65rem] font-light leading-tight tracking-[-0.03em] text-foreground">{service.title}</h3>
                <p className="mt-2 text-[0.92rem] leading-relaxed text-muted">{service.description}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </Container>

      {/* Mot géant en filigrane, coupé par le bas de la section */}
      <p
        aria-hidden
        className="pointer-events-none mt-16 select-none whitespace-nowrap px-4 font-display text-[clamp(5rem,19vw,17rem)] font-medium uppercase leading-[0.72] tracking-[-0.06em] text-foreground/[0.05] sm:px-8 lg:px-12"
      >
        {t.word}
      </p>
    </section>
  );
}
