// The profile's look, shared by build-svgs.mjs and build-live.mjs: RETRO NEO-BRUTALISM:
//  - a terracotta ground, cream paper faces, 2 - 3 px ink rims and 100 % solid ink offset shadows (never soft);
//  - Anton (condensed display, uppercase), Inter 700 / 800 (body), JetBrains Mono 700 (labels, numbers);
//  - square corners, tape labels tilted -1.5 to +1.2 degrees, filmstrip sprockets, folder tabs, a Swiss grid of cells;
//  - every card sits ON the terracotta ground, so its ink shadow reads on GitHub's light and dark theme alike.
// The three fonts are embedded (OFL, tools/fonts) so the pictures look the same on every machine; GitHub's image CSP
// allows inline styles and data: fonts. Anton and mono text carry textLength, so even a fallback font keeps the layout.

import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const FONTS = join(dirname(fileURLToPath(import.meta.url)), 'fonts');
const b64 = (f) => readFileSync(join(FONTS, f)).toString('base64');
const ANTON_ADV = JSON.parse(readFileSync(join(FONTS, 'anton-advances.json'), 'utf8'));
const FACE = {
  a: `@font-face{font-family:Anton;src:url(data:font/woff;base64,${b64('anton.woff')}) format('woff')}`,
  i: `@font-face{font-family:Inter;font-weight:651 900;src:url(data:font/woff2;base64,${b64('inter-700.woff2')}) format('woff2')}`,
  m: `@font-face{font-family:'JetBrains Mono';font-weight:700;src:url(data:font/woff2;base64,${b64('jbmono-700.woff2')}) format('woff2')}`,
};

/** American retro: a near-black board, warm beige paper, brick red, field green (and one darker step of each) */
export const C = {
  bg: '#23211F', // the board every picture sits on
  ink: '#141311',
  deep: '#0A0908', // hard shadows on the board
  cream: '#DCC9A9', // beige paper
  paper: '#E9DCC4',
  mus: '#B83A2D', // brick red: the accent block
  pink: '#C9B38E', // darker beige
  sage: '#4E6851', // field green
  red: '#B83A2D',
  red2: '#8E2C22',
  green2: '#35483A',
};

/** the text colour that reads on a fill: beige on the dark / saturated ones, ink on the light ones */
export function on(fill) {
  const m = /^#([0-9a-f]{6})$/i.exec(fill ?? '');
  if (!m) return C.ink;
  const v = parseInt(m[1], 16);
  const lum = (0.299 * (v >> 16) + 0.587 * ((v >> 8) & 255) + 0.114 * (v & 255)) / 255;
  return lum < 0.55 ? C.cream : C.ink;
}

/** the least space between a panel's inner edge and anything inside it */
export const PAD = 26;

/** build guard: stop the build when content comes closer than PAD to the inner edge of its panel */
export function inside(what, contentBottom, innerBottom, pad = PAD) {
  if (contentBottom > innerBottom - pad + 0.5)
    throw new Error(`${what}: ${Math.round(innerBottom - contentBottom)} px under the content, needs ${pad} - make its panel grow`);
}

