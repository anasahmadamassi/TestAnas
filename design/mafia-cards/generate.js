#!/usr/bin/env node
// Mafia role-card generator — Art Deco noir series.
// Usage:  node generate.js            -> writes out/<lang>/svg/*.svg  (lang = ar, en)
//         node render.js [scale]      -> rasterises them to out/<lang>/png/*.png
//
// Every card shares one template; only ROLES below changes.
// To add a role: add an entry with [name, caption] per language and a symbol() that
// returns SVG drawn in the "stage" coordinate space (card is 500 x 700,
// subject floor sits at y = 545, centre x = 250).

const fs = require('fs');
const path = require('path');

const W = 500, H = 700;            // 2.5 : 3.5
const GOLD = '#C9A24B';
const BURGUNDY = '#7A0E1A';
const BLACK = '#0B0A0A';

// Per-language typography. Arabic: Reem Kufi (geometric Kufi, suits Art Deco)
// for titles, Amiri Italic for captions; no letter-spacing (it breaks joining).
const LANGS = {
  en: { title: 'cinzel-bold.woff2', caption: 'playfair-italic.woff2', dir: 'ltr',
        tSize: 38, tSpacing: 5, tWidth: 0.78, tBase: 0.35, cSize: 16, cWidth: 0.47, cBase: 0.34 },
  ar: { title: 'reemkufi-bold.woff2', caption: 'amiri-italic.woff2', dir: 'rtl',
        tSize: 50, tSpacing: 0, tWidth: 0.56, tBase: 0.28, cSize: 21, cWidth: 0.40, cBase: 0.28 },
};
let L = LANGS.en;
const b64 = f => fs.readFileSync(path.join(__dirname, 'fonts', f)).toString('base64');
const fontCSS = () => `@font-face{font-family:'CardTitle';font-weight:700;src:url(data:font/woff2;base64,${b64(L.title)}) format('woff2');}
@font-face{font-family:'CardCaption';font-style:italic;src:url(data:font/woff2;base64,${b64(L.caption)}) format('woff2');}`;

