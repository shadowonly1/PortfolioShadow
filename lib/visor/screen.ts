/*
 * L'écran du casque. Chaque section a son message et son effet, dessinés sur un canevas 2D
 * de 946 × 448 unités (la vitre du casque dans la photo, au double). Aucune image, aucune dépendance :
 * le même code sert à l'accueil 3D, aux sections et au rendu de la vidéo.
 */

export const GLASS = { w: 946, h: 448 };
/** Centre et largeur utiles : le bas de la vitre remonte au milieu, pour le nez. */
const CX = 480;
const CY = 214;
const SAFE = 706;

export type Env = {
  /** Polices : titres et code. */
  display: string;
  mono: string;
};
export type Program = {
  /** Durée d'une boucle, en secondes. */
  loop: number;
  /** Instant montré quand les animations sont coupées. */
  still: number;
  /** Dessine l'instant t ; renvoie la part d'écran qui recouvre le code de la photo (0 à 1). */
  draw: (g: CanvasRenderingContext2D, t: number, env: Env) => number | void;
};

type G = CanvasRenderingContext2D;
const TAU = Math.PI * 2;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const span = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const smooth = (t: number, a: number, b: number) => {
  const v = span(t, a, b);
  return v * v * (3 - 2 * v);
};
const outCubic = (v: number) => 1 - Math.pow(1 - v, 3);
const outBack = (v: number) => 1 + 2.7 * Math.pow(v - 1, 3) + 1.7 * Math.pow(v - 1, 2);
const inOut = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2);
/** Hasard reproductible : la même image à chaque passage. */
const rnd = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const rgba = (rgb: string, a: number) => `rgba(${rgb},${clamp(a).toFixed(3)})`;
const ICE = "198,232,255";
const BLUE = "49,110,255";
const CYAN = "0,229,255";
const AMBER = "255,180,84";

// ------------------------------------------------------------------ Briques

function backdrop(g: G, t: number, glow = 0.55) {
  g.globalCompositeOperation = "source-over";
  g.globalAlpha = 1;
  const b = g.createRadialGradient(CX, 210, 20, CX, 210, 560);
  b.addColorStop(0, `rgb(${Math.round(6 + 8 * glow)},${Math.round(20 + 28 * glow)},${Math.round(64 + 66 * glow)})`);
  b.addColorStop(0.55, "rgb(4,12,46)");
  b.addColorStop(1, "rgb(1,4,18)");
  g.fillStyle = b;
  g.fillRect(0, 0, GLASS.w, GLASS.h);
  // Sol quadrillé en perspective, qui avance
  g.lineWidth = 1.4;
  for (let i = 0; i < 9; i++) {
    const k = (i + ((t * 0.35) % 1)) / 9;
    const y = 300 + k * k * 170;
    g.strokeStyle = rgba(BLUE, 0.05 + k * 0.28);
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(GLASS.w, y);
    g.stroke();
  }
  for (let i = -9; i <= 9; i++) {
    g.strokeStyle = rgba(BLUE, 0.14);
    g.beginPath();
    g.moveTo(CX + i * 34, 300);
    g.lineTo(CX + i * 150, 470);
    g.stroke();
  }
}

/** Habillage commun : repères, libellé, balayage, reflet de la vitre. */
function chrome(g: G, t: number, env: Env, label = "", right = "") {
  g.globalAlpha = 1;
  g.globalCompositeOperation = "source-over";
  ["255,95,87", "254,188,46", "40,200,64"].forEach((c, i) => {
    g.fillStyle = `rgb(${c})`;
    g.beginPath();
    g.arc(146 + i * 25, 76, 7, 0, TAU);
    g.fill();
  });
  g.font = `500 19px ${env.mono}`;
  g.textBaseline = "middle";
  g.textAlign = "left";
  g.fillStyle = rgba("140,180,255", 0.85);
  if (label) g.fillText(label, 230, 77);
  g.textAlign = "right";
  if (right) g.fillText(right, 768, 77);
  g.strokeStyle = rgba(BLUE, 0.4);
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(100, 100);
  g.lineTo(846, 100);
  g.stroke();
}
function finish(g: G, t: number) {
  g.globalCompositeOperation = "source-over";
  g.globalAlpha = 1;
  g.fillStyle = "rgba(0,4,24,0.2)";
  for (let y = (t * 14) % 5; y < GLASS.h; y += 5) g.fillRect(0, y, GLASS.w, 1.6);
  g.globalCompositeOperation = "lighter";
  const y = ((t * 0.24) % 1.4) * GLASS.h;
  const s = g.createLinearGradient(0, y - 60, 0, y);
  s.addColorStop(0, "rgba(40,110,255,0)");
  s.addColorStop(1, "rgba(60,150,255,0.13)");
  g.fillStyle = s;
  g.fillRect(0, y - 60, GLASS.w, 60);
  // Reflet blanc à gauche, comme sur la photo
  const r = g.createLinearGradient(14, 0, 118, 0);
  r.addColorStop(0, "rgba(210,225,255,0.0)");
  r.addColorStop(0.35, "rgba(200,218,255,0.42)");
  r.addColorStop(1, "rgba(120,160,255,0)");
  g.fillStyle = r;
  g.beginPath();
  g.moveTo(60, 60);
  g.quadraticCurveTo(-24, 210, 96, 392);
  g.lineTo(128, 392);
  g.quadraticCurveTo(76, 220, 122, 60);
  g.fill();
  g.globalCompositeOperation = "source-over";
}

