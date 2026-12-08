// Draws every picture of the profile README as hand-coded, animated SVG (vector: sharp at any zoom; motion is CSS
// inside the SVG, which GitHub keeps in <img>; no script, no external file). The look:
// retro neo-brutalism on a terracotta ground (see tools/style.mjs).
// Run:  node tools/build-svgs.mjs        (writes assets/*.svg from tools/profile-data.mjs)

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONTACT, EXPERIENCE, HONOURS, PERSON, PROJECTS, SIG, STACK, TICKER } from './profile-data.mjs';
import { C, PAD, T, apart, card, chip, esc, extruded, film, ground, inside, stampReadme, measure, on, r, svg, tape, wrap } from './style.mjs';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');
mkdirSync(OUT, { recursive: true });
const files = {};
const put = (name, content) => (files[name] = content);
const sigFill = (s) => (s ? SIG[s].fill : C.cream);
const sigInk = (s) => (s ? (SIG[s].ink ?? C.ink) : C.ink);
const pad2 = (n) => String(n).padStart(2, '0');
const podiums = PERSON.figures.find((f) => f.label.startsWith('PODIUMS')).value;

/** a press loop: the face sinks onto its ink shadow for a beat, every `period` seconds */
/** pictures stacked into one file (no seam between them on GitHub): each part = { b, h } */
const join2 = (...parts) => {
  let y = 0;
  let b = '';
  for (const p of parts) {
    b += y ? `<g transform="translate(0 ${y})">${p.b}</g>` : p.b;
    y += p.h;
  }
  // one ground under the parts: no hairline where two of them meet
  return { b: ground(840, y) + b.replace(new RegExp(`<rect x="0" y="0" width="840" height="[\\d.]+" fill="${C.bg}"/>`, 'g'), ''), h: y };
};
const HEAD = {};

const pressCss = (sh, period = 4) => `
.press{animation:press ${period}s steps(1,end) infinite}
@keyframes press{0%,86%{transform:none}88%,93%{transform:translate(${sh}px,${sh}px)}95%{transform:none}}`;

// ------------------------------------------------------------------ section heads: number, tape, poster title
const HEADS = [
  ['projects', '01', 'PROJECTS', `PROJECTS // ${pad2(PROJECTS.length)} BUILT`],
  ['stack', '02', 'STACK', `STACK // ${pad2(STACK.length)} FIELDS`],
  ['experience', '03', 'EXPERIENCE', `EXPERIENCE // ${pad2(EXPERIENCE.length)} ROLES`],
  ['honours', '04', 'HONOURS', `HONOURS // ${podiums} PODIUMS IN 2026`],
  ['contact', '05', 'CONTACT', `CONTACT // ${PERSON.open}`],
];
for (const [id, n, title, meta] of HEADS) {
  const w = 840;
  const h = 150;
  let b = ground(w, h);
  const nw = measure(n, 92, 'a') + 30;
  b += `<g class="drop"><rect x="26" y="24" width="${r(nw)}" height="118" rx="22" fill="${C.deep}"/><rect x="20" y="18" width="${r(nw)}" height="118" rx="22" fill="${C.cream}"/>`;
  b += T(n, { x: 20 + nw / 2, y: 118, size: 92, kind: 'a', fill: C.ink, anchor: 'middle' }) + `</g>`;
  const nx = 20 + nw + 24;
  b += tape(meta, { x: nx, y: 22, size: 12, fill: C.mus, rot: -1.5, cls: 'drop', style: 'animation-delay:.25s' }).svg;
  const size = Math.min(92, (818 - nx) / measure(title, 1, 'a'));
  b += `<g class="wipe" style="animation-delay:.1s">${extruded(title, { x: nx, y: 132, size, depth: 6 })}</g>`;
  b += T(`SECTION ${n} / ${pad2(HEADS.length)}`, { x: 818, y: 30, size: 11, kind: 'm', fill: C.cream, ls: 1.2, anchor: 'end' });
  HEAD[id] = { b, h, label: `${n} ${title}: ${meta.split(' // ')[1]}.` };
  if (id === 'projects' || id === 'contact') put(`head-${id}.svg`, svg(w, h, HEAD[id].label, b));
}

