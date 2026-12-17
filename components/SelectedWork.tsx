import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getContent } from "@/lib/content";
import { getDictionary } from "@/lib/dictionary";
import { majorProjects, projectCovers, projectDisciplines, type ProjectCover } from "@/lib/editorial";
import { localePath, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Container } from "./Container";
import { ProjectCoverStage } from "./ProjectCoverStage";
import { Reveal } from "./Reveal";
import { SectionIntro } from "./SectionIntro";
import { ShowMore } from "./ShowMore";

/**
 * Trois projets majeurs en grand format (un écran chacun), puis une liste
 * compacte des autres : la hiérarchie dit au visiteur ce qui compte.
 */
export function SelectedWork({ lang }: { lang: Lang }) {
  const t = getDictionary(lang).work;
  const { projects, projectCategory, shortNames, keyFacts, stats } = getContent(lang);
  const major = majorProjects
    .map((slug) => projects.find((p) => p.slug === slug))
    .filter((p): p is (typeof projects)[number] => Boolean(p));
  const others = projects.filter((p) => !majorProjects.includes(p.slug));

  return (
    <section id="work" data-theme="ink" className="section grid-lines">
      <Container>
        <SectionIntro
          index="02"
          label={t.label}
          title={t.title}
          aside={t.aside(String(stats.deliveredProjects))}
          meta={`${String(stats.deliveredProjects).padStart(2, "0")} ${lang === "fr" ? "projets livrés" : "projects delivered"}`}
        />

        {/* Trois projets phares : cartes claires, décalées en hauteur */}
        <ul className="mt-16 grid gap-6 sm:mt-24 md:grid-cols-3 md:gap-5 lg:gap-7">
          {major.map((project, i) => {
            const cover: ProjectCover = projectCovers[project.slug] ?? {
              frame: "landscape",
              kind: project.images?.length ? "browser" : "type",
              images: project.images ?? [],
            };
            const facts = keyFacts[project.slug] ?? [];
            return (
              <li key={project.slug} className={cn(i === 1 && "md:mt-16", i === 2 && "md:mt-8")}>
                <Reveal delay={i * 0.08}>
                  <Link
                    href={localePath(lang, `/projects/${project.slug}`)}
                    data-cursor={t.view}
                    data-theme="paper"
                    className="group flex flex-col rounded-2xl bg-background p-3 text-foreground shadow-[0_30px_70px_-35px_rgba(0,0,0,0.7)] transition-transform duration-700 ease-editorial hover:-translate-y-1.5"
                  >
                    <div className="flex items-center justify-between px-2 pb-3 pt-1 font-mono text-[0.62rem] uppercase tracking-[0.2em] text-muted">
                      <span>
                        {lang === "fr" ? "Projet" : "Project"} 0{i + 1}
                      </span>
                      <span className="truncate pl-4">{projectCategory[project.slug]}</span>
                    </div>
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl">
                      <ProjectCoverStage project={project} cover={{ ...cover, frame: "landscape" }} lang={lang} />
                    </div>
                    <div className="flex items-end justify-between gap-4 px-2 pb-2 pt-4">
                      <div className="min-w-0">
                        <h3 className="text-xl font-medium tracking-[-0.02em]">{shortNames[project.slug] ?? project.name}</h3>
                        <p className="mt-1 line-clamp-2 text-sm leading-snug text-muted">{project.summary}</p>
                      </div>
                      <span className="round-btn group-hover:-rotate-45">
                        <ArrowUpRight aria-hidden className="size-4" strokeWidth={1.6} />
                      </span>
                    </div>
                    {facts.length > 0 && (
                      <dl className="mx-2 mb-2 mt-3 grid grid-cols-3 gap-3 border-t pt-3">
                        {facts.map((f) => (
                          <div key={f.label} className="min-w-0">
                            <dd className="truncate text-base font-medium tracking-[-0.02em]">{f.value}</dd>
                            <dt className="truncate font-mono text-[0.58rem] uppercase tracking-[0.14em] text-muted">{f.label}</dt>
                          </div>
                        ))}
                      </dl>
                    )}
                  </Link>
                </Reveal>
              </li>
            );
          })}
        </ul>

        {others.length > 0 && (
          <div className="mt-28 sm:mt-36">
            <div className="flex items-baseline justify-between">
              <h3 className="kicker text-foreground">{t.other}</h3>
              <span className="kicker">{String(others.length).padStart(2, "0")}</span>
            </div>
            <div className="mt-6 border-t" role="list">
              <ShowMore limit={6} moreLabel={lang === "fr" ? "Voir les {n} autres projets" : "See {n} more projects"}>
                {others.map((project, i) => (
                  <div key={project.slug} className="border-b">
                    <Link
                      href={localePath(lang, `/projects/${project.slug}`)}
                      className="group grid grid-cols-12 items-baseline gap-4 py-5 sm:py-6"
                    >
                      <span className="col-span-2 hidden font-mono text-[0.65rem] text-muted sm:block sm:col-span-1">
                        {String(i + 4).padStart(2, "0")}
                      </span>
                      <span className="col-span-12 text-xl font-light tracking-[-0.03em] text-foreground transition-transform duration-500 ease-editorial group-hover:translate-x-2 sm:col-span-5 sm:text-3xl">
                        {shortNames[project.slug] ?? project.name}
                      </span>
                      <span className="col-span-8 font-mono text-[0.65rem] uppercase tracking-[0.16em] text-muted sm:col-span-3">
                        {project.conceptual ? t.concept : projectCategory[project.slug]}
                      </span>
                      <span className="hidden font-mono text-[0.65rem] uppercase tracking-[0.16em] text-muted sm:col-span-2 sm:block">
                        {projectDisciplines(project).join(" · ")}
                      </span>
                      <span aria-hidden className="col-span-4 flex justify-end sm:col-span-1">
                        <span className="flex size-8 items-center justify-center rounded-full border border-line/20 text-muted transition-colors duration-500 group-hover:border-foreground group-hover:bg-foreground group-hover:text-background">
                          <ArrowUpRight className="size-3.5" strokeWidth={1.6} />
                        </span>
                      </span>
                    </Link>
                  </div>
                ))}
              </ShowMore>
            </div>
          </div>
        )}
      </Container>
    </section>
  );
}