const fits = new Map<string, number>();
/** Taille de police pour qu'un texte tienne dans une largeur. */
function fit(g: G, text: string, font: string, weight: number, width: number, max: number, track = 0) {
  const key = `${text}|${font}|${weight}|${width}|${max}|${track}`;
  const hit = fits.get(key);
  if (hit) return hit;
  g.font = `${weight} 100px ${font}`;
  const w = g.measureText(text).width + track * 100 * (text.length - 1);
  const size = Math.min(max, (width / w) * 100);
  fits.set(key, size);
  return size;
}
type Glyph = { ch: string; x: number; w: number };
/** Position de chaque lettre, le mot étant centré sur zéro. */
function letters(g: G, text: string, track: number): { list: Glyph[]; width: number } {
  let x = 0;
  const list = Array.from(text).map((ch) => {
    const w = g.measureText(ch).width;
    const it = { ch, x: x + w / 2, w };
    x += w + track;
    return it;
  });
  const width = x - track;
  list.forEach((l) => (l.x -= width / 2));
  return { list, width };
}
function setDisplay(g: G, env: Env, size: number, weight = 700) {
  g.font = `${weight} ${size}px ${env.display}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
}
/** Dégradé glacé des grands mots. */
function ice(g: G, y: number, size: number, tint = CYAN) {
  const f = g.createLinearGradient(0, y - size * 0.45, 0, y + size * 0.45);
  f.addColorStop(0, "#ffffff");
  f.addColorStop(0.5, `rgb(${ICE})`);
  f.addColorStop(1, `rgb(${tint})`);
  return f;
}
function glowText(g: G, text: string, x: number, y: number, size: number, tint = BLUE, a = 1) {
  g.save();
  g.globalAlpha *= a;
  g.shadowColor = rgba(tint, 0.95);
  g.shadowBlur = size * 0.3;
  g.fillStyle = ice(g, y, size, tint === BLUE ? "120,180,255" : tint);
  g.fillText(text, x, y);
  g.restore();
}
function mono(g: G, env: Env, text: string, x: number, y: number, size: number, color: string, align: CanvasTextAlign = "center", weight = 500) {
  g.font = `${weight} ${size}px ${env.mono}`;
  g.textAlign = align;
  g.textBaseline = "middle";
  g.fillStyle = color;
  g.fillText(text, x, y);
}
function typed(text: string, v: number) {
  return text.slice(0, Math.round(text.length * clamp(v)));
}

type Dot = { x: number; y: number };
const clouds = new Map<string, Dot[]>();
/** Points pris dans la forme d'un mot, pour les effets de particules. */
function cloud(text: string, size: number, env: Env, step = 7): Dot[] {
  const key = `${text}|${size.toFixed(1)}|${env.display}|${step}`;
  const hit = clouds.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = GLASS.w;
  c.height = 240;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  setDisplay(g, env, size);
  g.fillStyle = "#fff";
  g.fillText(text, CX, 120);
  const d = g.getImageData(0, 0, c.width, c.height).data;
  const out: Dot[] = [];
  for (let y = 0; y < c.height; y += step) for (let x = 0; x < c.width; x += step) if (d[(y * c.width + x) * 4 + 3] > 120) out.push({ x, y: y - 120 });
  clouds.set(key, out);
  return out;
}

// ------------------------------------------------------------------ 1. Accueil : une présentation en trois écrans

export type Intro = {
  welcome: string[];
  /** Prénom, nom. */
  name: string[];
  roles: string[];
  slogan: string[];
};
/** Nuages placés à leur hauteur, pour que les pixels d'un mot deviennent ceux du suivant. */
const DOTS = 900;
function pick(dots: Dot[], i: number): Dot {
  return dots[Math.floor((i / DOTS) * dots.length + rnd(i) * 3) % dots.length];
}

/** BIENVENUE naît d'un nuage de pixels, se recompose en nom et métier, puis la devise frappe ; le code revient et tout recommence. */
export function intro({ welcome, name, roles, slogan }: Intro): Program {
  const [word, line] = welcome;
  const full = name.join(" ").toUpperCase();
  // Calé sur la piste son (lib/heroSound.ts) : les mots s'affichent quand la voix les dit.
  const A = 3.81; // les pixels quittent BIENVENUE
  const B = 5; // le nom est formé
  const C = 14.286; // la devise
  const beat = 0.952;
  const D = C + slogan.length * beat + 0.6; // retour au code
  return {
    loop: D + 3.2,
    still: 10,
    draw(g, t, env) {
      if (t > D + 0.6) return 0; // le code de la photo reprend la main
      backdrop(g, t, 0.6 + 0.4 * smooth(t, 0.6, 2));
      const s1 = fit(g, word, env.display, 700, SAFE, 168);
      const y1 = CY - 6;
      const s2 = fit(g, full, env.display, 700, SAFE + 14, 150);
      const y2 = 176;

      // Ondes de choc quand un mot se forme
      g.globalCompositeOperation = "lighter";
      [1.3, 1.6, B - 0.25, B].forEach((s, i) => {
        const k = span(t, s, s + 1.5);
        if (k <= 0 || k >= 1) return;
        g.strokeStyle = rgba(i % 2 ? BLUE : CYAN, (1 - k) * 0.6);
        g.lineWidth = 3 * (1 - k) + 0.5;
        g.beginPath();
        g.ellipse(CX, i < 2 ? y1 : y2, 60 + outCubic(k) * 460, 24 + outCubic(k) * 170, 0, 0, TAU);
        g.stroke();
      });

      const solid1 = smooth(t, 1.2, 1.6) * (1 - smooth(t, A, A + 0.2));
      const solid2 = smooth(t, B - 0.2, B + 0.15) * (1 - smooth(t, C - 0.3, C));

      // Les pixels : nuage → BIENVENUE → nom
      if (t < 1.7 || (t > A && t < B + 0.2)) {
        const from = cloud(word, s1, env);
        const to = cloud(full, s2, env);
        for (let i = 0; i < DOTS; i++) {
          const r = rnd(i);
          const r2 = rnd(i + 999);
          const a = pick(from, i);
          let x: number;
          let y: number;
          let o: number;
          if (t < A) {
            const k = outCubic(span(t, r * 0.5, 0.85 + r * 0.6));
            const ang = r2 * TAU + (1 - k) * 2.6;
            const far = (1 - k) * (240 + r * 380);
            x = a.x + Math.cos(ang) * far;
            y = y1 + a.y + Math.sin(ang) * far * 0.55;
            o = (0.25 + 0.75 * k) * (1 - solid1);
          } else {
            const b = pick(to, i);
            const k = inOut(span(t, A + r * 0.3, A + 0.85 + r * 0.3));
            const arc = Math.sin(k * Math.PI);
            x = a.x + (b.x - a.x) * k + Math.cos(r2 * TAU + k * 4) * arc * (60 + r * 120);
            y = y1 + a.y + (y2 + b.y - y1 - a.y) * k + Math.sin(r2 * TAU + k * 4) * arc * (30 + r * 70);
            o = 1 - solid2;
          }
          const s = 3.2 + r * 3.2;
          g.fillStyle = rgba(r > 0.82 ? AMBER : r > 0.4 ? CYAN : ICE, o);
          g.fillRect(x - s / 2, y - s / 2, s, s);
        }
      }
      g.globalCompositeOperation = "source-over";

      // Éclat qui traverse les lettres
      const shine = (text: string, y: number, k: number) => {
        if (k <= 0 || k >= 1) return;
        const sx = CX - 420 + k * 840;
        const s = g.createLinearGradient(sx - 70, 0, sx + 70, 30);
        s.addColorStop(0, "rgba(255,255,255,0)");
        s.addColorStop(0.5, "rgba(255,255,255,1)");
        s.addColorStop(1, "rgba(255,255,255,0)");
        g.save();
        g.globalCompositeOperation = "lighter";
        g.fillStyle = s;
        g.fillText(text, CX, y);
        g.restore();
      };

      // Écran 1 : BIENVENUE
      if (solid1 > 0) {
        g.globalAlpha = solid1;
        setDisplay(g, env, s1);
        glowText(g, word, CX, y1, s1);
        shine(word, y1, (t - 1.8) / 1.1);
        const v = span(t, 1.6, 3.1);
        mono(g, env, typed(line, v) + (v < 1 || t % 0.9 < 0.5 ? "▌" : " "), CX, y1 + 108, 31, `rgb(${CYAN})`);
      }

      // Écran 2 : la carte de présentation
      if (solid2 > 0) {
        g.save();
        g.globalAlpha = solid2;
        setDisplay(g, env, s2);
        const w = g.measureText(full).width;
        const last = name[name.length - 1].toUpperCase();
        const lw = g.measureText(last).width;
        glowText(g, full, CX, y2, s2);
        // Le nom de famille en bleu, comme la signature du site
        g.save();
        g.beginPath();
        g.rect(CX + w / 2 - lw - s2 * 0.06, y2 - s2, lw + s2 * 0.3, s2 * 2);
        g.clip();
        g.fillStyle = "rgb(96,146,255)";
        g.fillText(full, CX, y2);
        g.restore();
        shine(full, y2, ((t - B - 0.4) % 3.6) / 1.2);
        // Trait qui s'ouvre depuis le centre
        const open = outCubic(span(t, B + 0.1, B + 0.8));
        const ly = y2 + s2 * 0.5 + 8;
        const lg = g.createLinearGradient(CX - 330 * open, 0, CX + 330 * open + 1, 0);
        lg.addColorStop(0, rgba(CYAN, 0));
        lg.addColorStop(0.5, rgba(CYAN, 1));
        lg.addColorStop(1, rgba(CYAN, 0));
        g.fillStyle = lg;
        g.fillRect(CX - 330 * open, ly, 660 * open, 3);
        // Métiers : chaque ligne monte derrière un cache
        roles.forEach((role, i) => {
          const text = role.toUpperCase();
          const k = outCubic(span(t, B + 1.45 + i * 1.65, B + 1.95 + i * 1.65));
          const size = fit(g, text, env.display, 500, 560, 47);
          const ry = ly + 42 + i * 55;
          g.save();
          g.beginPath();
          g.rect(0, ry - 28, GLASS.w, 56);
          g.clip();
          g.font = `500 ${size}px ${env.display}`;
          g.textAlign = "center";
          g.textBaseline = "middle";
          g.fillStyle = i ? `rgb(${CYAN})` : "#f2f8ff";
          g.fillText(text, CX, ry + (1 - k) * 58);
          g.restore();
        });
        g.restore();
      }

      // Écran 3 : la devise, un mot par temps
      if (t >= C) {
        const n = Math.min(slogan.length - 1, Math.floor((t - C) / beat));
        const u = t - C - n * beat;
        const text = slogan[n].toUpperCase();
        const size = fit(g, text, env.display, 700, SAFE - 20, 176);
        const k = outCubic(span(u, 0, 0.3));
        g.save();
        g.globalAlpha = clamp(u * 9);
        g.translate(CX, CY + 6);
        const z = 1.7 - 0.7 * k + u * 0.02;
        g.scale(z, z);
        setDisplay(g, env, size);
        const sh = 14 * (1 - span(u, 0.05, 0.4));
        if (sh > 0.4) {
          g.globalCompositeOperation = "lighter";
          g.fillStyle = "rgba(60,90,255,0.8)";
          g.fillText(text, -sh, 0);
          g.fillStyle = "rgba(0,229,255,0.7)";
          g.fillText(text, sh, 0);
          g.globalCompositeOperation = "source-over";
        }
        glowText(g, text, 0, 0, size, n === slogan.length - 1 ? CYAN : BLUE);
        g.restore();
        slogan.forEach((_, i) => {
          g.fillStyle = rgba(CYAN, i <= n ? 1 : 0.25);
          g.fillRect(CX - 78 + i * 56, CY + 128, 44, 5);
        });
      }

      const page = t < (A + B) / 2 ? 1 : t < C ? 2 : 3;
      chrome(g, t, env, ["hello.world", "profile", "motto"][page - 1], `${page}/3`);
      finish(g, t);
      return smooth(t, 0, 0.35) * (1 - smooth(t, D, D + 0.6));
    },
  };
}

// ------------------------------------------------------------------ 2. À propos (photo) : du serveur à l'écran, du logo au lancement

export function journeyWords(words: string[]): Program {
  const each = 2.1;
  return {
    loop: words.length * each,
    still: 1.4,
    draw(g, t, env) {
      backdrop(g, t);
      const i = Math.floor(t / each) % words.length;
      const k = (t % each) / each;
      const word = words[i];
      const prev = words[(i + words.length - 1) % words.length];
      const y = CY - 14;
      // Chaque lettre roule comme un afficheur de gare
      const roll = (text: string, dir: 0 | 1) => {
        const size = fit(g, text, env.display, 700, SAFE - 20, 150);
        setDisplay(g, env, size);
        const { list } = letters(g, text, -size * 0.02);
        list.forEach((l, j) => {
          const v = inOut(span(k, j * 0.022, 0.24 + j * 0.022));
          const off = dir ? (1 - v) * 150 : -v * 150;
          const a = dir ? v : 1 - v;
          if (a <= 0.01) return;
          g.save();
          g.globalAlpha = a;
          g.translate(CX + l.x, y + off);
          g.scale(1, 0.25 + 0.75 * a);
          glowText(g, l.ch, 0, 0, size);
          g.restore();
        });
      };
      g.save();
      g.beginPath();
      g.rect(0, y - 105, GLASS.w, 210);
      g.clip();
      if (k < 0.45) roll(prev, 0);
      roll(word, 1);
      g.restore();
      // Trajet : quatre étapes, le point lumineux passe de l'une à l'autre
      const x0 = 250;
      const gap = 446 / (words.length - 1);
      const py = y + 128;
      g.lineWidth = 3;
      g.strokeStyle = rgba(BLUE, 0.35);
      g.beginPath();
      g.moveTo(x0, py);
      g.lineTo(x0 + 446, py);
      g.stroke();
      const from = i === 0 ? 0 : i - 1;
      const pos = x0 + (from + (i - from) * inOut(span(k, 0, 0.32))) * gap;
      g.strokeStyle = `rgb(${CYAN})`;
      g.beginPath();
      g.moveTo(x0, py);
      g.lineTo(pos, py);
      g.stroke();
      words.forEach((_, j) => {
        g.fillStyle = j <= i ? `rgb(${CYAN})` : "rgb(18,44,120)";
        g.beginPath();
        g.arc(x0 + j * gap, py, 7, 0, TAU);
        g.fill();
      });
      g.save();
      g.shadowColor = `rgb(${CYAN})`;
      g.shadowBlur = 26;
      g.fillStyle = "#fff";
      g.beginPath();
      g.arc(pos, py, 9 + 2 * Math.sin(t * 6), 0, TAU);
      g.fill();
      g.restore();
      chrome(g, t, env, "deploy.sh", `${i + 1}/${words.length}`);
      finish(g, t);
      return 1;
    },
  };
}

// ------------------------------------------------------------------ 3. Projets : chaque nom s'allume comme une enseigne

export type Neon = { name: string; light: string };
export function neon(items: Neon[], live: string): Program {
  const each = 2.6;
  return {
    loop: items.length * each,
    still: 1.6,
    draw(g, t, env) {
      const i = Math.floor(t / each) % items.length;
      const u = t % each;
      const { name, light } = items[i];
      // Allumage : trois ratés, puis plein feu ; extinction brève à la fin
      const flick = u < 0.12 ? 0 : u < 0.2 ? 0.8 : u < 0.34 ? 0.1 : u < 0.42 ? 0.9 : u < 0.6 ? 0.25 : 1;
      const on = flick * (1 - smooth(u, each - 0.22, each - 0.04)) * (0.96 + 0.04 * Math.sin(t * 40));
      backdrop(g, t, 0.05 + 0.2 * on);
      g.globalCompositeOperation = "lighter";
      const h = g.createRadialGradient(CX, CY, 10, CX, CY, 430);
      h.addColorStop(0, rgba(light, 0.5 * on));
      h.addColorStop(1, rgba(light, 0));
      g.fillStyle = h;
      g.fillRect(0, 0, GLASS.w, GLASS.h);
      g.globalCompositeOperation = "source-over";
      const text = name.toUpperCase();
      const size = fit(g, text, env.display, 700, SAFE, 142);
      setDisplay(g, env, size);
      const y = CY - 12;
      g.lineJoin = "round";
      g.strokeStyle = "rgba(150,170,220,0.22)"; // le tube éteint
      g.lineWidth = 3;
      g.strokeText(text, CX, y);
      g.save();
      g.globalAlpha = on;
      g.shadowColor = rgba(light, 1);
      g.shadowBlur = 46;
      g.strokeStyle = rgba(light, 1);
      g.lineWidth = 9;
      g.strokeText(text, CX, y);
      g.shadowBlur = 18;
      g.strokeStyle = "#fff";
      g.lineWidth = 3.4;
      g.strokeText(text, CX, y);
      g.globalAlpha = on * smooth(u, 0.6, 1);
      g.fillStyle = "rgba(255,255,255,0.92)";
      g.fillText(text, CX, y);
      g.restore();
      const a = smooth(u, 0.75, 1.05) * on;
      g.globalAlpha = a;
      mono(g, env, live, CX + 14, y + 112, 27, `rgb(${ICE})`);
      const w = g.measureText(live).width;
      g.fillStyle = "rgb(60,230,140)";
      g.shadowColor = "rgb(60,230,140)";
      g.shadowBlur = 12 + 8 * Math.sin(t * 5);
      g.beginPath();
      g.arc(CX + 14 - w / 2 - 22, y + 111, 7, 0, TAU);
      g.fill();
      g.shadowBlur = 0;
      chrome(g, t, env, "projects", `${String(i + 1).padStart(2, "0")}/${String(items.length).padStart(2, "0")}`);
      finish(g, t);
      return 1;
    },
  };
}

// ------------------------------------------------------------------ 4. Métier : le mot se décode dans une pluie de code

const CODE = "01<>/{}[];=+*#$&ABCDEFGHKLMNPRSTXYZ";
export function decode(words: { name: string; hint: string }[]): Program {
  const each = 2.5;
  return {
    loop: words.length * each,
    still: 1.6,
    draw(g, t, env) {
      const i = Math.floor(t / each) % words.length;
      const u = t % each;
      backdrop(g, t, 0.35);
      const calm = smooth(u, 0.3, 1);
      g.font = `500 20px ${env.mono}`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      for (let c = 0; c < 34; c++) {
        const x = 30 + c * 27;
        const speed = 90 + rnd(c) * 170;
        const head = (t * speed + rnd(c + 50) * 700) % 640;
        for (let j = 0; j < 9; j++) {
          const y = head - j * 24;
          if (y < 112 || y > 430) continue;
          g.fillStyle = j === 0 ? rgba(ICE, 0.75 - 0.45 * calm) : rgba(CYAN, (0.42 - j * 0.045) * (1 - 0.62 * calm));
          g.fillText(CODE[Math.floor(rnd(c * 31 + Math.floor(y / 24) + Math.floor(t * 6 + c)) * CODE.length)], x, y);
        }
      }
      const y = CY - 10;
      const { name, hint } = words[i];
      const text = name.toUpperCase();
      const size = fit(g, text, env.display, 700, SAFE, 156);
      const veil = g.createRadialGradient(CX, y, 20, CX, y, 400);
      veil.addColorStop(0, `rgba(2,8,34,${0.8 * calm})`);
      veil.addColorStop(1, "rgba(2,8,34,0)");
      g.fillStyle = veil;
      g.fillRect(0, 80, GLASS.w, 300);
      setDisplay(g, env, size);
      const { list } = letters(g, text, -size * 0.015);
      const leave = smooth(u, each - 0.3, each);
      list.forEach((l, j) => {
        const lock = 0.25 + j * (0.8 / list.length);
        const done = u > lock;
        const flash = done ? 1 - span(u, lock, lock + 0.25) : 0;
        g.save();
        g.globalAlpha = (0.35 + 0.65 * smooth(u, 0, 0.25)) * (1 - leave);
        if (done) {
          glowText(g, l.ch, CX + l.x, y - leave * 26, size, flash > 0 ? CYAN : BLUE);
          if (flash > 0) {
            g.globalAlpha = flash;
            g.fillStyle = "#fff";
            g.fillRect(CX + l.x - l.w / 2, y - size * 0.46, l.w, size * 0.92 * flash);
          }
        } else {
          g.font = `700 ${size * 0.8}px ${env.mono}`;
          g.fillStyle = rgba(CYAN, 0.75);
          g.fillText(CODE[Math.floor(rnd(j * 17 + Math.floor(t * 22)) * CODE.length)], CX + l.x, y);
        }
        g.restore();
        setDisplay(g, env, size);
      });
      g.globalAlpha = 1 - leave;
      mono(g, env, typed(hint, span(u, 0.9, 1.5)), CX, y + 114, 26, `rgb(${CYAN})`);
      chrome(g, t, env, "skills.ts", `${i + 1}/${words.length}`);
      finish(g, t);
      return 1;
    },
  };
}

// ------------------------------------------------------------------ 5. Parcours : compteur qui remonte les années

export function odometer(stops: { year: number; name: string }[]): Program {
  const each = 2.3;
  return {
    loop: stops.length * each,
    still: 1.5,
    draw(g, t, env) {
      const i = Math.floor(t / each) % stops.length;
      const u = t % each;
      const from = i ? stops[i - 1].year : stops[0].year - 3;
      const v = from + (stops[i].year - from) * inOut(span(u, 0, 0.95));
      backdrop(g, t, 0.45);
      const size = 188;
      const y = CY - 12;
      setDisplay(g, env, size);
      const cw = size * 0.63;
      g.save();
      g.beginPath();
      g.rect(0, y - 92, GLASS.w, 178);
      g.clip();
      for (let d = 0; d < 4; d++) {
        const unit = Math.pow(10, 3 - d);
        // Une roue ne tourne que lorsque la précédente passe à zéro, comme sur un vrai compteur.
        const raw = v / unit;
        const low = d === 3 ? raw : Math.floor(raw) + clamp((raw - Math.floor(raw)) * unit - (unit - 1));
        const base = Math.floor(low);
        const f = low - base;
        const x = CX + (d - 1.5) * cw;
        [0, 1].forEach((n) => {
          const oy = (n - f) * 176;
          const a = 1 - Math.abs(oy) / 190;
          if (a <= 0) return;
          g.save();
          g.globalAlpha = a;
          glowText(g, String((base + n) % 10), x, y + oy, size);
          g.restore();
        });
      }
      g.restore();
      ["top", "bottom"].forEach((side, s) => {
        const gy = s ? y + 86 : y - 92;
        const f = g.createLinearGradient(0, gy, 0, gy + (s ? -44 : 44));
        f.addColorStop(0, "rgba(4,14,52,0.95)");
        f.addColorStop(1, "rgba(4,14,52,0)");
        g.fillStyle = f;
        g.fillRect(CX - 270, s ? gy - 44 : gy, 540, 44);
      });
      // Règle graduée qui défile sous l'année
      const ry = y + 104;
      for (let n = -14; n <= 14; n++) {
        const q = v * 4 + n;
        const near = Math.round(q);
        const x = CX + (near - v * 4) * 24;
        const big = near % 4 === 0;
        g.fillStyle = rgba(big ? CYAN : BLUE, (1 - Math.abs(x - CX) / 350) * (big ? 0.95 : 0.6));
        g.fillRect(x - 1.2, ry, 2.4, big ? 20 : 11);
      }
      g.fillStyle = `rgb(${AMBER})`;
      g.beginPath();
      g.moveTo(CX, ry - 3);
      g.lineTo(CX - 8, ry - 15);
      g.lineTo(CX + 8, ry - 15);
      g.fill();
      g.globalAlpha = smooth(u, 0.8, 1.15) * (1 - smooth(u, each - 0.25, each - 0.02));
      const name = stops[i].name;
      const ns = Math.min(27, fit(g, name, env.mono, 500, 520, 27));
      mono(g, env, name, CX, ry + 44, ns, `rgb(${ICE})`);
      chrome(g, t, env, "git log", "main");
      finish(g, t);
      return 1;
    },
  };
}

// ------------------------------------------------------------------ 6. Showreel : amorce de film, puis « Action »

export function leader(action: string): Program {
  return {
    loop: 7.4,
    still: 4.4,
    draw(g, t, env) {
      const y = CY + 6;
      const run = t > 3;
      backdrop(g, t, run ? 0.9 : 0.25);
      if (!run) {
        const n = 3 - Math.floor(t);
        const f = t % 1;
        g.fillStyle = rgba(BLUE, 0.4);
        g.beginPath();
        g.moveTo(CX, y);
        g.arc(CX, y, 700, -Math.PI / 2, -Math.PI / 2 + f * TAU);
        g.fill();
        g.strokeStyle = rgba(ICE, 0.55);
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(90, y);
        g.lineTo(856, y);
        g.moveTo(CX, 82);
        g.lineTo(CX, 380);
        g.stroke();
        [118, 134].forEach((r) => {
          g.beginPath();
          g.arc(CX, y, r, 0, TAU);
          g.stroke();
        });
        const s = 210 * (1.25 - 0.25 * outBack(span(f, 0, 0.3)));
        setDisplay(g, env, s);
        glowText(g, String(n), CX, y + 6, s, CYAN);
      } else {
        const u = t - 3;
        const k = outBack(span(u, 0, 0.42));
        const size = fit(g, action, env.display, 700, SAFE - 30, 158);
        const end = 1 - smooth(t, 7, 7.35);
        g.save();
        g.globalAlpha = clamp(u * 6) * end;
        g.translate(CX, y - 30);
        g.scale(2.1 - 1.1 * k, 2.1 - 1.1 * k);
        setDisplay(g, env, size);
        // Décalage rouge / cyan à l'impact
        const sh = 16 * (1 - span(u, 0, 0.7)) + (rnd(Math.floor(t * 9)) > 0.86 ? 7 : 0);
        if (sh > 0.4) {
          g.globalCompositeOperation = "lighter";
          g.fillStyle = "rgba(255,40,90,0.75)";
          g.fillText(action, -sh, 0);
          g.fillStyle = "rgba(0,220,255,0.75)";
          g.fillText(action, sh, 0);
          g.globalCompositeOperation = "source-over";
        }
        glowText(g, action, 0, 0, size);
        g.restore();
        // Bande son
        g.globalAlpha = end * smooth(u, 0.3, 0.8);
        for (let i = 0; i < 61; i++) {
          const d = Math.abs(i - 30) / 30;
          const h = (0.25 + 0.75 * Math.abs(Math.sin(t * 7 + i * 0.7) * Math.sin(t * 3.1 + i * 0.31))) * (1 - d * d) * 50 + 3;
          g.fillStyle = rgba(i / 61 < (u % 4) / 4 ? CYAN : BLUE, 0.95);
          g.fillRect(CX - 300 + i * 10, y + 92 - h / 2, 5, h);
        }
        g.globalAlpha = 1 - span(u, 0, 0.22);
        g.fillStyle = "#dff0ff";
        g.fillRect(0, 0, GLASS.w, GLASS.h);
      }
      const ff = Math.floor((t * 24) % 24);
      chrome(g, t, env, "", `00:00:0${Math.floor(t)}:${String(ff).padStart(2, "0")}`);
      if (t % 1 < 0.6) {
        g.fillStyle = "rgb(255,59,72)";
        g.beginPath();
        g.arc(240, 76, 8, 0, TAU);
        g.fill();
      }
      mono(g, env, "REC", 260, 77, 19, "rgb(255,150,155)", "left");
      finish(g, t);
      return 1;
    },
  };
}

// ------------------------------------------------------------------ 7. Design : du gros pixel au tracé vectoriel

let small: HTMLCanvasElement | null = null;
export function vector(a: string, b: string): Program {
  return {
    loop: 9,
    still: 7,
    draw(g, t, env) {
      backdrop(g, t, 0.4);
      const y = CY;
      if (t < 4.2) {
        const text = a.toUpperCase();
        const size = fit(g, text, env.display, 700, SAFE, 190);
        const cells = [34, 24, 16, 10, 6, 3, 1];
        const n = Math.min(cells.length - 1, Math.floor(span(t, 0.5, 2.6) * cells.length));
        const px = cells[n];
        small ??= document.createElement("canvas");
        small.width = Math.ceil(GLASS.w / px);
        small.height = Math.ceil(GLASS.h / px);
        const s = small.getContext("2d")!;
        s.setTransform(1 / px, 0, 0, 1 / px, 0, 0);
        s.clearRect(0, 0, GLASS.w, GLASS.h);
        setDisplay(s, env, size);
        const f = s.createLinearGradient(150, 0, 800, 0);
        f.addColorStop(0, `rgb(${CYAN})`);
        f.addColorStop(0.5, "rgb(90,130,255)");
        f.addColorStop(1, "rgb(190,110,255)");
        s.fillStyle = f;
        s.fillText(text, CX, y);
        g.save();
        g.imageSmoothingEnabled = false;
        g.globalAlpha = smooth(t, 0, 0.35) * (1 - smooth(t, 3.8, 4.2));
        g.shadowColor = rgba(BLUE, 0.9);
        g.shadowBlur = 24;
        g.drawImage(small, 0, 0, small.width * px, small.height * px);
        g.restore();
        if (px > 5) {
          g.strokeStyle = `rgba(2,8,34,${0.55 * smooth(t, 0, 0.3)})`;
          g.lineWidth = 1.5;
          g.beginPath();
          for (let x = 0; x < GLASS.w; x += px) (g.moveTo(x, 84), g.lineTo(x, 330));
          for (let q = 84 - (84 % px); q < 330; q += px) (g.moveTo(0, q), g.lineTo(GLASS.w, q));
          g.stroke();
        }
        mono(g, env, `${px} px`, CX, y + 124, 25, `rgb(${CYAN})`);
      } else {
        const u = t - 4.2;
        const text = b;
        const size = fit(g, text, env.display, 700, SAFE - 20, 150);
        setDisplay(g, env, size);
        const end = 1 - smooth(u, 4.4, 4.75);
        g.save();
        g.globalAlpha = end;
        const draw = inOut(span(u, 0, 1.7));
        g.setLineDash([900 * draw, 900]);
        g.strokeStyle = `rgb(${CYAN})`;
        g.lineWidth = 2.6;
        g.shadowColor = `rgb(${CYAN})`;
        g.shadowBlur = 12;
        g.strokeText(text, CX, y);
        g.setLineDash([]);
        g.shadowBlur = 0;
        g.globalAlpha = end * smooth(u, 1.6, 2.3);
        glowText(g, text, CX, y, size);
        // Points d'ancrage et poignées de la plume
        const { list } = letters(g, text, 0);
        const pts = list.filter((l) => l.ch.trim());
        g.globalAlpha = end * smooth(u, 0.3, 0.9) * (1 - 0.65 * smooth(u, 2.2, 3));
        pts.forEach((l, j) => {
          if (j % 2) return;
          const x = CX + l.x;
          const top = y - size * 0.42;
          const a2 = Math.sin(t * 1.3 + j) * 0.35;
          const hx = Math.cos(a2) * 44;
          const hy = Math.sin(a2) * 44;
          g.strokeStyle = `rgb(${AMBER})`;
          g.lineWidth = 1.6;
          g.beginPath();
          g.moveTo(x - hx, top - hy);
          g.lineTo(x + hx, top + hy);
          g.stroke();
          g.fillStyle = "#fff";
          g.fillRect(x - 5, top - 5, 10, 10);
          g.fillStyle = `rgb(${AMBER})`;
          [-1, 1].forEach((d) => {
            g.beginPath();
            g.arc(x + d * hx, top + d * hy, 5, 0, TAU);
            g.fill();
          });
        });
        g.restore();
        g.globalAlpha = end;
        mono(g, env, "vector", CX, y + 118, 25, `rgb(${CYAN})`);
        g.globalAlpha = 1;
      }
      chrome(g, t, env, "identity.ai", "100 %");
      finish(g, t);
      return 1;
    },
  };
}

// ------------------------------------------------------------------ 8. Clients : merci, en confettis de lumière

export function thanks(word: string, names: string[]): Program {
  return {
    loop: 8,
    still: 2.4,
    draw(g, t, env) {
      backdrop(g, t, 0.75);
      const y = CY - 16;
      const size = fit(g, word, env.display, 700, SAFE, 190);
      setDisplay(g, env, size);
      const { list } = letters(g, word, -size * 0.01);
      const out = smooth(t, 7.4, 7.9);
      g.globalCompositeOperation = "lighter";
      const COL = [CYAN, BLUE, AMBER, "190,120,255", ICE];
      for (let i = 0; i < 130; i++) {
        const wave = i % 2 ? 0.7 : 3.9;
        const u = t - wave - rnd(i) * 0.25;
        if (u < 0 || u > 3) continue;
        const a = (rnd(i + 7) - 0.5) * 2.6 - Math.PI / 2;
        const sp = 190 + rnd(i + 13) * 420;
        const drag = (1 - Math.exp(-u * 1.7)) / 1.7;
        const x = CX + Math.cos(a) * sp * drag + Math.sin(u * 5 + i) * 7;
        const py = y + 40 + Math.sin(a) * sp * drag + 68 * u * u;
        g.save();
        g.translate(x, py);
        g.rotate(u * (3 + rnd(i) * 6));
        g.fillStyle = rgba(COL[i % 5], 1 - u / 3);
        g.fillRect(-5, -2.5, 10, 5 * Math.abs(Math.cos(u * 6 + i)) + 1);
        g.restore();
      }
      g.globalCompositeOperation = "source-over";
      list.forEach((l, j) => {
        const k = outBack(span(t, 0.12 + j * 0.09, 0.62 + j * 0.09));
        if (k <= 0) return;
        const hop = Math.max(0, Math.sin((t - 3.8 - j * 0.08) * 7)) * (t > 3.8 + j * 0.08 && t < 3.8 + j * 0.08 + 0.45 ? 26 : 0);
        g.save();
        g.globalAlpha = clamp(k * 1.4) * (1 - out);
        g.translate(CX + l.x, y - hop + (1 - k) * 70);
        g.rotate((1 - k) * (j % 2 ? 0.5 : -0.5));
        g.scale(k, k);
        glowText(g, l.ch, 0, 0, size);
        g.restore();
      });
      // Noms des clients, en boucle
      const row = names.join("   ·   ") + "   ·   ";
      g.font = `500 25px ${env.mono}`;
      const w = g.measureText(row).width;
      g.save();
      g.beginPath();
      g.rect(170, y + 90, 606, 50);
      g.clip();
      g.globalAlpha = smooth(t, 0.8, 1.3) * (1 - out);
      const off = (t * 95) % w;
      for (let x = 170 - off; x < 780; x += w) mono(g, env, row, x, y + 116, 25, `rgb(${CYAN})`, "left");
      g.restore();
      g.globalAlpha = 1;
      chrome(g, t, env, "thanks.md");
      finish(g, t);
      return 1;
    },
  };
}

// ------------------------------------------------------------------ 9. Contact : une console qui pose la question

export function prompt(lines: string[], ask: string, yes: string): Program {
  return {
    loop: 11.5,
    still: 6,
    draw(g, t, env) {
      const go = 3.7;
      backdrop(g, t, t > go ? 0.95 : 0.4);
      if (t < go + 0.3) {
        g.globalAlpha = 1 - smooth(t, go - 0.1, go + 0.25);
        let start = 0.3;
        lines.forEach((line, i) => {
          const d = line.length * 0.042;
          const v = span(t, start, start + d);
          if (v > 0) {
            const y = 158 + i * 56;
            mono(g, env, i ? ">" : "$", 178, y, 34, `rgb(${AMBER})`, "left", 700);
            mono(g, env, typed(line, v) + (v < 1 || (i === lines.length - 1 && t % 0.8 < 0.45) ? "▌" : ""), 214, y, 34, i ? `rgb(${ICE})` : `rgb(${CYAN})`, "left");
          }
          start += d + 0.28;
        });
        g.globalAlpha = 1;
      }
      if (t > go) {
        const u = t - go;
        const y = CY - 22;
        const end = 1 - smooth(t, 11, 11.45);
        g.globalCompositeOperation = "lighter";
        for (let i = 0; i < 3; i++) {
          const k = ((u + i * 0.8) % 2.4) / 2.4;
          g.strokeStyle = rgba(CYAN, (1 - k) * 0.4 * end * smooth(u, 0, 0.5));
          g.lineWidth = 3;
          g.beginPath();
          g.ellipse(CX, y + 116, 90 + k * 380, 30 + k * 150, 0, 0, TAU);
          g.stroke();
        }
        g.globalCompositeOperation = "source-over";
        const size = fit(g, ask, env.display, 700, SAFE, 140);
        setDisplay(g, env, size);
        const { list } = letters(g, ask, -size * 0.015);
        list.forEach((l, j) => {
          const k = outCubic(span(u, j * 0.045, 0.5 + j * 0.045));
          g.save();
          g.globalAlpha = k * end;
          g.translate(CX + l.x, y + Math.sin(t * 2.2 - j * 0.45) * 5);
          g.scale(1 + (1 - k) * 1.4, k);
          glowText(g, l.ch, 0, 0, size);
          g.restore();
        });
        // Bouton qui se fait cliquer
        const p = smooth(u, 0.9, 1.3) * end;
        const press = u > 2.6 && u < 2.8 ? 0.93 : 1;
        const lit = u > 2.8 ? 1 : 0;
        g.save();
        g.globalAlpha = p;
        g.translate(CX, y + 116);
        g.scale(press, press);
        g.shadowColor = `rgb(${CYAN})`;
        g.shadowBlur = lit ? 34 + 10 * Math.sin(t * 5) : 8;
        g.fillStyle = lit ? "rgb(49,110,255)" : "rgba(49,110,255,0.25)";
        g.strokeStyle = `rgb(${CYAN})`;
        g.lineWidth = 2.5;
        g.beginPath();
        g.roundRect(-92, -29, 184, 58, 29);
        g.fill();
        g.stroke();
        g.shadowBlur = 0;
        mono(g, env, yes, 0, 2, 27, "#fff", "center", 700);
        g.restore();
        // Le pointeur vient cliquer
        const m = inOut(span(u, 1.5, 2.5));
        const px = CX + 300 - m * 262;
        const py = 350 - m * 26;
        g.save();
        g.globalAlpha = smooth(u, 1.4, 1.7) * (1 - smooth(u, 3.4, 3.8));
        g.translate(px, py);
        g.fillStyle = "#fff";
        g.strokeStyle = "rgba(2,8,34,0.9)";
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(0, 27);
        g.lineTo(7, 21);
        g.lineTo(12, 32);
        g.lineTo(17, 30);
        g.lineTo(12, 19);
        g.lineTo(21, 18);
        g.closePath();
        g.fill();
        g.stroke();
        g.restore();
      }
      chrome(g, t, env, "contact", "online");
      finish(g, t);
      return 1;
    },
  };
}

// ------------------------------------------------------------------ 10. Vidéo : les vrais projets défilent dans le casque

export type Slide = { image: CanvasImageSource; w: number; h: number; name: string; light: string };
/** k : position dans la file (0, 1, 2…), la partie décimale étant l'avancée vers le suivant. */
export function drawSlides(g: G, slides: Slide[], k: number, t: number, env: Env) {
  backdrop(g, 0, 0.5);
  const n = slides.length;
  const base = Math.floor(k);
  const f = k - base;
  const move = inOut(span(f, 0.62, 1));
  const W = GLASS.w;
  [0, 1].forEach((j) => {
    const s = slides[(((base + j) % n) + n) % n];
    const x = (j - move) * W;
    if (Math.abs(x) >= W) return;
    const name = s.name.toUpperCase();
    g.save();
    g.beginPath();
    g.rect(x, 0, W, GLASS.h);
    g.clip();
    if (s.w / s.h < 0.8) {
      // Application mobile : l'écran du téléphone à droite, sur la couleur du projet
      const b = g.createRadialGradient(x + 640, 220, 20, x + 640, 220, 620);
      b.addColorStop(0, rgba(s.light, 0.75));
      b.addColorStop(1, rgba(s.light, 0.08));
      g.fillStyle = b;
      g.fillRect(x, 0, W, GLASS.h);
      const w = 236;
      const h = (w * s.h) / s.w;
      const px = x + 566;
      const py = 46 - (j ? 0 : f) * 70;
      g.save();
      g.shadowColor = "rgba(0,0,20,0.7)";
      g.shadowBlur = 40;
      g.fillStyle = "#04102c";
      g.beginPath();
      g.roundRect(px - 7, py - 7, w + 14, h + 14, 30);
      g.fill();
      g.shadowBlur = 0;
      g.beginPath();
      g.roundRect(px, py, w, h, 24);
      g.clip();
      g.drawImage(s.image, px, py, w, h);
      g.restore();
      const words = name.split(" ");
      const size = Math.min(...words.map((v) => fit(g, v, env.display, 700, 380, 104)));
      setDisplay(g, env, size);
      words.forEach((v, i) => glowText(g, v, x + 336, CY + (i - (words.length - 1) / 2) * size * 0.98, size, s.light));
    } else {
      const r = Math.max(W / s.w, GLASS.h / s.h);
      const pan = (j ? 0 : f) * Math.min(90, Math.max(0, s.h * r - GLASS.h));
      g.drawImage(s.image, x + (W - s.w * r) / 2, -pan, s.w * r, s.h * r);
      g.fillStyle = "rgba(3,14,66,0.42)";
      g.fillRect(x, 0, W, GLASS.h);
      const sh = g.createLinearGradient(0, 130, 0, 380);
      sh.addColorStop(0, "rgba(2,8,34,0)");
      sh.addColorStop(0.6, "rgba(2,8,34,0.86)");
      sh.addColorStop(1, "rgba(2,8,34,0.95)");
      g.fillStyle = sh;
      g.fillRect(x, 0, W, GLASS.h);
      const size = fit(g, name, env.display, 700, 640, 104);
      setDisplay(g, env, size);
      glowText(g, name, x + CX, 286, size, s.light);
    }
    g.restore();
  });
  if (move > 0 && move < 1) {
    const x = (1 - move) * W;
    const l = g.createLinearGradient(x - 40, 0, x + 40, 0);
    l.addColorStop(0, "rgba(0,229,255,0)");
    l.addColorStop(0.5, "rgba(200,240,255,0.95)");
    l.addColorStop(1, "rgba(0,229,255,0)");
    g.fillStyle = l;
    g.fillRect(x - 40, 0, 80, GLASS.h);
  }
  finish(g, 0);
}

// ------------------------------------------------------------------ 11. Écran d'ouverture : la mise au point, puis la plongée

export type Boot = {
  t: number;
  /** Mise au point (chargement), 0 à 1. */
  p: number;
  /** Secondes depuis la fin de la mise au point, -1 avant. */
  ready: number;
  /** Plongée dans la vitre, 0 à 1. */
  dive: number;
  focus: string;
  enter: string;
};
export function boot(g: G, { t, p, ready, dive, focus, enter }: Boot, env: Env) {
  g.fillStyle = "#01030d";
  g.fillRect(0, 0, GLASS.w, GLASS.h);
  // L'écran s'ouvre : un trait, puis toute la hauteur
  const wide = outCubic(span(t, 0.45, 0.8));
  const tall = inOut(span(t, 0.72, 1.12));
  if (wide <= 0) return;
  g.save();
  g.beginPath();
  g.rect(CX - 480 * wide, CY - 2 - 240 * tall, 960 * wide, 4 + 480 * tall);
  g.clip();
  backdrop(g, t, 0.4 + 0.3 * p + dive * 0.9);

  const hit = ready >= 0 ? 1 - span(ready, 0, 0.5) : 0;
  const gone = ready >= 0 ? smooth(ready, 0, 0.4) : 0;
  // Deux lentilles qui se rejoignent
  const gap = 232 * (1 - inOut(clamp(p)));
  const R = 118 + outCubic(gone) * 330;
  g.globalCompositeOperation = "lighter";
  g.globalAlpha = (1 - gone) * (1 - smooth(dive, 0, 0.1));
  [-1, 1].forEach((s) => {
    const x = CX + s * gap;
    const tint = s < 0 ? CYAN : "70,120,255";
    const h = g.createRadialGradient(x, CY, 10, x, CY, R);
    h.addColorStop(0, rgba(tint, 0.05));
    h.addColorStop(0.86, rgba(tint, 0.13));
    h.addColorStop(1, rgba(tint, 0));
    g.fillStyle = h;
    g.beginPath();
    g.arc(x, CY, R, 0, TAU);
    g.fill();
    g.strokeStyle = rgba(tint, 0.95);
    g.lineWidth = 3;
    g.beginPath();
    g.arc(x, CY, R, 0, TAU);
    g.stroke();
    // Bague graduée : elle tourne tant que l'image n'est pas nette
    const turn = s * (1 - p) * 2.4 + s * t * 0.12;
    g.lineWidth = 2;
    for (let i = 0; i < 48; i++) {
      const a = turn + (i / 48) * TAU;
      const r0 = R + 8;
      const r1 = r0 + (i % 4 ? 6 : 14);
      g.strokeStyle = rgba(tint, i % 4 ? 0.35 : 0.8);
      g.beginPath();
      g.moveTo(x + Math.cos(a) * r0, CY + Math.sin(a) * r0);
      g.lineTo(x + Math.cos(a) * r1, CY + Math.sin(a) * r1);
      g.stroke();
    }
  });
  g.globalCompositeOperation = "source-over";
  if (gone < 1) {
    // Valeur nette au centre, dédoublée tant que les lentilles sont écartées
    const n = String(Math.round(p * 100));
    setDisplay(g, env, 104);
    const blur = gap * 0.09;
    g.globalAlpha = (1 - gone) * (1 - smooth(dive, 0, 0.1));
    if (blur > 0.6) {
      g.globalCompositeOperation = "lighter";
      g.fillStyle = "rgba(0,229,255,0.55)";
      g.fillText(n, CX - blur, CY + 4);
      g.fillStyle = "rgba(80,120,255,0.75)";
      g.fillText(n, CX + blur, CY + 4);
      g.globalCompositeOperation = "source-over";
    } else glowText(g, n, CX, CY + 4, 104);
    mono(g, env, focus, CX, CY + 160, 25, `rgb(${ICE})`);
  }
  if (hit > 0) {
    g.globalAlpha = hit * 0.55;
    g.fillStyle = "#dff0ff";
    g.fillRect(0, 0, GLASS.w, GLASS.h);
  }
  // Tunnel de lumière : on entre
  if (ready >= 0 || dive > 0) {
    const speed = 0.35 + dive * dive * 5;
    g.globalAlpha = 1;
    g.globalCompositeOperation = "lighter";
    for (let i = 0; i < 90; i++) {
      const a = rnd(i) * TAU;
      const u = (rnd(i + 40) + t * speed * (0.5 + rnd(i + 80))) % 1;
      const r0 = 30 + u * u * 560;
      const r1 = r0 + (14 + dive * 190) * (0.2 + u);
      g.strokeStyle = rgba(i % 3 ? BLUE : CYAN, Math.min(1, u * 1.6) * Math.max(gone, dive) * 0.8);
      g.lineWidth = 1.2 + u * 3;
      g.beginPath();
      g.moveTo(CX + Math.cos(a) * r0, CY + Math.sin(a) * r0 * 0.7);
      g.lineTo(CX + Math.cos(a) * r1, CY + Math.sin(a) * r1 * 0.7);
      g.stroke();
    }
    g.globalCompositeOperation = "source-over";
  }
  if (ready >= 0) {
    const size = fit(g, enter, env.display, 700, SAFE - 40, 176);
    const k = outCubic(span(ready, 0.05, 0.4));
    g.save();
    g.globalAlpha = clamp(span(ready, 0.05, 0.2)) * (1 - smooth(dive, 0.35, 0.7));
    g.translate(CX, CY + 4);
    g.scale(0.7 + 0.3 * k + dive * 0.5, 0.7 + 0.3 * k + dive * 0.5);
    setDisplay(g, env, size);
    glowText(g, enter, 0, 0, size, CYAN);
    g.restore();
  }
  if (dive > 0) {
    const f = g.createRadialGradient(CX, CY, 0, CX, CY, 60 + dive * 520);
    f.addColorStop(0, rgba("235,246,255", smooth(dive, 0.3, 0.75)));
    f.addColorStop(1, rgba("20,90,255", 0));
    g.globalAlpha = 1;
    g.fillStyle = f;
    g.fillRect(0, 0, GLASS.w, GLASS.h);
  }
  finish(g, t);
  g.restore();
}
