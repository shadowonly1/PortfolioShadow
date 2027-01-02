export const profile = {
  name: "Elimane BA",
  alias: "Fondateur de Shadow",
  role: "Développeur Web, Mobile & Backend",
  location: "Dakar, Sénégal",
  email: "elimaneba3@gmail.com",
  phone: "+221 77 398 14 94",
  linkedin: "https://www.linkedin.com/company/145477479/",
  github: "https://github.com/shadowonly1",
  twitter: "https://x.com/baelimaneba3?s=11",
  instagram: "https://www.instagram.com/weareshadowgroup",
  behance: "https://www.behance.net/petitba",
  tagline: "Je construis des produits, du terminal jusqu'au pixel.",
  subTagline:
    "6 ans à faire tenir ensemble backend, mobile et identité visuelle — sans jamais sacrifier l'un pour l'autre.",
};

export const about = {
  paragraphs: [
    "Développeur Web, Mobile & Backend depuis plus de 6 ans : de l'architecture à la mise en production, avec Flutter, Laravel et Next.js.",
    "Aujourd'hui chez APROSI, une agence gouvernementale sénégalaise, je ne me contente pas de livrer du code : je pilote aussi, de bout en bout, la communication visuelle et le branding de la structure. Une double compétence rare, entretenue par une certification Adobe en design graphique — le genre de détail qui se voit à l'exécution, pas seulement à l'annonce.",
  ],
};

export const skillGroups = [
  {
    title: "Langages",
    description: "La base — de la logique métier au script rapide.",
    items: ["JavaScript", "TypeScript", "PHP", "Python", "Dart", "Java"],
  },
  {
    title: "Frameworks & Mobile",
    description: "Construire des produits complets, du serveur à l'app.",
    items: ["Laravel", "Next.js", "React", "Flutter", "Express.js", "Firebase"],
  },
  {
    title: "Données & Infrastructure",
    description: "Faire tourner ça en production, correctement.",
    items: ["MySQL", "PostgreSQL", "MongoDB", "Redis", "Git", "Déploiement VPS"],
  },
  {
    title: "Design",
    description: "Identité visuelle et branding — la compétence qui distingue.",
    items: ["Adobe Photoshop", "Adobe Illustrator", "Adobe InDesign", "Canva"],
  },
];

export type Experience = {
  company: string;
  role: string;
  period: string;
  description: string;
  current?: boolean;
};

export const experiences: Experience[] = [
  {
    company: "APROSI",
    role: "Développeur Full-Stack & Designer Graphique",
    period: "Novembre 2022 — Aujourd'hui",
    description:
      "Branding de l'agence, plateformes web métier (Next.js, PostgreSQL), site institutionnel, réseau et sécurité.",
    current: true,
  },
  {
    company: "Yulcom Technologie",
    role: "Stagiaire Développeur (Canada, télétravail)",
    period: "Mai — Août 2023",
    description:
      "Évolution de l'application médicale Openclinic GA (Java) et propositions pour appels d'offres.",
  },
];

export const earlierExperiences: { company: string; role: string; period?: string }[] = [
  { company: "Wave Sénégal", role: "Développeur", period: "2020" },
  { company: "Electro Info", role: "Développeur" },
  { company: "Touba Faadel Service", role: "Développeur" },
  { company: "K.A Trans", role: "Développeur" },
];

export type Project = {
  slug: string;
  name: string;
  role: string;
  summary: string;
  problem: string;
  solution: string;
  architecture?: string;
  challenges?: string[];
  results?: string[];
  lessons?: string;
  deviceType?: "browser" | "phone";
  stack: string[];
  highlights: string[];
  image: string;
  imageAlt: string;
  images?: string[];
  /** Captures d'écran d'application (format téléphone), présentées en rangée de téléphones. */
  screens?: string[];
  /** Format des captures d'écran (largeur / hauteur), pour que le cadre du téléphone les montre en entier. */
  screenAspect?: string;
  links?: { label: string; href: string }[];
  featured?: boolean;
  /** Projet resté au stade de conception : exclu du compteur « projets livrés ». */
  conceptual?: boolean;
};

