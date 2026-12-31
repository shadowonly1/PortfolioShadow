import { getDictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { Container } from "./Container";
import { Marquee } from "./Marquee";
import { RevealText } from "./Reveal";
import { Headset } from "./visor/Headset";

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
    <section aria-label={t.label} data-theme="ink" className="overflow-hidden bg-background py-16 text-foreground sm:py-32">
      <Container className="flex flex-col gap-10 md:flex-row md:items-center md:justify-between">
        <Headset show={{ kind: "thanks", word: getDictionary(lang).visor.thanks, names: CLIENTS.map((c) => c.name) }} className="mx-auto w-[min(78vw,21rem)] shrink-0 md:order-2 md:mx-0 md:w-[min(36vw,30rem)]" />
        <RevealText
          lines={t.title.map((line, i) => (
            <span key={i} className={i === 1 ? "text-foreground/40" : undefined}>
              {line}
            </span>
          ))}
          className="text-[clamp(1.8rem,3.6vw,3.2rem)] font-medium leading-[1.06] tracking-[-0.045em]"
        />
      </Container>
      <Marquee className="mt-10 sm:mt-20" duration={55}>
        {CLIENTS.map((c) => (
          <div key={c.name} className="mx-8 flex flex-col items-center gap-2 text-foreground/60 transition-colors duration-500 hover:text-foreground sm:mx-12">
            <span className="whitespace-nowrap font-display text-[clamp(1.6rem,3vw,2.4rem)] font-medium tracking-[-0.045em]">{c.name}</span>
            {c.caption && <span className="whitespace-nowrap font-mono text-[0.58rem] uppercase tracking-[0.2em] text-muted">{c.caption}</span>}
          </div>
        ))}
      </Marquee>
    </section>
  );
}
