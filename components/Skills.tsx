import { getContent } from "@/lib/content";
import { getDictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { Container } from "./Container";
import { Marquee } from "./Marquee";
import { RevealText } from "./Reveal";
import { getTechIcon } from "./techIcons";

/** Stack technique : deux bandes de logos qui défilent en sens contraire, en gris, en couleur au survol. */
export function Skills({ lang }: { lang: Lang }) {
  const t = getDictionary(lang).skills;
  const { skillGroups } = getContent(lang);
  const items = skillGroups.flatMap((g) => g.items);
  const half = Math.ceil(items.length / 2);
  const rows = [items.slice(0, half), items.slice(half)];

  const tile = (item: string) => {
    const { Icon, color } = getTechIcon(item);
    return (
      <div key={item} className="group/tile mx-3 flex w-28 flex-col items-center gap-3 py-2 sm:mx-5 sm:w-32">
        <Icon
          size={34}
          aria-hidden
          className="text-foreground/45 grayscale transition-all duration-500 group-hover/tile:text-[var(--c)] group-hover/tile:grayscale-0"
          style={{ ["--c" as string]: color }}
        />
        <span className="text-center font-mono text-[0.6rem] uppercase tracking-[0.18em] text-muted">{item}</span>
      </div>
    );
  };

  return (
    <section id="skills" data-theme="ink" className="section grid-lines overflow-hidden">
      <Container>
        <div className="flex items-baseline justify-between gap-6">
          <h2 className="kicker">{t.label}</h2>
          <span className="kicker hidden sm:block">
            {items.length} technologies · {String(skillGroups.length).padStart(2, "0")} {t.families}
          </span>
        </div>
        <RevealText
          lines={t.headline.map((line, i) => (
            <span key={i} className={i === 1 ? "text-muted" : undefined}>
              {line}
            </span>
          ))}
          className="mt-10 font-display text-[clamp(2.1rem,4.4vw,3.9rem)] font-light leading-[1.04] tracking-[-0.045em] text-foreground sm:mt-14"
        />
        <p className="mt-6 max-w-md text-[0.95rem] leading-relaxed text-muted">{t.aside}</p>
      </Container>

      <div className="mt-14 flex flex-col gap-6 sm:mt-20">
        {rows.map((row, i) => (
          <Marquee key={i} reverse={i === 1} duration={50}>
            {row.map(tile)}
          </Marquee>
        ))}
      </div>
      <Container>
        <p className="kicker mt-8">← {t.drag} →</p>
      </Container>
    </section>
  );
}
