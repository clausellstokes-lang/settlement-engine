#!/usr/bin/env node
// scripts/generate-wash-outlines.mjs: THE WASH'S OUTLINES, generated and never typed (SITE-GROUND 1; the
// seventeenth chair's T-25).
//
//   node scripts/generate-wash-outlines.mjs           writes src/styles/wash/wash-<name>.css for every name in
//                                                      WASH_NAMES (src/config/pageBackgrounds.js), and removes a
//                                                      wash-*.css whose name has left the list
//   node scripts/generate-wash-outlines.mjs --check   writes nothing; exits 1 when a file is missing, differs from
//                                                      what this script writes, or names no listed name
//
// Ported from the sixteenth chair's sample generator (site-look-research/samples/grammar/ground/gen-wash.cjs) at
// its FINAL SETTINGS (A: slope 1.7, amp 1.25, f 0.0028, 2 octaves, side 185..215, head 110..140, foot 170..210),
// seeded as the sample seeds it: FNV-1a of "<name>:wash", then xorshift32 for the band widths and the frequency.
// The SVG mask (desk and phone) is the sample's, character for character: tests/build/washOutlines.test.js holds
// the sha256 of the terms and privacy masks the sample generated. What differs is only the frame around it: the
// product keys an outline on the painted wrapper of its view (`.page-wash[data-wash="<name>"]`, set by App.jsx
// from the config), where the sample set it on `main#main-content`; and the sample's phone position of the
// painting is a custom property here (`--wash-phone-pos`, read by src/styles/siteWash.css).
//
// How the outline is made (all inside one SVG, rendered at the size of the wash box, so the noise never stretches):
//   field  = (horizontal profile) x (vertical profile): 1 over the core, falling linearly to 0 across the dissolve
//            band at each side, head and foot (two SVG luminance masks, one nested in the other: a product).
//   noise  = feTurbulence fractalNoise with the page's seed.
//   env    = 4*field*(1-field): 0 over the core and at the outer end, 1 mid-band, so the noise can never open a
//            hole in the core nor cut the outer edge of the box.
//   alpha  = clamp( slope * (field - 0.5 + amp * env * (2*noise - 1)) + 0.5 )     three feComposite arithmetics.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, unlinkSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WASH_NAMES } from '../src/config/pageBackgrounds.js';
import { semantic } from '../src/design/tokens.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const OUT_DIR = join(ROOT, 'src/styles/wash');

export const FINAL = Object.freeze({ slope: 1.7, amp: 1.25, f: 0.0028, oct: 2, side: [185, 215], head: [110, 140], foot: [170, 210] });
// A NAME WITH SETTINGS OF ITS OWN (DOSSIER GROUND 1; the twentieth chair's T-30 point 3). `dossier`: a settlement's page,
// whose paper is the dossier's own, drawn past the dossier's box as the box's border image (src/styles/siteWash.css,
// section 6). Its side bands are sized for the dossier's own margins, which are narrower than the reading sheets';
// its head band softens the paper's corners beside the dark bar, inside the box's height. `paper`: the outline is
// written as an image of the paper itself, in the site's page tone (the token `--sem-page-bg`, the wash's own paper,
// which the rebuilt dossier's tabs paint inside the box), and not as a mask; on a phone its sides are flat paper reaching `reach` px past the box, to the window's edge and beyond.
export const SETTINGS = Object.freeze({
  dossier: Object.freeze({ ...FINAL, side: [36, 44], head: [56, 72], foot: [120, 140], paper: semantic.pageBg, reach: 32 }),
  // THE BOX'S OUTLINE (FIRST SCREEN 4, unit 5; T-34 point 2 (c) and point 5 (g); T-36 point 2): the bookmarks' box beside the
  // dossier's sheet, about 12rem wide and as tall as what it holds. Its own bands, sized to the box (the far one inside the 2rem
  // the box keeps), and a frequency about ten times the sheet's, so that each of its three free sides visibly wanders
  // (e2e/dossier-box-outline.spec.js measures it). It is no page: it is written into its page's file (`of`), as two images,
  // `--wash-box-l` for the box at the sheet's left and `--wash-box-r` at its right, each with no band on its near side, where
  // the box meets the sheet.
  'dossier-box': Object.freeze({ ...FINAL, f: 0.035, oct: 3, side: [28, 32], head: [24, 32], foot: [28, 36], paper: semantic.pageBg, of: 'dossier' }),
});
// The phone: where the head band looks into the painting, chosen by eye in the sample for three pages; any other
// page keeps the centre top.
export const PHONE_POS = Object.freeze({ terms: '50% 0%', pricing: '18% 0%', gallery: '64% 0%' });