// ------------------------------------------------------------------ hero: the profile file (+ NOW under it)
let HERO;
{
  const w = 840;
  const cx = 18;
  const cy = 42;
  const cw = 798;
  // the film strip and THE RECORD are their own panels inside the card: PAD from its rims, 15 px of ground between them (owner:
  // "why stick together"); the card grows to hold them
  const fy = 340;
  const fh = 50;
  const ry = fy + fh + 20;
  const rh = 64;
  const ch = ry + rh + 5 + PAD + 3 - cy;
  const h = cy + ch + 28;
  let b = ground(w, h);
  b += T('HOWARD WOON // PROFILE FILE', { x: 22, y: 27, size: 11, kind: 'm', fill: C.cream, ls: 1.2 });
  b += T('PORTFOLIO ON REQUEST · DM ME ↗', { x: 818, y: 27, size: 11, kind: 'm', fill: C.cream, ls: 1.2, anchor: 'end' });
  b += `<g class="rise">${card(cx, cy, cw, ch, { sh: 8 })}</g>`;

  // ID tapes
  const roles = PERSON.roles.split(' · ');
  const fills = [C.mus, C.sage];
  let tx = 48;
  roles.forEach((role, i) => {
    const t = tape(role, { x: tx, y: 70, size: 12.5, fill: fills[i % 2], rot: i % 2 ? 1.2 : -1.5, cls: 'drop', style: `animation-delay:${(0.35 + i * 0.12).toFixed(2)}s` });
    b += t.svg;
    tx += t.w + 16;
  });

  // seal: OPEN TO 2027 INTERNSHIPS, turning
  const sx = 738;
  const sy = 124;
  const year = PERSON.open.match(/\d{4}/)?.[0] ?? '';
  const ring = `${PERSON.open} ★ ${PERSON.open} ★ `;
  b += `<g class="drop" style="animation-delay:.5s"><circle cx="${sx + 4}" cy="${sy + 4}" r="56" fill="${C.ink}"/><circle cx="${sx}" cy="${sy}" r="56" fill="${C.mus}" stroke="${C.ink}" stroke-width="3"/>`;
  b += `<circle cx="${sx}" cy="${sy}" r="31" fill="${C.cream}" stroke="${C.ink}" stroke-width="2.5"/>`;
  b += `<defs><path id="seal" d="M ${sx} ${sy} m -43 0 a 43 43 0 1 1 86 0 a 43 43 0 1 1 -86 0"/></defs>`;
  b += `<g class="spin mv" style="transform-origin:${sx}px ${sy}px"><text class="m" font-size="9.6" font-weight="700" fill="${C.cream}" letter-spacing="1"><textPath href="#seal" textLength="${r(2 * Math.PI * 43 - 2)}" lengthAdjust="spacing">${esc(ring)}</textPath></text></g>`;
  b += T(year, { x: sx, y: sy + 9, size: 26, kind: 'a', fill: C.mus, anchor: 'middle' });
  b += `</g>`;

  // the name: Anton letters rise out of a slot, one by one, terracotta on cream with a hard ink extrusion
  const name = PERSON.name;
  const size = Math.min(128, 610 / measure(name, 1, 'a'));
  const base = 214;
  b += `<defs><clipPath id="slot"><rect x="40" y="${r(base - size)}" width="680" height="${r(size + 8)}"/></clipPath></defs><g clip-path="url(#slot)">`;
  let lx = 46;
  [...name].forEach((ch, i) => {
    const adv = measure(ch, size, 'a');
    if (ch !== ' ')
      b += `<g class="up" style="animation-delay:${(0.15 + i * 0.05).toFixed(2)}s">${T(ch, { x: lx + 5, y: base + 5, size, kind: 'a', fill: C.ink })}${T(ch, { x: lx, y: base, size, kind: 'a', fill: C.mus })}</g>`;
    lx += adv;
  });
  b += `</g>`;

  // claim, school
  wrap(PERSON.claim, 19, 'i', 600).forEach((line, i) => {
    b += `<g class="rise" style="animation-delay:${(0.7 + i * 0.08).toFixed(2)}s">${T(line, { x: 48, y: 252 + i * 26, size: 19, kind: 'i', fill: C.ink })}</g>`;
  });
  b += tape(PERSON.school, { x: 48, y: 300, size: 11.5, fill: C.pink, rot: -0.8, cls: 'drop', style: 'animation-delay:.95s' }).svg;

  // a strip of film: the achievements run through it
  const fx = cx + PAD;
  const fw = cw - 2 * PAD;
  b += `<rect x="${fx + 5}" y="${fy + 5}" width="${fw}" height="${fh}" fill="${C.deep}"/>`;
  b += film(fx, fy, fw, fh, 'sp', 12);
  const tick = TICKER.join('  ★  ') + '  ★  ';
  const tw = measure(tick, 13, 'm', 1);
  b += `<defs><clipPath id="tk"><rect x="${fx}" y="${fy}" width="${fw}" height="${fh}"/></clipPath></defs><g clip-path="url(#tk)"><g class="tick mv">`;
  for (let k = 0; k < 3; k++) b += T(tick, { x: fx + 12 + k * tw, y: fy + fh / 2 + 4.6, size: 13, kind: 'm', fill: C.cream, ls: 1 });
  b += `</g></g>`;

  // the record: four figures on an ink plate of its own
  apart('hero: film strip / THE RECORD', fy + fh + 5, ry);
  inside('hero: THE RECORD', ry + rh + 5, cy + ch - 3);
  b += card(fx, ry, fw, rh, { fill: C.ink, sh: 5, rx: 10, rim: C.ink });
  b += `<defs><clipPath id="rec"><rect x="${fx + 1.5}" y="${ry + 1.5}" width="${fw - 3}" height="${rh - 3}" rx="8.5"/></clipPath></defs>`;
  b += `<rect x="${fx}" y="${ry}" width="120" height="${rh}" fill="${C.mus}" clip-path="url(#rec)"/><rect x="${fx + 120}" y="${ry}" width="3" height="${rh}" fill="${C.ink}"/>`;
  b += T('THE', { x: fx + 18, y: ry + 28, size: 18, kind: 'a', fill: C.cream });
  b += T('RECORD', { x: fx + 18, y: ry + 49, size: 18, kind: 'a', fill: C.cream });
  const cw4 = (fw - 123) / 4;
  PERSON.figures.forEach((f, i) => {
    const x = fx + 123 + i * cw4;
    if (i) b += `<rect x="${r(x)}" y="${ry + 12}" width="2" height="${rh - 24}" fill="${C.cream}" fill-opacity=".18"/>`;
    b += `<g class="rise" style="animation-delay:${(1.05 + i * 0.1).toFixed(2)}s">`;
    b += T(f.value, { x: x + 18, y: ry + 33, size: 26, kind: 'a', fill: C.cream });
    b += T(f.label, { x: x + 18, y: ry + 50, size: 10.5, kind: 'm', fill: C.pink, ls: 0.6, fit: cw4 - 30 });
    b += `</g>`;
  });

  const css = `
.up{animation:up .75s cubic-bezier(.16,1,.3,1) both}
@keyframes up{from{transform:translateY(${Math.round(size)}px)}to{transform:none}}
.spin{animation:spin 18s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.tick{animation:tick ${Math.round(tw / 38)}s linear infinite}
@keyframes tick{to{transform:translateX(-${r(tw)}px)}}`;
  const label = `${name}: ${PERSON.roles}. ${PERSON.claim} ${PERSON.school}. ${PERSON.open}. ${PERSON.figures.map((f) => `${f.value} ${f.label}`).join(', ')}.`;
  HERO = { b, h: h - 14, label, css };
}

