// node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('..', import.meta.url).pathname;
execFileSync('node', ['scripts/build.mjs'], { cwd: root, env: { ...process.env, SITE_URL: 'https://example.pages.dev' } });
const read = (p) => readFileSync(root + 'dist' + p, 'utf8');

function loadUPI() {
  const w = {};
  w.window = w; w.URLSearchParams = URLSearchParams;
  vm.createContext(w);
  for (const f of ['src/vendor/qrcode.min.js', 'src/upi.js']) vm.runInContext(readFileSync(root + f, 'utf8'), w);
  return w;
}

test('UPI link follows the upi://pay format', () => {
  const { UPI } = loadUPI();
  assert.equal(UPI.link({ pa: 'ram@okaxis', pn: 'Ram Store', am: '250', tn: 'Table 4' }), 'upi://pay?pa=ram@okaxis&pn=Ram%20Store&am=250.00&cu=INR&tn=Table%204');
  assert.equal(UPI.link({ pa: 'ram@okaxis', pn: '', am: '' }), 'upi://pay?pa=ram@okaxis&pn=ram@okaxis&cu=INR');
  assert.ok(UPI.valid('98765xxxxx@ybl') && UPI.valid('a.b-c_d@okicici'));
  assert.ok(!UPI.valid('no-at-sign') && !UPI.valid('x@1bank') && !UPI.valid('a b@upi'));
});

test('pay link round-trips', () => {
  const { UPI } = loadUPI();
  const d = UPI.fromHash(UPI.toHash({ pa: 'ram@okaxis', pn: 'Ram & Sons', am: '99.5', tn: 'Chai' }));
  assert.deepEqual({ ...d }, { pa: 'ram@okaxis', pn: 'Ram & Sons', am: '99.50', tn: 'Chai' });
});

test('QR encoder makes a valid matrix', () => {
  const w = loadUPI();
  const qr = w.qrcode(0, 'M'); w.qrcode.stringToBytes = w.qrcode.stringToBytesFuncs['UTF-8'];
  qr.addData('upi://pay?pa=ram@okaxis&pn=Ram&cu=INR', 'Byte'); qr.make();
  assert.ok(qr.getModuleCount() >= 25);
});

test('site has landing pages, sitemap and no pay page in sitemap', () => {
  const sm = read('/sitemap.xml');
  const n = (sm.match(/<loc>/g) || []).length;
  assert.ok(n >= 45, `only ${n} pages`);
  assert.ok(sm.includes('https://example.pages.dev/for/kirana-store/'));
  assert.ok(sm.includes('https://example.pages.dev/lang/hindi/'));
  assert.ok(!sm.includes('/pay/'));
  assert.ok(existsSync(root + 'dist/pay/index.html'));
  const home = read('/index.html');
  assert.ok(home.includes('<link rel="canonical" href="https://example.pages.dev/">'));
  assert.match(home, /<script src="\/assets\/app\.[0-9a-f]+\.js" defer>/);
  const cfg = JSON.parse(readFileSync(root + 'site.config.json', 'utf8'));
  assert.equal(read(`/${cfg.indexNowKey}.txt`), cfg.indexNowKey);
});
