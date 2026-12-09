#!/usr/bin/env node
// plants.mjs (PAPER COST 1): the paper's variants, each written as a PLANT, a diagnostic sheet injected after the page has
// settled (jumpLayers.mjs and scrollCostByPass.mjs read it from env PLANT). A plant only overrides the page's own mask
// custom property (or, where named, the paper's box), with a selector more specific than the product's, so the page
// measured is the built page with only that changed. Measure only; nothing here is a product file.
//   node plants.mjs <variant> <name>    prints the plant for that wash name (terms, pricing, ...)
// Variants:
//   today      nothing planted
//   maskoff    (b) the paper's mask taken off
//   srgb       (PAPER COST 3) the veil interpolated in srgb; `<v>+srgb` any variant with it
//   nofilter   (c) the same SVG with its gradients and masks kept and ONLY the filter taken out
//   c1         the filter confined to the edge: one SVG, the core a plain white rect, the four bands each a group whose
//              filter region is its own box (objectBoundingBox), the noise still in the root's user space (same pixels)
//   c3o1       the same SVG with numOctaves 1
//   c3s<k>     the same SVG drawn on a box 1/k the size (bands /k, frequency *k) and the box scaled back by k
import { readFileSync } from 'node:fs';
import { params, svg } from '/home/user/settlement-engine/scripts/generate-wash-outlines.mjs';

export const enc = (s) => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
export const phoneOf = (p) => ({ ...p, dt: Math.min(96, Math.round(p.dt * 0.8)), db: Math.round(p.db * 0.8) });

export function svgNoFilter(p) {
  return svg(p).replace(/<filter id="f".*?<\/filter>/, '').replace('<g filter="url(#f)">', '<g>');
}

/** C1: the same defs, the filter region per band (objectBoundingBox), the core plain; 2 px of core under each band's
 *  inner end, where the band's alpha is already 1 (field above 0.979, so clamp gives 1), so no seam shows. */
