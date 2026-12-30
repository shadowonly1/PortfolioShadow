import type { Lang } from "./i18n";

/**
 * Expérience de la carte NFC (/card et /en/card).
 *
 * Vidéo de présentation : déposer simplement le fichier dans public/videos/carte/
 *   intro.mp4      vidéo parlée (portrait 9:16 conseillé)
 *   intro.jpg      image d'attente (facultatif)
 *   intro.vtt      sous-titres français (facultatif)
 *   intro-en.vtt   sous-titres anglais (facultatif)
 * Le site la détecte au déploiement et elle remplace le film provisoire, sans toucher au code.
 */
export const INTRO_DIR = "/videos/carte";

export type IntroVideo = {
  src: string;
  poster: string;
  /** Sous-titres du fichier fourni. */
  track?: string;
  /** Vraie vidéo parlée : le son est actif dès l'entrée, et les phrases ne sont pas affichées en grand. */
  spoken: boolean;
};

export const fallbackIntro: IntroVideo = {
  src: "/videos/card-film.mp4",
  poster: "/videos/film1-portrait.jpg",
  spoken: false,
};

export const PORTFOLIO_LABEL = "elimaneba.dev";
export const STUDIO_LABEL = "design.elimaneba.dev";
export const VCARD_PATH = "/elimane-ba.vcf";

/** Phrases posées sur le film provisoire, calées sur l'action (secondes de début et de fin). */
export type Line = { from: number; to: number; text: string };

const fr = {
  meta: {
    title: "Carte de visite",
    description: "Elimane BA, développeur full-stack et designer de produits digitaux à Dakar.",
  },
  gate: { title: ["Tu viens de", "déverrouiller", "mon univers."], enter: "Touche pour entrer" },
  controls: {
    skip: "Passer l'intro",
    replay: "Revoir",
    soundOn: "Activer le son",
    soundOff: "Couper le son",
    sound: "Son",
  },
  card: { alt: "Carte de visite noire d'Elimane BA, qui tourne sur elle-même" },
  creator: { label: "Présentation d'Elimane BA", play: "Lancer la vidéo", next: "Continuer" },
  lines: [
    { from: 0.5, to: 3.1, text: "Salut, moi c'est Elimane Ba." },
    { from: 3.7, to: 7.2, text: "Développeur full-stack, designer, créateur de solutions digitales." },
    { from: 7.9, to: 11.4, text: "Je transforme les idées en expériences qui marquent les esprits." },
    { from: 12.4, to: 15.1, text: "Bienvenue dans mon univers." },
    { from: 17.2, to: 20, text: "Et surtout, explore." },
  ] as Line[],
  identity: {
    roles: ["Développeur full-stack", "Designer de produits digitaux", "Creative technologist"],
    list: "Mes expertises",
    cta: "Entrer dans mon univers",
  },
  expertise: [
    { title: "Ingénierie web", text: "Plateformes métier, sites institutionnels et SaaS.", stack: "Next.js, React, Laravel" },
    { title: "Applications mobiles", text: "iOS et Android, de la maquette aux stores.", stack: "Flutter, Dart, Firebase" },
    { title: "Design UI/UX", text: "Interfaces, identité visuelle et branding. Certifié Adobe.", stack: "Figma, Illustrator, Photoshop" },
    { title: "Architecture backend", text: "API, bases de données, sécurité et mise en production.", stack: "Express.js, PostgreSQL, Redis" },
    { title: "IA et innovation", text: "Agents IA et automatisation au service du métier.", stack: "Agents, API, automatisation" },
  ],
  universe: {
    title: ["Bienvenue dans", "mon univers digital."],
    portfolio: "Mon portfolio",
    studio: "Mon studio créatif",
    contact: "Me contacter",
    contactHint: "WhatsApp, appel, e-mail",
    save: "Enregistrer le contact",
    call: "Appeler",
    mail: "E-mail",
    location: "Dakar, Sénégal",
    social: "Réseaux sociaux",
  },
};

const en: typeof fr = {
  meta: {
    title: "Business card",
    description: "Elimane BA, full-stack developer and digital product designer in Dakar.",
  },
  gate: { title: ["You just", "unlocked", "my world."], enter: "Touch to enter" },
  controls: {
    skip: "Skip intro",
    replay: "Replay",
    soundOn: "Turn sound on",
    soundOff: "Turn sound off",
    sound: "Sound",
  },
  card: { alt: "Elimane BA's black business card, slowly turning" },
  creator: { label: "Elimane BA introduces himself", play: "Play the video", next: "Continue" },
  lines: [
    { from: 0.5, to: 3.1, text: "Hey, I'm Elimane Ba." },
    { from: 3.7, to: 7.2, text: "Full-stack developer, designer, maker of digital products." },
    { from: 7.9, to: 11.4, text: "I turn ideas into digital experiences people remember." },
    { from: 12.4, to: 15.1, text: "Welcome to my world." },
    { from: 17.2, to: 20, text: "Now go explore." },
  ],
  identity: {
    roles: ["Full-stack developer", "Digital product designer", "Creative technologist"],
    list: "What I do",
    cta: "Enter my universe",
  },
  expertise: [
    { title: "Web engineering", text: "Business platforms, institutional sites and SaaS.", stack: "Next.js, React, Laravel" },
    { title: "Mobile applications", text: "iOS and Android, from mockup to store release.", stack: "Flutter, Dart, Firebase" },
    { title: "UI/UX design", text: "Interfaces, visual identity and branding. Adobe-certified.", stack: "Figma, Illustrator, Photoshop" },
    { title: "Backend architecture", text: "APIs, databases, security and deployment.", stack: "Express.js, PostgreSQL, Redis" },
    { title: "AI & innovation", text: "AI agents and automation that serve the business.", stack: "Agents, APIs, automation" },
  ],
  universe: {
    title: ["Welcome to my", "digital universe."],
    portfolio: "My portfolio",
    studio: "My creative studio",
    contact: "Contact me",
    contactHint: "WhatsApp, call, email",
    save: "Save contact",
    call: "Call",
    mail: "Email",
    location: "Dakar, Senegal",
    social: "Social media",
  },
};

export type CardText = typeof fr;
export const cardText = (lang: Lang): CardText => (lang === "en" ? en : fr);
export const studioUrl = (lang: Lang) => `https://design.elimaneba.dev/${lang}`;
