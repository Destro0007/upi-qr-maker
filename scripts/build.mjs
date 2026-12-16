// Builds the static site into dist/. No dependencies: node scripts/build.mjs
// SITE_URL (env) overrides siteUrl in site.config.json, so the deploy can use the live address.
import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';

const NETWORK = [
  ['🏦 IFSC code finder', 'https://destro0007.github.io/ifsc-code-finder/'],
  ['📸 Exam photo &amp; signature resizer', 'https://exam-photo-resizer.pages.dev/'],
  ['📈 Mutual fund NAV today', 'https://mf-nav-today.pages.dev/'],
  ['📰 Daily current affairs PDF', 'https://daily-current-affairs-pdf.pages.dev/'],
  ['🌫️ India AQI today', 'https://india-aqi-today.pages.dev/'],
  ['🧾 UPI QR poster maker', 'https://upi-qr-maker.pages.dev/'],
];
// Sister sites (all free, same owner): footer links so visitors find the others.
const networkHtml = (self) => '<b>📘 Exam &amp; job kits:</b> <a href=https://topmate.io/gulzar_ahmed14 rel=noopener>2027 exam planner, fresher resume kit, 90 AI prompts (from ₹49)</a><br><b>More free tools:</b> ' + NETWORK.filter(([, u]) => !u.startsWith(self)).map(([n, u]) => `<a href="${u}" rel="noopener">${n}</a>`).join(' · ');


