import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Analytics } from "@vercel/analytics/next";
import localFont from "next/font/local";
import { ConsoleEasterEgg } from "@/components/ConsoleEasterEgg";
import { CustomCursor } from "@/components/CustomCursor";
import SmoothScrollProvider from "@/components/SmoothScrollProvider";
import { getDictionary } from "@/lib/dictionary";
import { isLang, locales, localePath } from "@/lib/i18n";
import { siteGraph } from "@/lib/seo";
import { siteUrl } from "@/lib/siteUrl";
import "../globals.css";
import "../hero.css";
import "../visor.css";
import "../splash.css";

// Space Grotesk (titres et texte) et JetBrains Mono (libellés) : le même duo que Shadow Design.
// Polices hébergées avec le site : aucun appel à Google Fonts, ni au build ni chez le visiteur.
const grotesk = localFont({
  src: "../fonts/space-grotesk.woff2",
  variable: "--font-grotesk",
  display: "swap",
  weight: "300 700",
});
const mono = localFont({
  src: "../fonts/jetbrains-mono.woff2",
  variable: "--font-jb",
  display: "swap",
  weight: "100 800",
});

// Seules les langues connues existent ; toute autre valeur donne une 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export function generateMetadata({ params }: { params: { lang: string } }): Metadata {
  const lang = isLang(params.lang) ? params.lang : "fr";
  const t = getDictionary(lang).meta;

  return {
    metadataBase: new URL(siteUrl),
    title: { default: t.title, template: "%s — Elimane Ba" },
    description: t.description,
    alternates: {
      canonical: localePath(lang, "/"),
      languages: { fr: "/", en: "/en", "x-default": "/" },
    },
    keywords:
      lang === "en"
        ? [
            "Elimane Ba",
            "full-stack developer Dakar",
            "web developer Senegal",
            "mobile app developer Senegal",
            "Flutter developer Africa",
            "Laravel developer",
            "Next.js developer",
            "freelance developer Dakar",
            "graphic designer Dakar",
            "Shadow Design",
          ]
        : [
            "Elimane Ba",
            "développeur full-stack Dakar",
            "développeur web Sénégal",
            "développeur application mobile Sénégal",
            "développeur Flutter Dakar",
            "développeur Laravel Sénégal",
            "création site internet Dakar",
            "freelance développeur Dakar",
            "graphiste Dakar",
            "Shadow Design",
          ],
    authors: [{ name: "Elimane Ba" }],
    creator: "Elimane Ba",
    openGraph: {
      type: "website",
      locale: t.ogLocale,
      alternateLocale: lang === "fr" ? "en_US" : "fr_FR",
      url: localePath(lang, "/"),
      title: t.title,
      description: t.description,
      siteName: t.siteName,
      images: [{ url: "/og.jpg", width: 1200, height: 630, alt: t.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: t.title,
      description: t.description,
      images: ["/og.jpg"],
    },
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
      ],
      apple: { url: "/apple-touch-icon.png", sizes: "180x180" },
    },
    manifest: "/manifest.webmanifest",
    category: "technology",
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    },
    // Codes de validation Google Search Console et Bing Webmaster Tools, à renseigner dans Vercel
    verification: {
      google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
      other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
        ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION }
        : undefined,
    },
  };
}

export default function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { lang: string };
}) {
  if (!isLang(params.lang)) notFound();
  const lang = params.lang;

  return (
    <html
      lang={lang}
      data-theme="dark"
      suppressHydrationWarning
      className={`${grotesk.variable} ${mono.variable}`}
    >
      <body className="grain min-h-screen">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteGraph(lang)) }}
        />
        <ConsoleEasterEgg />
        <CustomCursor />
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
        <Analytics />
      </body>
    </html>
  );
}
