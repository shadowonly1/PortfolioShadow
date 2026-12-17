import Link from "next/link";
import { ArrowUpRight, Monitor, PenTool, Smartphone } from "lucide-react";
import { getContent } from "@/lib/content";
import { getDictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { Container } from "./Container";
import { Reveal, RevealText } from "./Reveal";
import { LoopVideo } from "./LoopVideo";
import { SwipeRow } from "./SwipeRow";

const cvLinks = [
  { lang: "fr", href: "/cv/CV_Elimane_BA_FR.pdf", label: "CV — Français ↓" },
  { lang: "en", href: "/cv/CV_Elimane_BA_EN.pdf", label: "CV — English ↓" },
];
const practiceIcons = [Monitor, Smartphone, PenTool];
const practiceVideos = ["web", "mobile", "design"];

/**
 * À propos : une phrase-manifeste en trois temps, le profil à droite, puis les trois disciplines
 * reliées par des filets comme un organigramme, et les chiffres clés.
 */
export function About({ lang }: { lang: Lang }) {
  const t = getDictionary(lang).about;
  const { about, certifications, skillGroups, stats: figures } = getContent(lang);
  const techCount = skillGroups.reduce((total, group) => total + group.items.length, 0);
  const stats = [
    { value: figures.years, label: t.stats.years },
    { value: String(figures.deliveredProjects).padStart(2, "0"), label: t.stats.delivered },
    { value: `${techCount}+`, label: t.stats.tech },
    { value: String(certifications.length).padStart(2, "0"), label: t.stats.cert },
  ];
  const cvs = [...cvLinks].sort((a) => (a.lang === lang ? -1 : 1));

  const card = (p: (typeof t.practices)[number], i: number) => {
    const Icon = practiceIcons[i];
    return (
      <div data-theme="paper" className="flex h-full flex-col rounded-2xl bg-background p-5 text-foreground shadow-[0_30px_60px_-30px_rgba(0,0,0,0.6)] sm:p-6">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[0.65rem] text-muted">0{i + 1}</span>
          <Icon aria-hidden className="size-4 text-muted" strokeWidth={1.5} />
        </div>
        <div className="mt-4 aspect-[4/3] overflow-hidden rounded-xl bg-surface">
          <LoopVideo src={`/videos/${practiceVideos[i]}.mp4`} poster={`/videos/${practiceVideos[i]}.jpg`} label={p.title} />
        </div>
        <h3 className="mt-5 text-xl font-medium uppercase tracking-[-0.02em]">{p.title}</h3>
        <p className="mt-1 text-sm leading-snug text-muted">{p.sub}</p>
        <Link href={p.href} className="group mt-auto flex items-center justify-between pt-6">
          <span className="font-mono text-[0.62rem] uppercase tracking-[0.22em] text-muted transition-colors group-hover:text-foreground">
            {p.cta}
          </span>
          <span className="round-btn size-10 group-hover:-rotate-45">
            <ArrowUpRight aria-hidden className="size-4" strokeWidth={1.6} />
          </span>
        </Link>
      </div>
    );
  };

  return (
    <section id="about" data-theme="ink" className="section grid-lines overflow-hidden">
      <Container>
        <div className="flex items-baseline justify-between gap-6">
          <span className="kicker">
            <span className="text-foreground">01</span> — {t.label}
          </span>
          <span className="kicker hidden text-right md:block">{t.meta}</span>
        </div>

        <RevealText
          lines={t.statement.map((line, i) => (
            <span key={i} className={i === 1 ? "text-muted" : undefined}>
              {line}
            </span>
          ))}
          className="mt-12 max-w-5xl font-display text-[clamp(2.2rem,5.4vw,4.9rem)] font-light leading-[1.04] tracking-[-0.045em] text-foreground sm:mt-16"
        />

        <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-12">
          <div className="flex flex-col gap-5 lg:col-span-5 lg:col-start-6">
            {about.paragraphs.slice(0, 1).map((p, i) => (
              <Reveal key={i} delay={i * 0.08} as="p" className={i === 0 ? "text-[0.98rem] leading-relaxed text-foreground/90" : "text-[0.95rem] leading-relaxed text-muted"}>
                {p}
              </Reveal>
            ))}
            <Reveal delay={0.2} className="mt-2 flex flex-wrap gap-x-8 gap-y-3">
              {cvs.map((cv) => (
                <a key={cv.href} href={cv.href} download className="link-underline pb-1 font-mono text-[0.68rem] uppercase tracking-[0.2em] text-foreground">
                  {cv.label}
                </a>
              ))}
            </Reveal>
          </div>
        </div>

        {/* Les trois disciplines, reliées comme un organigramme */}
        <div className="relative mt-24 hidden md:block">
          <svg aria-hidden viewBox="0 0 1200 120" preserveAspectRatio="none" className="absolute inset-x-0 -top-24 h-24 w-full text-white/25">
            <path d="M600 0 V40 C600 80 200 60 200 120" fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <path d="M600 0 V120" fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <path d="M600 0 V40 C600 80 1000 60 1000 120" fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          </svg>
          <ul className="mx-auto grid max-w-5xl grid-cols-3 gap-4 lg:gap-6">
            {t.practices.map((p, i) => (
              <Reveal as="li" key={p.title} delay={i * 0.08}>
                {card(p, i)}
              </Reveal>
            ))}
          </ul>
        </div>
        <SwipeRow className="mt-16 md:hidden" itemClassName="w-[82%] h-full" label={t.label}>
          {t.practices.map((p, i) => (
            <div key={p.title} className="h-full">
              {card(p, i)}
            </div>
          ))}
        </SwipeRow>

        <dl className="mt-20 grid grid-cols-2 border-t lg:mt-28 lg:grid-cols-4">
          {stats.map((stat, i) => (
            <Reveal
              key={stat.label}
              delay={i * 0.08}
              className="flex flex-col gap-3 border-b py-8 pr-4 odd:border-r even:pl-6 lg:border-b-0 lg:border-r lg:pl-6 lg:first:pl-0 lg:last:border-r-0"
            >
              <dt className="kicker order-2">{stat.label}</dt>
              <dd className="order-1 font-display text-[clamp(2.4rem,4.4vw,3.8rem)] font-light leading-none tracking-[-0.05em] text-foreground">{stat.value}</dd>
            </Reveal>
          ))}
        </dl>
      </Container>
    </section>
  );
}