export function svgC1(p) {
  const s = svg(p);
  const defs = s.slice(s.indexOf('<defs>'), s.indexOf('</defs>') + 7)
    .replace(/<filter id="f" filterUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%"/, '<filter id="f" x="0" y="0" width="1" height="1"');
  if (defs.includes('userSpaceOnUse" x="0" y="0" width="100%" height="100%" color')) throw new Error('filter not rewritten');
  const { dl, dr, dt, db } = p; const o = 2;
  const band = (inner) => `<g filter="url(#f)"><g mask="url(#y)"><g mask="url(#x)">${inner}</g></g></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">${defs}`
    + `<svg x="${-dr + o}" y="${-db + o}" overflow="hidden"><rect x="${dl + dr - 2 * o}" y="${dt + db - 2 * o}" width="100%" height="100%" fill="#fff"/></svg>`
    + band(`<rect width="${dl}" height="100%" fill="#fff"/>`)
    + band(`<svg x="100%" overflow="visible"><rect x="-${dr}" width="${dr}" height="100%" fill="#fff"/></svg>`)
    + band(`<svg x="-${dr}" overflow="hidden"><rect x="${dl + dr}" width="100%" height="${dt}" fill="#fff"/></svg>`)
    + band(`<svg x="-${dr}" overflow="hidden"><svg y="100%" overflow="visible"><rect x="${dl + dr}" y="-${db}" width="100%" height="${db}" fill="#fff"/></svg></svg>`)
    + `</svg>`;
}

/** C3n: the filter kept, its noise read from a pre-drawn tile (noiseTile.mjs) by feImage and repeated by feTile. */
export function withTile(svgText, name, store = 64, period = 1024) {
  const png = readFileSync(`/home/user/scratch/noise/${name}-${store}.png`).toString('base64');
  return svgText.replace(/<feTurbulence [^>]*result="n"\/>/, `<feImage href="data:image/png;base64,${png}" x="0" y="0" width="${period}" height="${period}" preserveAspectRatio="none" result="t"/><feTile in="t" result="n"/>`);
}
export const noTurb = (svgText) => svgText.replace(/<feTurbulence [^>]*result="n"\/>/, '<feFlood flood-color="#000" flood-opacity="0.5" result="n"/>');

const scaled = (p, k) => ({ ...p, dl: p.dl / k, dr: p.dr / k, dt: p.dt / k, db: p.db / k, fx: p.fx * k, fy: p.fy * k });

export function maskPlant(name, make) {
  const p = params(name); const pp = phoneOf(p);
  const sel = `html body .page-wash[data-wash="${name}"]`;
  return `${sel}{--wash-mask:${enc(make(p))}}\n@media (max-width: 600px){${sel}{--wash-mask:${enc(make(pp))}}}\n`;
}

const VM = 'color-mix(in srgb, var(--sem-page-bg) calc(var(--wash-veil) * 100%), transparent)';
export const SRGB_PLANT = `html body .page-wash.page-painted.parchment-bg,html body .page-wash.page-bg.parchment-bg{background-image:linear-gradient(in srgb, ${VM}, ${VM}), var(--page-bg, none)}`;
export function plant(variant, name) {
  // PAPER COST 2: `<variant>+short` adds a short paper (560 px tall, under 600) to show the squatter lumps of a short box
  if (variant.endsWith('+short')) return plant(variant.slice(0, -6), name) + '\nhtml body .page-wash main#main-content::before{bottom:auto !important;height:560px !important}';
  // PAPER COST 3: `srgb` the veil's gradient interpolated in srgb (the same two stops); `<v>+srgb` a variant with it.
  if (variant === 'srgb') return SRGB_PLANT;
  if (variant.endsWith('+srgb')) return plant(variant.slice(0, -5), name) + '\n' + SRGB_PLANT;
  if (variant === 'today') return '';
  if (variant === 'maskoff') return 'html body .page-wash main#main-content::before{-webkit-mask:none;mask:none}';
  if (variant === 'nofilter') return maskPlant(name, svgNoFilter);
  if (variant === 'c1') return maskPlant(name, svgC1);
  if (variant === 'c1nofilter') return maskPlant(name, (p) => svgC1(p).replace(/ filter="url\(#f\)"/g, ''));
  if (variant === 'c2') {
    // C2 measured: the four bands as pre-drawn alpha images (c2make.mjs), the core a plain layer 2 px under each band
    const L = (k, q) => {
      const u = (s) => `url("/__c2/${name}-${k}-${s}.png")`, x = `calc(100% - ${q.dl + q.dr}px)`;
      const m = `${u('L')} 0 0 / ${q.dl}px 100% no-repeat, ${u('R')} 100% 0 / ${q.dr}px 100% no-repeat, `
        + `${u('T')} ${q.dl}px 0 / ${x} ${q.dt}px no-repeat, ${u('B')} ${q.dl}px 100% / ${x} ${q.db}px no-repeat, `
        + `linear-gradient(#000, #000) ${q.dl - 2}px ${q.dt - 2}px / calc(100% - ${q.dl + q.dr - 4}px) calc(100% - ${q.dt + q.db - 4}px) no-repeat`;
      return `html body .page-wash main#main-content::before{-webkit-mask:${m};mask:${m}}`;
    };
    const p = params(name), pp = phoneOf(p);
    return L('desk', p) + `\n@media (max-width: 600px){${L('phone', pp)}}\n`;
  }
  if (variant === 'c2p' || variant === 'c2t') { // c2t (PAPER COST 2): C2' as tuned, its images from c2tmake.mjs
    // C2': eight pre-drawn alpha images (c2pmake.mjs), confined by the box's own boxes: the paper takes transparent borders
    // the height of its head and foot bands and padding the width of its side bands (its colour still paints under them),
    // so the side tiles repeat ('round') only in the padding box, between the head and foot bands; the core is the content box.
    const M = (set, q) => {
      const u = (k) => `url("/__${variant}/${name}-${set}-${k}.png")`, x = `calc(100% - ${q.dl + q.dr}px)`;
      const img = `linear-gradient(#000, #000), ${['L', 'R', 'T', 'B', 'TL', 'TR', 'BL', 'BR'].map(u).join(', ')}`;
      const origin = 'content-box, padding-box, padding-box, border-box, border-box, border-box, border-box, border-box, border-box';
      const pos = `0 0, 0 0, 100% 0, ${q.dl}px 0, ${q.dl}px 100%, 0 0, 100% 0, 0 100%, 100% 100%`;
      const size = `100% 100%, ${q.dl}px 1024px, ${q.dr}px 1024px, ${x} ${q.dt}px, ${x} ${q.db}px, ${q.dl}px ${q.dt}px, ${q.dr}px ${q.dt}px, ${q.dl}px ${q.db}px, ${q.dr}px ${q.db}px`;
      const rep = 'no-repeat, no-repeat round, no-repeat round, no-repeat, no-repeat, no-repeat, no-repeat, no-repeat, no-repeat';
      const decl = (pre) => `${pre}mask-image:${img};${pre}mask-origin:${origin};${pre}mask-clip:${origin};${pre}mask-position:${pos};${pre}mask-size:${size};${pre}mask-repeat:${rep};`;
      return `html body .page-wash main#main-content::before{box-sizing:border-box;border-style:solid;border-color:transparent;border-width:${q.dt}px 0 ${q.db}px 0;padding:0 ${q.dr}px 0 ${q.dl}px;${decl('-webkit-')}${decl('')}}`;
    };
    const p = params(name), pp = phoneOf(p);
    return M('desk', p) + `\n@media (max-width: 600px){${M('phone', pp)}}\n`;
  }
  if (variant === 'noturb') return maskPlant(name, (p) => noTurb(svg(p)));
  let t = /^(c1)?c3n(\d*)$/.exec(variant);
  if (t) return maskPlant(name, (p) => withTile((t[1] ? svgC1 : svg)(p), name, +(t[2] || 64)));
  if (variant === 'c3o1') return maskPlant(name, (p) => svg({ ...p, oct: 1 }));
  let m = /^c3s(\d+)$/.exec(variant);
  if (m) {
    const k = +m[1];
    const box = `html body .page-wash main#main-content::before{transform:scale(${k});transform-origin:0 0;bottom:auto;`
      + `height:calc((100% - var(--wash-band) - var(--wash-fband)) / ${k});width:calc((2 * var(--core-half) + var(--wash-dl) + var(--wash-dr)) / ${k})}`
      + `@media (max-width: 600px){html body .page-wash main#main-content::before{width:calc((100% + var(--wash-dl) + var(--wash-dr)) / ${k})}}`;
    const p = params(name); const pp = phoneOf(p); const sel = `html body .page-wash[data-wash="${name}"]`;
    return box + `\n${sel}{--wash-mask:${enc(svg(scaled(p, k)))}}\n@media (max-width: 600px){${sel}{--wash-mask:${enc(svg(scaled(pp, k)))}}}\n`;
  }
  throw new Error('unknown variant ' + variant);
}

if (process.argv[1] && process.argv[1].endsWith('plants.mjs')) process.stdout.write(plant(process.argv[2], process.argv[3]));
