// Signale toutes les pages du sitemap à Bing, Yandex, Seznam et Naver (protocole IndexNow).
// Bing alimente aussi Copilot, DuckDuckGo et la recherche de ChatGPT.
// À lancer après chaque mise en ligne :  node scripts/indexnow.mjs
const SITE = "https://www.elimaneba.dev";
const KEY = "1918b85edf332b14e247806e91d47bd2"; // la même clé est publiée dans public/1918b85edf332b14e247806e91d47bd2.txt

const xml = await (await fetch(`${SITE}/sitemap.xml`)).text();
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: "www.elimaneba.dev", key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList }),
});
console.log(`IndexNow : ${urlList.length} pages envoyées → HTTP ${res.status}`);
