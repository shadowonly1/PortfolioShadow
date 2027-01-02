// Contenu éditorial de la refonte (libellés, services, statement).
// Les descriptions reprennent les informations déjà présentes dans data.ts et chatbotFaq.ts.
import type { Project } from "./data";

/** Section « Ce que je construis » : chaque service est illustré par un vrai projet. */
export const services = [
  {
    title: "Applications web",
    description: "Plateformes métier, sites institutionnels et SaaS.",
    stack: ["Next.js", "React", "Laravel"],
    image: "/images/aprosi-site-1.jpg",
  },
  {
    title: "Applications mobiles",
    description: "Applications iOS & Android en Flutter, de la maquette aux stores.",
    stack: ["Flutter", "Dart", "Firebase"],
    image: "/images/orbits-passager-vehicule.jpg",
  },
  {
    title: "Systèmes backend",
    description: "API, bases de données, authentification JWT/RBAC, cache Redis, déploiement VPS.",
    stack: ["Express.js", "PostgreSQL", "Redis"],
    image: "/images/aprosi (3).png",
  },
  {
    title: "Produits numériques",
    description: "Du cahier des charges à la mise en production, sans dépendre d'une équipe pour chaque étage.",
    stack: ["Architecture", "Conception produit"],
    image: "/images/aprosi-tickets-admin-1.jpg",
  },
  {
    title: "UI / UX & Branding",
    description: "Identité visuelle, logos, supports de communication — certifié Adobe.",
    stack: ["Photoshop", "Illustrator", "InDesign"],
    image: "/images/logo/DESIGN SHADOWONLY.jpg",
  },
];

/** Statement typographique (formule artistique, pas une donnée factuelle). */
export const statement = {
  first: ["Je n'écris pas", "que du code."],
  second: ["Je construis", "des produits."],
};

/** Catégorie courte affichée sur les cartes projet, dérivée du résumé existant. */
export const projectCategory: Record<string, string> = {
  orbitsx: "Plateforme VTC",
  chezvous: "Plateforme immobilière",
  kasly: "Logiciel de caisse",
  "shadow-ai": "Plateforme de gestion & agents IA",
  "galsen-shein": "Site vitrine & back-office",
  ebm: "E-commerce & gestion multiservices",
  "aprosi-billetterie": "Billetterie numérique de navettes",
  "shadow-design": "Site de studio & CMS",
  "aprosi-tickets": "Tickets-restaurant numériques",
  "aprosi-materiaux": "Plateforme métier interne",
  "aprosi-site-institutionnel": "Site institutionnel",
  "nioro-du-rip": "Plateformes municipales",
  "sunurh-pro": "Solution RH",
  fanyris: "Cabinet d'expertise comptable",
  ergec: "Entreprise de génie civil",
  dawiko: "Location de véhicules — concept UI/UX",
  "helping-yourself": "Plateforme multi-services — concept",
};

/** Disciplines d'un projet, déduites de sa stack réelle. */
export function projectDisciplines(project: Project): string[] {
  const has = (...names: string[]) => project.stack.some((s) => names.includes(s));
  const out: string[] = [];
  if (has("Next.js", "React", "Vue.js", "Tailwind CSS", "Chart.js", "HTML", "Bootstrap")) out.push("Web");
  if (has("Flutter", "Dart")) out.push("Mobile");
  if (has("Laravel", "PHP", "Express.js", "PostgreSQL", "MySQL", "Prisma", "Redis", "REST API")) out.push("Backend");
  if (project.stack.includes("Architecture")) out.push("Architecture");
  if (project.stack.includes("UI/UX")) out.push("UI/UX");
  // Stack non renseignée : un site présenté dans un cadre navigateur relève du web.
  if (out.length === 0 && project.deviceType === "browser") out.push("Web");
  return out;
}

export type ProjectCover = {
  /** portrait → colonne étroite (5/12), landscape → colonne large (7/12) */
  frame: "portrait" | "landscape";
  /** Mise en scène : captures d'app en téléphones, captures web en navigateur. */
  kind: "phones" | "browser" | "logo" | "type";
  images: string[];
};

