import { profile } from "./data";
import type { Lang } from "./i18n";

/** Expérience de la carte NFC (/card et /en/card) : la carte s'anime avec la voix off, puis l'écran d'accueil. */
export const VCARD_PATH = "/elimane-ba.vcf";

/** Coordonnées propres à la carte : elles remplacent celles du portfolio sur /card et dans la fiche contact. */
export const cardProfile = {
  ...profile,
  email: "elimaneba3@gmail.com",
  instagram: "https://www.instagram.com/weareshadowgroup",
  linkedin: "https://www.linkedin.com/company/145477479/",
};

const fr = {
  meta: {
    title: "Carte de visite",
    description: "Elimane BA, développeur full-stack et designer de produits digitaux à Dakar.",
  },
  voice: {
    src: "/audio/bienvenue.mp3",
    hint: "Touche l'écran pour entendre la voix",
    play: "Écouter la voix",
    stop: "Couper la voix",
  },
  card: { alt: "Carte de visite noire d'Elimane BA, qui tourne sur elle-même", skip: "Passer", replay: "Revoir" },
  greeting: "Bienvenue dans mon",
  title: ["Univers", "digital."],
  portrait: "Elimane BA, un casque de réalité virtuelle sur les yeux, un univers bleu dans la visière",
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
    hint: "Touch the screen to hear the voice",
    play: "Play the voice",
    stop: "Stop the voice",
  },
  card: { alt: "Elimane BA's black business card, slowly turning", skip: "Skip", replay: "Replay" },
  greeting: "Welcome to my",
  title: ["Digital", "universe."],
  portrait: "Elimane BA wearing a virtual reality headset, a blue universe inside the visor",
  save: "Save contact",
  portfolio: "View my portfolio",
  social: "Social media",
};

export type CardText = typeof fr;
export const cardText = (lang: Lang): CardText => (lang === "en" ? en : fr);
