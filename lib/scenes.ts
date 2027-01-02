// Mise en scène des projets phares : chaque projet a sa lumière et sa composition,
// toutes faites de ses vraies captures. Positions en % du plateau (x, y = coin haut gauche,
// h = hauteur) ; `m` = version téléphone, recomposée et non réduite.

export type Shot = {
  src: string;
  /** largeur / hauteur de l'image */
  ratio: number;
  kind: "phone" | "screen" | "print";
  at: [x: number, y: number, h: number, rotate?: number];
  /** null : absent sur téléphone */
  m: [x: number, y: number, h: number, rotate?: number] | null;
  /** Vitesse de parallaxe : plus c'est grand, plus l'élément est « proche ». */
  depth: number;
};

export type Scene = {
  slug: string;
  /** Couleur de lumière, tirée de l'identité du projet (triplet RVB). */
  light: string;
  /** Position de la source de lumière. */
  from: string;
  /** Inclinaison du plateau. */
  tilt?: string;
  shots: Shot[];
};

const phone = (src: string, ratio: number, at: Shot["at"], m: Shot["m"], depth: number): Shot => ({ src, ratio, kind: "phone", at, m, depth });
const screen = (src: string, ratio: number, at: Shot["at"], m: Shot["m"], depth: number): Shot => ({ src, ratio, kind: "screen", at, m, depth });
const print = (src: string, ratio: number, at: Shot["at"], m: Shot["m"], depth: number): Shot => ({ src, ratio, kind: "print", at, m, depth });

const I = "/images/";

export const scenes: Scene[] = [
  {
    slug: "orbitsx",
    light: "214 24 52",
    from: "72% 40%",
    shots: [
      phone(I + "orbits-passager-connexion.jpg", 1320 / 2868, [46, 14, 84, -7], [4, 14, 74, -7], 0.6),
      phone(I + "orbits-passager-vehicule.jpg", 1320 / 2868, [79, 10, 84, 7], [57, 18, 74, 7], 0.8),
      phone(I + "orbits-chauffeur-gains.jpg", 1320 / 2868, [61.5, 3, 100], [28, 4, 90], 1.3),
    ],
  },
  {
    slug: "aprosi-tickets",
    light: "224 124 30",
    from: "80% 30%",
    shots: [
      screen(I + "aprosi-tickets-admin-1.jpg", 2000 / 1021, [36, 4, 82], [18, 2, 50], 0.5),
      phone(I + "aprosi-tickets-2.jpg", 800 / 1739, [30, 16, 92], [6, 20, 80], 1.4),
      phone(I + "aprosi-tickets-3.jpg", 800 / 1739, [82, 20, 72], [58, 34, 64], 1.1),
    ],
  },
  {
    slug: "kasly",
    light: "40 98 214",
    from: "85% 20%",
    tilt: "perspective(1700px) rotateY(-20deg) rotateX(7deg)",
    shots: [
      print(I + "kasly-brand.jpg", 2, [30, 38, 44], [2, 58, 38], 1.5),
      screen(I + "kasly-dashboard.jpg", 1.5, [45, -2, 112], [14, 2, 66], 0.8),
    ],
  },
  {
    slug: "ebm",
    light: "34 66 196",
    from: "75% 60%",
    tilt: "perspective(1900px) rotateY(12deg) rotateX(4deg)",
    shots: [
      screen(I + "ebm-desktop-1.jpg", 2000 / 1133, [34, 0, 96], [6, 4, 54], 0.6),
      phone(I + "ebm-mobile-1.jpg", 498 / 1018, [80, 14, 88], [56, 28, 70], 1.5),
    ],
  },
  {
    slug: "galsen-shein",
    light: "28 142 160",
    from: "50% 30%",
    shots: [
      print(I + "galsen-shein-brand.jpg", 1200 / 630, [29, 6, 88], [4, 4, 48], 0.6),
      print(I + "galsen-shein-affiche.jpg", 1, [73, 32, 68, 4], [44, 40, 56, 4], 1.4),
    ],
  },
];
