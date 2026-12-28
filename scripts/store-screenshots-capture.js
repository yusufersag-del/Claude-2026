// Mağaza ekran görüntüleri, 1. adım: uygulamayı web'de (npx expo start --web --port 8099) açıp ekranları yakalar.
// Ürün verileri /tmp/halalyst-off/ klasöründen sahte cevap olarak verilir (kod.json + kod.jpg).
const { chromium } = require('playwright');
const fs = require('fs');
const OFF = '/tmp/halalyst-off/';
const OUT = '/tmp/halalyst-shots/';
const BASE = 'http://localhost:8099';
const now = Date.parse('2026-12-05T13:42:00+01:00');
const seed = {
  'dhikr.v1': JSON.stringify({ counts: { subhanallah: 21 }, custom: [], activeId: 'subhanallah', allTime: 4520, today: { date: '2026-12-5', count: 87 }, haptics: true, tesbihat: true }),
  'scans.v1': JSON.stringify([
    { code: '8801073116467', name: 'Buldak Hot Chicken Ramen', brand: 'Samyang', verdict: 'helal', certified: true, at: now - 60000 },
    { code: '4001686301265', name: 'Goldbären', brand: 'Haribo', verdict: 'supheli', at: now - 3600000 },
    { code: '8076802085738', name: 'Penne Rigate', brand: 'Barilla', verdict: 'helal', at: now - 7200000 },
  ]),
};
const screens = [
  ['1-home', '/'],
  ['2-certified', '/urun?code=8801073116467'],
  ['3-doubtful', '/urun?code=4001686301265'],
  ['4-qibla', '/kible?demo=134'],
  ['5-dhikr', '/zikir'],
  ['6-halal', '/helal'],
];
(async () => {
  const b = await chromium.launch();
  for (const [lang, locale] of [['de', 'de-DE'], ['tr', 'tr-TR'], ['en', 'en-US']]) {
    const ctx = await b.newContext({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 3, locale, timezoneId: 'Europe/Berlin' });
    await ctx.addInitScript((seed) => { for (const [k, v] of Object.entries(seed)) if (!localStorage.getItem(k)) localStorage.setItem(k, v); }, seed);
    await ctx.route('**/world.openfoodfacts.org/**', (r) => {
      const code = r.request().url().match(/product\/(\d+)/)?.[1];
      const f = OFF + code + '.json';
      return fs.existsSync(f) ? r.fulfill({ contentType: 'application/json', body: fs.readFileSync(f) }) : r.fulfill({ status: 404, body: '{}' });
    });
    await ctx.route('**/images.openfoodfacts.org/**', (r) => {
      const digits = r.request().url().replace(/\D/g, '');
      const code = ['8801073116467', '4001686301265'].find((c) => digits.includes(c));
      return code ? r.fulfill({ contentType: 'image/jpeg', body: fs.readFileSync(OFF + code + '.jpg') }) : r.abort();
    });
    const page = await ctx.newPage();
    await page.clock.setFixedTime(now);
    for (const [name, path] of screens) {
      await page.goto(BASE + path, { waitUntil: 'networkidle', timeout: 120000 });
      await page.waitForTimeout(2500);
      await page.screenshot({ path: `${OUT}${lang}-${name}.png` });
      console.log('ok', lang, name);
    }
    await ctx.close();
  }
  await b.close();
})();
