// Migrates the legacy fixture as it stands and a scratch copy with only the three old cells' words replaced by their new
// words (both read from the data modules at run time, never typed), and diffs every output leaf. Prints positions only.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const [ROOT, OLDMOD] = process.argv.slice(2);
const { NAMING_DATA: O } = await import(OLDMOD);
const { NAMING_DATA: N } = await import(join(ROOT, 'src/data/namingData.js'));
const mig = await import(join(ROOT, 'src/domain/settlementMigrations.js'));
const pairs = [['smuggler', O.south_asian.titles.smuggler, N.south_asian.titles.smuggler], ['surname28', O.arabic.surnames[28], N.arabic.surnames[28]], ['male51', O.celtic.maleNames[51], N.celtic.maleNames[51]]];
const esc = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const swap = (s) => pairs.reduce((acc, [, o, n]) => acc.replace(new RegExp(`\\b${esc(o)}\\b`, 'g'), n), s);
const raw = readFileSync(join(ROOT, 'tests/fixtures/legacy-saves/people-car-v1-2026-11-07.json'), 'utf8');
const A = JSON.parse(raw), B = JSON.parse(swap(raw));
console.log('entries', A.length, B.length, 'input leaves differing:', (() => { let n = 0; const w = (x, y) => { if (typeof x === 'string') { if (x !== y) n++; } else if (x && typeof x === 'object') for (const k of Object.keys(x)) w(x[k], y[k]); }; w(A, B); return n; })());
let outDiff = 0, outDiffNotWord = 0, reportDiff = 0, reportHasOld = 0; const where = new Set();
const leaves = (x, y, p, f) => { if (x && typeof x === 'object' && y && typeof y === 'object') { for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) leaves(x[k], y[k], `${p}.${k}`, f); } else if (JSON.stringify(x) !== JSON.stringify(y)) f(p, x, y); };
A.forEach((ea, i) => {
  const eb = B[i];
  const ma = mig.migrateSettlementToLatest(JSON.parse(JSON.stringify(ea.settlement)));
  const mb = mig.migrateSettlementToLatest(JSON.parse(JSON.stringify(eb.settlement)));
  leaves(ma, mb, `$.${i}`, (p, x, y) => { outDiff++; where.add(p.replace(/\.\d+(?=\.|$)/g, '.#').split('.').slice(0, 4).join('.')); if (typeof x !== 'string' || swap(x) !== y) outDiffNotWord++; });
  const ra = mig.migrateV1toV2(JSON.parse(JSON.stringify(ea.settlement))).report, rb = mig.migrateV1toV2(JSON.parse(JSON.stringify(eb.settlement))).report;
  if (JSON.stringify(ra) !== JSON.stringify(rb)) reportDiff++;
  if (pairs.some(([, o]) => new RegExp(`\\b${esc(o)}\\b`).test(JSON.stringify(ra)))) reportHasOld++;
});
console.log('migrated leaves differing:', outDiff, '; of them not the word alone:', outDiffNotWord);
console.log('report entries differing:', reportDiff, '; reports naming an old word:', reportHasOld);
console.log('where (shape):', [...where].sort().join(' | '));