/** Couvertures de la grille « Projets » : même scène pour tous, seuls les cadres changent. */
export const projectCovers: Record<string, ProjectCover> = {
  orbitsx: { frame: "portrait", kind: "phones", images: ["/images/orbits-passager-vehicule.jpg", "/images/orbits-chauffeur-gains.jpg"] },
  chezvous: { frame: "landscape", kind: "phones", images: ["/images/chezvous-1.jpg", "/images/chezvous-3.jpg"] },
  kasly: { frame: "landscape", kind: "browser", images: ["/images/kasly-dashboard.jpg"] },
  "shadow-ai": { frame: "landscape", kind: "browser", images: ["/images/shadow-ai-live-1.jpg"] },
  "galsen-shein": { frame: "landscape", kind: "browser", images: ["/images/galsen-shein-1.jpg"] },
  ebm: { frame: "landscape", kind: "browser", images: ["/images/ebm-desktop-1.jpg"] },
  "aprosi-billetterie": { frame: "landscape", kind: "browser", images: ["/images/aprosi-billetterie-admin.jpg"] },
  "shadow-design": { frame: "landscape", kind: "browser", images: ["/images/shadow-design-1.jpg"] },
  "aprosi-tickets": { frame: "portrait", kind: "phones", images: ["/images/aprosi-tickets-2.jpg", "/images/aprosi-tickets-3.jpg"] },
  "aprosi-materiaux": { frame: "landscape", kind: "browser", images: ["/images/aprosi (1).png"] },
  "aprosi-site-institutionnel": { frame: "landscape", kind: "browser", images: ["/images/aprosi-site-1.jpg"] },
  "nioro-du-rip": { frame: "portrait", kind: "browser", images: ["/images/nioro-1.png"] },
  "sunurh-pro": { frame: "portrait", kind: "logo", images: ["/images/SunuRH.jpg"] },
  fanyris: { frame: "landscape", kind: "browser", images: ["/images/fanyris-1.jpg"] },
  ergec: { frame: "portrait", kind: "browser", images: ["/images/ergec-1.jpg"] },
  dawiko: { frame: "landscape", kind: "browser", images: ["/images/dawiko-partner-dashboard.jpg"] },
  "helping-yourself": { frame: "landscape", kind: "type", images: [] },
};

/** Noms courts pour les titres (les noms complets restent dans les pages projet). */
export const shortNames: Record<string, string> = {
  "galsen-shein": "GALSEN SHEIN",
  ebm: "E.B.M",
  "shadow-design": "Shadow Design",
  "aprosi-materiaux": "APROSI Matériaux",
  "aprosi-site-institutionnel": "Site APROSI",
  "nioro-du-rip": "Mairie de Nioro du Rip",
  fanyris: "FANYRIS",
  "helping-yourself": "Helping Yourself",
};

/** Chiffres clés affichés en tête des projets majeurs (tirés de leurs résultats). */
export const keyFacts: Record<string, { value: string; label: string }[]> = {
  orbitsx: [
    { value: "2", label: "apps publiées" },
    { value: "New York", label: "marché" },
    { value: "Temps réel", label: "suivi des courses" },
  ],
  "aprosi-tickets": [
    { value: "1 s", label: "pour valider un repas" },
    { value: "Hors ligne", label: "le scan continue" },
    { value: "App Store", label: "application publiée" },
  ],
  kasly: [
    { value: "4", label: "moyens de paiement" },
    { value: "0", label: "vente en double" },
    { value: "Oct. 2026", label: "en service" },
  ],
  "galsen-shein": [
    { value: "WhatsApp", label: "commande en un geste" },
    { value: "100 %", label: "modifiable par la cliente" },
    { value: "F CFA", label: "panier estimé" },
  ],
  ebm: [
    { value: "4", label: "activités réunies" },
    { value: "À la livraison", label: "paiement" },
    { value: "Excel, PDF", label: "rapports" },
  ],
  chezvous: [
    { value: "3", label: "plateformes" },
    { value: "Passeport", label: "pour chaque bien" },
    { value: "Dakar", label: "première ville" },
  ],
};
