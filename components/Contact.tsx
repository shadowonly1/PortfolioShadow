"use client";

import { FormEvent, useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { getContent } from "@/lib/content";
import { profile } from "@/lib/data";
import { getDictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { Container } from "./Container";
import { FloatingInput, FloatingTextarea } from "./FloatingField";
import { EASE, Reveal, RevealText } from "./Reveal";

type Status = "idle" | "submitting" | "success" | "error";

const FORMSUBMIT_EMAIL = "elimaneba3@gmail.com";

export function Contact({ lang }: { lang: Lang }) {
  const t = getDictionary(lang).contact;
  const { location } = getContent(lang).profile;
  const channels = [
    { label: "Email", value: profile.email, href: `mailto:${profile.email}`, external: false },
    { label: "WhatsApp", value: profile.phone, href: `https://wa.me/${profile.phone.replace(/\D/g, "")}`, external: true },
    { label: "LinkedIn", value: "in/elimane-ba", href: profile.linkedin, external: true },
    { label: "GitHub", value: "shadowonly1", href: profile.github, external: true },
  ];
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const subject = String(data.get("subject") || "").trim();
    const message = String(data.get("message") || "").trim();

    // Honeypot : un humain ne voit pas ce champ, un bot le remplit.
    if (String(data.get("_honey") || "")) {
      setStatus("success");
      form.reset();
      return;
    }

    if (!name || !email || !message) {
      setStatus("error");
      setError(t.errRequired);
      return;
    }

    setStatus("submitting");
    try {
      const payload = new FormData();
      payload.append("name", name);
      payload.append("email", email);
      payload.append("subject", subject || "Nouveau message via le portfolio");
      payload.append("message", message);
      // Sujet en français pour la boîte de réception, avec la langue du visiteur.
      payload.append("_subject", `Portfolio (${lang.toUpperCase()}) — message de ${name}`);
      payload.append("_template", "box");
      payload.append("_captcha", "false");
      payload.append("_honey", "");

      const response = await fetch(`https://formsubmit.co/ajax/${FORMSUBMIT_EMAIL}`, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: payload,
      });

      if (!response.ok) throw new Error("Envoi échoué");

      setStatus("success");
      form.reset();
    } catch {
      setStatus("error");
      setError(t.errSend);
    }
  }

  return (
    <section id="contact" data-theme="paper" className="section grid-lines overflow-hidden pb-16 sm:pb-20">
      <Container>
        <div className="flex items-baseline justify-between gap-6">
          <span className="kicker">
            <span className="text-foreground">07</span> — {t.label}
          </span>
          <DakarClock />
        </div>

        <RevealText
          lines={[t.title[0], <span key="s" className="text-muted">{t.title[1]}</span>]}
          className="mt-12 font-display text-[clamp(2.8rem,8.2vw,7.4rem)] font-light leading-[0.98] tracking-[-0.055em] text-foreground sm:mt-16"
        />

        <Reveal delay={0.2} className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5">
          <a
            href={`mailto:${profile.email}`}
            data-cursor={t.write}
            className="group inline-flex items-center gap-5 rounded-full border border-accent-soft/50 bg-accent/10 py-1.5 pl-6 pr-1.5 font-mono text-[0.7rem] uppercase tracking-[0.2em] text-foreground shadow-[0_0_40px_-10px_rgb(var(--accent)/0.8)] transition-all duration-500 hover:border-accent hover:bg-accent hover:text-accent-ink"
          >
            {t.cta}
            <span className="round-btn group-hover:-rotate-45 group-hover:bg-accent group-hover:text-accent-ink">
              <ArrowUpRight aria-hidden className="size-4" strokeWidth={1.6} />
            </span>
          </a>
          <p className="kicker flex items-center gap-3 text-foreground">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-60 motion-safe:animate-pulse-glow" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            {t.available} — {location}
          </p>
        </Reveal>

        <div className="mt-20 grid gap-8 border-t pt-8 sm:mt-28 lg:grid-cols-4 lg:gap-0">
          <p className="kicker pt-1">{t.reach}</p>
          <ul className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:col-span-3 lg:grid-cols-4">
            {channels.map((c, i) => (
              <Reveal as="li" key={c.label} delay={i * 0.06}>
                <a href={c.href} {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="group block">
                  <span className="kicker block">{c.label}</span>
                  <span className="mt-2 flex items-baseline gap-1.5 break-all text-lg text-foreground">
                    <span className="link-underline pb-0.5">{c.value}</span>
                    <span aria-hidden className="text-muted transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                      ↗
                    </span>
                  </span>
                </a>
              </Reveal>
            ))}
          </ul>
        </div>

        <div className="mt-16 grid gap-8 border-t pt-8 lg:grid-cols-4 lg:gap-0">
          <p className="kicker pt-1">{t.orWrite}</p>
          <Reveal delay={0.1} className="lg:col-span-2">
            <form onSubmit={handleSubmit} noValidate className="relative flex flex-col gap-6">
              <AnimatePresence>
                {status === "success" && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5, ease: EASE }}
                    role="status"
                    className="absolute inset-0 z-10 flex flex-col items-start justify-center gap-4 bg-background"
                  >
                    <p className="font-display text-display-sm font-light">
                      {t.sent}<span className="text-accent">.</span>
                    </p>
                    <p className="text-sm text-muted">{t.thanks}</p>
                    <button
                      type="button"
                      onClick={() => setStatus("idle")}
                      className="link-underline pb-1 font-mono text-label uppercase text-foreground"
                    >
                      {t.another}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
                <label htmlFor="_honey">{t.honey}</label>
                <input id="_honey" name="_honey" type="text" tabIndex={-1} autoComplete="off" />
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <FloatingInput id="name" name="name" label={t.name} type="text" autoComplete="name" required />
                <FloatingInput id="email" name="email" label={t.email} type="email" autoComplete="email" required />
              </div>
              <FloatingInput id="subject" name="subject" label={t.subject} type="text" autoComplete="off" />
              <FloatingTextarea id="message" name="message" label={t.message} rows={4} required />

              {status === "error" && error && (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={status === "submitting"}
                className="group mt-2 flex items-center justify-between border-b border-foreground pb-3 font-display text-2xl font-light tracking-[-0.03em] text-foreground transition-colors duration-500 hover:border-accent hover:text-accent-soft disabled:cursor-not-allowed disabled:opacity-50"
              >
                {status === "submitting" ? t.sending : t.send}
                <span aria-hidden className="transition-transform duration-500 ease-editorial group-hover:translate-x-2">
                  →
                </span>
              </button>
            </form>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

/** Heure locale de Dakar (GMT), mise à jour chaque minute. */
function DakarClock() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const tick = () =>
      setTime(new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Dakar" }).format(new Date()));
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <span className="kicker" suppressHydrationWarning>
      Dakar <span className="text-foreground">{time ?? "--:--"}</span> GMT
    </span>
  );
}