const root = new URL('..', import.meta.url).pathname;
const rd = (p) => readFileSync(join(root, p), 'utf8');
const site = JSON.parse(rd('site.config.json'));
const BIZ = JSON.parse(rd('data/business.json'));
const LANGS = JSON.parse(rd('data/languages.json'));
const SITE = (process.env.SITE_URL || site.siteUrl).replace(/\/$/, '');
const HOST = new URL(SITE).host;
const OUT = join(root, 'dist');
const TODAY = new Date().toISOString().slice(0, 10);

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, 'assets'), { recursive: true });
const pages = [];
function put(path, html) {
  const file = join(OUT, path.endsWith('/') ? path + 'index.html' : path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

// Bundle scripts with a content hash so they can be cached forever.
function bundle(name, files) {
  const js = files.map((f) => rd(f)).join('\n;\n');
  const h = createHash('sha1').update(js).digest('hex').slice(0, 10);
  writeFileSync(join(OUT, 'assets', `${name}.${h}.js`), js);
  return `/assets/${name}.${h}.js`;
}
const APP_JS = bundle('app', ['src/vendor/qrcode.min.js', 'src/upi.js', 'src/posters.js', 'src/app.js']);
const PAY_JS = bundle('pay', ['src/vendor/qrcode.min.js', 'src/upi.js', 'src/pay.js']);
const CSS = rd('src/style.css').replace(/\n\s*/g, '');

// ---------- monetisation (same pattern as the other sites) ----------
const OFFERS = (site.referrals || []).filter((o) => /^https:\/\//.test(o.url || ''));
function offer(path) {
  if (!OFFERS.length) return '';
  const h = [...path].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const o = OFFERS[h % OFFERS.length];
  return `<p class="offer">${esc(o.text || 'Today\u2019s best deals and offers')}: <a href="${esc(o.url)}" rel="sponsored noopener" target="_blank"><b>See offers</b></a> <small>(referral link, this site may earn a commission)</small></p>`;
}
const UPI_RE = /^[A-Za-z0-9._-]{2,256}@[A-Za-z][A-Za-z0-9]{1,64}$/;
function tip() {
  if (!UPI_RE.test(site.upiId || '')) return '';
  const link = `upi://pay?pa=${site.upiId}&pn=${encodeURIComponent(site.upiName)}&cu=INR&tn=${encodeURIComponent('Thanks for the free QR maker')}`;
  return `<div class="tip"><b>This tool is free, with no ads on your poster.</b> If it helped your shop, you can say thanks with a ₹10 tip.<br><a class="btn wa" href="${esc(link)}">Tip ₹10 by UPI</a><br><small>UPI ID: ${esc(site.upiId)}</small></div>`;
}

// ---------- art ----------
const LOGO = `<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><rect x="1" y="1" width="28" height="28" rx="7" fill="#f29e1f"/><rect x="6" y="6" width="7" height="7" fill="#1d2b53"/><rect x="17" y="6" width="7" height="7" fill="#1d2b53"/><rect x="6" y="17" width="7" height="7" fill="#1d2b53"/><rect x="17" y="17" width="3" height="3" fill="#1d2b53"/><rect x="21" y="21" width="3" height="3" fill="#1d2b53"/><rect x="17" y="21" width="3" height="3" fill="#fff6e2"/></svg>`;

function qrArt(x, y, s) { // decorative QR-ish block for illustrations
  const cells = ['1110111', '1010101', '1110111', '0001000', '1101011', '0110110', '1011101'];
  const m = s / 7;
  let r = `<rect x="${x - 4}" y="${y - 4}" width="${s + 8}" height="${s + 8}" fill="#fff"/>`;
  cells.forEach((row, i) => [...row].forEach((c, j) => { if (c === '1') r += `<rect x="${(x + j * m).toFixed(1)}" y="${(y + i * m).toFixed(1)}" width="${m.toFixed(1)}" height="${m.toFixed(1)}" fill="#1d2b53"/>`; }));
  return r;
}
function stripes(x0, x1, y, h, n, a, b) {
  const w = (x1 - x0) / n;
  let s = '';
  for (let i = 0; i < n; i++) {
    const c = i % 2 ? b : a, x = x0 + i * w;
    s += `<rect x="${x.toFixed(1)}" y="${y}" width="${(w + 0.5).toFixed(1)}" height="${h}" fill="${c}"/><circle cx="${(x + w / 2).toFixed(1)}" cy="${y + h}" r="${(w / 2).toFixed(1)}" fill="${c}"/>`;
  }
  return s;
}
function marigolds(x0, x1, y, n) {
  let s = '';
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    s += `<circle cx="${x.toFixed(1)}" cy="${y}" r="7" fill="${i % 2 ? '#facc15' : '#f97316'}"/><circle cx="${x.toFixed(1)}" cy="${y}" r="2.6" fill="#b45309" opacity=".55"/>`;
    if (i % 3 === 1) s += `<path d="M${x.toFixed(1)} ${y + 5}q6 10 0 22q-6 -12 0 -22z" fill="#2f7d3a"/>`;
  }
  return s;
}
const HERO = `<svg viewBox="0 0 480 400" role="img" aria-label="A small shop counter with a UPI QR code stand and a customer's phone scanning it">
<circle cx="380" cy="90" r="64" fill="#f6c76a" opacity=".55"/>
<ellipse cx="240" cy="378" rx="210" ry="14" fill="#7a4a1c" opacity=".14"/>
<rect x="62" y="104" width="356" height="262" fill="#f3d9a8"/>
<rect x="62" y="104" width="356" height="262" fill="none" stroke="#c99a5b" stroke-width="3"/>
<g stroke="#a06a33" stroke-width="5"><line x1="78" y1="178" x2="402" y2="178"/><line x1="78" y1="236" x2="402" y2="236"/></g>
<g><rect x="92" y="142" width="26" height="34" rx="5" fill="#f9e2b6" stroke="#a06a33" stroke-width="2"/><rect x="92" y="138" width="26" height="8" rx="2" fill="#e0532d"/><circle cx="105" cy="160" r="7" fill="#f29e1f"/>
<rect x="126" y="148" width="24" height="28" rx="5" fill="#f9e2b6" stroke="#a06a33" stroke-width="2"/><rect x="126" y="144" width="24" height="7" rx="2" fill="#2f7d4f"/><circle cx="138" cy="164" r="6" fill="#d94f2a"/>
<path d="M300 176q-4-30 14-34h22q18 4 14 34z" fill="#d6b07a" stroke="#a06a33" stroke-width="2"/><path d="M308 150h34" stroke="#a06a33" stroke-width="2"/>
<rect x="356" y="146" width="22" height="30" rx="4" fill="#1d2b53"/><rect x="360" y="152" width="14" height="10" fill="#f29e1f"/>
<rect x="92" y="206" width="40" height="28" rx="3" fill="#e0532d"/><rect x="96" y="212" width="32" height="6" fill="#fff6e2"/>
<rect x="138" y="200" width="30" height="34" rx="3" fill="#2f7d4f"/><rect x="142" y="208" width="22" height="6" fill="#fff6e2"/>
<rect x="318" y="204" width="34" height="30" rx="14" fill="#f29e1f"/><rect x="358" y="208" width="34" height="26" rx="5" fill="#fff6e2" stroke="#a06a33" stroke-width="2"/></g>
<rect x="52" y="20" width="376" height="56" rx="6" fill="#1d2b53"/>
<rect x="60" y="28" width="360" height="40" rx="3" fill="none" stroke="#f29e1f" stroke-width="2"/>
<text x="240" y="58" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="25" fill="#fff6e2" letter-spacing="2">SCAN &amp; PAY</text>
${stripes(44, 436, 76, 34, 12, '#e0532d', '#fff6e2')}
${marigolds(52, 428, 128, 18)}
<rect x="78" y="268" width="324" height="98" fill="#b5652b"/>
<rect x="70" y="258" width="340" height="16" rx="3" fill="#8a4a1d"/>
<g stroke="#9a5421" stroke-width="3" fill="none"><rect x="96" y="286" width="84" height="62" rx="4"/><rect x="198" y="286" width="84" height="62" rx="4"/><rect x="300" y="286" width="84" height="62" rx="4"/></g>
<path d="M196 258l8-74h64l8 74z" fill="#1d2b53"/>
<rect x="208" y="196" width="56" height="56" rx="4" fill="#fff"/>
${qrArt(212, 200, 48)}
<g transform="translate(396 200) rotate(-14)">
<rect x="-28" y="-52" width="58" height="108" rx="10" fill="#2b2118"/>
<rect x="-23" y="-44" width="48" height="88" rx="5" fill="#fff6e2"/>
${qrArt(-13, -26, 28)}
<rect x="-14" y="16" width="30" height="7" rx="3" fill="#2f7d4f"/>
</g>
<g fill="none" stroke="#f29e1f" stroke-width="4" stroke-linecap="round" stroke-dasharray="3 9"><path d="M296 214q40-16 70-4"/><path d="M294 236q44-8 76 4"/></g>
<g transform="translate(118 302)"><circle r="20" fill="#f29e1f"/><circle r="14" fill="none" stroke="#fff6e2" stroke-width="2"/><text y="7" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="19" fill="#fff">₹</text></g>
</svg>`;

const THUMB = {
  dukaan: `<svg viewBox="0 0 54 64"><rect width="54" height="64" fill="#fbf3e4"/><rect width="54" height="10" fill="#1d2b53"/>${stripes(0, 54, 10, 5, 6, '#e0532d', '#fff6e2')}<rect x="14" y="24" width="26" height="26" fill="#fff" stroke="#1d2b53" stroke-width="1.5"/>${qrArt(17, 27, 20)}<rect y="59" width="54" height="5" fill="#2f7d4f"/></svg>`,
  toran: `<svg viewBox="0 0 54 64"><rect width="54" height="64" fill="#7a1f2b"/><rect x="2" y="2" width="50" height="60" fill="none" stroke="#f3c14b"/>${[...Array(10)].map((_, i) => `<circle cx="${3 + i * 5.3}" cy="5" r="2.6" fill="${i % 2 ? '#facc15' : '#f97316'}"/>`).join('')}<rect x="14" y="22" width="26" height="26" fill="#fff"/>${qrArt(17, 25, 20)}<circle cx="27" cy="56" r="3" fill="#fbbf24"/></svg>`,
  clean: `<svg viewBox="0 0 54 64"><rect width="54" height="64" fill="#fff"/><rect x="2" y="2" width="50" height="60" fill="none" stroke="#111"/><rect x="14" y="7" width="26" height="3" fill="#111"/><rect x="10" y="16" width="34" height="34" fill="#fff"/>${qrArt(12, 18, 30).replace(/#1d2b53/g, '#111')}<rect x="17" y="54" width="20" height="2" fill="#555"/></svg>`,
  sticker: `<svg viewBox="0 0 54 64"><rect x="1" y="6" width="52" height="52" rx="7" fill="#f29e1f"/><rect x="3" y="8" width="48" height="48" rx="6" fill="#fff6e2"/><rect x="12" y="8" width="30" height="6" rx="3" fill="#1d2b53"/>${qrArt(15, 18, 24)}<rect x="14" y="47" width="26" height="3" fill="#1d2b53"/></svg>`,
  status: `<svg viewBox="0 0 54 64"><rect x="9" width="36" height="64" rx="4" fill="#134e40"/><rect x="15" y="9" width="24" height="3" fill="#fff6e2"/><rect x="17" y="14" width="20" height="3" fill="#fbbf24"/>${qrArt(15, 22, 24)}<rect x="19" y="52" width="16" height="3" fill="#fff6e2"/></svg>`
};
const TPL_NAMES = { dukaan: 'Shop board', toran: 'Marigold', clean: 'Ink saver', sticker: 'Sticker', status: 'WA Status' };
const ICON = {
  wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2s.2-1.1.2-1.2-.2-.2-.4-.3z"/></svg>',
  dl: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/></svg>',
  pr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z"/></svg>'
};

// ---------- page parts ----------
function langOptions(sel) {
  return LANGS.map((l) => `<option value="${l.code}"${l.code === sel ? ' selected' : ''}>${esc(l.native)}${l.native !== l.en ? ` (${l.en})` : ''}</option>`).join('');
}

function maker({ tpl = 'dukaan', lang = 'en', note = '', lockLang = false, heading = 'Make your UPI QR poster' }) {
  const langs = Object.fromEntries(LANGS.map((l) => [l.code, { head: l.head, line: l.line, rtl: l.dir === 'rtl' }]));
  const cfg = { site: SITE, host: HOST, tpl, note, lockLang, langs };
  return `<section class="maker" id="make" dir="ltr">
<div>
<h2>${esc(heading)}</h2>
<label for="f-pa">Your UPI ID <small>(find it in your UPI app, under Profile)</small></label>
<input id="f-pa" inputmode="email" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="e.g. ramstores@okaxis">
<p id="err" role="alert"></p>
<label for="f-pn">Shop or your name <small>(printed big on the poster)</small></label>
<input id="f-pn" maxlength="40" placeholder="e.g. Ram General Store">
<div class="row2">
<div><label for="f-am">Amount <small>(optional)</small></label><input id="f-am" inputmode="decimal" placeholder="Any amount"></div>
<div><label for="f-tn">Note <small>(optional)</small></label><input id="f-tn" maxlength="40" placeholder="e.g. Table 4" value="${esc(note)}"></div>
</div>
<label for="f-lang">Poster language</label>
<select id="f-lang">${langOptions(lang)}</select>
<label>Design</label>
<div class="tpls">${Object.keys(THUMB).map((k) => `<button type="button" data-tpl="${k}" aria-pressed="${k === tpl}">${THUMB[k]}${TPL_NAMES[k]}</button>`).join('')}</div>
</div>
<div class="preview" id="out">
<canvas id="poster" width="1240" height="1754" aria-label="Poster preview"></canvas>
<p>Scan this preview with your own UPI app before printing. You should see your name.</p>
<div class="actions">
<button class="btn primary" id="b-png" type="button">${ICON.dl}PNG</button>
<button class="btn" id="b-pdf" type="button">${ICON.dl}PDF</button>
<button class="btn wa wide" id="b-share" type="button">${ICON.wa}Share poster on WhatsApp</button>
<button class="btn ghost" id="b-print" type="button">${ICON.pr}Print</button>
<button class="btn ghost" id="b-wa" type="button">${ICON.wa}Send pay link</button>
</div>
<div class="linkbox"><input id="paylink" readonly aria-label="Your pay link" placeholder="Your pay link appears here"><button class="btn" id="b-copy" type="button">Copy link</button></div>
<p class="hint">Your pay link opens a page with your QR and a “Pay with UPI app” button. Send it to customers on WhatsApp. <span id="upilink" hidden></span></p>
</div>
</section>
<img id="printimg" alt="">
<script>window.APP=${JSON.stringify(cfg).replace(/</g, '\\u003c')}</script>
<script src="${APP_JS}" defer></script>`;
}

const STEPS = `<h2>How it works</h2>
<ol class="steps">
<li><svg viewBox="0 0 44 44"><rect x="10" y="3" width="24" height="38" rx="5" fill="#1d2b53"/><rect x="13" y="8" width="18" height="26" rx="2" fill="#fff6e2"/><rect x="15" y="14" width="14" height="3" fill="#f29e1f"/><rect x="15" y="20" width="10" height="3" fill="#f29e1f"/></svg><b>1. Type your UPI ID</b>Copy it from any UPI app. Add your shop name, and an amount if you want a fixed price.</li>
<li><svg viewBox="0 0 44 44"><rect x="6" y="4" width="32" height="38" fill="#fbf3e4" stroke="#1d2b53" stroke-width="2"/>${stripes(6, 38, 4, 6, 4, '#e0532d', '#fff6e2')}${qrArt(14, 18, 16)}</svg><b>2. Pick a design and language</b>Shop board, marigold toran, ink saver, sticker or WhatsApp Status, in 12 Indian languages.</li>
<li><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" fill="#1f8f4e"/><path d="M14 22l6 6 11-12" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/></svg><b>3. Print or share</b>Download PNG or PDF, print at any photocopy shop, or share it on WhatsApp in one tap.</li>
</ol>`;

const SPREAD = `<section class="spread"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#1f8f4e"/><g fill="#fff6e2"><circle cx="20" cy="26" r="6"/><circle cx="44" cy="26" r="6"/><circle cx="32" cy="42" r="6"/></g><g stroke="#fff6e2" stroke-width="3"><path d="M24 29l5 9M40 29l-5 9M26 26h12"/></g></svg>
<div><h2>Know a shop that still says “change nahi hai”?</h2><p>Send them this free tool on WhatsApp. It takes one minute and costs nothing.</p></div>
<button class="btn wa" type="button" data-share-tool>${ICON.wa}Share with a shopkeeper</button></section>`;

function bizLinks(except) {
  return `<ul class="grid">${BIZ.filter((b) => b.slug !== except).map((b) => `<li><a href="/for/${b.slug}/">${esc(b.name)} <small>${esc(b.hi)}</small></a></li>`).join('')}</ul>`;
}
function langLinks(except) {
  return `<ul class="grid">${LANGS.filter((l) => l.code !== 'en' && l.slug !== except).map((l) => `<li><a href="/lang/${l.slug}/" lang="${l.code}">${esc(l.native)} <small>${esc(l.en)}</small></a></li>`).join('')}</ul>`;
}

const FAQ = [
  ['Is this really free?', 'Yes. There is no sign-up, no fee and no watermark on the QR. The poster has a small footer with this website so other shopkeepers can find it too.'],
  ['Is my UPI ID safe here?', 'Your UPI ID never leaves your phone. The QR code is drawn in your browser and nothing is uploaded or saved on any server.'],
  ['Which apps can scan it?', 'Every UPI app: BHIM, Google Pay, PhonePe, Paytm, bank apps and others. It is a standard UPI payment QR (upi://pay).'],
  ['Should I add an amount?', 'Leave it empty for a shop counter, so each customer types their own amount. Add an amount for a fixed fee, a bill or an invoice.'],
  ['Money goes to which account?', 'Straight to the bank account linked to your UPI ID. This site never touches the money.'],
  ['Will I get a sound alert when paid?', 'This is a personal UPI QR, so you see the payment in your UPI app and your bank SMS. For a speaker that announces payments, ask your bank or UPI app about their soundbox.']
];
function faqHtml(items) {
  return `<h2>Questions shopkeepers ask</h2>${items.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}`;
}
const faqLd = (items) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
const appLd = (name, desc, path) => ({ '@context': 'https://schema.org', '@type': 'WebApplication', name, description: desc, url: SITE + path, applicationCategory: 'BusinessApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' } });

function layout({ path, title, desc, body, lang = 'en', dir = 'ltr', jsonld = [], noindex = false, scripts = '' }) {
  if (!noindex) pages.push(path);
  const ld = jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('');
  return `<!doctype html><html lang="${lang}" dir="${dir}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${SITE}${path}">`}
${site.googleSiteVerification ? `<meta name="google-site-verification" content="${esc(site.googleSiteVerification)}">` : ''}
<meta name="theme-color" content="#1d2b53">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${SITE}${path}"><meta property="og:image" content="${SITE}/og.png">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>${CSS}</style>${ld}</head><body>
<header class="top"><div class="wrap"><a class="brand" href="/">${LOGO}UPI QR Poster Maker</a><nav><a href="/#make">Make QR</a><a href="/for/kirana-store/">For shops</a><a href="/guide/find-upi-id/">Find UPI ID</a></nav></div></header>
<div class="awning" aria-hidden="true"></div>
<main class="wrap">
${body}
</main>
<footer><div class="wrap">Free, private UPI QR poster maker for Indian shops and freelancers. Works with every UPI app. Your details stay on your phone.<br><a href="/">Home</a> · <a href="/guide/find-upi-id/">Find your UPI ID</a> · <a href="/guide/upi-qr-safety/">UPI QR safety tips</a> · <a href="/privacy/">Privacy</a> · <a href="${esc(site.repoUrl)}">Open source</a><br>${networkHtml('https://upi-qr-maker')}<br><small>UPI is a trademark of NPCI. This site is not affiliated with NPCI, any bank or any payment app.</small></div></footer>
${scripts}</body></html>`;
}

// ---------- pages ----------
// Home
{
  const en = LANGS[0];
  const desc = 'Make a free printable UPI QR code poster for your shop in 1 minute. 5 designs, 12 Indian languages, PNG and PDF download, WhatsApp share. No sign-up.';
  put('/', layout({
    path: '/', title: 'Free UPI QR Code Poster Maker for Shops – Print & Share on WhatsApp', desc,
    jsonld: [appLd('UPI QR Poster Maker', desc, '/'), faqLd(FAQ)],
    body: `<section class="hero"><div><h1>${esc(en.h1)}</h1><p class="lead">${esc(en.intro)}</p>
<ul class="chips"><li>100% free</li><li>No sign-up</li><li>12 languages</li><li>PNG + PDF</li><li>WhatsApp share</li></ul></div>${HERO}</section>
${maker({})}
${offer('/')}
${STEPS}
${SPREAD}
<h2>Ready-made posters for your business</h2>${bizLinks()}
<h2>Posters in your language</h2>${langLinks()}
${faqHtml(FAQ)}
${tip()}`
  }));
}

// Business pages
for (const b of BIZ) {
  const path = `/for/${b.slug}/`;
  const title = `Free UPI QR Code for ${b.name} – Printable Poster & Sticker`;
  const desc = `Make a free UPI QR code poster for your ${b.name.toLowerCase()} (${b.hi}). Print it or share on WhatsApp. Works with every UPI app, no sign-up.`;
  const faq = [[`How do I get a UPI QR code for my ${b.name.toLowerCase()}?`, `Type your UPI ID and ${b.slug.includes('donation') ? 'the name of your temple or cause' : 'business name'} above, choose a design, then download the PNG or PDF and print it. It takes about one minute.`], ...FAQ.slice(1, 4)];
  put(path, layout({
    path, title, desc, jsonld: [appLd(`UPI QR poster for ${b.name}`, desc, path), faqLd(faq)],
    body: `<p class="crumb"><a href="/">Home</a> › For your business</p>
<section class="hero"><div><h1>UPI QR code poster for ${esc(b.name)} <small lang="hi" style="color:#6b5640;font-size:.6em;display:block">${esc(b.hi)}</small></h1>
<p class="lead">${esc(b.why)}</p><ul class="chips"><li>Free</li><li>Ready in 1 minute</li><li>Print or WhatsApp</li></ul></div>${HERO}</section>
${maker({ tpl: b.tpl, note: b.note, heading: `Make your ${b.name.toLowerCase()} QR` })}
<div class="note"><p><b>Tip for ${esc(b.name.toLowerCase())}s:</b> ${esc(b.tip)}</p></div>
${offer(path)}
${STEPS}
${SPREAD}
${faqHtml(faq)}
<h2>Other businesses</h2>${bizLinks(b.slug)}
<h2>Posters in your language</h2>${langLinks()}
${tip()}`
  }));
}

// Language pages
for (const l of LANGS.slice(1)) {
  const path = `/lang/${l.slug}/`;
  const title = `${l.h1} – UPI QR Code Poster in ${l.en}`;
  const desc = `${l.intro} Free UPI QR code poster in ${l.en}: "${l.head}".`;
  put(path, layout({
    path, title, desc, lang: l.code, jsonld: [appLd(`UPI QR poster maker in ${l.en}`, desc, path)],
    body: `<p class="crumb"><a href="/">Home</a> › ${esc(l.en)}</p>
<section class="hero"><div dir="${l.dir || 'ltr'}"><h1>${esc(l.h1)}</h1><p class="lead">${esc(l.intro)}</p>
<p class="lead" dir="ltr" lang="en">Make a UPI QR poster in ${esc(l.en)}. The poster says “${esc(l.head)}” and “${esc(l.line)}”.</p></div>${HERO}</section>
${maker({ lang: l.code, lockLang: true, heading: `Make your UPI QR poster in ${l.en}` })}
${offer(path)}
<div lang="en">${STEPS}${SPREAD}
<h2>Other languages</h2>${langLinks(l.slug)}
<h2>Ready-made posters for your business</h2>${bizLinks()}
${faqHtml(FAQ)}${tip()}</div>`
  }));
}

// Guides
put('/guide/find-upi-id/', layout({
  path: '/guide/find-upi-id/', title: 'How to Find Your UPI ID in Any UPI App (2026 Guide)',
  desc: 'Where to find your UPI ID (VPA) in BHIM, Google Pay, PhonePe, Paytm and bank apps, so you can make a UPI QR poster for your shop.',
  body: `<p class="crumb"><a href="/">Home</a> › Guide</p><h1>How to find your UPI ID</h1>
<p class="lead">Your UPI ID (also called VPA) looks like <b>name@bank</b>, for example <code>ramstores@okaxis</code> or <code>98xxxxxx10@ybl</code>. You need it to make a QR poster.</p>
<div class="note"><ol>
<li>Open the UPI app you use to receive money.</li>
<li>Tap your <b>profile photo</b> or the <b>Profile / Me</b> section, usually at the top.</li>
<li>Look for <b>UPI ID</b>, <b>VPA</b> or <b>My QR</b>. The ID is shown under your name.</li>
<li>Tap copy, then paste it into the <a href="/#make">poster maker</a>.</li>
</ol></div>
<h2>Where it usually is</h2>
<ul><li><b>BHIM</b>: Profile, at the top, under your name.</li><li><b>Google Pay</b>: tap your photo (top right), then UPI ID is under your name and number.</li><li><b>PhonePe</b>: tap your photo (top left), then “UPI ID”.</li><li><b>Paytm</b>: tap your photo (top left), UPI ID is shown under your QR.</li><li><b>Bank apps</b>: open the UPI or BHIM section, then “My profile” or “Manage VPA”.</li></ul>
<p>App screens change often. If you cannot find it, look for the words “UPI ID” or “VPA” in the app's settings.</p>
<p><a class="btn primary" href="/#make">Make my QR poster</a></p>
${offer('/guide/find-upi-id/')}${tip()}`
}));
put('/guide/upi-qr-safety/', layout({
  path: '/guide/upi-qr-safety/', title: 'UPI QR Code Safety Tips for Shopkeepers',
  desc: 'Simple rules to keep your shop safe from UPI QR fraud: never scan to receive money, check sticker tampering, confirm payments in your own app.',
  body: `<p class="crumb"><a href="/">Home</a> › Guide</p><h1>UPI QR safety tips for shopkeepers</h1>
<div class="note"><ul>
<li><b>You never scan a QR or enter a PIN to receive money.</b> Anyone asking you to do that is trying to take money from you.</li>
<li><b>Check your poster every morning.</b> Fraudsters sometimes paste their own QR on top of a shop's QR. Laminate it and keep it where you can see it.</li>
<li><b>Confirm in your own app or SMS,</b> not on the customer's phone screen. Fake “payment successful” screens exist.</li>
<li><b>Scan your poster yourself after printing.</b> Your own name should appear in your UPI app.</li>
<li><b>Never share your UPI PIN or OTP</b> with anyone, including people who say they are from a bank.</li>
</ul></div>
<p>If you are a victim of fraud, call the national cyber crime helpline <b>1930</b> or report at cybercrime.gov.in.</p>
<p><a class="btn primary" href="/#make">Make my QR poster</a></p>${tip()}`
}));
put('/privacy/', layout({
  path: '/privacy/', title: 'Privacy – UPI QR Poster Maker', desc: 'Your UPI ID and name never leave your phone. No accounts, no tracking of what you type.',
  body: `<h1>Privacy</h1><div class="note"><p>Everything you type is used only inside your browser to draw the QR code and poster. Nothing is uploaded or stored on a server. Your last UPI ID and name are remembered on your own phone (browser storage) so you do not have to type them again; clear your browser data to remove them.</p><p>Pay links keep the details after the # sign, which browsers do not send to the server.</p><p>Some pages show a referral link. If you buy through it, this site may earn a commission.</p></div>`
}));