/** two stacked parts never touch: at least `min` px of ground between them (owner: "why stick together") */
export function apart(what, upperBottom, lowerTop, min = 14) {
  if (lowerTop - upperBottom < min - 0.5)
    throw new Error(`${what}: only ${Math.round(lowerTop - upperBottom)} px between them, needs ${min}`);
}

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** width in px: Anton is exact (its own advance table), mono is exact (0.6 em + spacing), Inter is a safe estimate */
export function measure(s, size, kind, ls = 0) {
  s = String(s);
  if (kind === 'a') return [...s].reduce((n, ch) => n + (ANTON_ADV[ch] ?? 0.5) * size, 0) + ls * s.length;
  if (kind === 'm') return s.length * (0.6 * size + ls);
  let w = 0;
  for (const ch of s) {
    if (/[A-Z]/.test(ch)) w += /[MW]/.test(ch) ? 0.9 : /[IJ]/.test(ch) ? 0.32 : 0.7;
    else if (/[a-z]/.test(ch)) w += /[mw]/.test(ch) ? 0.88 : /[ijlft]/.test(ch) ? 0.36 : 0.6;
    else if (/[0-9]/.test(ch)) w += 0.64;
    else if (ch === ' ') w += 0.28;
    else if (/[.,:;'|!()]/.test(ch)) w += 0.32;
    else w += 0.62;
  }
  return w * size + ls * s.length;
}

/** words into lines no wider than `max` */
export function wrap(s, size, kind, max, ls = 0) {
  const out = [];
  let cur = '';
  for (const w of String(s).split(' ')) {
    const t = cur ? `${cur} ${w}` : w;
    if (cur && measure(t, size, kind, ls) > max) {
      out.push(cur);
      cur = w;
    } else cur = t;
  }
  if (cur) out.push(cur);
  return out;
}

/**
 * one line of text. kind: 'a' Anton (uppercased), 'm' mono (uppercased), 'i' Inter.
 * Anton / mono are given their measured width (exact with the embedded font, and a fallback font is fitted to it);
 * Inter is only pressed when it would run past `fit`.
 */
export function T(s, { x, y, size, kind = 'i', fill = C.ink, anchor, ls = 0, weight, fit, cls = '', style = '', upper = true }) {
  let str = String(s);
  if ((kind === 'a' || kind === 'm') && upper) str = str.toUpperCase();
  const w = measure(str, size, kind, ls);
  let tl = '';
  if (kind === 'a') tl = ` textLength="${Math.min(w, fit ?? w).toFixed(1)}" lengthAdjust="spacingAndGlyphs"`;
  else if (kind === 'm') tl = ` textLength="${Math.min(w, fit ?? w).toFixed(1)}" lengthAdjust="${fit && w > fit ? 'spacingAndGlyphs' : 'spacing'}"`;
  else if (fit && w > fit) tl = ` textLength="${fit}" lengthAdjust="spacingAndGlyphs"`;
  const wt = weight ?? (kind === 'a' ? 400 : kind === 'm' ? 700 : 800);
  return `<text class="${kind}${cls ? ` ${cls}` : ''}" x="${r(x)}" y="${r(y)}" font-size="${size}" font-weight="${wt}" fill="${fill}"${
    anchor ? ` text-anchor="${anchor}"` : ''
  }${ls ? ` letter-spacing="${ls}"` : ''}${style ? ` style="${style}"` : ''}${tl}>${esc(str)}</text>`;
}

export const r = (n) => Math.round(n * 10) / 10;

/** a paper face with an ink rim and a SOLID ink shadow (offset `sh`) */
export function card(x, y, w, h, { fill = C.cream, sh = 6, stroke = 3, shadow = C.deep, rim = C.ink, rx = 16 } = {}) {
  const half = stroke / 2;
  return (
    (sh ? `<rect x="${r(x + sh)}" y="${r(y + sh)}" width="${r(w)}" height="${r(h)}" rx="${rx}" fill="${shadow}"/>` : '') +
    `<rect x="${r(x + half)}" y="${r(y + half)}" width="${r(w - stroke)}" height="${r(h - stroke)}" rx="${Math.max(0, rx - half)}" fill="${fill}" stroke="${rim}" stroke-width="${stroke}"/>`
  );
}

/** tilted tape label: a coloured slip, 2 px ink, a strip of translucent tape across its top */
export function tape(label, { x, y, size = 12, fill = C.mus, ink, rot = -1.5, kind = 'm', ls, pad = 10, h, tapeStrip = true, cls = '', style = '' }) {
  ink = ink ?? on(fill);
  const L = ls ?? (kind === 'm' ? size * 0.08 : 0.3);
  const tw = measure(kind === 'a' || kind === 'm' ? String(label).toUpperCase() : label, size, kind, L);
  const w = tw + pad * 2;
  const hh = h ?? Math.round(size * (kind === 'a' ? 1.7 : 2.2));
  const cx = x + w / 2;
  const cy = y + hh / 2;
  const base = kind === 'a' ? y + hh / 2 + size * 0.36 : y + hh / 2 + size * 0.36;
  let g = `<g class="${cls}" style="transform-origin:${r(cx)}px ${r(cy)}px;${style}"><g transform="rotate(${rot} ${r(cx)} ${r(cy)})">`;
  g += `<rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${hh}" rx="4" fill="${fill}" stroke="${C.ink}" stroke-width="2"/>`;
  g += T(label, { x: x + pad, y: base, size, kind, fill: ink, ls: L });
  if (tapeStrip) g += `<rect x="${r(cx - 22)}" y="${r(y - 8)}" width="44" height="13" fill="${C.cream}" fill-opacity=".85" stroke="#000" stroke-opacity=".14" transform="rotate(3 ${r(cx)} ${r(y - 2)})"/>`;
  g += `</g></g>`;
  return { w, h: hh, svg: g };
}

/** a square key / chip in mono caps with a 2 px rim (no tilt) */
export function chip(label, { x, y, size = 11.5, fill = 'none', ink, rim = C.ink, pad = 8, h, sh = 0, cls = '', style = '' }) {
  ink = ink ?? on(fill);
  const L = size * 0.04;
  const w = measure(String(label).toUpperCase(), size, 'm', L) + pad * 2;
  const hh = h ?? Math.round(size * 2.15);
  let g = `<g class="${cls}" style="${style}">`;
  if (sh) g += `<rect x="${r(x + sh)}" y="${r(y + sh)}" width="${r(w)}" height="${hh}" rx="5" fill="${C.deep}"/>`;
  g += `<rect x="${r(x + 1)}" y="${r(y + 1)}" width="${r(w - 2)}" height="${hh - 2}" rx="4" fill="${fill}" stroke="${rim}" stroke-width="2"/>`;
  g += T(label, { x: x + pad, y: y + hh / 2 + size * 0.37, size, kind: 'm', fill: ink, ls: L });
  return { w, h: hh, svg: g + '</g>' };
}

/** display type with a hard ink extrusion (a second copy, offset down-right) */
export function extruded(s, { x, y, size, fill = C.cream, shade = C.mus, depth = 5, ls = 0, anchor, cls = '', style = '', fit }) {
  return (
    `<g class="${cls}" style="${style}">` +
    T(s, { x: x + depth, y: y + depth, size, kind: 'a', fill: shade, ls, anchor, fit }) +
    T(s, { x, y, size, kind: 'a', fill, ls, anchor, fit }) +
    `</g>`
  );
}

/** a band of 35 mm film: ink, cream sprocket holes along the top and bottom edges (`band` px each) */
export function film(x, y, w, h, id, band = 16) {
  const hole = Math.round(band * 0.5);
  const hy = (band - hole) / 2;
  return (
    `<defs><pattern id="${id}" x="${x}" y="0" width="36" height="4000" patternUnits="userSpaceOnUse"><rect x="11" y="0" width="14" height="4000" fill="${C.cream}"/></pattern></defs>` +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${C.ink}"/>` +
    `<rect x="${x}" y="${y}" width="${w}" height="${band}" fill="${C.deep}"/><rect x="${x}" y="${y + hy}" width="${w}" height="${hole}" fill="url(#${id})"/>` +
    `<rect x="${x}" y="${y + h - band}" width="${w}" height="${band}" fill="${C.deep}"/><rect x="${x}" y="${y + h - band + hy}" width="${w}" height="${hole}" fill="url(#${id})"/>`
  );
}

const BASE_CSS = `
.a{font-family:Anton,Impact,'Arial Narrow Bold','Helvetica Neue',sans-serif}
.i{font-family:Inter,'Segoe UI',Roboto,Helvetica,Arial,sans-serif}
.m{font-family:'JetBrains Mono',Consolas,'SFMono-Regular',Menlo,monospace}
.rise{opacity:0;animation:rise .7s cubic-bezier(.16,1,.3,1) forwards}
.drop{opacity:0;animation:drop .6s cubic-bezier(.2,1.4,.4,1) forwards}
.wipe{animation:wipe .8s cubic-bezier(.16,1,.3,1) both}
.slide{opacity:0;animation:slide .7s cubic-bezier(.16,1,.3,1) forwards}
@keyframes rise{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}
@keyframes drop{from{opacity:0;transform:translateY(-26px) rotate(-6deg)}to{opacity:1;transform:none}}
@keyframes wipe{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
@keyframes slide{from{opacity:0;transform:translateX(-40px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion: reduce){*{animation:none!important;opacity:1!important;clip-path:none!important}.mv{transform:none!important}}`;

/** the finished file: only the fonts the picture uses are embedded */
export function svg(w, h, label, body, css = '') {
  const faces = ['a', 'i', 'm'].filter((k) => body.includes(`class="${k}`)).map((k) => FACE[k]).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label)}">
<title>${esc(label)}</title>
<style>${faces}${BASE_CSS}${css}</style>
${body}
</svg>
`;
}

/** the terracotta ground every picture sits on (a hairline ink rim frames it on GitHub's light theme) */
export const ground = (w, h) => `<rect x="0" y="0" width="${w}" height="${h}" fill="${C.bg}"/>`;

/** every ./assets/*.svg link in README.md carries ?v=<hash of the file>: a changed picture gets a new address, so no
 *  browser or cache keeps showing the old one */
export function stampReadme() {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..');
  const file = join(root, 'README.md');
  const before = readFileSync(file, 'utf8');
  const after = before.replace(/(\.\/assets\/[\w-]+\.svg)(\?v=[0-9a-f]+)?/g, (_, path) => {
    const hash = createHash('sha1').update(readFileSync(join(root, path))).digest('hex').slice(0, 8);
    return `${path}?v=${hash}`;
  });
  if (after !== before) writeFileSync(file, after, 'utf8');
}
