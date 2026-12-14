#!/usr/bin/env node
// Rasterise out/svg/*.svg to out/png/*.png and build a contact sheet.
// Usage: node render.js [scale]   (default 6 -> 3000 x 4200 px, 1200 dpi at 2.5" x 3.5")
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const scale = Number(process.argv[2] || 6);
const svgDir = path.join(__dirname, 'out', 'svg');
const pngDir = path.join(__dirname, 'out', 'png');
fs.mkdirSync(pngDir, { recursive: true });

(async () => {
  const browser = await chromium.launch();
  const files = fs.readdirSync(svgDir).filter(f => f.endsWith('.svg')).sort();
  const page = await browser.newPage({ viewport: { width: 500, height: 700 }, deviceScaleFactor: scale });
  for (const f of files) {
    const svg = fs.readFileSync(path.join(svgDir, f), 'utf8');
    await page.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`);
    await page.evaluate(() => document.fonts.ready);
    const out = path.join(pngDir, f.replace('.svg', '.png'));
    await page.locator('svg').first().screenshot({ path: out, omitBackground: true });
    console.log('wrote', path.relative(__dirname, out));
  }
  // contact sheet of the role cards (excluding the blank template)
  const roles = require('./generate.js').ROLES.map(r => r.id + '.svg').filter(f => f !== 'template.svg');
  const sheet = await browser.newPage({ viewport: { width: 40 + roles.length * 520, height: 760 }, deviceScaleFactor: 2 });
  await sheet.setContent(`<html><body style="margin:0;padding:30px 20px;background:#1b1a1a;display:flex;gap:20px">${
    roles.map(f => `<div style="width:500px;height:700px">${fs.readFileSync(path.join(svgDir, f), 'utf8')
      .replace(/id="([^"]+)"/g, `id="${f}-$1"`).replace(/url\(#([^)]+)\)/g, `url(#${f}-$1)`)}</div>`).join('')
  }</body></html>`);
  await sheet.evaluate(() => document.fonts.ready);
  await sheet.screenshot({ path: path.join(__dirname, 'out', 'series.png') });
  console.log('wrote out/series.png');
  await browser.close();
})();
