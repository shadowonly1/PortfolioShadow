/**
 * Prépare les images du site avant chaque build : une version WebP par largeur dans public/v.
 * Remplace l'optimisation d'images de Vercel, dont le quota gratuit bloque les nouvelles images (erreur 402).
 * Les noms et les largeurs doivent rester identiques à ceux de lib/image-loader.ts et next.config.js.
 */
import { mkdir, readdir, rm, stat } from "node:fs/promises";
import { cpus } from "node:os";
import path from "node:path";
import sharp from "sharp";

const WIDTHS = [128, 256, 384, 640, 828, 1200, 1920];
const OUT = "public/v";
const nom = (p) => p.replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_/, "");

const fichiers = (await readdir("public", { recursive: true }))
  .map((f) => f.split(path.sep).join("/"))
  .filter((f) => /\.(jpe?g|png|webp)$/i.test(f) && !f.startsWith("v/"));

const doublons = fichiers.map(nom).filter((n, i, t) => t.indexOf(n) !== i);
if (doublons.length) throw new Error(`Deux images donnent le même nom : ${doublons.join(", ")}`);

await mkdir(OUT, { recursive: true });
const attendus = new Set();
const taches = fichiers.flatMap((f) => WIDTHS.map((w) => ({ src: `public/${f}`, out: `${nom(f)}-${w}.webp`, w })));
let faits = 0;
async function ouvrier() {
  for (let t = taches.pop(); t; t = taches.pop()) {
    attendus.add(t.out);
    const sortie = `${OUT}/${t.out}`;
    const [a, b] = await Promise.all([stat(t.src), stat(sortie).catch(() => null)]);
    if (b && b.mtimeMs > a.mtimeMs) continue;
    await sharp(t.src).rotate().resize({ width: t.w, withoutEnlargement: true }).webp({ quality: 80 }).toFile(sortie);
    faits++;
  }
}
await Promise.all(Array.from({ length: Math.max(2, cpus().length) }, ouvrier));
for (const f of await readdir(OUT)) if (!attendus.has(f)) await rm(`${OUT}/${f}`);
console.log(`Images : ${fichiers.length} originales, ${attendus.size} versions, ${faits} créées`);
