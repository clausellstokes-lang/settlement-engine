#!/usr/bin/env node
// bytes.mjs <name> (PAPER COST 1): what one page pays for its paper's outline, raw and gzip (level 9), today beside each
// candidate: the generated stylesheet src/styles/wash/wash-<name>.css as the generator would write it with that
// candidate's SVG (desk and phone masks both), plus any image the candidate adds (C2's tiles, from c2make.mjs, when present).
import { gzipSync } from 'node:zlib';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { outline, params, svg } from '/home/user/settlement-engine/scripts/generate-wash-outlines.mjs';
import { enc, phoneOf, svgC1, withTile } from './plants.mjs';
const name = process.argv[2] || 'terms';
const today = outline(name).css;
const p = params(name), pp = phoneOf(p);
const swap = (make, k = 1) => {
  const sc = (q) => (k === 1 ? q : { ...q, dl: q.dl / k, dr: q.dr / k, dt: q.dt / k, db: q.db / k, fx: q.fx * k, fy: q.fy * k });
  return today.replace(enc(svg(p)), enc(make(sc(p)))).replace(enc(svg(pp)), enc(make(sc(pp))));
};
const g = (s) => gzipSync(Buffer.from(s), { level: 9 }).length;
const rows = { today, c1: swap(svgC1), c3o1: swap((q) => svg({ ...q, oct: 1 })), c3s4: swap(svg, 4),
  c3n: swap((q) => withTile(svg(q), name)), c1c3n: swap((q) => withTile(svgC1(q), name)) };
for (const [k, css] of Object.entries(rows)) console.log(JSON.stringify({ name, variant: k, cssRaw: Buffer.byteLength(css), cssGzip: g(css), dRaw: Buffer.byteLength(css) - Buffer.byteLength(today), dGzip: g(css) - g(today) }));
const dir = '/home/user/scratch/c2tiles/'; // C2's tiles (c2make.mjs), scratch only
if (existsSync(dir)) {
  const files = readdirSync(dir).filter((f) => f.startsWith(name + '-') && /\.(png|webp)$/.test(f));
  for (const ext of ['png', 'webp']) {
    const fs = files.filter((f) => f.endsWith(ext)); if (!fs.length) continue;
    const raw = fs.reduce((t, f) => t + readFileSync(dir + f).length, 0);
    console.log(JSON.stringify({ name, variant: 'c2-images-' + ext, files: fs.length, imageBytes: raw, note: 'images are already compressed; gzip does not shrink them' }));
  }
}
