import { getContent } from "@/lib/content";
import { getDictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { ChapterIntro } from "./ChapterIntro";
import { Container } from "./Container";
import { Timeline, type TimelineItem } from "./Timeline";

/** Année de début, lue dans la période affichée (« Novembre 2022 — Aujourd'hui » → 2022). */
const yearOf = (period = "") => period.match(/\d{4}/)?.[0] ?? "";

/** Chapitre 4 : le parcours raconté dans l'ordre, une année géante par épisode. */
export function Experience({ lang }: { lang: Lang }) {
  const t = getDictionary(lang).experience;
  const { earlierExperiences, experiences, education, certifications } = getContent(lang);
  const [first, ...undated] = [...earlierExperiences].sort((a, b) => Number(Boolean(b.period)) - Number(Boolean(a.period)));

  const items: TimelineItem[] = [
    ...education.map((e) => ({ year: yearOf(e.date), period: e.date, title: e.name, role: e.issuer })),
    {
      year: yearOf(first.period),
      period: first.period ?? "",
      title: first.company,
      role: first.role,
      also: { label: t.earlier, names: undated.map((e) => e.company) },
    },
    ...experiences.map((e) => ({ year: yearOf(e.period), period: e.period, title: e.company, role: e.role, text: e.description, current: e.current })),
    ...certifications.map((c) => ({ year: yearOf(c.date), period: c.date, title: c.name, role: c.issuer })),
  ].sort((a, b) => Number(a.year) - Number(b.year));

  return (
    <section id="experience" data-theme="ink" className="section">
      <Container>
        <ChapterIntro lang={lang} n={4} label={t.label} title={t.title} show={{ kind: "odometer", stops: items.map((i) => ({ year: Number(i.year), name: i.title })) }} />
        <Timeline items={items} />
      </Container>
    </section>
  );
}