/* ------------------------------------------------------------------ */
/* Shared definitions: foil, smoke, spotlight, rim light               */
/* ------------------------------------------------------------------ */
function defs(seed) {
  return `
<style>${fontCSS()}</style>
<linearGradient id="foil" x1="0" y1="0" x2="1" y2="1">
  <stop offset="0" stop-color="#7d5e22"/><stop offset=".18" stop-color="${GOLD}"/>
  <stop offset=".32" stop-color="#f2dc98"/><stop offset=".46" stop-color="${GOLD}"/>
  <stop offset=".62" stop-color="#8a6a28"/><stop offset=".8" stop-color="#e3c57a"/>
  <stop offset="1" stop-color="#9a7630"/>
</linearGradient>
<linearGradient id="foilH" x1="0" y1="0" x2="1" y2="0">
  <stop offset="0" stop-color="#8a6a28"/><stop offset=".25" stop-color="${GOLD}"/>
  <stop offset=".5" stop-color="#f4e0a2"/><stop offset=".75" stop-color="${GOLD}"/>
  <stop offset="1" stop-color="#8a6a28"/>
</linearGradient>
<linearGradient id="foilV" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#f4e0a2"/><stop offset=".45" stop-color="${GOLD}"/>
  <stop offset="1" stop-color="#7d5e22"/>
</linearGradient>
<linearGradient id="plaque" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#5a0a13"/><stop offset=".5" stop-color="${BURGUNDY}"/>
  <stop offset="1" stop-color="#3d060d"/>
</linearGradient>
<radialGradient id="cardBg" cx=".5" cy=".42" r=".75">
  <stop offset="0" stop-color="#161314"/><stop offset=".6" stop-color="${BLACK}"/>
  <stop offset="1" stop-color="#030303"/>
</radialGradient>
<radialGradient id="stageBg" cx=".5" cy=".75" r=".8">
  <stop offset="0" stop-color="#2a0b10"/><stop offset=".55" stop-color="#110707"/>
  <stop offset="1" stop-color="#050404"/>
</radialGradient>
<linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#fff4d6" stop-opacity=".62"/>
  <stop offset=".55" stop-color="#f3dfae" stop-opacity=".27"/>
  <stop offset="1" stop-color="#e9cf92" stop-opacity=".10"/>
</linearGradient>
<radialGradient id="pool" cx=".5" cy=".5" r=".5">
  <stop offset="0" stop-color="#f6e6bb" stop-opacity=".55"/>
  <stop offset=".5" stop-color="#d9b97a" stop-opacity=".18"/>
  <stop offset="1" stop-color="#d9b97a" stop-opacity="0"/>
</radialGradient>
<radialGradient id="ember" cx=".5" cy=".5" r=".5">
  <stop offset="0" stop-color="#fff1c2"/><stop offset=".3" stop-color="#ff7a2a"/>
  <stop offset="1" stop-color="#ff3b1a" stop-opacity="0"/>
</radialGradient>
<filter id="blur6" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="blur2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2"/></filter>
<filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
  <feGaussianBlur stdDeviation="1.2" result="b"/>
  <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
</filter>
<!-- card-wide smoky matte texture -->
<filter id="smokeCard" x="0" y="0" width="100%" height="100%">
  <feTurbulence type="fractalNoise" baseFrequency="0.006 0.011" numOctaves="5" seed="${seed}"/>
  <feColorMatrix values="0 0 0 0 .55  0 0 0 0 .1  0 0 0 0 .14  0 0 0 .55 -.18"/>
</filter>
<filter id="grain" x="0" y="0" width="100%" height="100%">
  <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="${seed + 3}"/>
  <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .09 0"/>
</filter>
<!-- volumetric smoke caught in the spotlight -->
<filter id="smokeBeam" x="0" y="0" width="100%" height="100%">
  <feTurbulence type="fractalNoise" baseFrequency="0.009 0.022" numOctaves="4" seed="${seed + 7}"/>
  <feColorMatrix values="0 0 0 0 1  0 0 0 0 .93  0 0 0 0 .8  0 0 0 1.1 -.38"/>
</filter>
<!-- spotlight rim light on the upper edges of a silhouette -->
<filter id="rim" x="-20%" y="-20%" width="140%" height="140%">
  <feOffset in="SourceAlpha" dx="0.9" dy="3.2" result="off"/>
  <feComposite in="SourceAlpha" in2="off" operator="out" result="edge"/>
  <feGaussianBlur in="edge" stdDeviation="0.9" result="eb"/>
  <feFlood flood-color="#f6e3b0" flood-opacity=".9"/>
  <feComposite in2="eb" operator="in" result="rimc"/>
  <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="rimc"/></feMerge>
</filter>
<linearGradient id="beamMaskG" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity=".6"/>
</linearGradient>
<mask id="beamMask" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}">
  <path d="M232,150 L268,150 L372,560 L128,560 Z" fill="url(#beamMaskG)" filter="url(#blur6)"/>
</mask>
<clipPath id="stageClip"><path d="${ARCH(0)}"/></clipPath>
<linearGradient id="silh" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#1e191a"/><stop offset="1" stop-color="#050404"/>
</linearGradient>`;
}

/* Deco stepped arch for the illustration window; inset shrinks it. */
function ARCH(i) {
  const l = 62 + i, r = 438 - i, b = 566 - i, s = 232 + i * 0.6;
  const rx = (r - l) / 2, ry = 86 - i * 0.7;
  return `M${l},${b} L${l},${s} A${rx},${ry} 0 0 1 ${r},${s} L${r},${b} Z`;
}

