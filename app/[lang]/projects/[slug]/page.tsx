import { MobileCta } from "@/components/MobileCta";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/Container";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ProjectGallery } from "@/components/ProjectGallery";
import { ClipReveal, Hairline, Plus, Reveal, RevealText } from "@/components/Reveal";
import { getContent } from "@/lib/content";
import { articlesForProject } from "@/lib/articles";
import { projects as allProjects } from "@/lib/data";
import { getDictionary } from "@/lib/dictionary";
import { projectCovers, projectDisciplines } from "@/lib/editorial";
import { localePath, type Lang } from "@/lib/i18n";
import { projectGraph } from "@/lib/seo";

export function generateStaticParams() {
  return allProjects.map((project) => ({ slug: project.slug }));
}

export function generateMetadata({ params }: { params: { lang: Lang; slug: string } }): Metadata {
  const project = getContent(params.lang).projects.find((p) => p.slug === params.slug);
  if (!project) return {};
  const path = `/projects/${project.slug}`;

  const en = params.lang === "en";
  const image = { url: encodeURI(project.image), alt: project.imageAlt };

  return {
    title: project.name,
    description: project.summary,
    keywords: ["Elimane Ba", project.name, ...project.stack, en ? "case study" : "étude de cas", "Dakar"],
    alternates: {
      canonical: localePath(params.lang, path),
      languages: { fr: path, en: localePath("en", path), "x-default": path },
    },
    openGraph: {
      type: "article",
      title: `${project.name} — Elimane Ba`,
      description: project.summary,
      url: localePath(params.lang, path),
      siteName: "Elimane Ba — Portfolio",
      locale: en ? "en_US" : "fr_FR",
      images: [image],
    },
    twitter: { card: "summary_large_image", title: `${project.name} — Elimane Ba`, description: project.summary, images: [image.url] },
  };
}

function NumberedList({ items }: { items: string[] }) {
  return (
    <ol className="border-t">
      {items.map((item, i) => (
        <Reveal as="li" key={item} delay={i * 0.05} className="grid grid-cols-12 gap-4 border-b py-5">
          <span className="label col-span-2 sm:col-span-1">{String(i + 1).padStart(2, "0")}</span>
          <span className="col-span-10 text-base leading-relaxed text-foreground/85 sm:col-span-11">{item}</span>
        </Reveal>
      ))}
    </ol>
  );
}

function Block({ index, title, children }: { index: string; title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-8 border-t py-12 sm:py-24 lg:grid-cols-12">
      <div className="lg:col-span-4">
        <p className="label">
          <span className="text-foreground">{index}</span> / {title}
        </p>
        <h2 className="display mt-4 text-display-sm">{title}</h2>
      </div>
      <div className="lg:col-span-8">{children}</div>
    </section>
  );
}

