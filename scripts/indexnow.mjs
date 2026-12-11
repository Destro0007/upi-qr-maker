// Tells Bing, Yandex and other IndexNow search engines about every page in dist/sitemap.xml.
// Run after a deploy: SITE_URL=https://example.pages.dev node scripts/indexnow.mjs
import { readFileSync } from 'node:fs';

const site = JSON.parse(readFileSync('site.config.json', 'utf8'));
const key = site.indexNowKey;
const base = (process.env.SITE_URL || site.siteUrl).replace(/\/$/, '');
if (!key) { console.log('No indexNowKey in site.config.json, skipping.'); process.exit(0); }

const urls = [...readFileSync('dist/sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const keyLocation = `${base}/${key}.txt`;

// Wait until the new deploy serves the key file, or search engines will reject the ping.
let live = false;
for (let i = 0; i < 12 && !live; i++) {
  try {
    const r = await fetch(keyLocation, { signal: AbortSignal.timeout(15000) });
    live = r.ok && (await r.text()).trim() === key;
  } catch {}
  if (!live) await new Promise((r) => setTimeout(r, 10000));
}
if (!live) { console.log(`Key file not reachable at ${keyLocation}; skipping IndexNow this time.`); process.exit(0); }

let res;
try {
  res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(base).host, key, keyLocation, urlList: urls })
  });
} catch (e) { console.log(`IndexNow request failed: ${e.message}`); process.exit(0); }
console.log(`IndexNow: submitted ${urls.length} URLs, HTTP ${res.status}`);
if (res.status >= 400) console.log(await res.text());
