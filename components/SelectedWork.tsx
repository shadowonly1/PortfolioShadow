import { getContent } from "@/lib/content";
import { getDictionary } from "@/lib/dictionary";
import { localePath, type Lang } from "@/lib/i18n";
import { scenes } from "@/lib/scenes";
import { ChapterIntro } from "./ChapterIntro";
import { Container } from "./Container";
import { ProjectIndex } from "./ProjectIndex";
import { ProjectScenes } from "./ProjectScenes";

/** Couverture des projets de l'index (vraies captures du projet). */
const covers: Record<string, string> = {
  chezvous: "/images/chezvous-home.jpg",
  "shadow-ai": "/images/shadow-ai-live-1.jpg",
  "shadow-design": "/images/shadow-design-1.jpg",
  "aprosi-materiaux": "/images/aprosi (3).png",
  "nioro-du-rip": "/images/nioro-1.png",
  "aprosi-site-institutionnel": "/images/aprosi-site-1.jpg",
  "aprosi-billetterie": "/images/aprosi-billetterie-admin.jpg",
  dawiko: "/images/dawiko-brand-board.jpg",
};
const indexOrder = ["chezvous", "shadow-ai", "aprosi-billetterie", "nioro-du-rip", "aprosi-materiaux", "aprosi-site-institutionnel", "shadow-design", "dawiko"];

/** Chapitre 2 : cinq projets en scènes plein écran, puis l'index du reste de la collection. */
export function SelectedWork({ lang }: { lang: Lang }) {
  const t = getDictionary(lang).work;
  const { projects, projectCategory, shortNames, keyFacts } = getContent(lang);
  const name = (slug: string, full: string) => shortNames[slug] ?? full;
  const href = (slug: string) => localePath(lang, `/projects/${slug}`);

  const featured = scenes.flatMap((s) => {
    const p = projects.find((x) => x.slug === s.slug);
    return p ? [{ slug: p.slug, href: href(p.slug), title: name(p.slug, p.name), category: projectCategory[p.slug], summary: p.summary, alt: p.imageAlt, facts: keyFacts[p.slug] ?? [], light: s.light.split(" ").join(",") }] : [];
  });
  const rank = (slug: string) => (indexOrder.includes(slug) ? indexOrder.indexOf(slug) : indexOrder.length);
  const rows = projects
    .filter((p) => !featured.some((f) => f.slug === p.slug))
    .sort((a, b) => rank(a.slug) - rank(b.slug))
    .map((p) => ({
      slug: p.slug,
      href: href(p.slug),
      title: name(p.slug, p.name),
      category: p.conceptual ? t.concept : projectCategory[p.slug],
      // « Helping Yourself » est un concept sans visuel dans le dépôt : pas d'image inventée.
      image: p.slug === "helping-yourself" ? undefined : covers[p.slug] ?? p.image,
      logo: p.slug === "sunurh-pro",
    }));

  return (
    <section id="work" data-theme="ink" className="relative bg-background text-foreground">
      <Container className="pb-4 pt-14 sm:pb-24 sm:pt-32 lg:pt-44">
        <ChapterIntro lang={lang} n={2} label={t.label} title={t.title} show={{ kind: "neon", live: getDictionary(lang).visor.live, items: featured.map((f) => ({ name: f.title, light: f.light })) }} />
      </Container>
      <ProjectScenes items={featured} total={projects.length} caseStudy={t.caseStudy} goTo={t.scenes} />
      <Container className="relative bg-background pb-16 pt-12 sm:py-32 lg:py-44">
        <ProjectIndex rows={rows} start={featured.length + 1} title={t.other} />
      </Container>
    </section>
  );
}