/* ------------------------------------------------------------------ */
/* Frame & ornaments                                                   */
/* ------------------------------------------------------------------ */
function cornerOrnament() {
  // drawn for the top-left corner, origin at inner-frame corner (24,24)
  const rays = [];
  for (let k = 0; k <= 6; k++) {
    const a = (k / 6) * Math.PI / 2;
    const r1 = 14, r2 = k % 2 ? 40 : 52;
    rays.push(`<line x1="${(r1 * Math.cos(a)).toFixed(2)}" y1="${(r1 * Math.sin(a)).toFixed(2)}" x2="${(r2 * Math.cos(a)).toFixed(2)}" y2="${(r2 * Math.sin(a)).toFixed(2)}"/>`);
  }
  return `
<g stroke="url(#foil)" fill="none" stroke-linecap="square">
  <path d="M0,0 m14,0 A14,14 0 0 1 0,14" stroke-width="1.6"/>
  <path d="M58,0 A58,58 0 0 1 0,58" stroke-width="0.9"/>
  <path d="M66,0 A66,66 0 0 1 0,66" stroke-width="0.5" opacity=".7"/>
  <g stroke-width="0.8">${rays.join('')}</g>
  <path d="M10,10 L10,96 M10,10 L96,10" stroke-width="1.2"/>
  <path d="M16,16 L16,78 M16,16 L78,16" stroke-width="0.6"/>
  <path d="M10,96 l0,10 M96,10 l10,0" stroke-width="0.6"/>
</g>
<path d="M0,-7 L7,0 L0,7 L-7,0 Z" transform="translate(0,0)" fill="url(#foil)"/>
<path d="M0,-3 L3,0 L0,3 L-3,0 Z" transform="translate(0,0)" fill="${BLACK}"/>
<path d="M96,10 m0,-4 l4,4 -4,4 -4,-4 Z M10,96 m0,-4 l4,4 -4,4 -4,-4 Z" fill="url(#foil)"/>`;
}

function frame() {
  const c = cornerOrnament();
  return `
<rect x="14" y="14" width="${W - 28}" height="${H - 28}" rx="3" fill="none" stroke="url(#foil)" stroke-width="2.4"/>
<rect x="24" y="24" width="${W - 48}" height="${H - 48}" fill="none" stroke="url(#foil)" stroke-width="0.9"/>
<g transform="translate(24,24)">${c}</g>
<g transform="translate(${W - 24},24) scale(-1,1)">${c}</g>
<g transform="translate(24,${H - 24}) scale(1,-1)">${c}</g>
<g transform="translate(${W - 24},${H - 24}) scale(-1,-1)">${c}</g>
<!-- side-centre jewels -->
<g fill="url(#foil)">
  <path d="M19,${H / 2 - 12} l6,12 -6,12 -6,-12 Z"/><path d="M${W - 19},${H / 2 - 12} l6,12 -6,12 -6,-12 Z"/>
</g>
<g stroke="url(#foilV)" stroke-width=".7">
  <line x1="34" y1="${H / 2 - 60}" x2="34" y2="${H / 2 + 60}"/><line x1="${W - 34}" y1="${H / 2 - 60}" x2="${W - 34}" y2="${H / 2 + 60}"/>
</g>`;
}

function titlePlaque(name) {
  const cx = W / 2, y0 = 46, y1 = 114, hw = 150, step = 14;
  const shape = (i) => {
    const t = y0 + i, b = y1 - i, w = hw - i, s = step;
    return `M${cx - w + s},${t} L${cx + w - s},${t} L${cx + w},${t + s} L${cx + w},${b - s} L${cx + w - s},${b} L${cx - w + s},${b} L${cx - w},${b - s} L${cx - w},${t + s} Z`;
  };
  const len = name.length;
  let fs_ = L.tSize;
  const est = n => n * fs_ * L.tWidth + (n - 1) * L.tSpacing;
  while (est(len) > 2 * hw - 40 && fs_ > 22) fs_ -= 1;
  const fit = est(len) > 2 * hw - 40 ? ` textLength="${2 * hw - 40}" lengthAdjust="spacingAndGlyphs"` : '';
  const midY = (y0 + y1) / 2;
  return `
<!-- wings -->
<g stroke="url(#foilH)" fill="none">
  <line x1="44" y1="${midY - 5}" x2="${cx - hw - 6}" y2="${midY - 5}" stroke-width=".8"/>
  <line x1="58" y1="${midY + 5}" x2="${cx - hw - 6}" y2="${midY + 5}" stroke-width=".8"/>
  <line x1="${cx + hw + 6}" y1="${midY - 5}" x2="${W - 44}" y2="${midY - 5}" stroke-width=".8"/>
  <line x1="${cx + hw + 6}" y1="${midY + 5}" x2="${W - 58}" y2="${midY + 5}" stroke-width=".8"/>
</g>
<path d="M${cx - hw - 6},${midY} l-6,-6 -6,6 6,6 Z M${cx + hw + 6},${midY} l6,-6 6,6 -6,6 Z" fill="url(#foil)"/>
<path d="${shape(0)}" fill="url(#plaque)" stroke="url(#foil)" stroke-width="2"/>
<path d="${shape(5)}" fill="none" stroke="url(#foil)" stroke-width=".7"/>
<path d="M${cx - 34},${y0} l34,-12 34,12" fill="none" stroke="url(#foil)" stroke-width="1.2"/>
<path d="M${cx},${y0 - 9} l5,5 -5,5 -5,-5 Z" fill="url(#foil)"/>
<path d="M${cx - 34},${y1} l34,12 34,-12" fill="none" stroke="url(#foil)" stroke-width="1.2"/>
<path d="M${cx},${y1 + 4} l5,5 -5,5 -5,-5 Z" fill="url(#foil)"/>
<text x="${cx}" y="${midY + fs_ * L.tBase}" text-anchor="middle" font-family="CardTitle" font-weight="700"
  font-size="${fs_}" letter-spacing="${L.tSpacing}" direction="${L.dir}" fill="#2a0408" opacity=".9" transform="translate(0,1.6)"${fit}>${name}</text>
<text x="${cx}" y="${midY + fs_ * L.tBase}" text-anchor="middle" font-family="CardTitle" font-weight="700"
  font-size="${fs_}" letter-spacing="${L.tSpacing}" direction="${L.dir}" fill="url(#foil)"${fit}>${name}</text>`;
}