// ------------------------------------------------------------------ now
{
  const w = 840;
  const h = 84;
  let b = ground(w, h);
  b += `<g class="rise">${card(18, 12, 798, 56, { sh: 6 })}`;
  b += `<rect x="21" y="15" width="112" height="50" fill="${C.mus}"/><rect x="133" y="15" width="3" height="50" fill="${C.ink}"/>`;
  b += `<circle class="pulse" cx="44" cy="40" r="7" fill="${C.cream}" stroke="${C.ink}" stroke-width="2.5" style="transform-origin:44px 40px"/>`;
  b += T('NOW', { x: 60, y: 52, size: 30, kind: 'a', fill: C.cream });
  b += T(PERSON.now, { x: 154, y: 47, size: 17.5, kind: 'i', fit: 640 });
  b += `</g>`;
  const css = `.pulse{animation:pulse 1.4s steps(2,jump-none) infinite}@keyframes pulse{50%{transform:scale(.55)}}`;
  const all = join2(HERO, { b, h });
  put('hero.svg', svg(w, all.h, `${HERO.label} Now: ${PERSON.now}.`, all.b, HERO.css + css));
}

// ------------------------------------------------------------------ one folder per project
const KEY = { REQUEST: 'ON REQUEST ↗', LIVE: 'LIVE DEMO ↗', REPO: 'SOURCE ↗' };
PROJECTS.forEach((p, idx) => {
  const w = 420;
  const h = 372;
  const [bg, fg] = p.c;
  const x0 = 16;
  const y0 = 40;
  const bw = 386;
  const bh = 314;
  let b = ground(w, h);
  b += `<g class="rise">`;
  // folder: tab + body, both on solid ink shadows
  const tab = (dx) => `M${x0 + 1.5 + dx} ${y0 + 2 + dx} V${14 + dx} H${x0 + 150 + dx} L${x0 + 170 + dx} ${y0 + 2 + dx} Z`;
  b += `<path d="${tab(6)}" fill="${C.deep}"/><rect x="${x0 + 6}" y="${y0 + 6}" width="${bw}" height="${bh}" rx="14" fill="${C.deep}"/>`;
  b += `<path d="${tab(0)}" fill="${bg}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="miter"/>`;
  b += `<rect x="${x0 + 1.5}" y="${y0 + 1.5}" width="${bw - 3}" height="${bh - 3}" rx="12" fill="${bg}" stroke="${C.ink}" stroke-width="3"/>`;
  b += T(`FILE ${p.n} / ${pad2(PROJECTS.length)}`, { x: x0 + 14, y: 32, size: 11, kind: 'm', fill: fg, ls: 1 });

  const ix = x0 + 20;
  let y = y0 + 20;
  // number key + signal tape
  b += `<rect x="${ix + 3}" y="${y + 3}" width="40" height="40" fill="${C.ink}" fill-opacity=".55"/><rect x="${ix + 1.5}" y="${y + 1.5}" width="37" height="37" fill="${fg}" stroke="${C.ink}" stroke-width="3"/>`;
  b += T(p.n, { x: ix + 20, y: y + 29, size: 22, kind: 'a', fill: bg, anchor: 'middle' });
  const sig = SIG[p.sig];
  const st = tape(sig.label, { x: 0, y: 0, size: 11, fill: sig.fill, ink: sig.ink ?? C.ink, rot: 0, tapeStrip: false });
  b += tape(sig.label, { x: x0 + bw - 22 - st.w, y: y + 8, size: 11, fill: sig.fill, ink: sig.ink ?? C.ink, rot: 1.2, cls: 'drop', style: 'animation-delay:.45s' }).svg;
  y += 56;

  // title on a tilted label
  let ts = 34;
  while (measure(p.t, ts, 'a') > bw - 70) ts -= 1;
  const tw = measure(p.t, ts, 'a') + 18;
  const th = ts * 1.22;
  const tcx = ix + tw / 2;
  const tcy = y + th / 2;
  b += `<g class="stamp" style="transform-origin:${r(tcx)}px ${r(tcy)}px;animation-delay:.3s"><g transform="rotate(-1.2 ${r(tcx)} ${r(tcy)})">`;
  b += `<rect x="${ix + 3}" y="${y + 3}" width="${r(tw)}" height="${r(th)}" fill="${C.ink}"/><rect x="${ix}" y="${y}" width="${r(tw)}" height="${r(th)}" fill="${fg}"/>`;
  b += T(p.t, { x: ix + 9, y: y + th / 2 + ts * 0.37, size: ts, kind: 'a', fill: bg });
  b += `</g></g>`;
  y += th + 24;

  // subtitle, result, role
  const sub = wrap(p.s, 15, 'i', bw - 44).slice(0, 2);
  sub.forEach((line, i) => (b += T(line, { x: ix, y: y + i * 20, size: 15, kind: 'i', fill: fg, fit: bw - 44 })));
  y += sub.length * 20 + 8;
  b += `<rect x="${ix}" y="${y}" width="${bw - 40}" height="2" fill="${fg}" fill-opacity=".35"/>`;
  y += 20;
  b += T('RESULT', { x: ix, y, size: 10, kind: 'm', fill: fg, ls: 1 });
  const res = wrap(p.b, 12.5, 'i', bw - 112).slice(0, 2);
  res.forEach((line, i) => (b += T(line, { x: ix + 66, y: y + i * 17, size: 12.5, kind: 'i', fill: fg, fit: bw - 112 })));
  y += Math.max(1, res.length) * 17 + 4;
  b += T('ROLE', { x: ix, y, size: 10, kind: 'm', fill: fg, ls: 1 });
  b += T(p.r, { x: ix + 66, y, size: 12.5, kind: 'i', fill: fg, fit: bw - 112 });
  inside(`project-${p.n}.svg text above the tags`, y + 4, y0 + bh - 46 + PAD - 8, 8);
  inside(`project-${p.n}.svg tags`, y0 + bh - 46 + 30, y0 + bh - 3, 12);

  // tags + the key
  const by = y0 + bh - 46;
  const kl = KEY[p.key];
  const kw = measure(kl, 12, 'm', 0.5) + 22;
  const kx = x0 + bw - 20 - kw;
  let cx = ix;
  for (const t of p.tags) {
    const c = chip(t, { x: cx, y: by + 3, size: 10.5, fill: 'none', ink: fg, rim: fg, pad: 6 });
    if (cx + c.w > kx - 10) break;
    b += c.svg;
    cx += c.w + 6;
  }
  b += `<rect x="${r(kx + 4)}" y="${by + 4}" width="${r(kw)}" height="30" fill="${C.ink}"/>`;
  b += `<g class="press" style="animation-delay:${(idx * 0.55).toFixed(2)}s"><rect x="${r(kx + 1.5)}" y="${by + 1.5}" width="${r(kw - 3)}" height="27" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/>`;
  b += T(kl, { x: kx + 11, y: by + 19.5, size: 12, kind: 'm', ls: 0.5 });
  b += `</g></g>`;

  const css = `
.stamp{animation:stamp .5s cubic-bezier(.2,1.5,.4,1) both}
@keyframes stamp{from{transform:scale(1.35) rotate(4deg);opacity:0}to{transform:none;opacity:1}}${pressCss(4, 5)}`;
  put(`project-${p.n}.svg`, svg(w, h, `Project ${p.n}, ${p.t}: ${p.s} ${p.b}. ${p.r}.`, b, css));
});

