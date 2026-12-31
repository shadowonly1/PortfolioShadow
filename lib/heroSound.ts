/*
 * Voix off de l'accueil : une piste par langue, montée sur l'animation de la visière
 * (intro() dans lib/visor/screen.ts).
 * Un navigateur refuse tout son sans geste du visiteur : start() s'appelle toujours pendant un clic.
 */
/** Secondes de silence au début de la piste : le temps de plonger dans le casque. */
const LEAD = 1.9;

let audio: HTMLAudioElement | null = null;
let playing = false;
const listeners = new Set<() => void>();
const set = (v: boolean) => {
  if (playing === v) return;
  playing = v;
  listeners.forEach((f) => f());
};

function element(src: string) {
  if (!audio) {
    audio = new Audio();
    audio.preload = "auto";
    audio.addEventListener("ended", () => set(false));
    audio.addEventListener("pause", () => set(false));
    // On quitte l'onglet : la voix ne continue pas toute seule.
    document.addEventListener("visibilitychange", () => document.hidden && audio?.pause());
  }
  if (audio.getAttribute("src") !== src) audio.src = src;
  return audio;
}

export const heroSound = {
  /** Télécharge la piste à l'avance, pour qu'elle parte au moment du clic. */
  preload(src: string) {
    element(src).load();
  },
  async start(src: string) {
    const a = element(src);
    a.currentTime = 0;
    try {
      const started = a.play();
      set(true);
      await started;
    } catch {
      set(false);
    }
  },
  stop() {
    audio?.pause();
    set(false);
  },
  isPlaying: () => playing,
  /** Où en est la présentation, en secondes : négatif pendant la plongée, null sans son. */
  clock: () => (playing && audio ? audio.currentTime - LEAD : null),
  subscribe(f: () => void) {
    listeners.add(f);
    return () => {
      listeners.delete(f);
    };
  },
};
