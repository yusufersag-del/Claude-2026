// Mağaza ekran görüntüleri, 2. adım: yakalanan ekranları başlıklı mağaza görsellerine dönüştürür (magaza/ekran-goruntuleri).
const { chromium } = require('playwright');
const fs = require('fs');
const SH = '/tmp/halalyst-shots/';
const OUT = '/home/user/Claude-2026/magaza/ekran-goruntuleri/';
const logo = 'data:image/png;base64,' + fs.readFileSync('/home/user/Claude-2026/site/logo.png').toString('base64');
const T = {
  de: [
    ['2-certified', 'Barcode scannen.<br><b>Sofort wissen.</b>', 'Halal-Zertifikat, Zutaten, E-Nummern'],
    ['3-doubtful', 'Nicht nur ein Urteil –<br><b>auch der Grund.</b>', 'Gelatine, Alkohol, kritische E-Nummern'],
    ['1-home', 'Gebetszeiten<br><b>für Ihren Ort</b>', 'Mit Erinnerungen · Diyanet, MWL u. a.'],
    ['4-qibla', '<b>Qibla-Kompass</b>', 'Vibriert, wenn Sie richtig stehen'],
    ['5-dhikr', 'Zikirmatik &<br><b>Tasbih nach dem Gebet</b>', 'Auch mit Foto Ihres Bittgebets'],
    ['6-halal', 'Ohne Werbung.<br><b>Ohne Konto.</b>', 'Ihre Daten bleiben auf Ihrem Telefon'],
  ],
  tr: [
    ['2-certified', 'Barkodu okut,<br><b>hemen öğren.</b>', 'Helal sertifikası, içindekiler, E-kodları'],
    ['3-doubtful', 'Sadece sonuç değil,<br><b>nedeni de.</b>', 'Jelatin, alkol, şüpheli E-kodları'],
    ['1-home', 'Bulunduğunuz yere göre<br><b>namaz vakitleri</b>', 'Hatırlatmalı · Diyanet ve diğer yöntemler'],
    ['4-qibla', '<b>Kıble pusulası</b>', 'Doğru yöne dönünce titrer'],
    ['5-dhikr', 'Zikirmatik ve<br><b>namaz tesbihatı</b>', 'Duanızın fotoğrafıyla bile'],
    ['6-halal', 'Reklam yok.<br><b>Üyelik yok.</b>', 'Verileriniz telefonunuzda kalır'],
  ],
  en: [
    ['2-certified', 'Scan the barcode.<br><b>Know instantly.</b>', 'Halal certificate, ingredients, E-numbers'],
    ['3-doubtful', 'Not just a verdict –<br><b>the reason, too.</b>', 'Gelatin, alcohol, doubtful E-numbers'],
    ['1-home', 'Prayer times<br><b>for where you are</b>', 'With reminders · many calculation methods'],
    ['4-qibla', '<b>Qibla compass</b>', 'Vibrates when you face the right way'],
    ['5-dhikr', 'Dhikr counter &<br><b>tasbih after prayer</b>', 'Even with a photo of your dua'],
    ['6-halal', 'No ads.<br><b>No account.</b>', 'Your data stays on your phone'],
  ],
};
const page = (W, H, img, title, sub) => {
  const head = Math.round(H * 0.215), phoneH = Math.round(H * 0.74), phoneW = Math.round(phoneH * 430 / 932);
  const s = W / 1290;
  return `<html><head><style>
  body{margin:0;width:${W}px;height:${H}px;overflow:hidden;font-family:-apple-system,"Segoe UI",Helvetica,Arial,sans-serif;
   background:radial-gradient(circle at 50% 20%,#17463A 0%,#0B2A20 60%);color:#F4EFE3;position:relative}
  .head{height:${head}px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 ${70*s}px}
  h1{margin:0;font-size:${92*s}px;line-height:1.12;font-weight:600;letter-spacing:-1px}
  h1 b{color:#D9B45A;font-weight:800}
  p{margin:${26*s}px 0 0;font-size:${46*s}px;color:#A9BDB3}
  .phone{position:absolute;left:50%;top:${head+10*s}px;transform:translateX(-50%);width:${phoneW}px;height:${phoneH}px;
   border-radius:${110*s}px;border:${16*s}px solid #050F0B;box-shadow:0 0 0 ${4*s}px #2B5A4B, 0 ${40*s}px ${120*s}px rgba(0,0,0,.55);overflow:hidden;background:#000}
  .phone img{width:100%;height:100%;display:block}
  </style></head><body><div class="head"><h1>${title}</h1><p>${sub}</p></div>
  <div class="phone"><img src="data:image/png;base64,${fs.readFileSync(img).toString('base64')}"></div></body></html>`;
};
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  for (const [lang, list] of Object.entries(T)) {
    for (const [i, [shot, title, sub]] of list.entries()) {
      for (const [store, W, H] of [['apple', 1290, 2796], ['google', 1080, 1920]]) {
        await p.setViewportSize({ width: W, height: H });
        await p.setContent(page(W, H, `${SH}${lang}-${shot}.png`, title, sub));
        fs.mkdirSync(`${OUT}${store}/${lang}`, { recursive: true });
        await p.screenshot({ path: `${OUT}${store}/${lang}/${i + 1}.png` });
      }
    }
  }
  // Google Play öne çıkan görsel (1024x500)
  for (const [lang, tag] of [['de', 'Halal-Check · Gebetszeiten · Qibla'], ['tr', 'Helal kontrolü · Namaz vakitleri · Kıble'], ['en', 'Halal check · Prayer times · Qibla']]) {
    await p.setViewportSize({ width: 1024, height: 500 });
    await p.setContent(`<html><body style="margin:0;width:1024px;height:500px;background:radial-gradient(circle at 30% 40%,#17463A,#0B2A20 70%);display:flex;align-items:center;gap:48px;padding:0 80px;box-sizing:border-box;font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#F4EFE3">
      <img src="${logo}" style="width:220px;height:220px;border-radius:48px">
      <div><div style="font-size:92px;font-weight:800;letter-spacing:-2px">Halal<span style="color:#D9B45A">yst</span></div>
      <div style="font-size:30px;color:#A9BDB3;margin-top:8px">${tag}</div></div></body></html>`);
    await p.screenshot({ path: `${OUT}google/${lang}/one-cikan-gorsel.png` });
  }
  await b.close();
})();