// ------------------------------------------------------------------ the index: every project, one coloured row each
{
  const w = 420;
  const h = 372;
  let b = ground(w, h);
  b += `<g class="rise">${card(16, 14, 386, 340, { fill: C.ink, sh: 6, rim: C.cream })}`;
  b += T('INDEX', { x: 36, y: 70, size: 48, kind: 'a', fill: C.cream });
  b += T(`${pad2(PROJECTS.length)} FILES`, { x: 382, y: 66, size: 12, kind: 'm', fill: C.pink, ls: 1, anchor: 'end' });
  const top = 84;
  const rh = (314 - top) / PROJECTS.length;
  PROJECTS.forEach((p, i) => {
    const y = top + i * rh;
    const [bg, fg] = p.c;
    b += `<g class="slide" style="animation-delay:${(0.25 + i * 0.07).toFixed(2)}s"><rect x="19" y="${r(y)}" width="380" height="${r(rh)}" fill="${bg}"/><rect x="19" y="${r(y)}" width="380" height="3" fill="${C.ink}"/>`;
    b += T(p.n, { x: 36, y: y + rh / 2 + 7.5, size: 18, kind: 'a', fill: fg });
    b += T(p.t, { x: 70, y: y + rh / 2 + 7.5, size: 18, kind: 'a', fill: fg });
    b += T('↗', { x: 384, y: y + rh / 2 + 6, size: 15, kind: 'm', fill: fg, anchor: 'end' });
    b += `</g>`;
  });
  b += `<rect x="19" y="314" width="380" height="3" fill="${C.ink}"/>`;
  b += T('FULL FILES ON REQUEST · DM ME ↗', { x: 36, y: 338, size: 11, kind: 'm', fill: C.cream, ls: 0.8 });
  b += `</g>`;
  put('project-all.svg', svg(w, h, `${pad2(PROJECTS.length)} projects built: the index. Full project files on request: DM or email.`, b));
}

