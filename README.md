# UPI QR Poster Maker

Free, fully client-side site where shopkeepers and freelancers type their UPI ID and get a printable UPI QR poster (upi://pay), in 5 designs and 12 Indian languages, as PNG or PDF, with WhatsApp sharing and a shareable pay link.

Live: https://upi-qr-maker.pages.dev

## How it works

- `src/upi.js` builds the `upi://pay` link and draws the QR (vendored `qrcode-generator`, no network calls).
- `src/posters.js` draws the 5 poster designs on a canvas and writes a one-page PDF.
- `src/app.js` is the maker UI; `src/pay.js` is the `/pay/#pa=...` page. Details stay after `#`, so they never reach the server.
- `scripts/build.mjs` builds `dist/`: home, 32 business pages (`data/business.json`), 11 language pages (`data/languages.json`), guides, sitemap, robots, IndexNow key, `_headers`.
- No dependencies. `node scripts/build.mjs` builds, `node --test tests/*.test.mjs` tests.

## Settings (`site.config.json`)

`referrals` (rotating EarnKaro links, one per page), `upiId`/`upiName` (tip box), `indexNowKey`, `googleSiteVerification`, `cloudflareAccountId`.

## Deploy

Deployed to Cloudflare Pages (project `upi-qr-maker`) by the workflow `deploy-upi-qr.yml` in `Destro0007/exam-photo-resizer`, which holds the Cloudflare token. It runs when that workflow file changes, on demand, and daily at 6:30 AM IST, where it deploys only if this repo has new commits. After each deploy it pings IndexNow.

To add a business type or language, edit the JSON in `data/`, push, and the next daily run publishes it (or run the workflow by hand).
