/**
 * ENGINE-CURE 18 (a measure, not a test): compares two files written by `powerWordFields.measure.mjs` (the base's and the
 * cure's), town by town and field by field. Prints, per path (array positions written `[]`), how many stored leaves moved,
 * and for the powers' word the moves by old word and new word. Plain node:
 *   node docs/chair/2026-12-05/sixteenth/engine-cure/tools/powerWordFields.diff.mjs <base.jsonl> <cure.jsonl> [examples]
 */
import { readFileSync } from 'node:fs';

const [, , A, B, EX] = process.argv;
const read = (p) => readFileSync(p, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const a = read(A);
const b = read(B);
if (a.length !== b.length) throw new Error(`towns differ in number: ${a.length} against ${b.length}`);

const byPath = {};
const wordPairs = {};
const examples = {};
let townsMoved = 0;
const leafDiff = (x, y, path, out) => {
  if (x === y) return;
  const ox = x && typeof x === 'object';
  const oy = y && typeof y === 'object';
  if (ox && oy && Array.isArray(x) === Array.isArray(y)) {
    const keys = new Set([...Object.keys(x), ...Object.keys(y)]);
    for (const k of keys) leafDiff(x[k], y[k], Array.isArray(x) ? `${path}[]` : `${path}.${k}`, out);
    return;
  }
  out.push([path, x, y]);
};
for (let i = 0; i < a.length; i += 1) {
  if (a[i].key !== b[i].key) throw new Error(`town ${i}: ${a[i].key} against ${b[i].key}`);
  const out = [];
  leafDiff(a[i].town, b[i].town, '$', out);
  if (out.length) townsMoved += 1;
  for (const [path, x, y] of out) {
    byPath[path] = (byPath[path] || 0) + 1;
    if (path === '$.powerStructure.factions[].powerLabel') { const k = `${x} -> ${y}`; wordPairs[k] = (wordPairs[k] || 0) + 1; }
    if (EX && (examples[path] ||= []).length < 3) examples[path].push({ town: a[i].key, old: x, new: y });
  }
}
console.log(JSON.stringify({ towns: a.length, townsMoved, byPath, wordPairs, ...(EX ? { examples } : {}) }, null, 1));