export function fnv(s) { let h = 0x811c9dc5; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
function rng(seed) { let x = seed || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }

export function params(name, c = SETTINGS[name] || FINAL) {
  const seed = fnv(name + ':wash');
  const r = rng(seed);
  const pick = ([a, b]) => Math.round(a + (b - a) * r());
  return {
    seed: seed % 100000,
    dl: pick(c.side), dr: pick(c.side), dt: pick(c.head), db: pick(c.foot),
    fx: +(c.f * (0.85 + 0.3 * r())).toFixed(5), fy: +(c.f * (0.85 + 0.3 * r())).toFixed(5),
    slope: c.slope, amp: c.amp, oct: c.oct,
  };
}

export function svg(p, flood = '#fff') {
  const k2 = p.slope, k3 = 2 * p.amp * p.slope, k4 = p.slope * (-0.5 - p.amp) + 0.5;
  const g = (id, x1, y1, x2, y2) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0"/><stop offset="1" stop-opacity="0"/></linearGradient>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%"><defs>`
    + g('l', 0, 0, p.dl, 0) + g('r', 0, 0, -p.dr, 0) + g('t', 0, 0, 0, p.dt) + g('b', 0, 0, 0, -p.db)
    + `<mask id="x" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%"><rect width="100%" height="100%" fill="#fff"/>`
    + `<rect width="${p.dl}" height="100%" fill="url(#l)"/><svg x="100%" overflow="visible"><rect x="-${p.dr}" width="${p.dr}" height="100%" fill="url(#r)"/></svg></mask>`
    + `<mask id="y" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%"><rect width="100%" height="100%" fill="#fff"/>`
    + `<rect width="100%" height="${p.dt}" fill="url(#t)"/><svg y="100%" overflow="visible"><rect y="-${p.db}" width="100%" height="${p.db}" fill="url(#b)"/></svg></mask>`
    + `<filter id="f" filterUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">`
    + `<feTurbulence type="fractalNoise" baseFrequency="${p.fx} ${p.fy}" numOctaves="${p.oct}" seed="${p.seed}" result="n"/>`
    + `<feComposite in="SourceGraphic" in2="SourceGraphic" operator="arithmetic" k1="-4" k2="4" k3="0" k4="0" result="e"/>`
    + `<feComposite in="e" in2="n" operator="arithmetic" k1="1" k2="-0.5" k3="0" k4="0.5" result="q"/>`
    + `<feComposite in="SourceGraphic" in2="q" operator="arithmetic" k1="0" k2="${k2.toFixed(4)}" k3="${k3.toFixed(4)}" k4="${k4.toFixed(4)}" result="m"/>`
    + `<feFlood flood-color="${flood}"/><feComposite in2="m" operator="in"/></filter></defs>`
    + `<g filter="url(#f)"><g mask="url(#y)"><rect width="100%" height="100%" fill="#fff" mask="url(#x)"/></g></g></svg>`;
}

/** A paper outline's ring: the image is sliced and drawn ONLY past the box (its sides and its foot; nothing above it and
 *  nothing over it), so the box's own ground stays its own, and over the box's one edge pixel, which keeps no line
 *  (`--wash-paper-reach`, the outset; `--wash-paper-band`, the widths, one pixel deeper; `--wash-paper-slice`, the
 *  slice in the image's px, as deep as the widths). */
const ring = (l, r, b) => `--wash-paper-slice: 0 ${r + 1} ${b + 1} ${l + 1}; --wash-paper-band: 0 ${r + 1}px ${b + 1}px ${l + 1}px; `
  + `--wash-paper-reach: 0 ${r}px ${b}px ${l}px;`;

/** The outline of one name: its parameters, both masks, and the stylesheet the product imports. */
export function outline(name) {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(name)) throw new Error('wash name must be lower-case letters, digits and dashes: ' + name);
  const own = SETTINGS[name];
  const p = params(name);
  // the phone's outline: same seed, the head and foot bands shortened (the side bands lie beyond the screen; a paper
  // outline's sides are flat paper there, so its side bands are none)
  const pp = { ...p, dt: Math.min(96, Math.round(p.dt * 0.8)), db: Math.round(p.db * 0.8), ...(own?.paper && { dl: 0, dr: 0 }) };
  const prop = own?.paper ? '--wash-paper' : '--wash-mask';
  const flood = own?.paper || '#fff';
  const desk = `url("data:image/svg+xml,${encodeURIComponent(svg(p, flood))}")`;
  const phone = `url("data:image/svg+xml,${encodeURIComponent(svg(pp, flood))}")`;
  const pos = PHONE_POS[name];
  const sel = `.page-wash[data-wash="${name}"]`;
  // the outlines of the rows written into this page's file (`of`): a box's bands and its two images, the near side bare
  const boxes = Object.entries(SETTINGS).filter(([, c]) => c.of === name).map(([n, c]) => {
    const b = params(n);
    const img = (q) => `url("data:image/svg+xml,${encodeURIComponent(svg(q, c.paper))}")`;
    return `\n  --wash-box-dl: ${b.dl}px; --wash-box-dr: ${b.dr}px; --wash-box-dt: ${b.dt}px; --wash-box-db: ${b.db}px;`
      + `\n  --wash-box-l: ${img({ ...b, dr: 0 })};\n  --wash-box-r: ${img({ ...b, dl: 0 })};`;
  }).join('');
  const css = `/* GENERATED by scripts/generate-wash-outlines.mjs from WASH_NAMES (src/config/pageBackgrounds.js). Never typed:\n`
    + `   run the script; \`--check\` fails on drift (tests/build/washOutlines.test.js). Imported by the page that stands on it.\n`
    + `   wash-${name}: page seed ${p.seed} (FNV-1a of "${name}:wash"), sides ${p.dl}/${p.dr}, head ${p.dt}, foot ${p.db}, freq ${p.fx} ${p.fy}; ${own ? `its own settings, ${own.paper ? 'the paper itself' : 'a mask'}` : 'final settings A'} */\n`
    + `${sel} {\n  --wash-dl: ${p.dl}px; --wash-dr: ${p.dr}px; --wash-dt: ${p.dt}px; --wash-db: ${p.db}px;\n`
    + `  ${prop}: ${desk};${own?.paper ? `\n  ${ring(p.dl, p.dr, p.db)}` : ''}${boxes}\n}\n`
    + `@media (max-width: 600px) {\n  ${sel} { ${own?.paper ? `--wash-dl: ${own.reach}px; --wash-dr: ${own.reach}px; ` : ''}--wash-dt: ${pp.dt}px; --wash-db: ${pp.db}px;\n`
    + `    ${prop}: ${phone};${pos ? ` --wash-phone-pos: ${pos};` : ''}${own?.paper ? `\n    ${ring(own.reach, own.reach, pp.db)}` : ''} }\n`
    + `}\n`;
  return { name, params: p, phone: pp, desk, phoneMask: phone, css };
}

