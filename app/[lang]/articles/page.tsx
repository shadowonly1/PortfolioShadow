import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/Container";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hairline, Reveal, RevealText } from "@/components/Reveal";
import { articles, formatArticleDate } from "@/lib/articles";
import { getContent } from "@/lib/content";
import { getDictionary } from "@/lib/dictionary";
import { localePath, type Lang } from "@/lib/i18n";

export function generateMetadata({ params }: { params: { lang: Lang } }): Metadata {
  const t = getDictionary(params.lang).articles;
  const en = params.lang === "en";
  return {
    title: t.metaTitle,
    description: t.metaDescription,
    alternates: {
      canonical: localePath(params.lang, "/articles"),
      languages: { fr: "/articles", en: localePath("en", "/articles"), "x-default": "/articles" },
    },
    openGraph: {
      type: "website",
      title: `${t.metaTitle} — Elimane Ba`,
      description: t.metaDescription,
      url: localePath(params.lang, "/articles"),
      siteName: "Elimane Ba — Portfolio",
      locale: en ? "en_US" : "fr_FR",
    },
  };
}

export default function ArticlesPage({ params }: { params: { lang: Lang } }) {
  const { lang } = params;
  const t = getDictionary(lang).articles;
  const { projects } = getContent(lang);
  const sorted = [...articles].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <>
      <Header lang={lang} />
      <main id="main-content" className="pt-[var(--header-h)]">
        <Container className="pt-8 sm:pt-20">
          <div className="flex items-center gap-4">
            <span className="label whitespace-nowrap">{t.label}</span>
            <Hairline immediate className="flex-1" />
            <span className="label whitespace-nowrap">{String(sorted.length).padStart(2, "0")}</span>
          </div>
          <div className="mt-9 sm:mt-16">
            <RevealText
              as="h1"
              immediate
              delay={0.1}
              lines={[t.title]}
              className="display text-[clamp(2.5rem,6vw,5.5rem)] leading-[1.06] tracking-[-0.03em]"
            />
            <Reveal immediate delay={0.3} className="mt-6 max-w-2xl">
              <p className="text-lg leading-relaxed text-muted">{t.intro}</p>
            </Reveal>
          </div>
        </Container>

        <Container className="mt-10 pb-12 sm:mt-24 sm:pb-24">
          <ul className="border-t">
            {sorted.map((article, i) => {
              const text = article[lang];
              const project = projects.find((p) => p.slug === article.projectSlug);
              return (
                <Reveal as="li" key={article.slug} delay={i * 0.05} className="border-b">
                  <Link
                    href={localePath(lang, `/articles/${article.slug}`)}
                    className="group grid gap-6 py-10 sm:py-14 lg:grid-cols-12 lg:gap-8"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-surface lg:col-span-4">
                      <Image
                        src={article.image}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 30vw, 100vw"
                        className="object-cover object-top transition-transform duration-700 ease-editorial group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="flex flex-col lg:col-span-8">
                      <p className="label flex flex-wrap gap-x-4 gap-y-1">
                        <time dateTime={article.date}>{formatArticleDate(article.date, lang)}</time>
                        <span>{t.minutes(article.readingMinutes)}</span>
                        {project && (
                          <span>
                            {t.project} · <span className="text-foreground">{project.name}</span>
                          </span>
                        )}
                      </p>
                      <h2 className="display mt-4 text-display-sm transition-colors group-hover:text-accent">{text.title}</h2>
                      <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">{text.description}</p>
                      <span className="mt-6 font-mono text-label uppercase text-foreground">{t.read}</span>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </ul>
        </Container>
      </main>
      <Footer lang={lang} />
    </>
  );
}
