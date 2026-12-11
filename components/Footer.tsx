import { getContent } from "@/lib/content";
import { profile } from "@/lib/data";
import { getDictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { Container } from "./Container";

const socials = [
  { label: "GitHub", href: profile.github },
  { label: "LinkedIn", href: profile.linkedin },
  { label: "Behance", href: profile.behance },
  { label: "Instagram", href: profile.instagram },
  { label: "X", href: profile.twitter },
];

export function Footer({ lang }: { lang: Lang }) {
  const t = getDictionary(lang).footer;
  const { location } = getContent(lang).profile;
  return (
    <footer data-theme="dark" className="relative overflow-hidden border-t bg-surface pt-12 text-foreground">
      <Container>
        <div className="grid gap-8 font-mono text-label uppercase text-muted sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-1">
            <span className="text-foreground">{profile.name}</span>
            <span>{t.role}</span>
            {/* Lien croisé avec le studio : les deux sites se renforcent dans Google */}
            <a href="https://shadow.elimaneba.dev" target="_blank" rel="noopener" className="link-underline w-fit pb-0.5 text-foreground">
              {t.studio} ↗
            </a>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-foreground">{location}</span>
            <span>14.69° N / 17.44° W</span>
          </div>
          <ul className="flex flex-wrap gap-x-5 gap-y-1 lg:col-span-2 lg:justify-end">
            {socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="link-underline pb-0.5 text-foreground">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Container>



      <Container className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t pb-24 pt-5 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
        <span>© {new Date().getFullYear()} {profile.name}</span>
        <span className="text-muted/50">{profile.alias}</span>
        <a href="#main-content" className="text-foreground">
          {t.top}
        </a>
      </Container>
    </footer>
  );
}
