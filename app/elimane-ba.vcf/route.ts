import { profile } from "@/lib/data";
import { vcardPhoto } from "@/lib/vcardPhoto";

export const dynamic = "force-static";

/** Coupe les lignes à 75 caractères, comme l'exige le format vCard. */
const fold = (line: string) => line.match(/^.{1,75}|.{1,74}/g)!.join("\r\n ");
const bare = (url: string) => url.split("?")[0];

/** Fiche contact ouverte par « Enregistrer le contact », bâtie sur les coordonnées du site (lib/data.ts). */
export function GET() {
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    "N:BA;Elimane;;;",
    "FN:Elimane BA",
    "ORG:Shadow",
    "TITLE:Fondateur, Full-Stack Developer & Digital Product Designer",
    `TEL;TYPE=CELL,VOICE:${profile.phone.replace(/[^\d+]/g, "")}`,
    `EMAIL;TYPE=INTERNET,PREF:${profile.email}`,
    "ADR;TYPE=WORK:;;;Dakar;;;Sénégal",
    "item1.URL:https://www.elimaneba.dev",
    "item1.X-ABLabel:Portfolio",
    "item2.URL:https://design.elimaneba.dev",
    "item2.X-ABLabel:Shadow",
    `X-SOCIALPROFILE;TYPE=linkedin:${bare(profile.linkedin)}`,
    `X-SOCIALPROFILE;TYPE=instagram:${bare(profile.instagram)}`,
    `X-SOCIALPROFILE;TYPE=twitter:${bare(profile.twitter)}`,
    `PHOTO;ENCODING=b;TYPE=JPEG:${vcardPhoto}`,
    "END:VCARD",
  ];
  return new Response(lines.map(fold).join("\r\n") + "\r\n", {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      // « inline » : l'iPhone ouvre directement la fiche au lieu de ranger un fichier dans Téléchargements.
      "Content-Disposition": 'inline; filename="elimane-ba.vcf"',
    },
  });
}
