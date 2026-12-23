/** forge-sample/ten.mjs: whole settlements in the words the site prints of them, to be read by eye.  node scripts/forge-sample/ten.mjs --rows 1,2,3 --out ten.md */
import { writeFileSync } from 'node:fs';
import { forgeRow } from './forge.mjs';
import { printedOf } from './judges.mjs';
import { planOf } from './plan.mjs';
import { openSite } from './site.mjs';

const value = (/** @type {string} */ name) => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? '' : process.argv[i + 1]; };
const say = console.log.bind(console); await openSite(); const out = [];
for (const row of value('rows').split(',').map(Number)) {
  const plan = planOf(row); const { settlement: t } = await forgeRow(plan); if (!t) { out.push(`# Row ${row}: nothing was forged`); continue; }
  out.push(`# Row ${row}: ${t.name}, ${t.tier}, ${t.population} people`, '', `Asked: ${JSON.stringify(plan)}`, '');
  let from = ''; let line = /** @type {string[]} */ ([]); const flush = () => { if (line.length) out.push(line.join(' / ')); line = []; };
  for (const l of printedOf(t)) { const text = l.text.trim(); if (!text) continue; if (l.from !== from || text.length > 70) { flush(); from = l.from; } line.push(text); if (text.length > 70) flush(); }
  flush(); out.push('');
}
writeFileSync(value('out'), out.join('\n')); say(`${out.length} lines`);
