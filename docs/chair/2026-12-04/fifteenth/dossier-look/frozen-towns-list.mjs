// frozen-towns-list.mjs (LOOK LEDGER 7, unit S): THE LIST OF EVERY LEAF THAT MOVED IN THE TWO FROZEN TOWNS when they were
// taken again through their own tool (`LOOK_SAMPLE_TOWNS=1 npx vitest run tests/design/organicSampleTowns.test.jsx`).
// Each leaf by its path, old beside new, in two classes: W, the old word of a supply line's state or a house's mark
// ("Vulnerable") become one of the five words of the owner's word (W2); S, a leaf that holds neither the old word nor
// one of the five, old or new (a town stale at the lane's base). A leaf of neither class (one of those words in it, but
// not a W pair) is printed under "NEITHER" and the tool exits 1.
//
// Usage (from the repository's root): node docs/chair/2026-12-04/fifteenth/dossier-look/frozen-towns-list.mjs <rev> [out.md]
//   <rev> the commit whose towns are the old ones; the new ones are the files in the working tree.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const REV = process.argv[2];
const OUT = process.argv[3] || null;
if (!REV) { console.error('usage: frozen-towns-list.mjs <rev> [out.md]'); process.exit(2); }
const TOWNS = ['city', 'thorp'];
const FIVE = new Set(['Feeder impaired', 'Feeder missing', 'On a substitute', 'Strained', 'Trade dependent']);
const OLD_WORD = 'Vulnerable';

/** Every leaf of a value, by its path. */
function* leaves(v, path = '') {
  if (Array.isArray(v)) { for (let i = 0; i < v.length; i += 1) yield* leaves(v[i], `${path}[${i}]`); return; }
  if (v && typeof v === 'object') { for (const k of Object.keys(v)) yield* leaves(v[k], `${path}.${k}`); return; }
  yield [path, v];
}
const fieldOf = (path) => path.replace(/\[\d+\]/g, '[]');
const show = (v) => (v === undefined ? '(none)' : JSON.stringify(v));
const cell = (v) => show(v).replace(/\|/g, '\\|');

const lines = ['# The frozen towns taken again: every moved leaf (machine-made by `frozen-towns-list.mjs`)', '',
  `Old: the towns at \`${REV}\`. New: the towns as the tool wrote them.`, ''];
let neither = 0;
for (const town of TOWNS) {
  const file = `src/components/organic/samples/towns/${town}.town.json`;
  const old = JSON.parse(execFileSync('git', ['show', `${REV}:${file}`], { encoding: 'utf8', maxBuffer: 1 << 28 }));
  const now = JSON.parse(readFileSync(file, 'utf8'));
  const a = new Map(leaves(old)); const b = new Map(leaves(now));
  const W = []; const S = []; const N = [];
  for (const path of new Set([...a.keys(), ...b.keys()])) {
    const x = a.get(path); const y = b.get(path);
    if (a.has(path) && b.has(path) && x === y) continue;
    if (path === '.takenAt') continue; // the tool's own stamp of when it ran
    const words = [x, y].some((v) => typeof v === 'string' && (v.includes(OLD_WORD) || [...FIVE].some((w) => v.includes(w))));
    if (x === OLD_WORD && FIVE.has(/** @type {string} */ (y))) W.push([path, x, y]);
    else if (words) N.push([path, x, y]);
    else S.push([path, x, y]);
  }
  neither += N.length;
  const byField = new Map();
  for (const [p] of S) byField.set(fieldOf(p), (byField.get(fieldOf(p)) || 0) + 1);
  lines.push(`## ${town}.town.json: ${W.length + S.length} leaves moved (W ${W.length}, S ${S.length})`, '');
  lines.push('### S by field', '', '| Field | Leaves |', '|---|---|', ...[...byField].sort().map(([f, n]) => `| \`${f}\` | ${n} |`), '');
  for (const [name, rows] of [['W', W], ['S', S], ['NEITHER', N]]) {
    if (name === 'NEITHER' && rows.length === 0) continue;
    lines.push(`### Class ${name}`, '', '| Path | Old | New |', '|---|---|---|');
    for (const [p, x, y] of rows.sort((r, s) => (r[0] < s[0] ? -1 : r[0] > s[0] ? 1 : 0))) lines.push(`| \`${p}\` | ${cell(x)} | ${cell(y)} |`);
    lines.push('');
  }
}
const text = `${lines.join('\n')}\n`;
if (OUT) writeFileSync(OUT, text); else process.stdout.write(text);
process.exit(neither > 0 ? 1 : 0);