function stage(symbol, seed) {
  const rays = [];
  for (let k = -9; k <= 9; k++) {
    const a = (k / 9) * 1.25;
    rays.push(`<line x1="250" y1="600" x2="${(250 + 520 * Math.sin(a)).toFixed(1)}" y2="${(600 - 520 * Math.cos(a)).toFixed(1)}"/>`);
  }
  return `
<g clip-path="url(#stageClip)">
  <rect x="0" y="0" width="${W}" height="${H}" fill="url(#stageBg)"/>
  <g stroke="${GOLD}" stroke-width=".7" opacity=".07">${rays.join('')}</g>
  <!-- spotlight cone -->
  <path d="M232,150 L268,150 L372,560 L128,560 Z" fill="url(#beam)" filter="url(#blur6)"/>
  <rect x="0" y="0" width="${W}" height="${H}" filter="url(#smokeBeam)" mask="url(#beamMask)" opacity=".55"/>
  <ellipse cx="250" cy="548" rx="132" ry="20" fill="url(#pool)"/>
  ${symbol}
  <!-- lens source -->
  <ellipse cx="250" cy="152" rx="24" ry="5" fill="#fff6dc" opacity=".9" filter="url(#blur2)"/>
  <!-- vignette -->
  <rect x="0" y="0" width="${W}" height="${H}" fill="url(#vig)"/>
</g>
<radialGradient id="vig" cx="250" cy="420" r="260" gradientUnits="userSpaceOnUse">
  <stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".75"/>
</radialGradient>
<path d="${ARCH(0)}" fill="none" stroke="url(#foil)" stroke-width="2.2"/>
<path d="${ARCH(7)}" fill="none" stroke="url(#foil)" stroke-width=".7"/>
<!-- keystone -->
<path d="M250,136 l10,10 -10,10 -10,-10 Z" fill="url(#foil)" stroke="${BLACK}" stroke-width="1"/>
<path d="M250,142 l4,4 -4,4 -4,-4 Z" fill="${BURGUNDY}"/>
<!-- stepped base -->
<path d="M56,566 L444,566 M50,572 L450,572" stroke="url(#foilH)" stroke-width="1.1"/>`;
}

