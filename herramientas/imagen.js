// Dibuja docs/compartir.jpg con el propio código del juego. Necesita Playwright.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const nav = await chromium.launch(), p = await nav.newPage();
  await p.goto('file://' + path.join(__dirname, '../index.html'));
  await p.evaluate(() => Promise.all(['400 60px "Bowlby One"', '600 40px "Barlow Semi Condensed"', '700 40px "Barlow Semi Condensed"'].map(f => document.fonts.load(f))));
  const url = await p.evaluate(() => plumazo.tarjeta().toDataURL('image/jpeg', .9));
  fs.writeFileSync(path.join(__dirname, '../docs/compartir.jpg'), Buffer.from(url.split(',')[1], 'base64'));
  await nav.close();
})();
