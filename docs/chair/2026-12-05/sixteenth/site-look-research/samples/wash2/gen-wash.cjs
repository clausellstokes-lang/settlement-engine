#!/usr/bin/env node
// gen-wash.cjs: draws each page's wash outline as a small SVG mask (no raster), from a seed taken from the page's name.
// Private working material. usage: node gen-wash.cjs   (writes svg/wash-<page>-<A|B>.svg and css/wash-<page>-<A|B>.css)
//
// How the outline is made (all inside one SVG, rendered at the size of the wash box, so the noise is never stretched):
//   field  = (horizontal profile) x (vertical profile): 1 over the core, falling linearly to 0 across the dissolve
//            band at each side, head and foot (two SVG luminance masks, one nested in the other: a product).
//   noise  = feTurbulence fractalNoise with the page's seed (its alpha channel).
//   env    = 4*field*(1-field): 0 over the core and at the outer end, 1 mid-band. So the noise can never open a hole
//            in the core nor cut the outer edge of the box, whatever the amplitude.
//   alpha  = clamp( slope * (field - 0.5 + amp * env * (2*noise - 1)) + 0.5 )     three feComposite arithmetics.
//   A (soft wash): low slope, low frequency: wide cloudy thinning.  B (deckle): high slope, more octaves: a torn edge
//   with a fringe of about band/slope px.
// The seed and the small jitters (band widths, frequency) all come from FNV-1a of the page's route name.
const fs = require('fs');
const path = require('path');
const HERE = __dirname;

function fnv(s) { let h = 0x811c9dc5; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
function rng(seed) { let x = seed || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }

// Each page: the frame's max width as the product sets it today (Terms: sample 1's reading column), the profile
// from SCRIM_PROFILES (kept for the record; the veil is now one figure for every painting, set by the variant).
const PAGES = {
  // phonePos: where the phone's head band looks into the painting (by eye: a subject, not a blank wall or sky).
  terms:   { route: '/terms',   frame: 584,  profile: 'calm', phonePos: '50% 0%' },
  pricing: { route: '/pricing', frame: 1200, profile: 'calm', phonePos: '18% 0%' },
  gallery: { route: '/gallery', frame: 1200, profile: 'busy', phonePos: '64% 0%' },
};

const CHAR = {
  //            slope  amp   base freq   octaves  side band  head band  foot band
  // A, after the owner's ruling (the painting always muted under the paper tone): about twice the first cut's
  // dissolving zone, softer (lower slope) and with a larger wander so the outline still reads at low contrast.
  // Second pass (chair, 2026-12-06): the head band now lies mostly under the header strip (the clearing rises to its
  // foot in the middle of the page; the dissolve stays at the upper corners and down the sides); fewer octaves and a
  // larger amplitude, so the sides swell slowly (tens of px over a few hundred px of height) instead of wobbling.
  A: { slope: 2.0, amp: 2.6, f: 0.0022, oct: 3, side: [300, 360], head: [110, 140], foot: [170, 210] },
  // B, the deckle, dropped by the chair (a hard edge at low contrast); first-cut values kept for the record:
  //   B: { slope: 10, amp: 0.75, f: 0.0090, oct: 5, side: [110, 150], head: [100, 130], foot: [96, 120] },
};

if (process.env.TRY) Object.assign(CHAR, JSON.parse(process.env.TRY));
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;

function params(page, ch) {
  const seed = fnv(page + ':wash');
  const r = rng(seed);
  const c = CHAR[ch];
  const pick = ([a, b]) => Math.round(a + (b - a) * r());
  return {
    seed: seed % 100000,
    dl: pick(c.side), dr: pick(c.side), dt: pick(c.head), db: pick(c.foot),
    fx: +(c.f * (0.85 + 0.3 * r())).toFixed(5), fy: +(c.f * (0.85 + 0.3 * r())).toFixed(5),
    slope: c.slope, amp: c.amp, oct: c.oct,
  };
}

function svg(p) {
  // arithmetic: k2*field + k3*noise + k4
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

fs.mkdirSync(path.join(HERE, 'svg'), { recursive: true });
fs.mkdirSync(path.join(HERE, 'css'), { recursive: true });
const table = [];
for (const [page, P] of Object.entries(PAGES)) {
  for (const ch of Object.keys(CHAR)) {
    if (ONLY && !ONLY.includes(ch)) continue;
    const p = params(page, ch);
    const s = svg(p);
    // the phone's outline: same seed, the head and foot bands shortened (the side bands lie beyond the screen)
    const pp = { ...p, dt: Math.min(96, Math.round(p.dt * 0.8)), db: Math.round(p.db * 0.8) };   // phone: first line of text no lower than 190 px
    const sp = svg(pp);
    fs.writeFileSync(path.join(HERE, 'svg', `wash-${page}-${ch}-phone.svg`), sp);
    fs.writeFileSync(path.join(HERE, 'svg', `wash-${page}-${ch}.svg`), s);
    const uri = 'data:image/svg+xml,' + encodeURIComponent(s);
    const css = `/* wash-${page}-${ch}: page seed ${p.seed} (FNV-1a of "${page}:wash"), sides ${p.dl}/${p.dr}, head ${p.dt}, foot ${p.db}, freq ${p.fx} ${p.fy} */\n`
      + `main#main-content {\n  --frame-max: ${P.frame}px;\n  --wash-dl: ${p.dl}px; --wash-dr: ${p.dr}px; --wash-dt: ${p.dt}px; --wash-db: ${p.db}px;\n`
      + `  --wash-mask: url("${uri}");\n}\n`
      + `@media (max-width: 600px) {\n  main#main-content { --wash-dt: ${pp.dt}px; --wash-db: ${pp.db}px;\n`
      + `    --wash-mask: url("data:image/svg+xml,${encodeURIComponent(sp)}"); }\n`
      + `  .page-painted { background-position: ${P.phonePos} !important; }\n}\n`
      ;
    fs.writeFileSync(path.join(HERE, 'css', `wash-${page}-${ch}.css`), css);
    table.push({ page, ch, ...p, svgBytes: Buffer.byteLength(s), gzip: require('zlib').gzipSync(s).length });
  }
}
console.table(table);
fs.writeFileSync(path.join(HERE, 'work', 'seeds.json'), JSON.stringify(table, null, 1));
