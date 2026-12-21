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
  const nav = (["about", "work", "experience", "articles", "contact"] as const).map((id) => ({
    label: dict.nav[id],
    href: id === "articles" ? localePath(lang, "/articles") : localePath(lang, `/#${id}`),
  }));

  return (
    <footer data-theme="paper" className="grid-lines relative overflow-hidden border-t bg-background pt-12 text-foreground">
      <Container>
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
          <div>
            <span className="flex size-10 items-center justify-center rounded-lg bg-accent font-display text-sm font-semibold tracking-tight text-accent-ink shadow-[0_0_30px_-4px_rgb(var(--accent)/0.9)]">
              EB
            </span>
          </div>
          <ul className="flex flex-col gap-1.5">
            {nav.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="link-underline pb-0.5 font-mono text-[0.68rem] uppercase tracking-[0.2em] text-foreground">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-1.5 font-mono text-[0.68rem] uppercase tracking-[0.2em] text-muted">
            <span className="text-foreground">{location}</span>
            <span>{t.role}</span>
            {/* Lien croisé avec le studio : les deux sites se renforcent dans Google */}
            <a href="https://design.elimaneba.dev" target="_blank" rel="noopener" className="link-underline mt-2 w-fit pb-0.5 text-foreground">
              {t.studio} ↗
            </a>
          </div>
          <div className="flex flex-col gap-1.5 lg:items-end">
            <a href="#main-content" className="font-mono text-[0.68rem] uppercase tracking-[0.2em] text-foreground">
              {t.top}
            </a>
            <span className="font-mono text-[0.68rem] uppercase tracking-[0.2em] text-muted">
              © {new Date().getFullYear()} {profile.name}
            </span>
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 lg:justify-end">
              {socials.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="link-underline pb-0.5 font-mono text-[0.62rem] uppercase tracking-[0.2em] text-muted hover:text-foreground">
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
        className="pointer-events-none mt-16 select-none whitespace-nowrap px-4 pb-24 font-display text-[clamp(4rem,15.5vw,15rem)] font-medium uppercase leading-[0.7] tracking-[-0.06em] text-accent-soft/[0.14] [text-shadow:0_0_80px_rgb(47_107_255/0.45)] sm:px-8 sm:pb-0 lg:px-12"
      >
        Elimane Ba
      </p>
    </footer>
  );
}
