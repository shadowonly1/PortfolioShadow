"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { getContent } from "@/lib/content";
import { profile } from "@/lib/data";
import { getDictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { ChapterLabel } from "./ChapterIntro";
import { Container } from "./Container";
import { FloatingInput, FloatingTextarea } from "./FloatingField";
import { EASE, Reveal, RevealText } from "./Reveal";
import { VisorScreen } from "./visor/VisorScreen";

type Status = "idle" | "submitting" | "success" | "error";

const FORMSUBMIT_EMAIL = profile.email;

export function Contact({ lang }: { lang: Lang }) {
  const t = getDictionary(lang).contact;
  const { location } = getContent(lang).profile;
  const channels = [
    { label: "Email", value: profile.email, href: `mailto:${profile.email}`, external: false },
    { label: "WhatsApp", value: profile.phone, href: `https://wa.me/${profile.phone.replace(/\D/g, "")}`, external: true },
    { label: "LinkedIn", value: "Shadow", href: profile.linkedin, external: true },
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
    <section id="contact" data-theme="ink" className="relative overflow-hidden bg-background pb-14 sm:pb-20 text-foreground">
      {/* Scène finale : la visière allumée, seule lumière dans le noir. */}
      <div className="relative flex flex-col lg:min-h-[100svh] justify-end">
        <motion.div
          aria-hidden
          initial={{ opacity: 0, scale: 1.08 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 2.2, ease: EASE }}
          className="absolute inset-0 max-lg:bottom-auto max-lg:h-[62svh] max-lg:[mask-image:linear-gradient(black_62%,transparent)] lg:left-[41%] lg:right-[-13%] lg:[mask-image:linear-gradient(to_right,transparent,black_30%)]"
        >
          <div className="visor-cover">
            <div className="visor-cover-box">
              <Image src="/images/portrait-scene.jpg" alt="" fill sizes="100vw" quality={85} />
              <VisorScreen show={{ kind: "prompt", ...getDictionary(lang).visor.contact }} className="visor-cover-glass" />
            </div>
          </div>
        </motion.div>
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgb(var(--background))_8%,rgb(var(--background)/0.8)_42%,transparent_64%),linear-gradient(to_bottom,rgb(var(--background)),transparent_9%)] lg:bg-[linear-gradient(to_top,rgb(var(--background)),transparent_48%),linear-gradient(to_right,rgb(var(--background))_30%,rgb(var(--background)/0.35)_48%,transparent_60%),linear-gradient(to_bottom,rgb(var(--background)),transparent_16%)]" />

        <Container className="relative pb-10 pt-[46svh] lg:pb-20 lg:pt-40">
          <ChapterLabel lang={lang} n={7} label={t.label} />
          <RevealText lines={t.title} className="headline mt-6 text-[clamp(2.4rem,11.4vw,4.6rem)] md:text-[clamp(4rem,min(8.6vw,16svh),10rem)]" />
          <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-5">
            <a href={`mailto:${profile.email}`} data-cursor={t.write} className="btn btn-solid max-sm:w-full">
              {t.cta} <span aria-hidden>→</span>
            </a>
            <p className="text-[0.95rem] text-foreground/75">
              {t.available}, {location}
            </p>
          </div>
        </Container>
      </div>

      <Container className="pt-6">
        <div className="grid gap-8 border-t pt-8 lg:grid-cols-4 lg:gap-0">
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

        <div className="mt-12 grid gap-8 border-t sm:mt-16 pt-8 lg:grid-cols-4 lg:gap-0">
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
                    <p className="font-display text-display-sm font-medium">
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
                className="group mt-2 flex items-center justify-between border-b border-foreground pb-3 font-display text-2xl font-medium tracking-[-0.03em] text-foreground transition-colors duration-500 hover:border-accent hover:text-accent-soft disabled:cursor-not-allowed disabled:opacity-50"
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
