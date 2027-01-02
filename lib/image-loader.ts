/** Sert les versions WebP préparées par scripts/images.mjs (dossier public/v), sans passer par l'optimisation de Vercel. */
export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  if (!src.startsWith("/") || !/\.(jpe?g|png|webp)$/i.test(src)) return src;
  return `/v/${decodeURI(src).replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_/, "")}-${width}.webp`;
}
