/** forge-sample/merge.mjs: blocks (or reports) added up.  node scripts/forge-sample/merge.mjs --in /some/dir --out report.json */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { legend } from './bins.mjs';
import { addUp, empty, finished, read, variety } from './counts.mjs';

const value = (/** @type {string} */ name) => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? '' : process.argv[i + 1]; };
const all = empty(); const from = value('in'); const files = readdirSync(from).filter((f) => /^(block|shard)-.*\.json$/.test(f)).sort();
for (const f of files) addUp(all, JSON.parse(readFileSync(join(from, f), 'utf8')));
const done = finished(all);
const faults = Object.fromEntries(Object.entries(done.faults).sort((a, b) => b[1].rows - a[1].rows || (a[0] < b[0] ? -1 : 1)));
const counts = Object.fromEntries(Object.entries(done.counts).sort((a, b) => (a[0] < b[0] ? -1 : 1)));
writeFileSync(value('out'), JSON.stringify({ rows: done.rows, blocks: files.length, faults, slow: done.slow, counts, spreads: done.spreads, ...(value('brief') ? { same: done.same } : { bins: legend(), read: { how: ['how many', 'mean', 'spread about it', '1 of 100', '10 of 100', 'half', '90 of 100', '99 of 100'], ...read(done) }, variety: variety(done) }), sentences: Object.fromEntries(Object.entries(done.sentences).slice(0, value('sentences') ? Number(value('sentences')) : 6000)) }, null, 1));
if (value('brief')) console.log(`${done.rows} ${Object.entries(faults).reduce((n, [k, f]) => n + (k.startsWith('let be') ? 0 : f.times), 0)}`); else console.log(`${done.rows} rows, ${Object.keys(faults).length} kinds of fault, ${Object.keys(counts).length} counts`);