export const projects: Project[] = [
  {
    slug: "orbitsx",
    name: "Orbits",
    deviceType: "phone",
    role: "Lead Software Engineer & Full-Stack Mobile Developer",
    summary:
      "Plateforme VTC complète pour le marché de New York, pensée et livrée de bout en bout.",
    problem:
      "Faire émerger, sans équipe produit établie, une plateforme VTC crédible sur un marché exigeant : deux applications (passager, chauffeur), un backend robuste et un panel d'administration — tout en garantissant fiabilité des paiements et suivi temps réel.",
    solution:
      "Conception de bout en bout des apps Flutter Passager et Chauffeur, du backend Laravel et du panel admin. Géolocalisation temps réel, réservation et gestion des courses, paiements sécurisés via Stripe, portefeuille numérique avec gestion des commissions et retraits chauffeurs, notifications push et dashboard analytique.",
    architecture:
      "Backend Laravel exposant une API REST consommée par deux apps Flutter (Passager, Chauffeur) et un panel d'administration. MySQL pour la persistance, Firebase (FCM) pour les notifications temps réel, Stripe pour les paiements, Google Maps Platform pour la géolocalisation et le suivi des courses.",
    results: [
      "Passagers et chauffeurs ont chacun leur application, publiée pour le marché de New York",
      "Le passager paie dans l'application ; le chauffeur suit ses gains et demande ses retraits depuis son portefeuille",
      "L'équipe voit les courses, les chauffeurs et les paiements en temps réel, sur un seul écran",
    ],
    lessons:
      "Concevoir pour deux profils utilisateurs dès l'architecture — pas après coup — évite une dette technique lourde sur un produit multi-apps. La séparation claire des rôles côté API a été la décision la plus structurante du projet.",
    stack: ["Flutter", "Dart", "Laravel", "PHP", "MySQL", "Firebase", "Google Maps Platform", "Stripe", "REST API", "FCM"],
    highlights: [
      "Architecture complète pensée pour deux profils utilisateurs distincts (passager / chauffeur)",
      "Portefeuille numérique intégré avec gestion fine des commissions et des retraits",
      "Suivi temps réel et paiements sécurisés en production",
    ],
    image: "/images/orbits-passager-banniere.jpg",
    imageAlt: "Écrans de l'application Orbits : choix du véhicule, résumé de la course et connexion",
    screens: [
      "/images/orbits-passager-connexion.jpg",
      "/images/orbits-passager-vehicule.jpg",
      "/images/orbits-passager-resume.jpg",
      "/images/orbits-passager-menu.jpg",
      "/images/orbits-chauffeur-connexion.jpg",
      "/images/orbits-chauffeur-demande.jpg",
      "/images/orbits-chauffeur-gains.jpg",
      "/images/orbits-chauffeur-stripe.jpg",
    ],
    screenAspect: "1320 / 2868",
    images: [
      "/images/orbits-passager-banniere.jpg",
      "/images/orbits-pro-banniere.jpg",
      "/images/orbits-mode-sombre.jpg",
      "/images/orbits-deux-apps.jpg",
      "/images/orbits (2).jpeg",
      "/images/orbits (3).jpeg",
      "/images/orbits (1).jpeg",
    ],
    links: [
      { label: "App passager — App Store", href: "https://apps.apple.com/sn/app/orbits-request-rides/id6757489041" },
      { label: "App passager — Google Play", href: "https://play.google.com/store/apps/details?id=com.orbisx.app" },
      { label: "App chauffeur — App Store", href: "https://apps.apple.com/sn/app/orbits-pro-drive-deliver/id6758401206" },
      { label: "App chauffeur — Google Play", href: "https://play.google.com/store/apps/details?id=com.orbitsx.driver" },
    ],
    featured: true,
  },
  {
    slug: "chezvous",
    name: "ChezVous",
    role: "Conception & développement full-stack",
    summary:
      "Plateforme immobilière de confiance pour le Sénégal, lancée sur la location résidentielle à Dakar : web, mobile et back-office.",
    problem:
      "Les portails immobiliers sénégalais sont saturés d'annonces obsolètes ou douteuses : biens déjà loués, prix fantaisistes, annonceurs non vérifiés. Principe directeur : mieux vaut 500 biens réellement disponibles et fiables que 20 000 annonces obsolètes.",
    solution:
      "Une plateforme complète : site public et espace professionnel en Next.js, application Flutter Android et iOS, API Laravel et back-office d'administration. Fonction signature, le « Passeport du Bien » : chaque bien a une référence unique et un historique de vérifications datées (identité de l'annonceur, localisation, photos, documents, disponibilité). Recherche sur carte, fraîcheur des annonces calculée automatiquement, modération, favoris, messagerie et demandes de visite.",
    architecture:
      "Monorepo : API REST Laravel (monolithe modulaire, Sanctum, files Horizon), PostgreSQL avec PostGIS pour la recherche géographique, Redis ; web Next.js, React et Tailwind CSS avec carte Leaflet ; application Flutter avec flutter_map. Droits vérifiés côté serveur par des Policies (7 rôles, du visiteur au super admin), règles commerciales en configuration plutôt qu'en dur, CI sur chaque push, sauvegardes chiffrées et contrôle de configuration avant déploiement.",
    challenges: [
      "Séparer le bien physique de ses annonces pour qu'un même bien ne soit jamais dupliqué",
      "Calculer la fraîcheur de chaque annonce à partir des confirmations de disponibilité, avec des seuils configurables",
      "Une seule source de règles métier pour le web et le mobile, via la même API",
      "Recherche géographique rapide sur carte avec PostGIS",
    ],
    results: [
      "Chaque bien a un « passeport » : identité de l'annonceur, localisation, photos et disponibilité vérifiées et datées",
      "Le locataire cherche sur une carte et voit si l'annonce est encore d'actualité",
      "Site web, application mobile et espace d'administration partagent les mêmes règles",
    ],
    lessons:
      "Sur une plateforme de confiance, la donnée vaut plus que le volume : tout le modèle a été pensé autour de la vérification et de la fraîcheur, pas du nombre d'annonces.",
    stack: ["Laravel", "PHP", "PostgreSQL", "PostGIS", "Redis", "Next.js", "React", "Tailwind CSS", "Flutter", "Dart", "Leaflet"],
    highlights: [
      "Passeport du Bien : vérifications datées et historique pour chaque bien",
      "Recherche sur carte avec épingles de prix et fraîcheur des annonces",
      "Web, Android, iOS et back-office sur une seule API",
    ],
    image: "/images/chezvous-1.jpg",
    imageAlt: "Écrans de l'application ChezVous : carte des offres, fiche d'un bien et Passeport du Bien",
    screens: ["/images/chezvous-1.jpg", "/images/chezvous-2.jpg", "/images/chezvous-3.jpg", "/images/chezvous-4.jpg"],
    screenAspect: "9 / 16",
    images: ["/images/chezvous-home.jpg"],
    deviceType: "phone",
    featured: true,
  },
  {
    slug: "kasly",
    name: "Kasly",
    role: "Développeur backend",
    summary: "Logiciel de caisse (POS) pour boutique : encaissement, stock, ventes et rapports. En production depuis octobre 2026.",
    problem:
      "Une boutique a besoin d'encaisser vite, de suivre son stock en temps réel et de savoir ce qu'elle vend, sans qu'une erreur réseau ou un double clic ne crée de vente en double.",
    solution:
      "Une application de caisse complète : encaissement, catalogue de produits et catégories, mouvements de stock (entrée, sortie, ajustement, vente, retour), historique des ventes, tableau de bord et rapports, gestion des utilisateurs et des réglages de la boutique. Paiements en espèces, Wave, Orange Money, carte ou mixte.",
    architecture:
      "Next.js (App Router), React, TypeScript et Tailwind CSS pour l'interface et les API ; NextAuth (identifiant, mot de passe bcrypt, sessions JWT) ; PostgreSQL sur Supabase via Prisma ; validation Zod ; hébergement Vercel. Les tables vivent dans un schéma privé avec deux rôles PostgreSQL limités et la sécurité au niveau des lignes (RLS), sans accès pour l'API publique de Supabase.",
    challenges: [
      "Ventes en transactions sérialisables : une même référence d'encaissement ne crée qu'une seule vente, même en cas de nouvel essai",
      "Trois rôles (administrateur, gérant, caissier) dont les changements s'appliquent dès la requête suivante",
      "Isolation de la base dans un projet Supabase partagé, avec des rôles PostgreSQL sans privilège superutilisateur",
    ],
    results: [
      "La boutique encaisse en espèces, Wave, Orange Money ou carte, et le stock se met à jour tout seul",
      "Une vente n'est jamais comptée deux fois, même après un double clic ou une coupure de réseau",
      "Chaque caissier, gérant et administrateur ne voit que ce qui le concerne",
      "En service depuis le 17 octobre 2026",
    ],
    lessons:
      "Sur une caisse, la fiabilité d'une vente compte plus que tout le reste : garantir qu'un encaissement ne soit jamais enregistré deux fois a structuré toute la couche de données.",
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "NextAuth", "PostgreSQL", "Supabase", "Prisma", "Zod", "Vercel"],
    highlights: [
      "Encaissement sans doublon grâce aux transactions sérialisables",
      "Stock suivi par mouvements, rapports et tableau de bord",
      "Rôles administrateur, gérant et caissier",
    ],
    image: "/images/kasly-dashboard.jpg",
    imageAlt: "Tableau de bord de Kasly : ventes du jour, état du stock et ventes récentes",
    images: ["/images/kasly-dashboard.jpg", "/images/kasly-brand.jpg"],
    deviceType: "browser",
    links: [{ label: "Voir l'application", href: "https://kasly.odacestudio.com" }],
  },
  {
    slug: "shadow-ai",
    name: "SHADOW AI",
    role: "Conception & développement full-stack",
    summary:
      "Le système d'exploitation intelligent de Shadow Design : gestion de l'entreprise et agents IA supervisés, réunis dans une seule plateforme.",
    problem:
      "Piloter un studio, c'est jongler entre clients, projets, devis, factures, documents, agenda et réseaux sociaux, éparpillés dans des outils qui ne se parlent pas. Ajouter de l'IA par-dessus n'a de sens que si elle reste sous contrôle : aucune action sensible sans validation humaine, aucune donnée qui sort sans autorisation.",
    solution:
      "Une plateforme de 19 modules : tableau de bord quotidien (briefing, priorités, agenda), assistant IA avec conversations persistées, agents IA dont les actions sensibles passent par un circuit d'approbation, CRM et prospects, projets et tâches, devis et factures, documents recherchables et cités par l'IA, automatisations, notifications, rapports, finances, espace personnel (objectifs, habitudes, journal, décisions) et intégrations GitHub, Google et WhatsApp. SHADOW rédige aussi les publications Facebook et Instagram, programmées après approbation, et se pilote à la voix en français ou en wolof. Une application mobile accompagne la version web.",
    architecture:
      "API Laravel 13 (PHP 8.4) découpée en modules, consommée par un frontend Next.js 16 / React 19 (Tailwind CSS 4, Radix UI, Framer Motion, next-intl). PostgreSQL 17 avec pgvector pour la recherche sémantique, Redis pour les files et le cache, stockage S3 (SeaweedFS) en Docker Compose. Fournisseur IA interchangeable (simulé par défaut, OpenAI ou Gemini) ; authentification par cookie de session, droits contrôlés uniquement côté API.",
    challenges: [
      "Actions sensibles des agents bloquées tant qu'elles ne sont pas approuvées, et protégées contre l'expiration, le double clic, le rejeu et la modification du contenu",
      "Journal d'audit en ajout seul, garanti par un trigger PostgreSQL",
      "Outils IA limités à ce que les droits de l'utilisateur autorisent, vérifié par des tests d'attaque",
    ],
    results: [
      "Clients, projets, devis, factures et agenda d'un studio, dans un seul outil",
      "L'IA prépare le travail, mais rien de sensible ne part sans une validation humaine",
      "Se pilote aussi à la voix, en français ou en wolof",
      "En ligne en accès privé, avec une recherche en moins de 100 ms sur 30 000 tâches",
    ],
    lessons:
      "Une IA utile au quotidien n'est pas celle qui fait tout seule : c'est celle dont chaque action importante passe par une validation, avec une trace qu'on ne peut pas effacer.",
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Laravel", "PHP", "PostgreSQL", "Redis", "Docker"],
    highlights: [
      "Agents IA supervisés : rien de sensible sans approbation",
      "19 modules, de la relation client aux factures",
      "Recherche sémantique dans les documents avec pgvector",
      "Conversation vocale en français et en wolof",
    ],
    image: "/images/shadow-ai-live-1.jpg",
    imageAlt: "Tableau de bord de SHADOW AI : briefing du jour, projets, tâches et documents",
    images: [
      "/images/shadow-ai-live-1.jpg",
      "/images/shadow-ai-live-2.jpg",
      "/images/shadow-ai-live-3.jpg",
      "/images/shadow-ai-live-4.jpg",
      "/images/shadow-ai-live-5.jpg",
      "/images/shadow-ai-mobile.jpg",
    ],
    deviceType: "browser",
    links: [{ label: "Voir l'application", href: "https://shadow.elimaneba.dev" }],
  },
  {
    slug: "galsen-shein",
    name: "GALSEN SHEIN by Pathé",
    role: "Conception & développement full-stack",
    summary:
      "Site vitrine et back-office d'un service de commande SHEIN à Dakar, avec une conversion entièrement tournée vers WhatsApp.",
    problem:
      "Un service de commande SHEIN basé à Dakar recevait ses clientes surtout par WhatsApp, sans site pour présenter ses tarifs, ses dates de groupage et sa façon de travailler. Il fallait un site crédible qu'elle puisse mettre à jour seule, sans panier ni paiement en ligne.",
    solution:
      "Un site public (services, tarifs et promotions, estimation du panier en francs CFA, calendrier des groupages, comment commander, galerie des colis, témoignages, FAQ, contact) dont chaque bouton ouvre une conversation WhatsApp préremplie. Un back-office permet de tout modifier : informations, tarifs, promotions, galerie, témoignages, FAQ, textes des pages, SEO, administrateurs et historique.",
    architecture:
      "Next.js 16 (App Router, Cache Components, Server Actions), React 19 et TypeScript strict ; Tailwind CSS 4 et animations au défilement en CSS pur. PostgreSQL sur Supabase via Prisma 7, validation Zod dans chaque Server Action. Authentification maison : bcrypt, sessions en base dont seul le haché du jeton est stocké. Images converties en WebP par sharp, sans métadonnées EXIF/GPS. Hébergement Vercel.",
    challenges: [
      "Pages publiques prérendues et invalidées par tag à chaque modification dans l'admin",
      "Chaque Server Action suit la même chaîne : authentification, permission, validation, écriture, journal, invalidation du cache",
      "Photos des clientes nettoyées de leurs données de localisation avant publication",
    ],
    results: [
      "La cliente estime son panier en francs CFA, puis commande sur WhatsApp avec un message déjà écrit",
      "La propriétaire change seule ses tarifs, ses promotions et ses dates de groupage",
      "Un site et une identité visuelle créés ensemble, en ligne sur galsenshein.com",
      "43 parcours vérifiés automatiquement à chaque modification",
    ],
    lessons:
      "Quand la cliente vend sur WhatsApp, le meilleur site est celui qui y ramène le plus vite : pas de panier à inventer, juste les bonnes informations et un message déjà rédigé.",
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "PostgreSQL", "Supabase", "Prisma", "Zod", "Vercel"],
    highlights: [
      "Conversion WhatsApp, sans panier ni paiement en ligne",
      "Back-office complet, modifiable sans développeur",
      "Estimation du panier en francs CFA en direct",
    ],
    image: "/images/galsen-shein-brand.jpg",
    imageAlt: "Visuel GALSEN SHEIN by Pathé : vos commandes SHEIN, livrées à Dakar",
    images: [
      "/images/galsen-shein-1.jpg",
      "/images/galsen-shein-2.jpg",
      "/images/galsen-shein-affiche.jpg",
      "/images/galsen-shein-brand.jpg",
    ],
    deviceType: "browser",
    links: [{ label: "Voir le site", href: "https://www.galsenshein.com" }],
  },
  {
    slug: "ebm",
    name: "E.B.M — Établissement Baye Multiservices",
    role: "Conception & développement full-stack",
    summary:
      "Boutique en ligne et back-office de gestion multiservices : électronique, nutrition sportive, réparation de téléphones et cargo international.",
    problem:
      "Une entreprise aux activités très différentes (vente d'électronique et de nutrition sportive, réparation de téléphones, envoi de colis à l'international) suivait ses ventes, ses stocks, ses clients et ses réparations à la main, sans boutique en ligne.",
    solution:
      "Une boutique en ligne (catalogue, variantes, panier, commande avec paiement à la livraison) et un back-office qui réunit ventes, stocks, clients, paiements, suivi des réparations, suivi des envois cargo et rapports exportables en Excel et PDF. Les rôles et les permissions sont ajustables sans redéploiement.",
    architecture:
      "Next.js 16 (App Router), React 19 et TypeScript strict ; Tailwind CSS 4, Framer Motion et Recharts. PostgreSQL via Prisma 7, Auth.js v5 avec contrôle d'accès par rôles stocké en base, validation Zod. Exports avec exceljs et pdf-lib. En production sur ebm.sn ; l'application se déploie aussi bien sur Vercel avec PostgreSQL managé qu'en Docker Compose (Caddy, application, PostgreSQL), avec sauvegardes.",
    challenges: [
      "Montants en entiers XOF, sans aucun flottant pour l'argent",
      "Commandes protégées contre les doublons (double clic, réseau instable) et numérotation contiguë même sous concurrence",
      "Lignes de commande figées pour que l'historique et les marges restent exacts quand un produit change",
    ],
    results: [
      "Ventes, stocks, réparations et envois cargo, suivis à la main avant, sont réunis au même endroit",
      "Les clients commandent en ligne et paient à la livraison",
      "Les rapports sortent en Excel ou en PDF en quelques clics",
      "En ligne sur ebm.sn",
    ],
    lessons:
      "Plusieurs métiers dans une même entreprise, c'est un seul client et un seul stock vus sous des angles différents : séparer « client » et « compte en ligne » a tout simplifié.",
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "PostgreSQL", "Prisma", "Zod", "Vercel"],
    highlights: [
      "Boutique en ligne et back-office sur une seule base",
      "Réparations et cargo suivis à côté des ventes",
      "Rapports exportables en Excel et PDF",
    ],
    image: "/images/ebm-desktop-1.jpg",
    imageAlt: "Accueil de la boutique E.B.M : « La technologie, la forme et vos envois, au même endroit »",
    images: [
      "/images/ebm-desktop-1.jpg",
      "/images/ebm-desktop-2.jpg",
      "/images/ebm-desktop-3.jpg",
      "/images/ebm-desktop-4.jpg",
      "/images/ebm-desktop-5.jpg",
    ],
    screens: ["/images/ebm-mobile-1.jpg", "/images/ebm-mobile-2.jpg"],
    screenAspect: "498 / 1018",
    deviceType: "browser",
    links: [{ label: "Voir le site", href: "https://ebm.sn" }],
  },
  {
    slug: "aprosi-billetterie",
    name: "APROSI Billetterie",
    role: "Conception & développement full-stack",
    summary:
      "Billetterie numérique des navettes APROSI entre la gare TER de Diamniadio et la P2ID : application receveur, tableau de bord et API.",
    problem:
      "Les navettes de l'APROSI entre la gare TER de Diamniadio et la Plateforme industrielle de Diamniadio (P2ID) avaient besoin d'une vente de tickets traçable et d'un suivi fiable des recettes, y compris dans un bus sans réseau.",
    solution:
      "Une application Android pour le receveur (ouverture de service, choix du trajet et du tarif, passagers, mode de paiement, ticket avec QR code imprimé sur imprimante thermique Bluetooth, clôture de service avec écart de caisse) et un tableau de bord web : ventes, bus, trajets et tarifs, receveurs et affectations, clôtures de caisse, rapports et statistiques, imprimantes, exports CSV et PDF.",
    architecture:
      "Monorepo : API Laravel 12 (PHP 8.4, Sanctum, Spatie Permission) sur PostgreSQL 17, tableau de bord Next.js 16 (TypeScript, Tailwind CSS 4, shadcn/ui), application Flutter Android avec file d'attente SQLite hors-ligne et impression ESC/POS. Exports générés côté serveur en flux, à mémoire constante quel que soit le volume.",
    challenges: [
      "Mode hors-ligne : ventes mises en file locale et synchronisées au retour du réseau, reçu provisoire sans faux code de contrôle",
      "Tarifs jamais modifiés : chaque changement crée une nouvelle entrée datée et tracée par auteur",
      "Aucune décision métier inventée : tarifs, horaires et arrêts restent paramétrables tant que l'APROSI ne les a pas validés",
    ],
    results: [
      "Le receveur vend et imprime un ticket dans le bus, même sans réseau",
      "Chaque fin de service indique l'écart de caisse : les recettes sont traçables",
      "L'administration suit les ventes par bus, par trajet et par receveur",
      "Application, tableau de bord et serveur terminés ; paiements Wave et Orange Money prêts à être activés",
    ],
    lessons:
      "Dans un bus, le réseau est une hypothèse, pas une garantie : concevoir la vente hors-ligne d'abord a rendu tout le reste plus simple.",
    stack: ["Laravel", "PHP", "PostgreSQL", "Next.js", "TypeScript", "Tailwind CSS", "Flutter", "Dart"],
    highlights: [
      "Ticket QR imprimé en Bluetooth, même sans réseau",
      "Clôtures de caisse avec écart calculé",
      "Recettes par bus, trajet, receveur et mode de paiement",
    ],
    image: "/images/aprosi-billetterie-1.jpg",
    imageAlt: "Présentation du système numérique de billetterie des navettes APROSI",
    screens: ["/images/aprosi-billetterie-mobile.jpg"],
    screenAspect: "330 / 756",
    images: [
      "/images/aprosi-billetterie-admin.jpg",
      "/images/aprosi-billetterie-1.jpg",
      "/images/aprosi-billetterie-2.jpg",
      "/images/aprosi-billetterie-3.jpg",
      "/images/aprosi-billetterie-4.jpg",
    ],
    deviceType: "browser",
  },
  {
    slug: "shadow-design",
    name: "Shadow Design — site & Shadow CMS",
    role: "Direction artistique & développement full-stack",
    summary:
      "Site officiel bilingue du studio Shadow Design et Shadow CMS, son espace d'administration privé.",
    problem:
      "Le studio avait besoin d'un site à la hauteur de ses réalisations, en français et en anglais, et d'un outil pour publier projets, articles et services et suivre les demandes de projet sans repasser par le code.",
    solution:
      "Un site cinématique (accueil, studio, six services détaillés, portfolio filtrable avec études de cas, journal, contact avec formulaire de projet) et Shadow CMS : tableau de bord, projets, services, articles en Markdown avec publication programmée, prospects avec statuts et export CSV, témoignages, médias, traductions, SEO, utilisateurs et rôles, paramètres et journal d'activité.",
    architecture:
      "Next.js 16, React 19 et TypeScript ; Tailwind CSS 4, Framer Motion, GSAP, Lenis et Three.js pour le motion design. PostgreSQL via Drizzle ORM, Auth.js v5, validation Zod, médias sur Cloudinary et emails avec Resend. URL localisées avec hreflang et données structurées.",
    challenges: [
      "Formulaire de projet protégé : pot de miel, délai minimal, limitation de fréquence et pièces jointes vérifiées jusqu'à leur signature binaire",
      "Permissions vérifiées côté serveur sur chaque page, action et route",
      "Témoignages publiables uniquement avec l'accord écrit du client, horodaté",
    ],
    results: [
      "En ligne sur design.elimaneba.dev",
      "Site public et Shadow CMS terminés, en français et en anglais",
      "Toutes les animations désactivées quand l'utilisateur demande moins de mouvement",
      "Mesure d'audience sans cookie, ou GA4 seulement après consentement",
    ],
    lessons:
      "Pour un studio, le site est la première réalisation que voit un client : la direction artistique et la rigueur technique doivent s'y voir autant l'une que l'autre.",
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "PostgreSQL", "Zod", "Vercel"],
    highlights: [
      "Site bilingue avec URL et contenus traduits",
      "CMS complet : projets, articles, prospects, SEO",
      "Motion design soigné, respectueux de prefers-reduced-motion",
    ],
    image: "/images/shadow-design-1.jpg",
    imageAlt: "Accueil du site Shadow Design : « Shadow Design. Branding · Print · UI/UX »",
    images: [
      "/images/shadow-design-1.jpg",
      "/images/shadow-design-2.jpg",
      "/images/shadow-design-3.jpg",
      "/images/shadow-design-4.jpg",
      "/images/shadow-design-5.jpg",
    ],
    deviceType: "browser",
    links: [{ label: "Voir le site", href: "https://design.elimaneba.dev" }],
  },
  {
    slug: "aprosi-tickets",
    name: "APROSI Tickets",
    role: "Conception & développement full-stack",
    summary:
      "Tickets-restaurant numériques de l'APROSI : un QR code par agent, 25 tickets par mois, scannés par les restaurants partenaires. Deux apps mobiles, un back-office et une API.",
    problem:
      "Les tickets-restaurant devaient servir trois publics à la fois : un accès simple aux repas pour les agents, une validation fiable et un paiement rapide pour les restaurants, et une vision claire de la consommation et des coûts pour l'administration. Le système en place (SenPass) ne reliait pas les tickets à la paie ni au règlement des restaurants, et ne tenait pas les coupures de réseau aux heures de pointe.",
    solution:
      "Une application agent (pass du mois, QR code personnel, commande du plat du jour, transfert de tickets entre collègues, historique, notifications), une application restaurant (scan en mode rafale et hors-ligne, plats du jour, commandes, ventes) et un back-office web pour l'administration : validation des inscriptions, suivi de la consommation en temps réel, export de paie par entreprise, règlement des restaurants et journal d'audit.",
    architecture:
      "Applications mobiles en Flutter (iOS et Android, une seule base de code), back-office web en Next.js, API Laravel, base MySQL, cache Redis et tâches planifiées (génération mensuelle des tickets, rappels). Notifications push via Apple et Firebase. Hébergement sur un VPS administré par l'APROSI avec conteneurs Docker, HTTPS et sauvegardes automatiques.",
    challenges: [
      "Scan en mode rafale pour les files d'attente, et mode hors-ligne qui synchronise les scans au retour du réseau",
      "Valider et débiter un ticket en une seconde, avec un refus explicite s'il est déjà utilisé ou expiré",
      "Relier les tickets consommés à la paie des agents et au règlement des restaurants, sans ressaisie",
      "Sécurité : comptes validés par l'administration, blocage après 5 échecs, limitation de débit, droit à l'effacement",
    ],
    results: [
      "Un repas se valide en une seconde, d'un simple scan, même quand le réseau coupe à l'heure de pointe",
      "Les tickets consommés alimentent la paie et le règlement des restaurants, sans rien ressaisir",
      "En production, avec l'application publiée sur l'App Store",
      "84 contrôles automatiques et des tests de charge avant l'ouverture",
    ],
    lessons:
      "Un outil interne se juge sur le terrain : le vrai défi n'était pas le QR code, mais une file d'attente à midi avec un réseau qui coupe. Le mode rafale et le mode hors-ligne ont été pensés pour ce moment-là.",
    stack: ["Flutter", "Dart", "Laravel", "PHP", "Next.js", "MySQL", "Redis", "Firebase", "Docker"],
    highlights: [
      "QR code personnel et 25 tickets générés automatiquement chaque mois",
      "Scan en rafale et hors-ligne côté restaurant",
      "Export de paie et règlement des restaurants côté administration",
    ],
    image: "/images/aprosi-tickets-2.jpg",
    imageAlt: "Écrans de l'application APROSI Tickets : accueil avec le pass du mois et QR code personnel",
    screens: [
      "/images/aprosi-tickets-1.jpg",
      "/images/aprosi-tickets-2.jpg",
      "/images/aprosi-tickets-3.jpg",
      "/images/aprosi-tickets-4.jpg",
    ],
    screenAspect: "1206 / 2622",
    images: ["/images/aprosi-tickets-admin-1.jpg", "/images/aprosi-tickets-admin-2.jpg"],
    links: [{ label: "App Store", href: "https://apps.apple.com/sn/app/aprosi-tickets/id6828829466?l=fr-FR" }],
    deviceType: "phone",
    featured: true,
  },
  {
    slug: "aprosi-materiaux",
    name: "Plateforme de gestion des matériaux — APROSI",
    role: "Développeur Full-Stack",
    summary: "Plateforme métier interne, sécurisée et déployée en production.",
    problem:
      "APROSI avait besoin d'un outil interne fiable pour gérer ses matériaux, avec un contrôle d'accès strict selon les rôles des utilisateurs.",
    solution:
      "Développement d'une plateforme avec authentification JWT et gestion fine des rôles (RBAC), déployée en production sur VPS.",
    architecture:
      "Frontend Next.js consommant une API Express.js, base de données PostgreSQL via Prisma ORM, cache Redis pour les données fréquemment consultées, authentification JWT avec contrôle d'accès par rôle (RBAC), déploiement sur VPS.",
    results: [
      "Plateforme déployée et utilisée en production en interne chez APROSI",
      "Contrôle d'accès par rôle opérationnel, réduisant les risques d'erreurs de manipulation",
      "Documentation utilisateur livrée avec le projet",
    ],
    lessons:
      "Sur un outil métier interne, la simplicité d'usage prime sur la sophistication technique — le vrai défi n'était pas le code, mais la clarté du contrôle d'accès pour des utilisateurs non techniques.",
    stack: ["Next.js", "Express.js", "PostgreSQL", "Prisma", "Redis"],
    highlights: [
      "Authentification JWT et RBAC pour un contrôle d'accès précis",
      "Déploiement et maintenance en production sur VPS",
      "Architecture backend pensée pour la fiabilité au quotidien",
    ],
    image: "/images/aprosi (1).png",
    imageAlt: "Captures d'écran de la plateforme de gestion des matériaux APROSI",
    images: [
      "/images/aprosi (1).png",
      "/images/aprosi (2).png",
      "/images/aprosi (3).png",
      "/images/aprosi (4).png",
      "/images/aprosi (5).png",
      "/images/aprosi (6).png",
    ],
  },
  {
    slug: "nioro-du-rip",
    name: "Plateformes municipales — Mairie de Nioro du Rip",
    role: "Développeur Full-Stack",
    summary: "Refonte institutionnelle complète pour une collectivité locale.",
    problem:
      "La mairie avait besoin de moderniser sa présence numérique et de digitaliser des processus administratifs papier (autorisations foncières, gestion documentaire).",
    solution:
      "Refonte complète du site institutionnel, plus une plateforme de gestion des autorisations foncières (QR codes, tableaux de bord analytiques) et une plateforme de gestion documentaire avec piste d'audit et export Excel/PDF.",
    architecture:
      "Stack PHP/MySQL pour trois livrables distincts : site institutionnel, plateforme d'autorisations foncières avec génération de QR codes vérifiables, et plateforme de gestion documentaire avec piste d'audit. Chart.js pour les tableaux de bord analytiques.",
    results: [
      "Trois plateformes livrées pour une collectivité locale",
      "Processus papier (autorisations foncières) digitalisés et vérifiables par QR code",
      "Piste d'audit complète pour la gestion documentaire, avec exports Excel/PDF",
    ],
    lessons:
      "Travailler avec une administration publique impose de concevoir pour la traçabilité dès le départ. La piste d'audit n'était pas une fonctionnalité annexe, c'était une exigence structurante du projet.",
    stack: ["PHP", "MySQL", "Chart.js"],
    highlights: [
      "Autorisations foncières vérifiables par QR code",
      "Tableaux de bord analytiques pour le suivi administratif",
      "Piste d'audit complète et exports Excel/PDF pour la gestion documentaire",
    ],
    image: "/images/nioro-1.png",
    imageAlt: "Captures d'écran du site institutionnel de la Mairie de Nioro du Rip",
    images: ["/images/nioro-2.png", "/images/nioro-1.png"],
  },
  {
    slug: "aprosi-site-institutionnel",
    name: "Site institutionnel — APROSI",
    role: "Développeur Web",
    summary:
      "Site institutionnel de l'Agence de Promotion des Sites Industriels du Sénégal, en ligne sur aprosi.sn.",
    problem:
      "Présenter aux investisseurs et aux entreprises, sur un site unique, les sites industriels de l'agence (DID, P2ID, Écoparc), les secteurs d'activité, les conditions d'attribution et les démarches à suivre.",
    solution:
      "Un site institutionnel d'une cinquantaine de pages : grands projets et sites industriels, secteurs d'activité, conditions d'attribution, formalités, appels d'offres, agenda, rapports et statistiques, annuaire des entreprises, avec un assistant conversationnel intégré.",
    architecture:
      "Site en HTML, CSS et JavaScript sur Bootstrap, pages dynamiques en PHP (annuaire des entreprises), animations AOS, carrousels Swiper, galerie GLightbox et assistant conversationnel Botpress, hébergé sur serveur Apache.",
    results: [
      "Site en production sur www.aprosi.sn",
      "Refonte graphique et technique complète en décembre 2026 : menu regroupé en 6 rubriques, pages en doublon fusionnées",
      "Une cinquantaine de pages couvrant l'offre, les démarches et l'actualité de l'agence",
      "Assistant conversationnel accessible depuis toutes les pages",
    ],
    stack: ["HTML", "CSS", "JavaScript", "Bootstrap", "PHP", "Botpress"],
    highlights: [
      "Présentation des sites industriels DID, P2ID et Écoparc",
      "Annuaire des entreprises et parcours de formalités",
      "Version mobile complète et assistant conversationnel intégré",
    ],
    image: "/images/aprosi-site-1.jpg",
    imageAlt: "Page d'accueil du site institutionnel de l'APROSI",
    images: ["/images/aprosi-site-1.jpg", "/images/aprosi-site-2.jpg", "/images/aprosi-site-3.jpg"],
    deviceType: "browser",
    links: [{ label: "Voir le site", href: "https://www.aprosi.sn" }],
  },
  {
    slug: "sunurh-pro",
    name: "SunuRH Pro",
    role: "Stratégie produit & adaptation fonctionnelle",
    summary: "Rebranding et localisation d'une solution RH pour l'Afrique de l'Ouest.",
    problem:
      "Une solution RH open-source existante ne répondait pas aux attentes du marché sénégalais et ouest-africain, ni en fonctionnalités ni en identité.",
    solution:
      "Définition d'une stratégie de rebranding et adaptation fonctionnelle de la solution pour coller aux usages locaux.",
    architecture:
      "Adaptation d'une base open-source existante (React, Vue.js, Tailwind CSS), avec refonte de l'identité visuelle et localisation fonctionnelle (devise FCFA, usages RH ouest-africains).",
    results: [
      "Stratégie de rebranding définie de bout en bout",
      "Solution adaptée aux spécificités du marché sénégalais et ouest-africain",
    ],
    lessons:
      "Adapter un produit existant à un nouveau marché est un exercice différent de le construire à partir de rien — il s'agit de traduire des usages locaux dans les choix produit, pas seulement l'interface.",
    stack: ["React", "Vue.js", "Tailwind CSS"],
    highlights: [
      "Stratégie de rebranding complète, du nom à l'interface",
      "Adaptation fonctionnelle ciblée marché sénégalais et ouest-africain",
    ],
    image: "/images/SunuRH.jpg",
    imageAlt: "Interface de SunuRH Pro",
    images: ["/images/SunuRH.jpg"],
    deviceType: "browser",
  },
  {
    slug: "fanyris",
    name: "FANYRIS Expertise-Conseil",
    role: "Conception & développement web",
    summary: "Site vitrine d'un cabinet d'expertise comptable et de conseil, avec espace client.",
    problem:
      "Présenter le cabinet, ses expertises et ses offres de recrutement en ligne, et donner aux clients un point d'accès dédié.",
    solution:
      "Un site organisé autour du cabinet, de ses expertises (expertise comptable & fiscalité, conseil en gestion, social & secrétariat juridique), du recrutement et des actualités, avec une carte de visite numérique (vCard) et un espace client.",
    stack: [],
    highlights: [
      "Présentation des trois pôles d'expertise du cabinet",
      "Espace client et carte de visite numérique (vCard)",
      "Rubriques recrutement et actualités",
    ],
    image: "/images/fanyris-1.jpg",
    imageAlt: "Page d'accueil du site FANYRIS Expertise-Conseil",
    images: ["/images/fanyris-1.jpg", "/images/fanyris-2.jpg"],
    deviceType: "browser",
  },
  {
    slug: "ergec",
    name: "E.R.GE.C",
    role: "Conception & développement web",
    summary: "Site vitrine d'une entreprise de génie civil, présentant ses services et ses réalisations.",
    problem: "Présenter l'entreprise, ses services et ses chantiers réalisés à ses clients et partenaires.",
    solution:
      "Un site articulé autour de la présentation de l'entreprise, de ses services, de ses réalisations et d'un contact direct, avec une page d'accueil centrée sur le terrain : « Réaliser les projets conformément à la commande de nos clients ».",
    stack: [],
    highlights: [
      "Mise en avant des chantiers et des réalisations",
      "Pages services et contact direct",
      "Page d'accueil illustrée par des photos de terrain",
    ],
    image: "/images/ergec-1.jpg",
    imageAlt: "Page d'accueil du site E.R.GE.C",
    images: ["/images/ergec-1.jpg"],
    deviceType: "browser",
  },
  {
    slug: "dawiko",
    name: "DAWIKO",
    role: "Direction artistique & design UI/UX — concept",
    summary:
      "Marketplace de location de véhicules au Sénégal, « Dakar d'abord » : identité de marque, design system et parcours mobile et partenaire, au stade de concept.",
    problem:
      "Louer un véhicule à Dakar passe encore beaucoup par le bouche-à-oreille et WhatsApp : peu de visibilité sur les prix, la disponibilité ou la fiabilité du propriétaire. Il fallait imaginer une expérience claire et rassurante, du premier regard à la réservation confirmée, pour les locataires comme pour les propriétaires.",
    solution:
      "Une identité « Dark Motion » (noir profond, vert lime électrique, Sora et Inter) et son design system : couleurs, typographie, boutons, champs, statuts et cartes véhicule. Côté locataire, un parcours mobile en huit écrans : accueil, exploration, fiche véhicule, réservation, choix des dates, options (avec ou sans chauffeur, livraison), récapitulatif de paiement et confirmation. Côté propriétaire, un espace partenaire web : revenus, réservations à valider, taux d'utilisation de la flotte, avis et vérification des documents.",
    architecture:
      "Design system pensé pour le développement : palette nommée et codée, échelle typographique (12 à 36), composants réutilisables et états (disponible, avec chauffeur, en attente, confirmé). Les montants, moyens de paiement et confirmations sont prévus pour venir de réponses d'API vérifiées, jamais d'un état affiché par défaut.",
    challenges: [
      "Rassurer à chaque étape : propriétaire vérifié, caution remboursable, montant affiché avant de payer",
      "Un même langage visuel pour l'app locataire et l'espace propriétaire",
      "Paiement par Mobile Money (Wave, Orange Money) et carte, selon les intégrations disponibles",
    ],
    results: [
      "Brand board, UI kit et 8 écrans du parcours de location livrés",
      "Tableau de bord partenaire pour les propriétaires de véhicules",
    ],
    lessons:
      "Sur une marketplace de location, la confiance se dessine avant de se coder : vérification, transparence du prix et étapes claires valent plus qu'une animation de plus.",
    stack: ["UI/UX", "Design system", "Branding"],
    highlights: [
      "Identité « Dark Motion » et design system complet",
      "Parcours mobile de la découverte à la réservation confirmée",
      "Espace partenaire pour les propriétaires",
    ],
    image: "/images/dawiko-brand-board.jpg",
    imageAlt: "Brand board DAWIKO : logo, palette, typographie et composants",
    images: [
      "/images/dawiko-brand-board.jpg",
      "/images/dawiko-ui-kit.jpg",
      "/images/dawiko-rental-flow.jpg",
      "/images/dawiko-partner-dashboard.jpg",
    ],
    deviceType: "browser",
    conceptual: true,
  },
  {
    slug: "helping-yourself",
    name: "Helping Yourself (HYS)",
    role: "Conception & architecture — travail conceptuel",
    summary: "Plateforme multi-services à 17 modules, à l'état de conception/architecture.",
    problem:
      "Explorer la faisabilité d'une plateforme multi-services unifiée, couvrant un large éventail de besoins du quotidien sous une seule architecture cohérente.",
    solution:
      "Conception de l'architecture technique et fonctionnelle d'une plateforme à 17 modules — présentée ici comme un exercice de conception, pas comme un produit livré en production.",
    architecture:
      "Architecture modulaire pensée pour 17 modules interconnectés (banque, réseau social, paiements, santé, éducation), documentée dans un cahier des charges technique complet. Projet resté au stade de conception, pas de mise en production.",
    results: [
      "Cahier des charges technique complet livré",
      "Faisabilité d'une architecture à 17 modules validée sur le papier",
    ],
    lessons:
      "Concevoir l'architecture d'un système à cette échelle oblige à penser modularité et découplage dès le premier schéma — sans quoi la complexité devient vite ingérable, même en conception.",
    stack: ["Architecture", "Conception produit"],
    highlights: [
      "Architecture pensée pour 17 modules interconnectés",
      "Exercice de conception à grande échelle, en amont du développement",
    ],
    image: "/og.jpg",
    imageAlt: "Visuel de présentation du projet Helping Yourself (HYS)",
    conceptual: true,
  },
];