// ------------------------------------------------------------------ stack: a Swiss grid of fields
{
  const w = 840;
  const x0 = 18;
  const y0 = 14;
  const cw = 798;
  const head = 46;
  const cols = 3;
  const gap = 3;
  const cellW = (cw - 6 - gap * (cols - 1)) / cols;
  const total = STACK.reduce((n, s) => n + s.keys.length, 0);
  // lay every cell out first, to know each row's height
  const cells = STACK.map((s) => {
    let cx = 0;
    let cy = 46;
    const chips = [];
    for (const k of s.keys) {
      const fill = s.sig ? SIG[s.sig].fill : C.paper;
      const ink = s.sig ? SIG[s.sig].ink ?? on(fill) : C.ink;
      const probe = chip(k, { x: 0, y: 0, size: 11, fill, ink });
      if (cx && cx + probe.w > cellW - 32) {
        cx = 0;
        cy += probe.h + 7;
      }
      chips.push({ k, x: cx, y: cy, fill, ink });
      cx += probe.w + 7;
    }
    return { s, chips, h: cy + 24 + PAD };
  });
  const rows = [];
  for (let i = 0; i < cells.length + 1; i += cols) rows.push(Math.max(118, ...cells.slice(i, i + cols).map((c) => c.h)));
  const bodyH = rows.reduce((n, v) => n + v, 0) + gap * (rows.length - 1);
  const ch = head + 3 + bodyH + 6;
  const h = y0 + ch + 8 + 14;
  let b = ground(w, h);
  b += `<g class="rise">${card(x0, y0, cw, ch, { sh: 8, fill: C.ink, rim: C.cream })}`;
  b += T('TOOLS IN THOSE BUILDS', { x: x0 + 20, y: y0 + 30, size: 12, kind: 'm', fill: C.cream, ls: 1.2 });
  b += T(`${total} TOOLS`, { x: x0 + cw - 20, y: y0 + 30, size: 12, kind: 'm', fill: C.pink, ls: 1.2, anchor: 'end' });
  const gx = x0 + 3;
  const gy = y0 + head + 3;
  [...cells, null].forEach((cell, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = gx + col * (cellW + gap);
    const y = gy + rows.slice(0, row).reduce((n, v) => n + v + gap, 0);
    const hh = rows[row];
    b += `<g class="rise" style="animation-delay:${(0.2 + i * 0.09).toFixed(2)}s">`;
    if (!cell) {
      // the sixth cell: the count, on mustard
      const nw = measure(String(total), 64, 'a');
      b += `<rect x="${r(x)}" y="${r(y)}" width="${r(cellW)}" height="${r(hh)}" fill="${C.mus}"/>`;
      b += T(String(total), { x: x + 18, y: y + 78, size: 64, kind: 'a', fill: C.cream });
      b += T('TOOLS IN', { x: x + 18 + nw + 14, y: y + 52, size: 12, kind: 'm', ls: 1, fill: C.cream });
      b += T(`${pad2(STACK.length)} FIELDS`, { x: x + 18 + nw + 14, y: y + 72, size: 12, kind: 'm', ls: 1, fill: C.cream });
      b += T(`FROM ${pad2(PROJECTS.length)} BUILDS`, { x: x + 18, y: y + hh - 18, size: 11, kind: 'm', ls: 1, fill: C.cream });
    } else {
      b += `<rect x="${r(x)}" y="${r(y)}" width="${r(cellW)}" height="${r(hh)}" fill="${C.cream}"/>`;
      b += T(cell.s.label, { x: x + 16, y: y + 32, size: 22, kind: 'a' });
      b += T(pad2(cell.s.keys.length), { x: x + cellW - 16, y: y + 30, size: 12, kind: 'm', anchor: 'end', fill: C.mus });
      for (const c of cell.chips) b += chip(c.k, { x: x + 16 + c.x, y: y + c.y, size: 11, fill: c.fill, ink: c.ink }).svg;
      inside(`stack.svg ${cell.s.label}`, y + Math.max(...cell.chips.map((c) => c.y + chip(c.k, { x: 0, y: 0, size: 11 }).h)), y + hh);
    }
    b += `</g>`;
  });
  b += `</g>`;
  const label = STACK.map((s) => `${s.label}: ${s.keys.join(', ')}`).join('. ');
  { const all = join2(HEAD['stack'], { b, h }); put('stack.svg', svg(w, all.h, `${HEAD['stack'].label} ` + `${label}.`, all.b)); }
}

