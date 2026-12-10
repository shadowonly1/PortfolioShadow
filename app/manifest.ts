import type { MetadataRoute } from "next";

// Manifeste web : nom, icônes et couleurs du site quand il est ajouté à l'écran d'accueil.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Elimane Ba — Développeur Full-Stack",
    short_name: "Elimane Ba",
    description: "Portfolio d'Elimane Ba, développeur full-stack Web, Mobile & Backend à Dakar, Sénégal.",
    start_url: "/",
    display: "standalone",
    background_color: "#0b0d0e",
    theme_color: "#0b0d0e",
    lang: "fr",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
