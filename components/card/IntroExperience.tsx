"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { cardText } from "@/lib/card";
import { profile } from "@/lib/data";
import type { Lang } from "@/lib/i18n";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { LangSwitch } from "../LangSwitch";
import { CardReveal } from "./CardReveal";
import { useVoice, whoosh } from "./cardSound";
import type { PortraitBox } from "./cardScene";
import { EBMark } from "./EBMark";
import { NFCCard3D, type CardStage } from "./NFCCard3D";
import { SoundBars } from "./SoundBars";
import { WelcomePortrait } from "./WelcomePortrait";
import { WelcomeScreen } from "./WelcomeScreen";

type Phase = "loading" | "card" | "welcome";

/** L'accueil a sa propre adresse : le bouton Retour depuis le portfolio y revient sans rejouer la carte. */
const WELCOME_HASH = "#contact";

/** Carte NFC : dès le scan, la carte s'anime et la voix souhaite la bienvenue ; ses particules deviennent l'accueil. */
export function IntroExperience({ lang }: { lang: Lang }) {
  const t = cardText(lang);
  const still = useReducedMotion();
  const voice = useVoice(t.voice.src);
  const [phase, setPhase] = useState<Phase>("loading");
  const [fallback, setFallback] = useState(false);
  // La voix a été entendue (ou n'a pas à l'être) : plus rien ne la relance, sauf le bouton du son.
  const [spoken, setSpoken] = useState(false);
  const stage = useRef<CardStage>(null);
  const phaseRef = useRef<Phase>(phase);
  phaseRef.current = phase;
  // Chaque passage a son numéro : une 3D qui finit de charger après « Passer » ne relance rien.
  const pass = useRef(0);
  const voiceRef = useRef(voice);
  voiceRef.current = voice;

  const setUrl = (hash: string) =>
    window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search + hash);

  const speak = useCallback(async () => {
    if (await voiceRef.current.play()) setSpoken(true);
  }, []);

  const welcome = useCallback(() => {
    if (phaseRef.current === "welcome") return;
    phaseRef.current = "welcome";
    pass.current++;
    setFallback(false);
    setPhase("welcome");
    setUrl(WELCOME_HASH);
  }, []);

  const start = useCallback(async () => {
    const id = ++pass.current;
    phaseRef.current = "loading";
    setPhase("loading");
    setSpoken(false);
    setUrl("");
    // Lu directement : le réglage « mouvement réduit » doit compter dès la première image.
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ready = calm ? false : await stage.current?.play();
    if (id !== pass.current) return;
    setFallback(!ready);
    phaseRef.current = "card";
    setPhase("card");
    // La carte entre en scène : la voix part avec elle.
    void speak();
  }, [speak]);

  // Au scan : la carte part toute seule. Retour depuis le portfolio : directement l'accueil, sans voix.
  useEffect(() => {
    if (window.location.hash === WELCOME_HASH) {
      phaseRef.current = "welcome";
      setPhase("welcome");
      setSpoken(true);
    } else void start();
    const passes = pass;
    return () => {
      passes.current++;
    };
  }, [start]);

  // Son refusé au scan : le premier toucher, n'importe où, lance la voix aussitôt.
  useEffect(() => {
    if (spoken) return;
    let last = -1000;
    const onTouch = (e: Event) => {
      // Un toucher émet « touchend » puis « click » : on n'en compte qu'un.
      if (e.timeStamp - last < 700) return;
      last = e.timeStamp;
      if ((e.target as Element | null)?.closest?.("a, button")) return;
      if (phaseRef.current === "loading") voiceRef.current.arm();
      else void speak();
    };
    window.addEventListener("click", onTouch);
    window.addEventListener("touchend", onTouch, { passive: true });
    return () => {
      window.removeEventListener("click", onTouch);
      window.removeEventListener("touchend", onTouch);
    };
  }, [spoken, speak]);

  // L'accueil suit le doigt, la souris ou l'inclinaison du téléphone (sans demander d'autorisation).
  useEffect(() => {
    if (phase !== "welcome" || still) return;
    const onMove = (e: PointerEvent) => stage.current?.look((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma !== null && e.beta !== null) stage.current?.look(e.gamma / 28, (e.beta - 45) / 28);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("deviceorientation", onTilt);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("deviceorientation", onTilt);
    };
  }, [phase, still]);

  const place = useCallback((box: PortraitBox) => stage.current?.welcome(box), []);
  const showing = phase !== "welcome";

  return (
    <div data-lenis-prevent className="fixed inset-0 select-none overflow-hidden bg-background text-foreground">
      <div aria-hidden className={`card-glow ${showing ? "opacity-100" : "opacity-0"}`} />
      {phase === "loading" && <span aria-hidden className="visor-line absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" />}

      <AnimatePresence>{phase === "welcome" && <WelcomePortrait key="portrait" alt={t.portrait} onPlace={place} />}</AnimatePresence>

      <NFCCard3D
        ref={stage}
        still={still}
        visible={!fallback}
        interactive={!fallback && phase === "card"}
        label={t.card.alt}
        onDissolve={whoosh}
        onWelcome={welcome}
        onLost={() => phaseRef.current === "card" && setFallback(true)}
      />
      {fallback && phase === "card" && <CardReveal still={still} label={t.card.alt} onDone={welcome} />}

      {/* Ombre de lecture : le portrait se fond dans le noir sous le titre. */}
      {!showing && <div aria-hidden className="welcome-shade pointer-events-none absolute inset-0 z-[15]" />}

      <AnimatePresence>{phase === "welcome" && <WelcomeScreen key="welcome" t={t} lang={lang} />}</AnimatePresence>

      {phase === "card" && !spoken && (
        <p className="fade-in pointer-events-none absolute inset-x-0 bottom-[max(3rem,calc(env(safe-area-inset-bottom)+2rem))] z-20 flex flex-col items-center gap-4 px-6 text-center text-[1.1rem] [--d:0.5s]">
          {t.voice.hint}
          <span aria-hidden className="visor-line" />
        </p>
      )}

      <div className="pointer-events-none absolute inset-x-0 top-0 z-40 grid grid-cols-[1fr_auto_1fr] items-center px-3 pt-[max(0.6rem,env(safe-area-inset-top))]">
        <div className="flex items-center">
          <LangSwitch lang={lang} className="pointer-events-auto z-auto h-11 border-0 px-2 text-[0.8rem] tracking-[0.06em]" />
          <button
            type="button"
            onClick={() => (voice.playing ? voice.stop() : void speak())}
            aria-label={voice.playing ? t.voice.stop : t.voice.play}
            className="pointer-events-auto flex size-11 items-center justify-center text-foreground/80 transition-colors hover:text-foreground"
          >
            <SoundBars on={voice.playing} />
          </button>
        </div>
        {showing ? <span /> : (
          <span role="img" aria-label={profile.name} className="fade-in [--d:1.2s]">
            <EBMark className="w-9" />
          </span>
        )}
        <button
          type="button"
          onClick={() => {
            if (showing) return welcome();
            voice.stop();
            voice.arm();
            void start();
          }}
          className="pointer-events-auto flex h-11 items-center justify-self-end px-2 text-[0.92rem] text-foreground/80 transition-colors hover:text-foreground"
        >
          {showing ? t.card.skip : t.card.replay}
        </button>
      </div>
    </div>
  );
}
