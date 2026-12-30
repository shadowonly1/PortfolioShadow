"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { cardText } from "@/lib/card";
import type { Lang } from "@/lib/i18n";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { LangSwitch } from "../LangSwitch";
import { CardReveal } from "./CardReveal";
import { useVoice, whoosh } from "./cardSound";
import { NFCCard3D, type CardStage } from "./NFCCard3D";
import { SoundBars } from "./SoundBars";
import { WelcomeScreen } from "./WelcomeScreen";

type Phase = "loading" | "card" | "welcome";

/** L'accueil a sa propre adresse : le bouton Retour depuis le portfolio y revient sans rejouer la carte. */
const WELCOME_HASH = "#contact";

/** Carte NFC : dès le scan, la carte s'anime ; ses particules deviennent l'accueil, et la voix souhaite la bienvenue. */
export function IntroExperience({ lang }: { lang: Lang }) {
  const t = cardText(lang);
  const still = useReducedMotion();
  const voice = useVoice(t.voice.src);
  const [phase, setPhase] = useState<Phase>("loading");
  const [fallback, setFallback] = useState(false);
  const stage = useRef<CardStage>(null);
  const phaseRef = useRef<Phase>(phase);
  phaseRef.current = phase;
  // Chaque passage a son numéro : une 3D qui finit de charger après « Passer » ne relance rien.
  const pass = useRef(0);
  const voiceRef = useRef(voice);
  voiceRef.current = voice;

  const setUrl = (hash: string) =>
    window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search + hash);

  const welcome = useCallback(() => {
    if (phaseRef.current === "welcome") return;
    phaseRef.current = "welcome";
    pass.current++;
    setFallback(false);
    setPhase("welcome");
    setUrl(WELCOME_HASH);
    void voiceRef.current.play();
  }, []);

  const start = useCallback(async () => {
    const id = ++pass.current;
    voiceRef.current.stop();
    phaseRef.current = "loading";
    setPhase("loading");
    setUrl("");
    // Lu directement : le réglage « mouvement réduit » doit compter dès la première image.
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ready = calm ? false : await stage.current?.play();
    if (id !== pass.current) return;
    setFallback(!ready);
    phaseRef.current = "card";
    setPhase("card");
  }, []);

  // Au scan : la carte part toute seule. Retour depuis le portfolio : directement l'accueil, sans voix.
  useEffect(() => {
    if (window.location.hash === WELCOME_HASH) {
      phaseRef.current = "welcome";
      setPhase("welcome");
    } else void start();
    const passes = pass;
    return () => {
      passes.current++;
    };
  }, [start]);

  // Premier toucher : il arme la voix pendant la carte, ou la lance si l'accueil est déjà là.
  const { armed } = voice;
  useEffect(() => {
    if (armed) return;
    let last = 0;
    const onTouch = (e: Event) => {
      // Un toucher émet « touchend » puis « click » : on n'en compte qu'un.
      if (e.timeStamp - last < 700) return;
      last = e.timeStamp;
      if (phaseRef.current !== "welcome") voiceRef.current.arm();
      else if (!(e.target as Element | null)?.closest?.("a, button")) void voiceRef.current.play();
    };
    window.addEventListener("click", onTouch);
    window.addEventListener("touchend", onTouch, { passive: true });
    return () => {
      window.removeEventListener("click", onTouch);
      window.removeEventListener("touchend", onTouch);
    };
  }, [armed]);

  const orbit = useCallback((y: number, r: number) => stage.current?.orbit(y, r), []);
  const showing = phase !== "welcome";

  return (
    <div data-lenis-prevent className="fixed inset-0 select-none overflow-hidden bg-background text-foreground">
      <div aria-hidden className="card-glow" />
      {phase === "loading" && <span aria-hidden className="visor-line absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" />}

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

      <AnimatePresence>
        {phase === "welcome" && (
          <WelcomeScreen
            key="welcome"
            t={t}
            lang={lang}
            playing={voice.playing}
            onVoice={() => (voice.playing ? voice.stop() : void voice.play())}
            onOrbit={orbit}
          />
        )}
      </AnimatePresence>

      {phase === "card" && (
        <p className="fade-in pointer-events-none absolute inset-x-0 bottom-[max(2.5rem,calc(env(safe-area-inset-bottom)+1.5rem))] z-20 flex items-center justify-center gap-2.5 px-6 text-center text-[1rem] text-foreground/80 [--d:0.9s]">
          <SoundBars on={armed} />
          {armed ? t.voice.armed : t.voice.hint}
        </p>
      )}

      <div className="pointer-events-none absolute inset-x-0 top-0 z-40 flex items-center justify-between px-3 pt-[max(0.6rem,env(safe-area-inset-top))]">
        <LangSwitch lang={lang} className="pointer-events-auto z-auto h-11 border-0 px-2 text-[0.8rem] tracking-[0.06em]" />
        <button
          type="button"
          onClick={showing ? welcome : start}
          className="pointer-events-auto flex h-11 items-center px-2 text-[0.92rem] text-foreground/75 transition-colors hover:text-foreground"
        >
          {showing ? t.card.skip : t.card.replay}
        </button>
      </div>
    </div>
  );
}