function captionBanner(text) {
  const cx = W / 2, y = 594, h = 36, hw = 150, notch = 12;
  let fs_ = L.cSize;
  const est = n => n * fs_ * L.cWidth;
  while (est(text.length) > 2 * hw - 36 && fs_ > 11) fs_ -= 0.5;
  const fit = est(text.length) > 2 * hw - 36 ? ` textLength="${2 * hw - 36}" lengthAdjust="spacingAndGlyphs"` : '';
  const band = (i, l, r) => `M${l + i},${y + i} L${r - i},${y + i} L${r - i + notch},${y + h / 2} L${r - i},${y + h - i} L${l + i},${y + h - i} L${l + i - notch},${y + h / 2} Z`;
  // folded tails
  const tail = (s) => `<path d="M${cx + s * (hw - 4)},${y + 6} L${cx + s * (hw + 30)},${y + 6} L${cx + s * (hw + 20)},${y + h / 2 + 6} L${cx + s * (hw + 30)},${y + h + 6} L${cx + s * (hw - 4)},${y + h + 6} Z" fill="#6f5320" stroke="#3a2a0e" stroke-width=".6"/>`;
  return `
${tail(-1)}${tail(1)}
<path d="${band(0, cx - hw, cx + hw)}" fill="url(#foil)" stroke="#5a4316" stroke-width=".8"/>
<path d="${band(4, cx - hw, cx + hw)}" fill="none" stroke="#3a2a0e" stroke-width=".6" opacity=".7"/>
<text x="${cx}" y="${y + h / 2 + fs_ * L.cBase}" text-anchor="middle" direction="${L.dir}" font-family="CardCaption" font-style="italic"
  font-size="${fs_}" fill="#1c0407"${fit}>${text}</text>
<!-- base ornament -->
<g fill="url(#foil)">
  <path d="M${cx},648 l7,7 -7,7 -7,-7 Z"/>
  <path d="M${cx - 22},655 l3,3 -3,3 -3,-3 Z M${cx + 22},655 l3,3 -3,3 -3,-3 Z"/>
</g>
<g stroke="url(#foilH)" stroke-width=".8">
  <line x1="${cx - 120}" y1="655" x2="${cx - 30}" y2="655"/><line x1="${cx + 30}" y1="655" x2="${cx + 120}" y2="655"/>
  <line x1="${cx - 90}" y1="660" x2="${cx - 30}" y2="660"/><line x1="${cx + 30}" y1="660" x2="${cx + 90}" y2="660"/>
</g>`;
}

/* ------------------------------------------------------------------ */
/* Silhouettes                                                         */
/* ------------------------------------------------------------------ */
// Mirror a right-half path (drawn from the centre line outward, x >= 0)
// into a symmetric whole. Halves overlap by 0.6 to avoid a seam.
function sym(half, fill = 'url(#silh)') {
  return `<g fill="${fill}"><path d="${half}" transform="translate(-0.6,0)"/><path d="${half}" transform="scale(-1,1) translate(-0.6,0)"/></g>`;
}

// Man in fedora & trench coat, local origin = crown top centre, feet at y=302.
const FIGURE_HALF = `M0,0 C10,0 19,2 22,7 L24,22 C34,22 43,24 46,28 C40,32 30,32 18,31
  C18,40 17,48 13,55 L15,59 L29,45 L36,61 C48,63 57,67 61,76 C65,110 66,150 63,190
  C65,214 67,234 70,251 L24,254 L22,292 C30,294 35,298 33,303 L5,303 L5,262 L0,262 Z`;
const BODY_HALF = `M0,40 C9,40 15,44 16,52 C17,60 15,66 12,70 L14,74 C26,76 50,78 58,86
  C64,118 65,156 62,196 C64,218 66,236 69,252 L24,255 L22,292 C30,294 35,298 33,303 L5,303 L5,262 L0,262 Z`;

