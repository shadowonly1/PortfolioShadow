import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Metadata, Viewport } from "next";
import { IntroExperience } from "@/components/card/IntroExperience";
import { cardText, fallbackIntro, INTRO_DIR, VCARD_PATH, type IntroVideo } from "@/lib/card";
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

/** La vidéo de présentation est détectée au moment du déploiement (voir lib/card.ts). */
function findIntro(lang: Lang): IntroVideo {
  const has = (file: string) => existsSync(join(process.cwd(), "public", INTRO_DIR, file));
  if (!has("intro.mp4")) return fallbackIntro;
  const track = lang === "en" && has("intro-en.vtt") ? "intro-en.vtt" : has("intro.vtt") ? "intro.vtt" : null;
  return {
    src: `${INTRO_DIR}/intro.mp4`,
    poster: has("intro.jpg") ? `${INTRO_DIR}/intro.jpg` : fallbackIntro.poster,
    track: track ? `${INTRO_DIR}/${track}` : undefined,
    spoken: true,
  };
}

export default function CardPage({ params: { lang } }: Props) {
  return (
    <main id="main-content">
      <noscript>
        <p style={{ position: "fixed", zIndex: 99, inset: "auto 0 0", padding: "1.5rem", textAlign: "center" }}>
          <a href={VCARD_PATH}>{cardText(lang).universe.save}</a>
        </p>
      </noscript>
      <IntroExperience lang={lang} intro={findIntro(lang)} />
    </main>
  );
}