export default function ProjectPage({ params }: { params: { lang: Lang; slug: string } }) {
  const { lang } = params;
  const t = getDictionary(lang).project;
  const { projects, projectCategory, shortNames, keyFacts } = getContent(lang);
  const index = projects.findIndex((p) => p.slug === params.slug);
  const project = projects[index];
  if (!project) notFound();

  const number = String(index + 1).padStart(2, "0");
  const next = projects[(index + 1) % projects.length];
  const cover = projectCovers[project.slug];
  const hasGallery = Boolean(project.images?.length || project.screens?.length);
  const title = shortNames[project.slug] ?? project.name;
  const facts = keyFacts[project.slug] ?? [];
  const outcome = project.results?.[0];
  const caseStudies = articlesForProject(project.slug);

  let section = 0;
  const nextIndex = () => String(++section).padStart(2, "0");

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(projectGraph(lang, project)) }} />
      <Header lang={lang} />
      <main id="main-content" className="pt-[var(--header-h)]">
        <Container className="pt-8 sm:pt-20">
          <div className="flex items-center gap-4">
            <Link href={localePath(lang, "/#work")} className="label whitespace-nowrap transition-colors hover:text-foreground">
              {t.back}
            </Link>
            <Hairline immediate className="flex-1" />
            <span className="label whitespace-nowrap">
              {t.caseStudy} <span className="text-foreground">{number}</span> / {String(projects.length).padStart(2, "0")}
            </span>
          </div>

          <div className="mt-9 sm:mt-16">
            <div>
              <RevealText
                as="h1"
                immediate
                delay={0.1}
                lines={[title]}
                className="display text-[clamp(2.5rem,6vw,5.5rem)] leading-[1.06] tracking-[-0.03em]"
              />
              <Reveal immediate delay={0.4} className="mt-6 max-w-2xl">
                <p className="text-xl font-medium text-foreground sm:text-2xl">{projectCategory[project.slug]}</p>
                <p className="mt-4 text-lg leading-relaxed text-muted">{project.summary}</p>
                {caseStudies.map((article) => (
                  <Link
                    key={article.slug}
                    href={localePath(lang, `/articles/${article.slug}`)}
                    className="link-underline mt-6 inline-block pb-0.5 font-mono text-label uppercase text-foreground"
                  >
                    {getDictionary(lang).articles.caseStudy}
                  </Link>
                ))}
              </Reveal>
              {(outcome || facts.length > 0) && (
                <Reveal immediate delay={0.5} className="mt-10 grid gap-8 border-t pt-8 lg:grid-cols-12">
                  {outcome && (
                    <div className="lg:col-span-6">
                      <p className="label">{t.outcome}</p>
                      <p className="mt-3 text-2xl font-medium leading-snug text-foreground">{outcome}</p>
                    </div>
                  )}
                  {facts.length > 0 && (
                    <dl className="grid grid-cols-3 gap-4 lg:col-span-5 lg:col-start-8">
                      {facts.map((f) => (
                        <div key={f.label}>
                          <dd className="font-display text-[1.35rem] font-semibold sm:text-3xl leading-tight tracking-tight text-foreground">{f.value}</dd>
                          <dt className="mt-2 text-[0.8rem] leading-snug sm:text-xs text-muted">{f.label}</dt>
                        </div>
                      ))}
                    </dl>
                  )}
                </Reveal>
              )}
            </div>
          </div>

          <Reveal immediate delay={0.5}>
            <dl className="mt-12 grid gap-y-8 border-t sm:mt-16 pt-8 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <dt className="label">{t.role}</dt>
                <dd className="mt-3 pr-6 text-sm text-foreground">{project.role}</dd>
              </div>
              <div>
                <dt className="label">{t.disciplines}</dt>
                <dd className="mt-3 text-sm text-foreground">{projectDisciplines(project).join(" / ") || "—"}</dd>
              </div>
              <div>
                <dt className="label">{t.stack}</dt>
                <dd className="mt-3">
                  {project.stack.length > 0 ? (
                    <ul className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm text-foreground">
                      {project.stack.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  ) : (
                    <span className="text-sm text-foreground">—</span>
                  )}
                </dd>
              </div>
              <div>
                <dt className="label">{project.links?.length ? t.links : t.status}</dt>
                <dd className="mt-3 flex flex-col gap-2">
                  {project.links?.length ? (
                    project.links.map((link) => (
                      <a
                        key={link.label}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link-underline w-fit pb-0.5 font-mono text-label uppercase text-foreground"
                      >
                        {link.label} ↗
                      </a>
                    ))
                  ) : (
                    <span className="text-sm text-foreground">
                      {project.conceptual ? t.conceptStatus : t.delivered}
                    </span>
                  )}
                </dd>
              </div>
            </dl>
          </Reveal>
        </Container>

        <Container className="mt-12 sm:mt-24">
          {hasGallery ? (
            <ProjectGallery project={project} visualLabel={t.visual} />
          ) : (
            <ClipReveal className="relative flex aspect-[16/9] items-center justify-center overflow-hidden bg-surface">
              {cover?.images[0] ? (
                <Image src={cover.images[0]} alt={project.imageAlt} fill sizes="100vw" className="object-contain p-8" />
              ) : (
                <p aria-hidden className="display px-6 text-center text-[clamp(3rem,12vw,12rem)] leading-[0.8] text-foreground/10">
                  {project.stack.join(" · ")}
                </p>
              )}
            </ClipReveal>
          )}
        </Container>

        <Container className="mt-12 sm:mt-24">
          <section className="grid gap-12 border-t py-12 sm:py-24 lg:grid-cols-2 lg:gap-8">
            <Reveal>
              <p className="label">
                <span className="text-foreground">{nextIndex()}</span> / {t.problem}
              </p>
              <p className="mt-6 text-lg leading-relaxed text-foreground/90 sm:text-2xl">{project.problem}</p>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="label">
                <span className="text-foreground">{nextIndex()}</span> / {t.solution}
              </p>
              <p className="mt-6 text-lg leading-relaxed text-foreground/90 sm:text-2xl">{project.solution}</p>
            </Reveal>
          </section>

          <Block index={nextIndex()} title={t.highlights}>
            <NumberedList items={project.highlights} />
          </Block>

          {project.results && project.results.length > 0 && (
            <Block index={nextIndex()} title={t.results}>
              <NumberedList items={project.results} />
            </Block>
          )}

          {(project.architecture || (project.challenges && project.challenges.length > 0)) && (
            <details className="group/details border-t py-10 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-xl font-medium text-foreground">
                {t.technical}
                <span aria-hidden className="text-2xl text-muted transition-transform duration-300 group-open/details:rotate-45">
                  +
                </span>
              </summary>
              <div className="mt-2">
                {project.architecture && (
                  <Block index={nextIndex()} title={t.architecture}>
                    <Reveal as="p" className="text-lg leading-relaxed text-muted">
                      {project.architecture}
                    </Reveal>
                  </Block>
                )}

                {project.challenges && project.challenges.length > 0 && (
                  <Block index={nextIndex()} title={t.challenges}>
                    <NumberedList items={project.challenges} />
                  </Block>
                )}

              </div>
            </details>
          )}

          {project.lessons && (
            <section className="border-t py-14 sm:py-32">
              <p className="label flex items-center gap-2">
                {t.lesson} <Plus />
              </p>
              <Reveal as="p" className="mt-8 max-w-4xl text-2xl font-medium leading-snug text-foreground sm:text-4xl">
                {t.quote(project.lessons)}
              </Reveal>
            </section>
          )}
        </Container>

        <Link href={localePath(lang, `/projects/${next.slug}`)} data-cursor={t.nextCursor} className="group block border-t">
          <Container className="py-12 sm:py-24">
            <p className="label flex justify-between">
              <span>{t.next}</span>
              <span>{String(((index + 1) % projects.length) + 1).padStart(2, "0")}</span>
            </p>
            <p className="display mt-6 text-display-lg transition-transform duration-700 ease-editorial group-hover:translate-x-4">
              {next.name} <span className="text-accent">→</span>
            </p>
          </Container>
        </Link>

        <Container className="flex flex-wrap items-center justify-between gap-6 border-t py-12">
          <p className="display text-display-sm">{t.similar}</p>
          <Link
            href={localePath(lang, "/#contact")}
            className="inline-flex items-center justify-center gap-3 bg-foreground max-sm:w-full px-7 py-4 font-mono text-label uppercase text-background transition-colors duration-500 hover:bg-accent hover:text-accent-ink"
          >
            {t.contact}
          </Link>
        </Container>
      </main>
      <Footer lang={lang} />
      <MobileCta lang={lang} href={localePath(lang, "/#contact")} />
    </>
  );
}
