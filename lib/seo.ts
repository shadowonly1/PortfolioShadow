import { profile, type Project } from "@/lib/data";
import type { Article } from "@/lib/articles";
import { localePath, type Lang } from "@/lib/i18n";
import { siteUrl } from "@/lib/siteUrl";

/**
 * Données structurées (schema.org) : elles disent explicitement à Google, Bing et aux
 * moteurs IA qui est Elimane Ba, ce qu'il fait et quels profils sont les siens.
 * Tout est relié par des @id stables, pour que les moteurs fusionnent une seule « entité ».
 */

const abs = (lang: Lang, path = "/") => siteUrl + localePath(lang, path).replace(/^\/$/, "");

export const ids = {
  person: `${siteUrl}/#elimane-ba`,
  website: `${siteUrl}/#website`,
  shadow: `${siteUrl}/#shadow-design`,
};

/** Tous les profils officiels : le lien « sameAs » est ce qui relie le site aux réseaux. */
export const sameAs = [
  "https://linkedin.com/in/elimane-ba",
  profile.github,
  profile.behance,
  "https://x.com/baelimaneba3",
  "https://design.elimaneba.dev",
];

export function siteGraph(lang: Lang) {
  const en = lang === "en";
  const home = abs(lang);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": ids.website,
        url: siteUrl,
        name: "Elimane Ba — Portfolio",
        alternateName: ["Elimane Ba", "elimaneba.dev", "ShadowOnly"],
        inLanguage: ["fr-FR", "en-US"],
        publisher: { "@id": ids.person },
      },
      {
        "@type": "ProfilePage",
        "@id": `${home}#profile`,
        url: home,
        name: en ? "Elimane Ba — Full-Stack Developer in Dakar" : "Elimane Ba — Développeur Full-Stack à Dakar",
        inLanguage: en ? "en-US" : "fr-FR",
        isPartOf: { "@id": ids.website },
        mainEntity: { "@id": ids.person },
        primaryImageOfPage: `${siteUrl}/og.jpg`,
      },
      {
        "@type": "Person",
        "@id": ids.person,
        name: profile.name,
        givenName: "Elimane",
        familyName: "Ba",
        alternateName: ["Elimane Ba", "ShadowOnly", "THE DSGN GEEK"],
        url: siteUrl,
        image: `${siteUrl}/images/portrait-bureau.jpg`,
        email: `mailto:${profile.email}`,
        telephone: profile.phone.replace(/\s/g, ""),
        jobTitle: en ? "Full-Stack Developer — Web, Mobile & Backend" : "Développeur Full-Stack — Web, Mobile & Backend",
        description: en
          ? "Full-stack Web, Mobile & Backend developer and Adobe-certified graphic designer based in Dakar, Senegal. Founder of Shadow Design."
          : "Développeur full-stack Web, Mobile & Backend et designer graphique certifié Adobe, basé à Dakar, Sénégal. Fondateur de Shadow Design.",
        address: { "@type": "PostalAddress", addressLocality: "Dakar", addressCountry: "SN" },
        nationality: { "@type": "Country", name: "Senegal" },
        worksFor: {
          "@type": "GovernmentOrganization",
          name: "APROSI — Agence d'Aménagement et de Promotion des Sites Industriels",
          url: "https://aprosi.sn",
        },
        knowsLanguage: ["fr", "en"],
        knowsAbout: [
          "Flutter",
          "Laravel",
          "Next.js",
          "React",
          "Node.js",
          "TypeScript",
          "PHP",
          "PostgreSQL",
          "UI/UX design",
          en ? "Graphic design" : "Design graphique",
          en ? "Branding" : "Identité visuelle",
          en ? "Mobile app development" : "Développement d'applications mobiles",
        ],
        sameAs,
      },
      {
        "@type": "Organization",
        "@id": ids.shadow,
        name: "Shadow Design",
        url: "https://design.elimaneba.dev",
        slogan: "Born in the dark. Built to create.",
        sameAs: [profile.linkedin, profile.instagram],
        founder: { "@id": ids.person },
        address: { "@type": "PostalAddress", addressLocality: "Dakar", addressCountry: "SN" },
      },
    ],
  };
}

/** Une page projet : l'œuvre, son auteur et son fil d'Ariane (affiché par Google sous le titre). */
export function projectGraph(lang: Lang, project: Project) {
  const path = `/projects/${project.slug}`;
  const url = abs(lang, path);
  const en = lang === "en";
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        "@id": `${url}#work`,
        url,
        name: project.name,
        headline: project.name,
        description: project.summary,
        abstract: project.problem,
        image: siteUrl + encodeURI(project.image),
        inLanguage: en ? "en-US" : "fr-FR",
        author: { "@id": ids.person },
        creator: { "@id": ids.person },
        keywords: project.stack.join(", "),
        isPartOf: { "@id": ids.website },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Elimane Ba", item: abs(lang) },
          { "@type": "ListItem", position: 2, name: en ? "Work" : "Projets", item: `${abs(lang)}#work` },
          { "@type": "ListItem", position: 3, name: project.name, item: url },
        ],
      },
    ],
  };
}

/** Une page article : l'article (BlogPosting), son auteur et son fil d'Ariane. */
export function articleGraph(lang: Lang, article: Article) {
  const path = `/articles/${article.slug}`;
  const url = abs(lang, path);
  const en = lang === "en";
  const text = article[lang];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${url}#article`,
        url,
        headline: text.title,
        description: text.description,
        image: siteUrl + encodeURI(article.image),
        datePublished: article.date,
        dateModified: article.date,
        inLanguage: en ? "en-US" : "fr-FR",
        keywords: text.keywords.join(", "),
        author: { "@id": ids.person },
        publisher: { "@id": ids.person },
        mainEntityOfPage: url,
        isPartOf: { "@id": ids.website },
        about: { "@id": `${abs(lang, `/projects/${article.projectSlug}`)}#work` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Elimane Ba", item: abs(lang) },
          { "@type": "ListItem", position: 2, name: "Articles", item: abs(lang, "/articles") },
          { "@type": "ListItem", position: 3, name: text.title, item: url },
        ],
      },
    ],
  };
}
