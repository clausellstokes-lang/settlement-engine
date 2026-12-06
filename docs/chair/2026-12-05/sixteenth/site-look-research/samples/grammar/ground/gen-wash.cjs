#!/usr/bin/env node
// gen-wash.cjs: the wash's outline for one page, drawn as a small SVG mask (no raster), from a seed taken from the
// page's name. Private working material for the sample pages; nothing here ships.
//
//   node gen-wash.cjs [name ...]   writes css/wash-<name>.css and svg/wash-<name>.svg, svg/wash-<name>-phone.svg
//                                  (no names: the pre-generated list PREGEN below)
//   require('./gen-wash.cjs').outlineCss(name)   the same css as a string (mount.cjs uses this: any name, on demand)
//
// Taken from the chair's wash2/gen-wash.cjs; only two things differ: the defaults are THE FINAL SETTINGS of the
// outline (A: slope 1.7, amp 1.25, f 0.0028, 2 octaves, side 185..215, head 110..140, foot 170..210), and the css
// no longer sets --frame-max (the content's width is the ground's business: wash-grammar.css, from the sheet).
//
// How the outline is made (all inside one SVG, rendered at the size of the wash box, so the noise is never stretched):
//   field  = (horizontal profile) x (vertical profile): 1 over the core, falling linearly to 0 across the dissolve
//            band at each side, head and foot (two SVG luminance masks, one nested in the other: a product).
//   noise  = feTurbulence fractalNoise with the page's seed.
//   env    = 4*field*(1-field): 0 over the core and at the outer end, 1 mid-band, so the noise can never open a hole
//            in the core nor cut the outer edge of the box, whatever the amplitude.
//   alpha  = clamp( slope * (field - 0.5 + amp * env * (2*noise - 1)) + 0.5 )     three feComposite arithmetics.
// The seed and the small jitters (band widths, frequency) all come from FNV-1a of "<name>:wash".
const fs = require('fs');
const path = require('path');
const HERE = __dirname;

const FINAL = { A: { slope: 1.7, amp: 1.25, f: 0.0028, oct: 2, side: [185, 215], head: [110, 140], foot: [170, 210] } };
const CH = 'A';

// phone: where the head band looks into the painting, chosen by eye for these three; any other page keeps its own.
const PHONE_POS = { terms: '50% 0%', pricing: '18% 0%', gallery: '64% 0%' };
const PREGEN = ['home', 'terms', 'privacy', 'pricing', 'gallery', 'compendium', 'create', 'library', 'account', 'about', 'roadmap', 'covenant', 'bounty'];

function fnv(s) { let h = 0x811c9dc5; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
function rng(seed) { let x = seed || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }

function params(name, c = FINAL[CH]) {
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

function svg(p) {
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
    + `<feFlood flood-color="#fff"/><feComposite in2="m" operator="in"/></filter></defs>`
    + `<g filter="url(#f)"><g mask="url(#y)"><rect width="100%" height="100%" fill="#fff" mask="url(#x)"/></g></g></svg>`;
}

function outline(name) {
  if (!/^[a-z0-9][a-z0-9-]*$/i.test(name)) throw new Error('wash name must be letters, digits and dashes: ' + name);
  const p = params(name);
  // the phone's outline: same seed, the head and foot bands shortened (the side bands lie beyond the screen)
  const pp = { ...p, dt: Math.min(96, Math.round(p.dt * 0.8)), db: Math.round(p.db * 0.8) };
  const s = svg(p); const sp = svg(pp);
  const pos = PHONE_POS[name];
  const css = `/* wash-${name}: page seed ${p.seed} (FNV-1a of "${name}:wash"), sides ${p.dl}/${p.dr}, head ${p.dt}, foot ${p.db}, freq ${p.fx} ${p.fy}; final settings A */\n`
    + `main#main-content {\n  --wash-dl: ${p.dl}px; --wash-dr: ${p.dr}px; --wash-dt: ${p.dt}px; --wash-db: ${p.db}px;\n`
    + `  --wash-mask: url("data:image/svg+xml,${encodeURIComponent(s)}");\n}\n`
    + `@media (max-width: 600px) {\n  main#main-content { --wash-dt: ${pp.dt}px; --wash-db: ${pp.db}px;\n`
    + `    --wash-mask: url("data:image/svg+xml,${encodeURIComponent(sp)}"); }\n`
    + (pos ? `  .page-painted { background-position: ${pos} !important; }\n` : '')
    + `}\n`;
  return { name, params: p, phone: pp, svg: s, phoneSvg: sp, css };
}

const outlineCss = (name) => outline(name).css;
module.exports = { outline, outlineCss, params, fnv, FINAL, PREGEN };

if (require.main === module) {
  const names = process.argv.slice(2).length ? process.argv.slice(2) : PREGEN;
  fs.mkdirSync(path.join(HERE, 'css'), { recursive: true }); fs.mkdirSync(path.join(HERE, 'svg'), { recursive: true });
  const table = [];
  for (const n of names) {
    const o = outline(n);
    fs.writeFileSync(path.join(HERE, 'css', `wash-${n}.css`), o.css);
    fs.writeFileSync(path.join(HERE, 'svg', `wash-${n}.svg`), o.svg);
    fs.writeFileSync(path.join(HERE, 'svg', `wash-${n}-phone.svg`), o.phoneSvg);
    table.push({ name: n, ...o.params });
  }
  console.table(table);
}
