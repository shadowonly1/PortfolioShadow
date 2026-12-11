import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/Container";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hairline, Reveal, RevealText } from "@/components/Reveal";
import { articles, formatArticleDate, getArticle, type ArticleBlock } from "@/lib/articles";
import { getContent } from "@/lib/content";
import { getDictionary } from "@/lib/dictionary";
import { localePath, type Lang } from "@/lib/i18n";
import { articleGraph } from "@/lib/seo";

export function generateStaticParams() {
  return articles.map((article) => ({ slug: article.slug }));
}

export function generateMetadata({ params }: { params: { lang: Lang; slug: string } }): Metadata {
  const article = getArticle(params.slug);
  if (!article) return {};
  const text = article[params.lang];
  const path = `/articles/${article.slug}`;
  const en = params.lang === "en";
  const image = { url: encodeURI(article.image), alt: text.title };
  return {
    title: text.title,
    description: text.description,
    keywords: ["Elimane Ba", ...text.keywords],
    alternates: {
      canonical: localePath(params.lang, path),
      languages: { fr: path, en: localePath("en", path), "x-default": path },
    },
    openGraph: {
      type: "article",
      title: `${text.title} — Elimane Ba`,
      description: text.description,
      url: localePath(params.lang, path),
      siteName: "Elimane Ba — Portfolio",
      locale: en ? "en_US" : "fr_FR",
      publishedTime: article.date,
      authors: ["Elimane Ba"],
      images: [image],
    },
    twitter: { card: "summary_large_image", title: `${text.title} — Elimane Ba`, description: text.description, images: [image.url] },
  };
}

/** Texte avec `code` en ligne. */
function Inline({ text }: { text: string }) {
  return (
    <>
      {text.split(/(`[^`]+`)/g).map((part, i) =>
        part.startsWith("`") && part.endsWith("`") ? (
          <code key={i} className="rounded bg-surface px-1.5 py-0.5 font-mono text-[0.85em] text-foreground">
            {part.slice(1, -1)}
          </code>
        ) : (
          part
        )
      )}
    </>
  );
}

function Block({ block }: { block: ArticleBlock }) {
  switch (block.type) {
    case "h2":
      return <h2 className="display mt-16 text-display-sm">{block.text}</h2>;
    case "p":
      return (
        <p className="mt-6 text-lg leading-relaxed text-foreground/85">
          <Inline text={block.text} />
        </p>
      );
    case "list":
      return (
        <ul className="mt-6 border-t">
          {block.items.map((item, i) => (
            <li key={i} className="grid grid-cols-12 gap-4 border-b py-4">
              <span className="label col-span-2 sm:col-span-1">{String(i + 1).padStart(2, "0")}</span>
              <span className="col-span-10 text-base leading-relaxed text-foreground/85 sm:col-span-11">
                <Inline text={item} />
              </span>
            </li>
          ))}
        </ul>
      );
    case "code":
      return (
        <figure className="mt-6 overflow-hidden rounded-lg border border-line/10 bg-[#0d0f14]">
          <figcaption className="border-b border-white/10 px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-white/50">
            {block.lang}
          </figcaption>
          <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-white/90">
            <code>{block.code}</code>
          </pre>
        </figure>
      );
  }
}

export default function ArticlePage({ params }: { params: { lang: Lang; slug: string } }) {
  const { lang } = params;
  const article = getArticle(params.slug);
  if (!article) notFound();
  const t = getDictionary(lang).articles;
  const text = article[lang];
  const project = getContent(lang).projects.find((p) => p.slug === article.projectSlug);
  const others = articles.filter((a) => a.slug !== article.slug);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleGraph(lang, article)) }} />
      <Header lang={lang} />
      <main id="main-content" className="pt-[var(--header-h)]">
        <Container className="pt-12 sm:pt-20">
          <div className="flex items-center gap-4">
            <Link href={localePath(lang, "/articles")} className="label whitespace-nowrap transition-colors hover:text-foreground">
              {t.back}
            </Link>
            <Hairline immediate className="flex-1" />
            <span className="label whitespace-nowrap">{t.minutes(article.readingMinutes)}</span>
          </div>
        </Container>

        <article className="mx-auto w-full max-w-3xl section-padding pb-20">
          <header className="mt-12 sm:mt-16">
            <RevealText
              as="h1"
              immediate
              delay={0.1}
              lines={[text.title]}
              className="display text-[clamp(2.25rem,5vw,4.5rem)] leading-[1.08] tracking-[-0.03em]"
            />
            <Reveal immediate delay={0.3}>
              <p className="mt-6 text-xl leading-relaxed text-muted">{text.description}</p>
              <p className="label mt-8 flex flex-wrap gap-x-4 gap-y-1">
                <span className="text-foreground">{t.by}</span>
                <time dateTime={article.date}>{formatArticleDate(article.date, lang)}</time>
                {project && (
                  <Link href={localePath(lang, `/projects/${project.slug}`)} className="link-underline pb-0.5 text-foreground">
                    {t.project} · {project.name}
                  </Link>
                )}
              </p>
            </Reveal>
          </header>

          <div className="mt-8 border-t pt-4">
            {text.body.map((block, i) => (
              <Block key={i} block={block} />
            ))}
          </div>

          {project && (
            <Link
              href={localePath(lang, `/projects/${project.slug}`)}
              className="group mt-16 flex flex-wrap items-center justify-between gap-4 border-y py-8"
            >
              <span>
                <span className="label block">{t.project}</span>
                <span className="display mt-2 block text-display-sm">{project.name}</span>
              </span>
              <span className="font-mono text-label uppercase text-foreground transition-colors group-hover:text-accent">
                {t.seeProject}
              </span>
            </Link>
          )}
        </article>

        {others.length > 0 && (
          <Container className="border-t py-16">
            <p className="label">{t.more}</p>
            <ul className="mt-6">
              {others.map((other) => (
                <li key={other.slug} className="border-b">
                  <Link href={localePath(lang, `/articles/${other.slug}`)} className="group flex items-baseline justify-between gap-6 py-6">
                    <span className="display text-display-sm transition-colors group-hover:text-accent">{other[lang].title}</span>
                    <span className="text-accent">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        )}
      </main>
      <Footer lang={lang} />
    </>
  );
}