// Pay page (not indexed)
put('/pay/', layout({
  path: '/pay/', noindex: true, title: 'Pay by UPI', desc: 'Pay by UPI', scripts: `<script src="${PAY_JS}" defer></script>`,
  body: `<section class="maker" style="grid-template-columns:1fr;max-width:460px;margin:18px auto;text-align:center">
<div id="payok"><p style="margin:0;color:#6b5640">Pay to</p><h1 id="p-name" style="margin:.1em 0">…</h1>
<p id="p-amt" style="font-size:2rem;font-weight:800;color:#e0532d;margin:0"></p><p id="p-note" style="margin:0;color:#6b5640"></p>
<canvas id="p-qr" width="600" height="600" style="width:100%;max-width:300px;margin:12px auto;display:block;border:6px solid #1d2b53;border-radius:12px"></canvas>
<a id="p-open" class="btn primary" style="width:100%;font-size:1.1rem" href="#">Pay with UPI app</a>
<p class="hint">On a phone, the button opens your UPI app. On a computer, scan the QR with your phone.</p>
<p>UPI ID: <b id="p-id"></b> <button class="btn ghost" id="p-copy" type="button" style="min-height:0;padding:4px 10px;font-size:.85rem">Copy</button></p>
<p class="hint">Check the name shown in your UPI app before you pay. This page only shows the details in the link; it never handles money.</p></div>
<div id="paybad" hidden><h1>Link incomplete</h1><p>This pay link is missing a UPI ID. Ask the sender for a new link.</p></div>
</section>
<section class="spread"><svg viewBox="0 0 64 64"><rect x="8" y="8" width="48" height="48" rx="8" fill="#f29e1f"/>${qrArt(16, 16, 32)}</svg><div><h2>Have a shop or do freelance work?</h2><p>Make your own free UPI QR poster and pay link in 1 minute.</p></div><a class="btn wa" href="/">Make mine free</a></section>`
}));

put('/404.html', layout({ path: '/404.html', noindex: true, title: 'Page not found', desc: 'Not found', body: `<h1>Page not found</h1><p><a class="btn primary" href="/">Make a free UPI QR poster</a></p>` }));

// ---------- static files ----------
put('/favicon.svg', LOGO.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
try { copyFileSync(join(root, 'src/og.png'), join(OUT, 'og.png')); } catch {}
put('/robots.txt', `User-agent: *\nAllow: /\nDisallow: /pay/\nSitemap: ${SITE}/sitemap.xml\n`);
put('/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `<url><loc>${SITE}${p}</loc><lastmod>${TODAY}</lastmod></url>`).join('\n')}\n</urlset>\n`);
if (site.indexNowKey) put(`/${site.indexNowKey}.txt`, site.indexNowKey);
put('/_headers', `/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n`);

console.log(`Built ${pages.length} indexable pages for ${SITE}`);
