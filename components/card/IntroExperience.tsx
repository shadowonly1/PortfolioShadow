"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { cardText, type IntroVideo } from "@/lib/card";
import type { Lang } from "@/lib/i18n";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { playCue, type Cue } from "./cardSound";
import { CardReveal } from "./CardReveal";
import { ContactInterface } from "./ContactInterface";
import { CreatorVideo } from "./CreatorVideo";
import { DigitalPortal } from "./DigitalPortal";
import { ExperienceControls } from "./ExperienceControls";
import { IdentityReveal } from "./IdentityReveal";
import { NFCCard3D, type CardStage } from "./NFCCard3D";

type Phase = "gate" | "card" | "creator" | "identity" | "universe";

/** L'écran final a sa propre adresse : on y revient avec le bouton Retour, ou directement (/card#contact). */
const FINAL_HASH = "#contact";

/**
 * Chef d'orchestre de la carte NFC :
 * portail → carte 3D → Elimane → identité → univers digital.
 */
export function IntroExperience({ lang, intro }: { lang: Lang; intro: IntroVideo }) {
  const t = cardText(lang);
  const still = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("gate");
  const [leaving, setLeaving] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [sound, setSound] = useState(intro.spoken);
  const [blocked, setBlocked] = useState(false);

  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<CardStage>(null);
  const iris = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const soundRef = useRef(sound);
  soundRef.current = sound;
  // Chaque passage a son numéro : une 3D qui finit de charger après « Passer » ne relance rien.
  const pass = useRef(0);

  const cue = useCallback((c: Cue) => {
    if (soundRef.current) playCue(c);
  }, []);

  const closeIris = () => {
    const el = iris.current;
    if (!el) return;
    el.style.visibility = "hidden";
    el.style.clipPath = "circle(0px at 50% 36%)";
  };

  const go = useCallback((next: Phase) => {
    if (next !== "card" && next !== "creator") {
      stage.current?.stop();
      video.current?.pause();
    }
    setPhase(next);
    const url = window.location.pathname + window.location.search;
    window.history.replaceState(window.history.state, "", next === "universe" ? url + FINAL_HASH : url);
  }, []);

  // Arrivée directe sur l'écran final (retour depuis le portfolio, lien partagé).
  useEffect(() => {
    if (window.location.hash === FINAL_HASH) setPhase("universe");
  }, []);

  // Le titre de la nouvelle scène reçoit le focus : lecteurs d'écran et clavier suivent l'histoire.
  useEffect(() => {
    if (phase !== "identity" && phase !== "universe") return;
    closeIris();
    const id = window.setTimeout(() => root.current?.querySelector<HTMLElement>("[data-scene-title]")?.focus({ preventScroll: true }), 900);
    return () => clearTimeout(id);
  }, [phase]);

  const startVideo = useCallback(() => {
    const v = video.current;
    if (!v) return;
    setBlocked(false);
    v.play().catch(() => {
      // Son refusé par le navigateur : on lance sans le son plutôt que pas du tout.
      v.muted = true;
      setSound(false);
      v.play().catch(() => setBlocked(true));
    });
  }, []);

  const enter = useCallback(async () => {
    if (phaseRef.current !== "gate" || leaving) return;
    const id = ++pass.current;
    setLeaving(true);
    setBlocked(false);
    cue("pulse");

    // Pendant le geste du visiteur : lecture puis pause, ce qui autorise la vidéo à démarrer plus tard.
    const v = video.current;
    if (v) {
      v.muted = !soundRef.current;
      v.play()
        .then(() => {
          if (phaseRef.current !== "creator") {
            v.pause();
            v.currentTime = 0;
          }
        })
        .catch(() => undefined);
    }

    const ready = still ? false : await stage.current?.play();
    if (id !== pass.current) return stage.current?.stop();
    setFallback(!ready);
    setPhase("card");
    setLeaving(false);
  }, [cue, leaving, still]);

  const openPortal = useCallback(
    (radius: number) => {
      const el = iris.current;
      if (!el || (phaseRef.current !== "card" && phaseRef.current !== "creator")) return;
      el.style.visibility = "visible";
      el.style.clipPath = `circle(${radius}px at 50% 36%)`;
      if (phaseRef.current === "card") {
        phaseRef.current = "creator";
        setPhase("creator");
        startVideo();
      }
    },
    [startVideo]
  );

  const opened = useCallback(() => {
    setFallback(false);
    if (iris.current && phaseRef.current === "creator") iris.current.style.clipPath = "none";
  }, []);

  const lost = useCallback(() => {
    // Contexte 3D perdu en pleine scène : la version CSS prend le relais.
    if (phaseRef.current === "card") setFallback(true);
  }, []);

  const skip = () => {
    pass.current++;
    setLeaving(false);
    setFallback(false);
    go("universe");
  };

  const replay = () => {
    pass.current++;
    if (video.current) video.current.currentTime = 0;
    go("gate");
  };

  const toggleSound = () => {
    const next = !sound;
    setSound(next);
    soundRef.current = next;
    if (video.current) video.current.muted = !next;
    if (next) playCue("tick");
  };

  const orbit = useCallback((y: number, r: number) => stage.current?.orbit(y, r), []);

  return (
    <div ref={root} data-lenis-prevent className="fixed inset-0 select-none overflow-hidden bg-background text-foreground">
      <div aria-hidden className={`card-glow ${phase === "gate" ? "opacity-50" : "opacity-100"}`} />

      <CreatorVideo
        ref={iris}
        videoRef={video}
        t={t}
        intro={intro}
        muted={!sound}
        active={phase === "creator"}
        blocked={blocked}
        onPlay={startVideo}
        onEnd={() => phaseRef.current === "creator" && go("identity")}
      />

      <NFCCard3D
        ref={stage}
        still={still}
        visible={!fallback && (phase === "card" || phase === "creator" || phase === "universe")}
        interactive={!fallback && phase === "card"}
        label={t.card.alt}
        onPortal={openPortal}
        onDissolve={() => cue("whoosh")}
        onOpened={opened}
        onLost={lost}
      />
      {fallback && <CardReveal still={still} label={t.card.alt} onPortal={openPortal} onOpened={opened} />}

      <AnimatePresence>
        {phase === "gate" && <DigitalPortal key="gate" t={t} leaving={leaving} onEnter={enter} />}
        {phase === "identity" && <IdentityReveal key="identity" t={t} onNext={() => go("universe")} onTick={() => cue("tick")} />}
        {phase === "universe" && <ContactInterface key="universe" t={t} lang={lang} onOrbit={orbit} onTick={() => cue("tick")} />}
      </AnimatePresence>

      <ExperienceControls
        t={t}
        lang={lang}
        sound={sound}
        onSound={toggleSound}
        onSkip={phase === "universe" ? undefined : skip}
        onReplay={phase === "universe" ? replay : undefined}
      />
    </div>
  );
}
