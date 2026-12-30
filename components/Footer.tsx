import { getContent } from "@/lib/content";
import { profile } from "@/lib/data";
import { getDictionary } from "@/lib/dictionary";
import { localePath, type Lang } from "@/lib/i18n";
import { Container } from "./Container";

const socials = [
  { label: "GitHub", href: profile.github },
  { label: "LinkedIn", href: profile.linkedin },
  { label: "Behance", href: profile.behance },
  { label: "Instagram", href: profile.instagram },
  { label: "X", href: profile.twitter },
];

export function Footer({ lang }: { lang: Lang }) {
  const dict = getDictionary(lang);
  const t = dict.footer;
  const { location } = getContent(lang).profile;
  const nav = (["about", "work", "services", "experience", "articles", "contact"] as const).map((id) => ({
    label: dict.nav[id],
    href: id === "articles" ? localePath(lang, "/articles") : localePath(lang, `/#${id}`),
  }));

  return (
    <footer data-theme="ink" className="relative overflow-hidden border-t bg-background pt-12 sm:pt-14 text-foreground">
      <Container>
        <div className="grid grid-cols-[2fr_3fr] gap-x-4 gap-y-9 sm:gap-10 lg:grid-cols-4 lg:gap-0">
          <div className="max-sm:col-span-2 lg:pr-10">
            {/* L'esprit du studio (« Born in the dark. Built to create. »), à la première personne */}
            <p className="text-2xl font-medium leading-[1.08] tracking-[-0.04em]">
              <span className="block text-foreground/45">{dict.contact.signature[0]}</span>
              <span className="block">{dict.contact.signature[1]}</span>
            </p>
          </div>
          <ul className="flex flex-col sm:gap-1.5">
            {nav.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="link-underline inline-block py-1.5 sm:py-0 sm:pb-0.5 font-mono text-[0.75rem] uppercase tracking-[0.08em] sm:text-[0.68rem] sm:tracking-[0.2em] text-foreground">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-1.5 max-sm:gap-3 max-sm:pt-1.5 font-mono text-[0.75rem] uppercase tracking-[0.08em] sm:text-[0.68rem] sm:tracking-[0.2em] text-muted">
            <span className="text-foreground">{location}</span>
            <span>{t.role}</span>
            {/* Lien croisé avec le studio : les deux sites se renforcent dans Google */}
            <a href="https://design.elimaneba.dev" target="_blank" rel="noopener" className="link-underline mt-2 w-fit pb-0.5 text-foreground">
              {t.studio} ↗
            </a>
          </div>
          <div className="flex flex-col gap-1.5 max-sm:col-span-2 max-sm:border-t max-sm:pt-6 lg:items-end">
            <a href="#main-content" className="font-mono text-[0.75rem] uppercase tracking-[0.08em] sm:text-[0.68rem] sm:tracking-[0.2em] text-foreground">
              {t.top}
            </a>
            <span className="font-mono text-[0.75rem] uppercase tracking-[0.08em] sm:text-[0.68rem] sm:tracking-[0.2em] text-muted">
              © {new Date().getFullYear()} {profile.name}
            </span>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 lg:justify-end">
              {socials.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="link-underline inline-block py-2 font-mono text-[0.75rem] uppercase tracking-[0.06em] text-muted sm:py-0 sm:pb-0.5 sm:text-[0.62rem] sm:tracking-[0.2em] hover:text-foreground">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>

      {/* Signature géante, coupée par le bas de page */}
      <p
        aria-hidden
        className="pointer-events-none mt-8 select-none whitespace-nowrap px-4 pb-8 sm:mt-16 font-display text-[clamp(3.6rem,17.6vw,19rem)] font-medium uppercase leading-[0.72] tracking-[-0.07em] text-surfaceRaised sm:px-8 sm:pb-0 lg:px-12"
      >
        Elimane Ba
      </p>
    </footer>
  );
}