function mafiaSymbol() {
  const x = 250, y = 244, s = 0.98;
  return `
<ellipse cx="250" cy="548" rx="70" ry="7" fill="#000" opacity=".8" filter="url(#blur2)"/>
<g transform="translate(${x},${y}) scale(${s})" filter="url(#rim)">${sym(FIGURE_HALF)}</g>
<!-- hat band catching light -->
<path d="M${x - 22},${y + 17} L${x + 22},${y + 17} L${x + 23},${y + 21} L${x - 23},${y + 21} Z" fill="${BURGUNDY}" opacity=".85"/>
<!-- cigarette & ember -->
<line x1="${x + 6}" y1="${y + 50}" x2="${x + 20}" y2="${y + 47}" stroke="#d8cfbf" stroke-width="1.6"/>
<circle cx="${x + 21}" cy="${y + 47}" r="7" fill="url(#ember)"/>
<circle cx="${x + 21}" cy="${y + 47}" r="1.6" fill="#ffe7a8"/>
<g fill="none" stroke="#e9e1d1" stroke-linecap="round" filter="url(#blur2)" opacity=".5">
  <path d="M${x + 22},${y + 42} C${x + 30},${y + 26} ${x + 14},${y + 12} ${x + 26},${y - 6} S${x + 30},${y - 36} ${x + 18},${y - 58}" stroke-width="3"/>
  <path d="M${x + 24},${y + 40} C${x + 40},${y + 22} ${x + 30},${y} ${x + 44},${y - 16} S${x + 52},${y - 50} ${x + 40},${y - 70}" stroke-width="2" opacity=".6"/>
</g>`;
}

function detectiveSymbol() {
  const cx = 250, cy = 330, R = 78;
  // fingerprint: concentric broken ellipses
  const prints = [];
  for (let k = 0; k < 9; k++) {
    const rx = 8 + k * 6.2, ry = 11 + k * 7.4;
    const gap = 0.35 + (k % 3) * 0.25;
    const a0 = -Math.PI / 2 + gap, a1 = 1.5 * Math.PI - gap * 0.6;
    const p = a => `${(cx + rx * Math.cos(a)).toFixed(2)},${(cy + 6 + ry * Math.sin(a)).toFixed(2)}`;
    prints.push(`<path d="M${p(a0)} A${rx},${ry} 0 1 1 ${p(a1)}"/>`);
  }
  return `
<ellipse cx="250" cy="548" rx="44" ry="6" fill="#000" opacity=".8" filter="url(#blur2)"/>
<defs><clipPath id="lens"><circle cx="${cx}" cy="${cy}" r="${R - 9}"/></clipPath>
<radialGradient id="glass" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#3b1a1d"/><stop offset=".7" stop-color="#140809"/><stop offset="1" stop-color="#070404"/></radialGradient></defs>
<g filter="url(#rim)">
  <circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#silh)"/>
  <path d="M${cx - 13},${cy + R - 4} L${cx + 13},${cy + R - 4} L${cx + 11},${cy + R + 22} L${cx - 11},${cy + R + 22} Z" fill="url(#silh)"/>
  <path d="M${cx - 15},${cy + R + 22} L${cx + 15},${cy + R + 22} L${cx + 15},${cy + R + 30} L${cx - 15},${cy + R + 30} Z" fill="url(#silh)"/>
  <path d="M${cx - 12},${cy + R + 30} C${cx - 14},${cy + R + 80} ${cx - 15},${cy + R + 112} ${cx - 10},${cy + R + 128} C${cx - 6},${cy + R + 136} ${cx + 6},${cy + R + 136} ${cx + 10},${cy + R + 128} C${cx + 15},${cy + R + 112} ${cx + 14},${cy + R + 80} ${cx + 12},${cy + R + 30} Z" fill="url(#silh)"/>
</g>
<circle cx="${cx}" cy="${cy}" r="${R - 9}" fill="url(#glass)"/>
<g clip-path="url(#lens)">
  <g fill="none" stroke="${GOLD}" stroke-width="2.2" stroke-linecap="round" opacity=".85" filter="url(#glow)">${prints.join('')}</g>
  <path d="M${cx - 60},${cy - 70} L${cx - 20},${cy - 70} L${cx - 90},${cy + 40} L${cx - 110},${cy + 40} Z" fill="#fff" opacity=".07"/>
</g>
<circle cx="${cx}" cy="${cy}" r="${R - 9}" fill="none" stroke="url(#foil)" stroke-width="1.6"/>
<circle cx="${cx}" cy="${cy}" r="${R - 3}" fill="none" stroke="#000" stroke-width="1"/>
<path d="M${cx - 44},${cy - 48} A62,62 0 0 1 ${cx + 8},${cy - 64}" fill="none" stroke="#fff6dc" stroke-width="2.4" stroke-linecap="round" opacity=".8" filter="url(#blur2)"/>
<circle cx="${cx - 40}" cy="${cy - 44}" r="2.4" fill="#fffbe9"/>`;
}

