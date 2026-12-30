"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** 50 ms de silence : le lire pendant un toucher autorise ensuite la voix à partir seule, même sur iPhone. */
const SILENCE = "data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACAgICA" + "gICAgICAgICA".repeat(44);

let ctx: AudioContext | null = null;

/** Souffle discret quand la carte se désagrège. Synthétisé : aucun fichier à charger. */
export function whoosh() {
  if (!ctx || ctx.state !== "running") return;
  const now = ctx.currentTime;
  const len = 2.2;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = 0.9;
  filter.frequency.setValueAtTime(180, now);
  filter.frequency.exponentialRampToValueAtTime(2200, now + 1.3);
  filter.frequency.exponentialRampToValueAtTime(400, now + len);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.12, now + 1.1);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + len);
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start(now);
}

/**
 * Voix off de l'accueil. Les navigateurs refusent tout son avant un premier toucher :
 * - si le visiteur touche l'écran pendant l'animation, la voix est « armée » et part avec l'accueil ;
 * - sinon on essaie quand même, et en cas de refus elle part à son premier toucher.
 */
export function useVoice(src: string) {
  const el = useRef<HTMLAudioElement | null>(null);
  const file = useRef(src);
  const [armed, setArmed] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "auto";
    el.current = audio;
    const isVoice = () => !audio.src.startsWith("data:");
    const on = () => isVoice() && setPlaying(true);
    const off = () => setPlaying(false);
    audio.addEventListener("playing", on);
    audio.addEventListener("pause", off);
    audio.addEventListener("ended", off);

    // La voix est téléchargée pendant l'animation : elle démarre sans délai.
    let url = "";
    const abort = new AbortController();
    fetch(src, { signal: abort.signal })
      .then((r) => (r.ok ? r.blob() : Promise.reject()))
      .then((b) => {
        url = URL.createObjectURL(b);
        file.current = url;
      })
      .catch(() => undefined);

    return () => {
      abort.abort();
      audio.pause();
      audio.removeEventListener("playing", on);
      audio.removeEventListener("pause", off);
      audio.removeEventListener("ended", off);
      if (url) URL.revokeObjectURL(url);
    };
  }, [src]);

  /** À appeler pendant un toucher. */
  const arm = useCallback(() => {
    const audio = el.current;
    if (!audio) return;
    if (!ctx && window.AudioContext) ctx = new AudioContext();
    void ctx?.resume();
    audio.src = SILENCE;
    audio.play().then(
      () => setArmed(true),
      () => undefined
    );
  }, []);

  /** Répond false si le navigateur a refusé le son. */
  const play = useCallback(async () => {
    const audio = el.current;
    if (!audio) return false;
    audio.src = file.current;
    try {
      await audio.play();
      setArmed(true);
      return true;
    } catch {
      return false;
    }
  }, []);

  const stop = useCallback(() => el.current?.pause(), []);

  return { armed, playing, arm, play, stop };
}
