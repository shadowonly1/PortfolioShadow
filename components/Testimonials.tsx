import type { Lang } from "@/lib/i18n";
import { testimonials } from "@/lib/testimonials";
import { cn } from "@/lib/utils";
import { Container } from "./Container";
import { Reveal } from "./Reveal";

/** Avis de clients. Rien ne s'affiche tant qu'aucun avis réel n'a été ajouté (lib/testimonials.ts). */
export function Testimonials({ lang }: { lang: Lang }) {
  if (testimonials.length === 0) return null;
  const en = lang === "en";
  return (
    <section aria-label={en ? "Client reviews" : "Avis de clients"} data-theme="ink" className="bg-background pb-24 text-foreground sm:pb-32">
      <Container>
        <ul className={cn("grid gap-12 border-t pt-12 lg:gap-10", testimonials.length > 1 && "md:grid-cols-2", testimonials.length > 2 && "lg:grid-cols-3")}>
          {testimonials.map((x, i) => (
            <Reveal as="li" key={x.name} delay={i * 0.08}>
              <figure className="flex h-full flex-col justify-between gap-8">
                <blockquote className="text-balance text-[1.35rem] font-medium leading-[1.35] tracking-[-0.02em] sm:text-2xl">
                  {en ? `“${x.quoteEn ?? x.quote}”` : `« ${x.quote} »`}
                </blockquote>
                <figcaption>
                  <span className="block font-medium">{x.name}</span>
                  <span className="mt-0.5 block text-[0.95rem] text-muted">
                    {x.href ? (
                      <a href={x.href} target="_blank" rel="noopener noreferrer" className="link-underline pb-0.5">
                        {(en && x.roleEn) || x.role}
                      </a>
                    ) : (
                      (en && x.roleEn) || x.role
                    )}
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </ul>
      </Container>
    </section>
  );
}
