#!/usr/bin/env node
/**
 * nf2-mine.mjs (NAME FORMS MEASURE 2; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-13/nineteenth/name-forms-measure-2/tools/nf2-mine.mjs <cast.jsonl from nf-cast.mjs> --culture=<key> [--set=banked|fresh|all]
 *
 * For one culture, over the births nf-cast.mjs wrote (the resolved culture, so the banked births count where the seed
 * rolled it): by tier, the births, the people, the words of a stored name, the towns where two people drew one whole
 * name (the bracket qualifier and the veiled card's age epithet set aside, as nf-read.mjs sets them aside), the people
 * so drawn, and the people sharing a last word; then the people by standing and tier (the standing as nf-samples.mjs
 * reads it, copied here unchanged); then the faces' titles with their counts (the trades a name could read). It never
 * prints a person's name: a list's slur is never written by this tool.
 */
import { readFileSync } from 'node:fs';
const [path, ...flags] = process.argv.slice(2);
const CULTURE = (flags.find((f) => f.startsWith('--culture=')) || '--culture=arabic').split('=')[1];
const SET = (flags.find((f) => f.startsWith('--set=')) || '--set=all').split('=')[1];
const births = readFileSync(path, 'utf8').trim().split('\n').map((l) => JSON.parse(l)).filter((b) => b.culture === CULTURE && (SET === 'all' || b.set === SET));
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const base = (n) => String(n).replace(/\s*\([^)]*\)\s*$/, '').replace(/\s+the (Eldest|Elder|Younger)( [IVXL]+)?$/, '').trim();
// THE STANDING, copied unchanged from nf-samples.mjs (NAME FORMS MEASURE 1)
const NOBLE_HOUSES = new Set(["Lord's reeve", "Lord's steward", "Lord's appointee", 'Noble governor', 'Royal seat', 'Palace/government complex']);
const LORDLY_GOV = new Set(['Feudal Stewardship', 'Noble Governorship', 'Royal Authority', 'Ducal Governorship']);
const HIGH = /bishop|abbot|abbess|chief priest|high priest|castellan|garrison commander|governor|chancellor|marshal/i;
const COUNTRY = /shepherd|peat|collier|woodcut|sawyer|dairy|beekeep|wildfowl|thatch|quarry|miner|mine captain|fisher|ferry|boat-headman|camp|household|eldest|headman|reeve|herd|hunter|trapper|farmer|alewife|brewster|miller|smith/i;
const SERVANT_HOUSES = new Set(["Lord's reeve", "Lord's steward"]);
const standingOf = (p, b) => {
  const noblePowers = new Set(b.factions.filter((f) => f.cat === 'noble' || LORDLY_GOV.has(f.f)).map((f) => f.f));
  if (SERVANT_HOUSES.has(p.ikey)) return 'servant';
  if (NOBLE_HOUSES.has(p.ikey) || (p.ik === 'power' && noblePowers.has(p.ikey))) return 'noble';
  if (HIGH.test(`${p.role} ${p.title}`)) return 'high';
  if (['thorp', 'hamlet', 'village'].includes(b.tier) && COUNTRY.test(String(p.title))) return 'country';
  return 'middling';
};
const pct = (a, b) => (b ? `${Math.round((1000 * a) / b) / 10}%` : '-');
console.log(`## ${CULTURE} (set ${SET}): ${births.length} births, ${births.reduce((a, b) => a + b.people.length, 0)} people`);
console.log('| tier | births | people | three words or more | towns where two drew one whole name | people so drawn | people sharing a last word |');
console.log('|---|---|---|---|---|---|---|');
for (const t of TIERS) {
  const bs = births.filter((b) => b.tier === t); let people = 0; let three = 0; let towns = 0; let drawn = 0; let lastShared = 0;
  for (const b of bs) {
    const names = b.people.map((p) => base(p.n)); people += names.length; three += names.filter((n) => n.split(/\s+/).length >= 3).length;
    const c = new Map(); for (const n of names) c.set(n, (c.get(n) || 0) + 1);
    const dup = [...c.values()].filter((v) => v > 1); if (dup.length) { towns++; drawn += dup.reduce((a, v) => a + v, 0); }
    const lw = new Map(); for (const n of names) { const w = n.split(/\s+/).slice(-1)[0]; lw.set(w, (lw.get(w) || 0) + 1); }
    lastShared += names.filter((n) => lw.get(n.split(/\s+/).slice(-1)[0]) > 1).length;
  }
  console.log(`| ${t} | ${bs.length} | ${people} | ${three} | ${towns} (${pct(towns, bs.length)}) | ${drawn} | ${lastShared} (${pct(lastShared, people)}) |`);
}
console.log('\n| standing by tier | thorp | hamlet | village | town | city | metropolis | all |');
console.log('|---|---|---|---|---|---|---|---|');
for (const st of ['noble', 'servant', 'high', 'middling', 'country']) {
  const row = TIERS.map((t) => births.filter((b) => b.tier === t).reduce((a, b) => a + b.people.filter((p) => standingOf(p, b) === st).length, 0));
  console.log(`| ${st} | ${row.join(' | ')} | ${row.reduce((a, x) => a + x, 0)} |`);
}
const sexes = births.reduce((a, b) => { for (const p of b.people) a[p.g] = (a[p.g] || 0) + 1; return a; }, {});
console.log(`\nby sex: ${JSON.stringify(sexes)}`);
const titles = new Map(); for (const b of births) for (const p of b.people) titles.set(p.title, (titles.get(p.title) || 0) + 1);
console.log(`\nfaces' titles (${titles.size}): ` + [...titles.entries()].sort((a, b) => b[1] - a[1]).map(([t, n]) => `${t} ${n}`).join('; '));