export const fileOf = (name) => join(OUT_DIR, `wash-${name}.css`);

/** Every drift between the files on disk and what this script writes, as sentences; [] when none. */
export function drift(names = WASH_NAMES) {
  const out = [];
  for (const n of names) {
    const f = fileOf(n);
    if (!existsSync(f)) { out.push(`missing: src/styles/wash/wash-${n}.css`); continue; }
    if (readFileSync(f, 'utf8') !== outline(n).css) out.push(`not the generator's own: src/styles/wash/wash-${n}.css`);
  }
  if (existsSync(OUT_DIR)) {
    for (const f of readdirSync(OUT_DIR)) {
      const m = /^wash-(.+)\.css$/.exec(f);
      if (!m || !names.includes(m[1])) out.push(`not a listed name: src/styles/wash/${f}`);
    }
  }
  return out;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (process.argv.includes('--check')) {
    const d = drift();
    if (d.length) { console.error(`[wash outlines] ${d.length} drift(s); run node scripts/generate-wash-outlines.mjs:\n  ${d.join('\n  ')}`); process.exit(1); }
    console.log(`[wash outlines] OK: ${WASH_NAMES.length} outline(s) are the generator's own (${WASH_NAMES.join(', ')})`);
  } else {
    mkdirSync(OUT_DIR, { recursive: true });
    for (const f of readdirSync(OUT_DIR)) {
      const m = /^wash-(.+)\.css$/.exec(f);
      if (m && !WASH_NAMES.includes(m[1])) unlinkSync(join(OUT_DIR, f));
    }
    for (const n of WASH_NAMES) {
      const o = outline(n);
      writeFileSync(fileOf(n), o.css);
      console.log(`wrote src/styles/wash/wash-${n}.css (seed ${o.params.seed}, sides ${o.params.dl}/${o.params.dr}, head ${o.params.dt}, foot ${o.params.db})`);
    }
  }
}
