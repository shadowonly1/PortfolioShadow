import { getDictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { Container } from "./Container";
import { Marquee } from "./Marquee";
import { RevealText } from "./Reveal";

/** Organisations et marques pour lesquelles j'ai travaillé, en logotypes typographiques. */
const CLIENTS: { name: string; caption?: string }[] = [
  { name: "APROSI", caption: "Agence d'État" },
  { name: "Orbits", caption: "New York" },
  { name: "Wave", caption: "Sénégal" },
  { name: "Yulcom", caption: "Canada" },
  { name: "Nioro du Rip", caption: "Mairie" },
  { name: "Kasly" },
  { name: "E.B.M" },
  { name: "Galsen Shein" },
  { name: "MayMa", caption: "Transport & logistique" },
  { name: "Fanyris", caption: "Expertise comptable" },
  { name: "E.R.GE.C", caption: "Génie civil" },
  { name: "FAPP", caption: "Auto parts" },
];

export function Clients({ lang }: { lang: Lang }) {
  const t = getDictionary(lang).clients;
  return (
    <section aria-label={t.label} data-theme="ink" className="section grid-lines overflow-hidden">
      <Container>
        <div className="flex items-baseline justify-between gap-6">
          <span className="kicker">
            <span className="text-foreground">06</span> — {t.label}
          </span>
          <span className="kicker hidden sm:block">{t.meta(CLIENTS.length)}</span>
        </div>
        <RevealText
          lines={t.title.map((line, i) => (
            <span key={i} className={i === 1 ? "text-muted" : undefined}>
              {line}
            </span>
          ))}
          className="mt-10 font-display text-[clamp(2.1rem,4.4vw,3.9rem)] font-light leading-[1.04] tracking-[-0.045em] text-foreground sm:mt-14"
        />
      </Container>
      <Marquee className="mt-14 sm:mt-20" duration={55}>
        {CLIENTS.map((c) => (
          <div key={c.name} className="mx-8 flex flex-col items-center gap-2 text-foreground/45 transition-colors duration-500 hover:text-foreground sm:mx-12">
            <span className="whitespace-nowrap font-display text-[clamp(1.6rem,3vw,2.4rem)] font-semibold uppercase tracking-[-0.04em]">{c.name}</span>
            {c.caption && <span className="whitespace-nowrap font-mono text-[0.58rem] uppercase tracking-[0.2em] text-muted">{c.caption}</span>}
          </div>
        ))}
      </Marquee>
    </section>
  );
}
