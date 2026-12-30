import type { Lang } from "./i18n";

/** Expérience de la carte NFC (/card et /en/card) : la carte s'anime, puis l'écran d'accueil avec la voix off. */
export const VCARD_PATH = "/elimane-ba.vcf";

const fr = {
  meta: {
    title: "Carte de visite",
    description: "Elimane BA, développeur full-stack et designer de produits digitaux à Dakar.",
  },
  voice: {
    src: "/audio/bienvenue.mp3",
    hint: "Touche la carte pour activer la voix",
    armed: "Voix activée",
    play: "Écouter la voix",
    stop: "Couper la voix",
  },
  card: { alt: "Carte de visite noire d'Elimane BA, qui tourne sur elle-même", skip: "Passer", replay: "Revoir" },
  title: ["Bienvenue", "dans mon", "univers digital."],
  save: "Enregistrer le contact",
  portfolio: "Voir mon portfolio",
  social: "Réseaux sociaux",
};

const en: typeof fr = {
  meta: {
    title: "Business card",
    description: "Elimane BA, full-stack developer and digital product designer in Dakar.",
  },
  voice: {
    src: "/audio/welcome.mp3",
    hint: "Touch the card to turn on the voice",
    armed: "Voice on",
    play: "Play the voice",
    stop: "Stop the voice",
  },
  card: { alt: "Elimane BA's black business card, slowly turning", skip: "Skip", replay: "Replay" },
  title: ["Welcome", "to my digital", "universe."],
  save: "Save contact",
  portfolio: "View my portfolio",
  social: "Social media",
};

export type CardText = typeof fr;
export const cardText = (lang: Lang): CardText => (lang === "en" ? en : fr);