// ------------------------------------------------------------------ experience: a record card, rows printed in
{
  const w = 840;
  const x0 = 18;
  const y0 = 14;
  const cw = 798;
  const lw = 210;
  const rowsData = EXPERIENCE.map((e) => {
    const roleLines = wrap(e.role, 18, 'i', cw - lw - 160);
    let subH = 0;
    const subs = [];
    if (e.sub) {
      let cx = 0;
      let cy = 0;
      for (const s of e.sub) {
        const probe = chip(`TREASURER · ${s}`, { x: 0, y: 0, size: 10.5, fill: C.pink });
        if (cx && cx + probe.w > cw - lw - 50) {
          cx = 0;
          cy += probe.h + 7;
        }
        subs.push({ s, x: cx, y: cy });
        cx += probe.w + 7;
      }
      subH = cy + 23 + 14;
    }
    const whens = e.when.split(' · ').length;
    const left = 30 + whens * 18 + 30;
    const right = 32 + roleLines.length * 23 + 6 + subH + PAD;
    return { e, roleLines, subs, h: Math.max(left, right) };
  });
  const head = 56;
  const ch = head + rowsData.reduce((n, r0) => n + r0.h, 0) + 3;
  const h = y0 + ch + 8 + 14;
  let b = ground(w, h);
  b += `<g class="rise">${card(x0, y0, cw, ch, { sh: 8 })}`;
  b += `<rect x="${x0 + 3}" y="${y0 + 3}" width="${cw - 6}" height="${head - 3}" fill="${C.ink}"/>`;
  b += T('EXPERIENCE RECORD', { x: x0 + 22, y: y0 + 42, size: 30, kind: 'a', fill: C.cream });
  b += T(`${pad2(EXPERIENCE.length)} ROLES`, { x: x0 + cw - 22, y: y0 + 36, size: 12, kind: 'm', fill: C.pink, ls: 1.2, anchor: 'end' });
  b += `</g>`;
  let y = y0 + head;
  b += `<rect x="${x0 + lw}" y="${y}" width="2" height="${ch - head - 3}" fill="${C.ink}" class="rise" style="animation-delay:.2s"/>`;
  rowsData.forEach(({ e, roleLines, subs, h: rh }, i) => {
    const d = (0.3 + i * 0.16).toFixed(2);
    b += `<g class="print" style="animation-delay:${d}s">`;
    if (i) b += `<rect x="${x0 + 3}" y="${y}" width="${cw - 6}" height="2" fill="${C.ink}"/>`;
    const whens = e.when.split(' · ');
    whens.forEach((wv, k) => (b += T(wv, { x: x0 + 22, y: y + 30 + k * 18, size: 11, kind: 'm', ls: 0.6, fit: lw - 36 })));
    const sig = SIG[e.sig];
    b += chip(sig.label, { x: x0 + 22, y: y + 30 + whens.length * 18 - 4, size: 10, fill: sig.fill, ink: sig.ink ?? C.ink }).svg;
    const rx = x0 + lw + 24;
    roleLines.forEach((line, k) => (b += T(line, { x: rx, y: y + 32 + k * 23, size: 18, kind: 'i' })));
    const oy = y + 32 + roleLines.length * 23 + 2;
    b += T(e.org, { x: rx, y: oy, size: 13.5, kind: 'i', fill: C.ink, style: 'opacity:.68', fit: cw - lw - 160 });
    subs.forEach((s) => (b += chip(`TREASURER · ${s.s}`, { x: rx + s.x, y: oy + 14 + s.y, size: 10.5, fill: C.pink }).svg));
    inside(`experience.svg ${e.org}`, subs.length ? oy + 14 + Math.max(...subs.map((s) => s.y)) + 23 : oy + 4, y + rh);
    b += `</g>`;
    if (/PRESENT/.test(e.when)) {
      // a rubber stamp, thumped on
      const sx = x0 + cw - 70;
      const sy = y + 38;
      b += `<g class="thump" style="transform-origin:${sx}px ${sy}px;animation-delay:${(Number(d) + 0.35).toFixed(2)}s"><g transform="rotate(-8 ${sx} ${sy})">`;
      b += `<rect x="${sx - 48}" y="${sy - 17}" width="96" height="34" fill="none" stroke="${C.red}" stroke-width="3"/><rect x="${sx - 44}" y="${sy - 13}" width="88" height="26" fill="none" stroke="${C.red}" stroke-width="1.5"/>`;
      b += T('CURRENT', { x: sx, y: sy + 7.5, size: 19, kind: 'a', fill: C.red, anchor: 'middle', ls: 1 });
      b += `</g></g>`;
    }
    y += rh;
  });
  const css = `
.print{animation:print .6s cubic-bezier(.16,1,.3,1) both}
@keyframes print{from{clip-path:inset(0 0 100% 0)}to{clip-path:inset(0 0 0 0)}}
.thump{animation:thump .35s cubic-bezier(.3,1.6,.5,1) both}
@keyframes thump{from{opacity:0;transform:scale(1.9)}to{opacity:1;transform:none}}`;
  const label = EXPERIENCE.map((e) => `${e.role}, ${e.org}, ${e.when}${e.sub ? `; treasurer of ${e.sub.join(', ')}` : ''}`).join('. ');
  { const all = join2(HEAD['experience'], { b, h }); put('experience.svg', svg(w, all.h, `${HEAD['experience'].label} ` + `${label}.`, all.b, css)); }
}