function doctorSymbol() {
  // vintage doctor's bag with a burgundy cross, plus a syringe standing behind it
  const cx = 250, base = 546;
  const bagHalf = `M0,${base - 120} L88,${base - 120} C100,${base - 120} 106,${base - 112} 108,${base - 100}
    L118,${base - 14} C119,${base - 4} 112,${base} 102,${base} L0,${base} Z`;
  const frameHalf = `M0,${base - 132} L92,${base - 132} C100,${base - 132} 104,${base - 128} 104,${base - 122} L104,${base - 114} L0,${base - 114} Z`;
  const handleHalf = `M0,${base - 182} L30,${base - 182} C46,${base - 182} 54,${base - 170} 54,${base - 152} L54,${base - 132} L42,${base - 132}
    L42,${base - 150} C42,${base - 162} 38,${base - 168} 28,${base - 168} L0,${base - 168} Z`;
  return `
<ellipse cx="250" cy="548" rx="128" ry="8" fill="#000" opacity=".85" filter="url(#blur2)"/>
<!-- syringe -->
<g filter="url(#rim)" transform="translate(${cx},0)">
  <rect x="-4" y="${base - 330}" width="8" height="12" fill="url(#silh)"/>
  <rect x="-20" y="${base - 320}" width="40" height="6" fill="url(#silh)"/>
  <rect x="-2" y="${base - 314}" width="4" height="40" fill="url(#silh)"/>
  <rect x="-13" y="${base - 276}" width="26" height="92" rx="2" fill="url(#silh)"/>
  <rect x="-18" y="${base - 282}" width="36" height="6" fill="url(#silh)"/>
</g>
<rect x="${cx - 9}" y="${base - 240}" width="18" height="52" fill="${BURGUNDY}" opacity=".9"/>
<g stroke="${GOLD}" stroke-width=".8" opacity=".8">
  ${[0, 1, 2, 3, 4, 5].map(i => `<line x1="${cx - 13}" y1="${base - 266 + i * 12}" x2="${cx - 5}" y2="${base - 266 + i * 12}"/>`).join('')}
</g>
<g filter="url(#rim)">
  <g transform="translate(${cx},0)">${sym(handleHalf)}${sym(frameHalf)}${sym(bagHalf)}</g>
</g>
<!-- clasp -->
<rect x="${cx - 12}" y="${base - 126}" width="24" height="16" rx="2" fill="url(#foil)"/>
<rect x="${cx - 5}" y="${base - 122}" width="10" height="8" fill="${BLACK}"/>
<!-- frame highlight -->
<line x1="${cx - 100}" y1="${base - 131}" x2="${cx + 100}" y2="${base - 131}" stroke="${GOLD}" stroke-width=".8" opacity=".6"/>
<!-- cross emblem -->
<g transform="translate(${cx},${base - 58})">
  <path d="M-10,-32 L10,-32 L10,-10 L32,-10 L32,10 L10,10 L10,32 L-10,32 L-10,10 L-32,10 L-32,-10 L-10,-10 Z" fill="${BURGUNDY}" stroke="url(#foil)" stroke-width="2"/>
  <path d="M-5,-27 L5,-27 L5,-5 L27,-5 L27,5 L5,5 L5,27 L-5,27 L-5,5 L-27,5 L-27,-5 L-5,-5 Z" fill="none" stroke="#e6c77d" stroke-width=".6" opacity=".7"/>
</g>`;
}

