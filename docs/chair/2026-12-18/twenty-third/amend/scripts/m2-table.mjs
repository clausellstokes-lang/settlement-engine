// AMEND 1, (M2): the per-kind table from m2-change-diff.mjs's JSON.
// node docs/chair/2026-12-18/twenty-third/amend/scripts/m2-table.mjs <results.json>
import { readFileSync } from 'node:fs';
const { results } = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const kinds = new Map();
for (const r of results) for (const [k, c] of Object.entries(r.changes)) {
  if (!kinds.has(k)) kinds.set(k, []);
  kinds.get(k).push({ town: r.town, ...c });
}
const frac = (s) => s.split('/').map(Number);
const sum = (rows, f) => rows.reduce((a, x) => a + f(x), 0);
console.log('| change (path) | towns | applied | parts moved (mean) | town renamed | gov changed | powers set changed | people ids kept | untouched people redrawn | same-name people redrawn | ties kept | conflicts kept | history kept | arrival redrawn | untouched: goal redrawn, its powers standing | untouched: temperament redrawn |');
console.log('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
for (const [k, rows0] of [...kinds].sort()) {
  const rows = rows0.filter((x) => !x.error);
  const n = rows.length;
  const ok = rows.filter((x) => x.applied).length;
  const parts = (sum(rows, (x) => x.partsChanged.length) / n).toFixed(1);
  const ren = rows.filter((x) => x.nameChanged).length;
  const gov = rows.filter((x) => x.governmentChanged).length;
  const fac = rows.filter((x) => x.factionsAdded.length + x.factionsRemoved.length > 0).length;
  const idsKept = `${sum(rows, (x) => x.npcIdsKept)}/${sum(rows, (x) => x.npcBefore)}`;
  const um = rows.map((x) => frac(x.untouchedPeopleMoved));
  const untouched = `${sum(um, (x) => x[0])}/${sum(um, (x) => x[1])}`;
  const snr = sum(rows, (x) => x.sameNameRedrawn);
  const ties = `${sum(rows, (x) => x.tiesKept)}/${sum(rows, (x) => x.tiesBefore)}`;
  const cf = rows.map((x) => frac(x.conflictsKept)); const hs = rows.map((x) => frac(x.historyEventsKept));
  const arr = rows.filter((x) => x.arrivalChanged).length;
  console.log(`| ${k} | ${n}${rows0.length > n ? ` (+${rows0.length - n} err)` : ''} | ${ok}/${n} | ${parts} | ${ren} | ${gov} | ${fac} | ${idsKept} | ${untouched} | ${snr} | ${ties} | ${sum(cf, (x) => x[0])}/${sum(cf, (x) => x[1])} | ${sum(hs, (x) => x[0])}/${sum(hs, (x) => x[1])} | ${arr} | ${sum(rows, (x) => x.goalRedrawnPowersStanding)} | ${sum(rows, (x) => x.temperamentRedrawn)} |`);
}