// ------------------------------------------------------------------ honours: a reel of film, frame after frame
{
  const w = 840;
  const fy = 14;
  const fh = 300;
  const fw = 178;
  const gap = 18;
  const step = fw + gap;
  const legendY = fy + fh + 24;
  const h = legendY + 40;
  const n = HONOURS.length;
  let b = ground(w, h);
  b += `<g class="rise">${card(18, fy, 804, fh, { sh: 8, fill: C.ink })}`;
  b += film(21, fy + 3, 798, fh - 6, 'hs', 18);
  // label + counter
  const lab = `${podiums} PODIUMS IN 2026`;
  const lw = measure(lab, 20, 'a') + 44;
  b += `<g transform="rotate(-1.5 ${r(40 + lw / 2)} ${fy + 50})"><rect x="44" y="${fy + 37}" width="${r(lw)}" height="30" fill="${C.deep}"/><rect x="40.5" y="${fy + 33.5}" width="${r(lw)}" height="30" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/>`;
  b += `<rect x="51" y="${fy + 41}" width="15" height="15" fill="${C.mus}" stroke="${C.ink}" stroke-width="2"/>${T(lab, { x: 75, y: fy + 56, size: 20, kind: 'a' })}</g>`;
  // the counter: 01 - 14 stepping with the reel
  const cx = 800;
  b += T(`/ ${pad2(n)}`, { x: cx, y: fy + 57, size: 22, kind: 'a', fill: C.cream, anchor: 'end' });
  const sw = measure(`/ ${pad2(n)}`, 22, 'a') + 8;
  b += `<defs><clipPath id="ct"><rect x="${cx - sw - 40}" y="${fy + 33}" width="40" height="30"/></clipPath></defs>`;
  b += `<g clip-path="url(#ct)"><g class="count mv">`;
  for (let i = 0; i <= n; i++) b += T(pad2((i % n) + 1), { x: cx - sw, y: fy + 57 + i * 30, size: 22, kind: 'a', fill: C.mus, anchor: 'end' });
  b += `</g></g>`;
  // frames
  const top = fy + 82;
  const frH = 186;
  b += `<defs><clipPath id="reel"><rect x="21" y="${fy + 3}" width="798" height="${fh - 6}"/></clipPath></defs><g clip-path="url(#reel)"><g class="roll mv">`;
  const frame = (hn, x) => {
    const fill = sigFill(hn.sig);
    const ink = sigInk(hn.sig);
    let f = `<rect x="${x + 1.5}" y="${top + 1.5}" width="${fw - 3}" height="${frH - 3}" fill="${C.cream}" stroke="${C.cream}" stroke-width="3"/>`;
    f += `<rect x="${x + 3}" y="${top + 3}" width="${fw - 6}" height="58" fill="${fill}"/><rect x="${x + 3}" y="${top + 61}" width="${fw - 6}" height="2.5" fill="${C.ink}"/>`;
    f += T(hn.v, { x: x + 14, y: top + 48, size: 38, kind: 'a', fill: ink, fit: fw - 70 });
    f += T(SIG[hn.sig].label, { x: x + fw - 12, y: top + 22, size: 9, kind: 'm', fill: ink, anchor: 'end', ls: 0.6 });
    wrap(hn.title, 12.5, 'i', fw - 26)
      .slice(0, 3)
      .forEach((line, k) => (f += T(line, { x: x + 13, y: top + 86 + k * 16, size: 12.5, kind: 'i', fit: fw - 26 })));
    wrap(hn.by.toUpperCase(), 9, 'm', fw - 26, 0.3)
      .slice(0, 3)
      .forEach((line, k) => (f += T(line, { x: x + 13, y: top + 138 + k * 11, size: 9, kind: 'm', fill: C.mus, ls: 0.3, fit: fw - 26 })));
    f += T(hn.when, { x: x + 13, y: top + frH - 10, size: 9, kind: 'm', ls: 0.3, style: 'opacity:.6' });
    return f;
  };
  for (let k = 0; k < 2; k++) HONOURS.forEach((hn, i) => (b += frame(hn, 40 + (k * n + i) * step)));
  b += `</g></g></g>`;
  // legend
  let lx = 18;
  for (const s of ['podium', 'qualifier', 'academic']) {
    const c = chip(SIG[s].label, { x: lx, y: legendY, size: 11, fill: SIG[s].fill, ink: SIG[s].ink ?? C.ink, sh: 3 });
    b += c.svg;
    lx += c.w + 12;
  }
  b += T(`ALL ${n} AS TEXT BELOW ↓`, { x: 822, y: legendY + 16, size: 11, kind: 'm', fill: C.cream, ls: 1, anchor: 'end' });
  const per = 5;
  const css = `
.roll{animation:roll ${n * per}s linear infinite}
@keyframes roll{to{transform:translateX(-${n * step}px)}}
.count{animation:count ${n * per}s steps(${n},end) infinite}
@keyframes count{to{transform:translateY(-${n * 30}px)}}`;
  const label = `${podiums} podiums in 2026, ${n} honours in all: ${HONOURS.map((x) => `${x.v}, ${x.title}, ${x.by}`).join('; ')}.`;
  { const all = join2(HEAD['honours'], { b, h }); put('honours.svg', svg(w, all.h, `${HEAD['honours'].label} ` + label, all.b, css)); }
}

