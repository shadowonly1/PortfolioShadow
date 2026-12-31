import Image from "next/image";
import Link from "next/link";
import { getContent } from "@/lib/content";
import { getDictionary } from "@/lib/dictionary";
import { localePath, type Lang } from "@/lib/i18n";
import { ChapterLabel } from "./ChapterIntro";
import { Container } from "./Container";
import { Film } from "./Film";
import { LightText } from "./LightText";
import { ClipReveal, RevealText } from "./Reveal";
import { VisorScreen } from "./visor/VisorScreen";

const cvLinks = [
  { lang: "fr", href: "/cv/CV_Elimane_BA_FR.pdf", label: "CV — Français ↓" },
  { lang: "en", href: "/cv/CV_Elimane_BA_EN.pdf", label: "CV — English ↓" },
];

/**
 * Chapitre 1. On est passé derrière la visière : Elimane manipule ses hologrammes, le titre en bas
 * de cadre. Puis un texte qui s'allume, un portrait décalé et les sept dimensions, chacune
 * prouvée par un vrai projet.
 */
export function About({ lang }: { lang: Lang }) {
  const t = getDictionary(lang).about;
  const { about, certifications, designWorks, profile, projects, shortNames, skillGroups, stats: figures } = getContent(lang);
  const techCount = skillGroups.reduce((total, group) => total + group.items.length, 0);
  const stats = [
    { value: figures.years, label: t.stats.years },
    { value: String(figures.deliveredProjects), label: t.stats.delivered },
    { value: `${techCount}+`, label: t.stats.tech },
    { value: String(certifications.length).padStart(2, "0"), label: t.stats.cert },
  ];
  const cvs = [...cvLinks].sort((a) => (a.lang === lang ? -1 : 1));
  const proof = (id: string) => {
    if (id.startsWith("#")) return { label: t.creations(designWorks.length), href: id };
    const p = projects.find((x) => x.slug === id);
    return p && { label: shortNames[id] ?? p.name, href: localePath(lang, `/projects/${id}`) };
  };

  return (
    <section id="about" data-theme="ink" className="relative bg-background text-foreground">
      <div className="relative flex h-[82svh] min-h-[30rem] flex-col lg:h-[100svh] lg:min-h-[34rem] justify-end overflow-hidden">
        <Film name="film4" />
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(var(--background))_0%,transparent_22%,transparent_40%,rgb(var(--background)/0.85)_78%,rgb(var(--background))_100%)]" />
        <Container className="relative pb-10 sm:pb-14">
          <ChapterLabel lang={lang} n={1} label={t.label} />
          <RevealText lines={t.title} className="headline mt-6 text-[clamp(1.75rem,8vw,3.6rem)] md:text-[clamp(3rem,min(6.6vw,12svh),7.6rem)]" />
        </Container>
      </div>

      <Container className="pb-14 pt-10 sm:pb-32 sm:pt-20 lg:pb-44 lg:pt-36">
        <LightText text={t.light} className="max-w-[24ch] text-[clamp(1.6rem,4.2vw,4rem)] font-medium leading-[1.14] tracking-[-0.03em] sm:max-w-none lg:w-11/12" />

        <div className="mt-12 grid gap-12 sm:mt-20 lg:mt-36 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <ClipReveal className="relative aspect-[4/5] w-full overflow-hidden bg-surface sm:w-1/2 lg:w-full">
              <Image src="/images/portrait.jpg" alt={`${t.portraitAlt} ${profile.name}`} fill sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw" className="object-cover object-top" />
              {/* La vitre du casque, en % de la photo */}
              <VisorScreen show={{ kind: "words", words: getDictionary(lang).visor.about }} className="absolute left-[27.351%] top-[22.888%] h-[17.204%] w-[45.393%]" />
              {/* Fondu vers le noir du site, sous le visage */}
              <span aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgb(var(--background)),transparent_30%)]" />
            </ClipReveal>
            <p className="mt-6 text-base sm:max-w-sm sm:text-[0.98rem] leading-relaxed text-foreground/75">{about.paragraphs[0]}</p>
            <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
              {cvs.map((cv) => (
                <a key={cv.href} href={cv.href} download className="link-underline py-2 font-mono text-[0.75rem] uppercase tracking-[0.12em] sm:text-[0.68rem] sm:tracking-[0.18em] text-foreground">
                  {cv.label}
                </a>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 lg:col-start-6 lg:pt-32">
            <p className="kicker">{t.dimensionsLabel}</p>
            <ul className="mt-5 border-t">
              {t.dimensions.map((d) => {
                const link = proof(d.proof);
                const row = (
                  <>
                    <span className="text-[clamp(1.35rem,2.9vw,2.6rem)] font-medium leading-tight tracking-[-0.035em] transition-transform duration-700 ease-editorial group-hover:translate-x-3">{d.name}</span>
                    {link && <span className="kicker shrink-0 text-right transition-colors duration-300 group-hover:text-accent-soft">{link.label} ↗</span>}
                  </>
                );
                const cls = "group flex items-baseline justify-between gap-6 py-4 sm:py-5";
                return (
                  <li key={d.name} className="border-b">
                    {!link ? <div className={cls}>{row}</div> : link.href.startsWith("#") ? <a href={link.href} className={cls}>{row}</a> : <Link href={link.href} className={cls}>{row}</Link>}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <dl className="mt-14 grid grid-cols-2 gap-x-6 gap-y-9 sm:mt-20 lg:mt-32 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col gap-3">
              <dt className="kicker order-2">{s.label}</dt>
              <dd data-count className="order-1 text-[clamp(3rem,7vw,6.5rem)] font-medium leading-none tracking-[-0.06em] tabular-nums">
                {s.value}
              </dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
