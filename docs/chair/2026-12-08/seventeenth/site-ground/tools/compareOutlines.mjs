#!/usr/bin/env node
// compareOutlines.mjs: the product's generated outline beside the sample's, per name (SITE-GROUND 1).
//   node <this> <sample css dir> [name ...]     (sample dir: site-look-research/samples/grammar/ground/css on the chair's record)
// Compares, for desk and phone, the four band widths and the mask's data URI (string equality and sha256).
// Exit 0 only when every name is equal in all ten values.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { outline } from '../../../../../../scripts/generate-wash-outlines.mjs';
const [dir, ...names0] = process.argv.slice(2);
const names = names0.length ? names0 : ['terms', 'privacy'];
const sha = (s) => createHash('sha256').update(s).digest('hex');
function read(css) {
  const [desk, phone] = css.split('@media (max-width: 600px)');
  const v = (s, k) => (new RegExp(`--wash-${k}: (\\d+)px`).exec(s) || [])[1];
  const m = (s) => (/--wash-mask: (url\("[^"]+"\))/.exec(s) || [])[1];
  return { dl: v(desk, 'dl'), dr: v(desk, 'dr'), dt: v(desk, 'dt'), db: v(desk, 'db'), mask: m(desk), pdt: v(phone, 'dt'), pdb: v(phone, 'db'), pmask: m(phone) };
}
let bad = 0;
for (const n of names) {
  const a = read(readFileSync(join(dir, `wash-${n}.css`), 'utf8'));
  const b = read(outline(n).css);
  for (const k of Object.keys(a)) {
    const eq = a[k] !== undefined && a[k] === b[k];
    if (!eq) bad++;
    console.log(`${n} ${k.padEnd(5)} ${eq ? 'EQUAL' : 'DIFFERS'} ${/mask/.test(k) ? `sha256 ${sha(a[k] || '').slice(0, 16)} / ${sha(b[k] || '').slice(0, 16)} (${(a[k] || '').length} chars)` : `${a[k]} / ${b[k]}`}`);
  }
}
process.exit(bad ? 1 : 0);