// ------------------------------------------------------------------ contact keys: they press, one after another
CONTACT.forEach((k, i) => {
  const w = 200;
  const h = 92;
  const fill = i === 0 ? C.mus : C.cream;
  let b = ground(w, h);
  b += `<rect x="20" y="20" width="164" height="56" rx="12" fill="${C.deep}"/>`;
  b += `<g class="press" style="animation-delay:${(i * 0.35).toFixed(2)}s">`;
  b += `<rect x="15.5" y="15.5" width="161" height="53" rx="11" fill="${fill}" stroke="${C.ink}" stroke-width="3"/>`;
  b += T(k.label, { x: 30, y: 46, size: 22, kind: 'a', fit: 112, fill: on(fill) });
  b += T(k.sub, { x: 31, y: 60, size: 9, kind: 'm', ls: 0.8, fit: 112, fill: on(fill) });
  b += T('↗', { x: 162, y: 48, size: 20, kind: 'm', anchor: 'end', fill: on(fill) });
  b += `</g>`;
  put(`key-${k.label.toLowerCase()}.svg`, svg(w, h, `${k.label}, ${k.sub.toLowerCase()}`, b, pressCss(5, 4)));
});

for (const [name, content] of Object.entries(files)) writeFileSync(join(OUT, name), content, 'utf8');
stampReadme();
console.log(`wrote ${Object.keys(files).length} SVGs: ${Object.keys(files).join(', ')}`);
