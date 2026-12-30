# Elimane Ba — Portfolio

Portfolio premium pour Elimane Ba, Développeur Web, Mobile & Backend basé à Dakar, Sénégal.
Next.js 14 (App Router) + TypeScript + Tailwind CSS + Framer Motion.

## Démarrer en local

```bash
npm install
npm run dev
```

Ouvre [http://localhost:3000](http://localhost:3000).

## Direction artistique

Portfolio éditorial « poster / magazine » : fond quasi-noir, typographie display condensée géante,
filets fins, labels monospace numérotés, indigo utilisé avec parcimonie.

- **Tokens** : variables CSS dans `app/globals.css` (`--background`, `--surface`, `--foreground`, `--muted`, `--accent`, `--accent-soft`), exposées dans `tailwind.config.ts`. Échelle `text-display-{xl,lg,md,sm}` + `text-label`.
- **Direction artistique** : univers Shadow Design (noir presque neutre, une seule lumière), en bleu électrique `#315CFF`. Jetons dans `app/globals.css`.
- **Typographies** : Space Grotesk (titres et texte), JetBrains Mono (libellés), hébergées dans `app/fonts/`.
- **Films** : `public/videos/film1-*` (hero, le casque « WELCOME ») et `film2-*` (à propos, les hologrammes), en 1080, 720 et portrait, sans texte incrusté (`components/Film.tsx`).
- **Projets en scènes** : lumière et mise en page de chaque projet phare dans `lib/scenes.ts`.
- **Motion** : primitives dans `components/Reveal.tsx` (`RevealText`, `Reveal`, `Hairline`, `ClipReveal`). Toutes respectent `prefers-reduced-motion`.
- **Curseur** : pastille « VIEW + » sur les éléments `data-cursor="…"` (desktop uniquement).

## Structure

```
app/page.tsx                 Hero → About → Selected work → Services → Tech stack →
                             Experience → Process → Graphic design → Statement → Education → Contact
app/projects/[slug]/page.tsx étude de cas éditoriale
components/                  une section = un composant (SectionIntro, BackgroundType… réutilisables)
lib/data.ts                  TOUT le contenu factuel (profil, projets, expériences…)
lib/editorial.ts             libellés éditoriaux, services, couvertures des projets
lib/process.ts               étapes de la méthode
```

## Français / anglais

- Français à la racine (`/`, `/projects/x`), anglais sous `/en` : chaque page existe dans les deux langues, pré-générée, avec liens `hreflang`.
- Les pages vivent dans `app/[lang]/` ; `middleware.ts` réécrit `/…` vers `/fr/…` et mémorise le choix du visiteur (cookie `lang`).
- Libellés de l'interface : `lib/dictionary.ts`. Contenu anglais : `lib/content.en.ts`, appliqué sur le français par `lib/content.ts`.
- Pour ajouter un projet : l'ajouter dans `lib/data.ts` **et** sa traduction dans `projectsEn` (`lib/content.en.ts`).
- Pour ajouter une création graphique : l'ajouter dans `designWorks` (`lib/data.ts`), sa légende anglaise dans `designAltEn`, et ses dimensions dans `lib/designSizes.ts`.

## Personnaliser le contenu

Tout le texte du site vit dans **`lib/data.ts`** — modifie ce fichier pour changer nom, accroche,
compétences, expériences, projets, certifications, sans toucher aux composants.

### Médias

- Les visuels sont dans `public/images/` (projets) et `public/images/logo/` (design). Garde-les sous ~2000 px de large.
- Vidéo du hero : `bash scripts/compress-video.sh` (nécessite `brew install ffmpeg`).
- `_archive/` (ignoré par Git) contient les originaux haute définition et les fichiers retirés du site.

### Formulaire de contact

`components/Contact.tsx` envoie via [FormSubmit](https://formsubmit.co) (AJAX) avec un champ honeypot anti-spam.
Pour passer sur Resend : crée `app/api/contact/route.ts` et remplace l'appel `fetch` dans `Contact.tsx`.

## Accessibilité & performance

- Contrastes AA minimum sur tout le texte, focus visible personnalisé (anneau bleu clair).
- Navigation clavier complète (skip link, menu mobile avec `aria-expanded`).
- `prefers-reduced-motion` respecté : toutes les animations Framer Motion et le typewriter du Hero sont désactivés/instantanés si l'utilisateur l'a demandé.
- Images passeront par `next/image` (AVIF/WebP, lazy loading) une fois ajoutées.

## Déployer sur Vercel

1. Pousse ce projet sur GitHub.
2. Sur [vercel.com](https://vercel.com), "New Project" → importe le repo.
3. Définis `NEXT_PUBLIC_SITE_URL` (ex. `https://elimaneba.dev`) : utilisé pour les URL canoniques, Open Graph et le sitemap.
4. Déploie — build command `next build`, aucune config supplémentaire nécessaire.

## Marque personnelle

L'alias **ShadowOnly — THE DSGN GEEK** apparaît discrètement dans le footer (`components/Footer.tsx`).

Favicon : `public/favicon.ico` (16 à 64 px), `public/icon-192.png` et `public/apple-touch-icon.png`,
recadrés en carré depuis `public/images/favicon.png`.

## Carte NFC (`/card` et `/en/card`)

Adresse à écrire dans la puce : `https://www.elimaneba.dev/card` (la langue suit celle du téléphone).

**Mettre la vidéo de présentation** : déposer les fichiers dans `public/videos/carte/`, puis publier. Aucun code à modifier.

| Fichier | Rôle |
| --- | --- |
| `intro.mp4` | la vidéo, en portrait 9:16, H.264, idéalement 720 × 1280 et moins de 8 Mo |
| `intro.jpg` | image d'attente (facultatif) |
| `intro.vtt`, `intro-en.vtt` | sous-titres français et anglais (facultatifs) |

Tant que `intro.mp4` n'existe pas, la scène joue le film « WELCOME » avec les phrases de `lib/card.ts`.
