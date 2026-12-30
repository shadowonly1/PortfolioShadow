/** Petits sons synthétisés, sans aucun fichier : impulsion d'entrée, souffle du portail, tic d'interface. */
let ctx: AudioContext | null = null;

function audio() {
  if (!ctx) {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

export type Cue = "pulse" | "whoosh" | "tick";

export function playCue(cue: Cue) {
  const a = audio();
  if (!a) return;
  const now = a.currentTime;
  const gain = a.createGain();
  gain.connect(a.destination);

  if (cue === "whoosh") {
    const len = 2.4;
    const buffer = a.createBuffer(1, a.sampleRate * len, a.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = a.createBufferSource();
    src.buffer = buffer;
    const filter = a.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 0.9;
    filter.frequency.setValueAtTime(180, now);
    filter.frequency.exponentialRampToValueAtTime(2600, now + 1.7);
    filter.frequency.exponentialRampToValueAtTime(400, now + len);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.16, now + 1.5);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + len);
    src.connect(filter).connect(gain);
    src.start(now);
    return;
  }

  const osc = a.createOscillator();
  osc.type = "sine";
  const [from, to, len, vol] = cue === "pulse" ? [92, 38, 1.5, 0.4] : [1500, 900, 0.09, 0.05];
  osc.frequency.setValueAtTime(from, now);
  osc.frequency.exponentialRampToValueAtTime(to, now + len);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(vol, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + len);
  osc.connect(gain);
  osc.start(now);
  osc.stop(now + len + 0.05);
}