function civilianSymbol() {
  // figure under an umbrella in the rain
  const x = 250, y = 244;
  const umbHalf = `M0,0 C40,0 84,22 100,62 C92,58 84,56 76,60 C66,54 56,54 48,60 C38,54 28,54 20,60
    C14,57 6,56 0,58 Z`;
  const rain = [];
  let r = 17;
  const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 70; i++) {
    const rx = 110 + rnd() * 280, ry = 160 + rnd() * 380, l = 10 + rnd() * 16;
    rain.push(`<line x1="${rx.toFixed(1)}" y1="${ry.toFixed(1)}" x2="${(rx - 2).toFixed(1)}" y2="${(ry + l).toFixed(1)}"/>`);
  }
  return `
<g stroke="#f3e6c4" stroke-width=".7" opacity=".35" mask="url(#beamMask)">${rain.join('')}</g>
<ellipse cx="250" cy="548" rx="70" ry="7" fill="#000" opacity=".8" filter="url(#blur2)"/>
<g transform="translate(${x},${y})" filter="url(#rim)">
  ${sym(BODY_HALF)}
  <rect x="-1.6" y="2" width="3.2" height="120" fill="url(#silh)"/>
  <g transform="translate(0,-4)">${sym(umbHalf)}</g>
  <path d="M-1.6,-4 L-1.6,-18 L1.6,-18 L1.6,-4 Z" fill="url(#silh)"/>
</g>
<!-- umbrella ribs catching light -->
<g fill="none" stroke="${GOLD}" stroke-width=".7" opacity=".55" transform="translate(${x},${y - 4})">
  <path d="M0,0 C-14,10 -18,30 -20,60 M0,0 C14,10 18,30 20,60 M0,0 C-30,6 -44,26 -48,60 M0,0 C30,6 44,26 48,60 M0,0 C-48,6 -70,28 -76,60 M0,0 C48,6 70,28 76,60"/>
</g>
<!-- splashes -->
<g fill="none" stroke="#f3e6c4" stroke-width=".6" opacity=".45">
  <path d="M170,546 q4,-6 8,0 M300,550 q4,-6 8,0 M206,552 q3,-5 6,0 M330,544 q3,-5 6,0 M150,552 q3,-4 6,0"/>
</g>`;
}

function templateSymbol() {
  return `<ellipse cx="250" cy="548" rx="60" ry="6" fill="#000" opacity=".6" filter="url(#blur2)"/>`;
}

/* ------------------------------------------------------------------ */
const ROLES = [
  { id: 'mafia',     symbol: mafiaSymbol,
    en: ['MAFIA', 'By night, the family decides.'],          ar: ['المافيا', 'في الليل… تقرّر العائلة'] },
  { id: 'detective', symbol: detectiveSymbol,
    en: ['DETECTIVE', 'Each night, uncover one truth.'],     ar: ['المحقّق', 'كلّ ليلة، اكشف حقيقةً واحدة'] },
  { id: 'doctor',    symbol: doctorSymbol,
    en: ['DOCTOR', 'Each night, save one soul.'],            ar: ['الطبيب', 'كلّ ليلة، أنقذ روحًا واحدة'] },
  { id: 'civilian',  symbol: civilianSymbol,
    en: ['CIVILIAN', 'Find the guilty. Survive the night.'], ar: ['المواطن', 'اكشف المذنبين… وانجُ من الليل'] },
  { id: 'template',  symbol: templateSymbol,
    en: ['[ROLE NAME]', '[ROLE TEXT]'],                       ar: ['[اسم الدور]', '[نص الدور]'] },
];

function card(role, i) {
  const seed = 11 + i * 13;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" lang="${L === LANGS.ar ? 'ar' : 'en'}">
<defs>${defs(seed)}</defs>
<rect width="${W}" height="${H}" rx="18" fill="url(#cardBg)"/>
<rect width="${W}" height="${H}" rx="18" filter="url(#smokeCard)" opacity=".55"/>
${stage(role.symbol(), seed)}
${frame()}
${titlePlaque(role.name)}
${captionBanner(role.caption)}
<rect width="${W}" height="${H}" rx="18" filter="url(#grain)" style="mix-blend-mode:overlay"/>
</svg>`;
}

for (const lang of Object.keys(LANGS)) {
  L = LANGS[lang];
  const outDir = path.join(__dirname, 'out', lang, 'svg');
  fs.mkdirSync(outDir, { recursive: true });
  ROLES.forEach((r, i) => {
    const [name, caption] = r[lang];
    fs.writeFileSync(path.join(outDir, `${r.id}.svg`), card({ ...r, name, caption }, i));
    console.log('wrote', `out/${lang}/svg/${r.id}.svg`);
  });
}
module.exports = { ROLES, LANGS };