export type DesignWork = { src: string; alt: string };

export const designWorks: DesignWork[] = [
  // Les 9 premières sont affichées d'emblée : visuels pleine image, cohérents entre eux.
  { src: "/images/logo/3f1cd391042f41bb0f95600a57bcd616.jpg", alt: "Identité visuelle — papeterie et packaging" },
  { src: "/images/logo/ramadan design.jpg", alt: "Visuel de communication — Ramadan" },
  { src: "/images/logo/d002469b093c36baae1db36c29de46fd.jpg", alt: "Identité visuelle — déclinaisons de marque" },
  { src: "/images/logo/JUMMAH.jpg", alt: "Visuel de communication — Jummah" },
  { src: "/images/logo/391b2e91f6d224fce04482ef2b3b3ac4.jpg", alt: "Identité visuelle — déclinaisons sac, mug, casquette" },
  { src: "/images/logo/mayma-polo.jpg", alt: "Identité MayMa Transport & Logistique — polos brodés" },
  { src: "/images/galsen-shein-affiche.jpg", alt: "Affiche de lancement du site GALSEN SHEIN by Pathé" },
  { src: "/images/kasly-brand.jpg", alt: "Identité visuelle Kasly — logo, palette et icône d'app" },
  { src: "/images/logo/kretivm.jpg", alt: "Logo Kre'Tiv'M — « On tourne tu brilles ! »" },
  { src: "/images/logo/fapp.jpg", alt: "Carte de visite — FAPP Fallou American Auto Parts" },
  { src: "/images/logo/soin-de-soi.jpg", alt: "Logo Soin de Soi" },
  { src: "/images/logo/LOGO_EVA-01-removebg-preview.png", alt: "Logo Eva Fragrances" },
  { src: "/images/logo/aprosi-hub-minier.jpg", alt: "Fond de scène — Atelier de relance du Hub minier régional, APROSI" },
  { src: "/images/logo/aprosi-banniere.jpg", alt: "Bannière APROSI — « Nous construisons l'avenir »" },
  { src: "/images/logo/Panneau 1 pizza.jpg", alt: "Panneau publicitaire — Pizza" },
  { src: "/images/logo/d406ec1b0024dc3ed473af235a9143dd.jpg", alt: "Mockup packaging — sacs AKG" },
  { src: "/images/logo/bonne Annee 2026.jpg", alt: "Visuel de vœux — Nouvel An 2026" },
  { src: "/images/logo/ACHOURA.jpg", alt: "Visuel de communication — Achoura" },
  { src: "/images/logo/food.jpg", alt: "Visuel food & restauration" },
  { src: "/images/logo/Panneau 1 Petit dej.jpg", alt: "Panneau publicitaire — Petit déjeuner" },
  { src: "/images/logo/Panneau 1 pizza (2).jpg", alt: "Panneau publicitaire — Pizza, variante 2" },
  { src: "/images/logo/Panneau 1 pizza (3).jpg", alt: "Panneau publicitaire — Pizza, variante 3" },
  { src: "/images/logo/b26007d05dbadb4ef69c1d8a1e10ec7f.jpg", alt: "Affiche événementielle — Ziaar" },
  { src: "/images/logo/aprosi Pancarte 1.jpg", alt: "Pancarte institutionnelle APROSI" },
  { src: "/images/logo/roll-up-aprosi.jpg", alt: "Roll-up institutionnel APROSI" },
  { src: "/images/logo/8d23ee4d579700e9194cd437005043ed.jpg", alt: "Mockup packaging — sac" },
  { src: "/images/logo/bag.jpg", alt: "Mockup packaging / sac" },
  { src: "/images/logo/madya-removebg-preview.png", alt: "Logo Madya — variante" },
  { src: "/images/logo/logo-shadow.png", alt: "Logo Shadow" },
  { src: "/images/logo/20260102_001348_0000.png", alt: "Logo Khalil Style" },
  { src: "/images/logo/LOGO JAUNE-100.jpg", alt: "Logo Never Diambatt Club" },
  { src: "/images/logo/Logo MADYA@2x-100.jpg", alt: "Logo Madya" },
  { src: "/images/logo/LOGO KYANOS (1).png", alt: "Logo Kyanos" },
  { src: "/images/logo/Fichier 1.png", alt: "Logo Gayeta Expertise & Conseil" },
];

export const education = [
  {
    name: "Master en Génie Logiciel",
    issuer: "ESTM — Ecole Supérieure de Technologie et de Management",
    date: "2019 — 2020",
  },
];

/** Chiffres clés (fournis par Elimane) : tous ses projets livrés ne sont pas présentés ici. */
export const stats = { years: "6+", deliveredProjects: 19 };

export const certifications = [
  {
    name: "Graphic Design — Adobe Certified",
    issuer: "GoMyCode",
    date: "Mars 2026",
  },
];
