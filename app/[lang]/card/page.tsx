import type { Metadata, Viewport } from "next";
import { IntroExperience } from "@/components/card/IntroExperience";
import { cardText, VCARD_PATH } from "@/lib/card";
import { localePath, type Lang } from "@/lib/i18n";

type Props = { params: { lang: Lang } };

export const viewport: Viewport = { themeColor: "#050608", viewportFit: "cover" };

export function generateMetadata({ params: { lang } }: Props): Metadata {
  const t = cardText(lang).meta;
  const url = localePath(lang, "/card");
  return {
    title: t.title,
    description: t.description,
    alternates: { canonical: url, languages: { fr: "/card", en: "/en/card" } },
    openGraph: { type: "profile", url, title: `Elimane BA — ${t.title}`, description: t.description, images: [{ url: "/card/og.jpg", width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title: `Elimane BA — ${t.title}`, description: t.description, images: ["/card/og.jpg"] },
    // Page de la carte physique : elle ne concurrence pas l'accueil dans Google.
    robots: { index: false, follow: true },
  };
}

export default function CardPage({ params: { lang } }: Props) {
  return (
    <main id="main-content">
      <noscript>
        <p style={{ position: "fixed", zIndex: 99, inset: "auto 0 0", padding: "1.5rem", textAlign: "center" }}>
          <a href={VCARD_PATH}>{cardText(lang).save}</a>
        </p>
      </noscript>
      <IntroExperience lang={lang} />
    </main>
  );
}
