// CONFLICT PEOPLE, proof (a) and (b), step 2: the births read with this checkout's own function. It prints figures; keep them outside the checkout.
//   node docs/chair/2026-12-25/conflict-people/proof/analyse.mjs <label> <out-0.jsonl> <out-1.jsonl> <out-2.jsonl>
// The same file reads births made on another commit (the start), so before and after are read by one reading.
import fs from 'node:fs';
import { L, server } from './h.mjs';
const { pointPeopleOf, readerPointPeopleOf, pairsAtOdds } = await L('src/domain/people/pointPeople.js');
const [, , label, ...files] = process.argv;
const rows = files.flatMap((f) => fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)));
const out = {};
const bump = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; };
for (const row of rows) {
  const kind = row.crises.length ? 'crisis' : 'quiet';
  const o = out[`${row.size} ${kind}`] ||= { towns: 0, errors: 0, conflicts: 0, withConflicts: 0, bothSides: 0, sideEmptyThoughPowerHasPeople: 0, atOdds: 0, standing: {}, bothTop3: 0, bothLead: 0, intensity: {}, sameBothSides: 0, homesDiffer: 0, pageIsChoice: 0, pageNotChoice: 0, choiceKnown: 0, readerNamed: 0, readerSame: 0, readerOther: 0, readerConflicts: 0 };
  if (row.error) { o.errors += 1; continue; }
  o.towns += 1;
  const s = row.record;
  if (JSON.stringify(s.conflicts) !== JSON.stringify(s.psConflicts)) o.homesDiffer += 1;
  if (s.conflicts.length) o.withConflicts += 1;
  s.conflicts.forEach((c, k) => {
    o.conflicts += 1;
    bump(o.intensity, c.intensity);
    const f = pointPeopleOf(s, c);
    const members = (p) => s.npcs.filter((n) => n && n.ousted !== true && (n.memberships || []).some((m) => m.power === p)).length;
    if (f.people[0] && f.people[1]) o.bothSides += 1;
    c.parties.forEach((p, i) => { if (!f.people[i] && members(p) > 0 && !(members(p) === 1 && f.people[1 - i] && s.npcs.find((n) => n.id === f.people[1 - i]).memberships.some((m) => m.power === p) && members(p) === 1)) o.sideEmptyThoughPowerHasPeople += 1; });
    if (f.people[0] && f.people[0] === f.people[1]) o.sameBothSides += 1;
    bump(o.standing, String(f.standing));
    const [best] = pairsAtOdds(s.npcs, s.relationships, c.parties[0], c.parties[1]);
    if (best) { o.atOdds += 1; if (Math.max(...best.ranks) <= 3) o.bothTop3 += 1; if (best.ranks[0] === 1 && best.ranks[1] === 1) o.bothLead += 1; }
    if (row.choice) {
      o.choiceKnown += 1;
      const at = row.choice.chosen.indexOf(`${c.parties[0]}~${c.parties[1]}`);
      if (at >= 0 && row.choice.best[at] === f.people.join('/')) o.pageIsChoice += 1; else { o.pageNotChoice += 1; (o.notes ||= []).push(`${row.seed}: ${c.parties.join('~')} choice ${at >= 0 ? row.choice.best[at] : 'absent'} page ${f.people.join('/')} ${f.standing}`); }
    }
  });
  if (row.served) {
    for (const c of row.served.conflicts || []) {
      o.readerConflicts += 1;
      const r = readerPointPeopleOf(row.served, c);
      if (!r.standing) continue;
      o.readerNamed += 1;
      const own = s.conflicts.find((x) => x.issue === c.issue && String(x.parties) === String(c.parties));
      if (own && String(pointPeopleOf(s, own).people) === String(r.people)) o.readerSame += 1; else o.readerOther += 1;
    }
  }
}
const sizes = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
console.log(`== ${label}`);
for (const kind of ['quiet', 'crisis']) for (const size of sizes) {
  const o = out[`${size} ${kind}`]; if (!o) continue;
  const { notes, ...rest } = o;
  console.log(`${size} ${kind}: ${JSON.stringify(rest)}`);
  if (notes) console.log('   ' + notes.slice(0, 6).join('\n   '));
}
await server.close();
