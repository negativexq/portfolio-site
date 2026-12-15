// Tells IndexNow (Bing, Yandex and others; ChatGPT search and Copilot read
// Bing's index) that the site's pages changed. Run after a deploy is live:
//   node scripts/indexnow.mjs                 # every URL in the live sitemap
//   node scripts/indexnow.mjs /writing/a /b   # only these paths
// The key is public by design: IndexNow verifies ownership by fetching
// https://omerfkoc.dev/<key>.txt and comparing its contents.
const HOST = "omerfkoc.dev";
const KEY = "cdd4ae301c0a5d4acff605b9616f4912";
const origin = `https://${HOST}`;

const paths = process.argv.slice(2);
let urlList;
if (paths.length > 0) {
  urlList = paths.map((p) => new URL(p, origin).href);
} else {
  const xml = await (await fetch(`${origin}/sitemap.xml`)).text();
  urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `${origin}/${KEY}.txt`, urlList }),
});
console.log(`IndexNow: ${res.status} ${res.statusText} for ${urlList.length} URLs`);
if (!res.ok && res.status !== 202) process.exit(1);
