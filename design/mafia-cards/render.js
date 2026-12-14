#!/usr/bin/env node
// Rasterise out/<lang>/svg/*.svg to out/<lang>/png/*.png and build a contact sheet per language.
// Usage: node render.js [scale] [lang...]
//   scale default 6 -> 3000 x 4200 px (1200 dpi at 2.5" x 3.5"); 11.43 -> ~5715 x 8000
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { ROLES, LANGS } = require('./generate.js');   // (re)generates the SVGs

const scale = Number(process.argv[2] || 6);
const langs = process.argv.length > 3 ? process.argv.slice(3) : Object.keys(LANGS);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 500, height: 700 }, deviceScaleFactor: scale });
  for (const lang of langs) {
    const svgDir = path.join(__dirname, 'out', lang, 'svg');
    const pngDir = path.join(__dirname, 'out', lang, 'png');
    fs.mkdirSync(pngDir, { recursive: true });
    for (const { id } of ROLES) {
      const svg = fs.readFileSync(path.join(svgDir, `${id}.svg`), 'utf8');
      await page.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`);
      await page.evaluate(() => document.fonts.ready);
      await page.locator('svg').first().screenshot({ path: path.join(pngDir, `${id}.png`), omitBackground: true });
      console.log('wrote', `out/${lang}/png/${id}.png`);
    }
    // contact sheet of the role cards (excluding the blank template), in reading order
    const ids = ROLES.map(r => r.id).filter(id => id !== 'template');
    const sheet = await browser.newPage({ viewport: { width: 40 + ids.length * 520, height: 760 }, deviceScaleFactor: 2 });
    await sheet.setContent(`<html><body dir="${lang === 'ar' ? 'rtl' : 'ltr'}" style="margin:0;padding:30px 20px;background:#1b1a1a;display:flex;gap:20px">${
      ids.map(id => `<div style="width:500px;height:700px">${fs.readFileSync(path.join(svgDir, `${id}.svg`), 'utf8')
        .replace(/id="([^"]+)"/g, `id="${id}-$1"`).replace(/url\(#([^)]+)\)/g, `url(#${id}-$1)`)}</div>`).join('')
    }</body></html>`);
    await sheet.evaluate(() => document.fonts.ready);
    await sheet.screenshot({ path: path.join(__dirname, 'out', `series-${lang}.png`) });
    await sheet.close();
    console.log(`wrote out/series-${lang}.png`);
  }
  await browser.close();
})();
