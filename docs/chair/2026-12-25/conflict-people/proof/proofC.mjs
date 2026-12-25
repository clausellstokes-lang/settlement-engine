// CONFLICT PEOPLE, proof (c): the maker's steps over settlements of all six sizes. It writes its counts and its faults to a file OUTSIDE the checkout.
//   node docs/chair/2026-12-25/conflict-people/proof/proofC.mjs <out.json> <shard> <of> <settlements a size>
// Peace between the point pair tie by tie, a point person removed, an institution out and in again, the door's input left untouched (a step
// taken back lays the kept record back), the people made anew. After each: both homes alike, nothing left that speaks of a conflict that is gone.
import fs from 'node:fs';
import { birth, L, server, TIERS } from './h.mjs';
const [, , out, shardArg, ofArg, perArg] = process.argv;
const shard = Number(shardArg), of = Number(ofArg), per = Number(perArg || 10);
const { applyTownChange } = await L('src/domain/townEdit/door.js');
const { pairsAtOdds, oddsOfTie, pointPeopleOf } = await L('src/domain/people/pointPeople.js');
const { CARD_KINDS } = await L('src/domain/display/galleryVeil.js');
const { tieChoices } = await L('src/domain/townEdit/setTie.js');
const { regenNPCsPipeline } = await L('src/generators/generateSettlementPipeline.js');
const { deriveDossierPlotHooks } = await L('src/domain/dossier/plotHooks.js').catch(() => ({}));
const copy = (x) => JSON.parse(JSON.stringify(x));
const idOf = (c) => String(CARD_KINDS.conflict.idOf(c));
const CRISES = ['under_siege', 'occupied', 'famine', 'succession_void', 'insurgency', 'plague_onset'];
const R = { towns: 0, conflicts: 0, peace: { tried: 0, steps: 0, ended: 0, passed: 0, standsNobodyAtOdds: 0, refused: 0, byRemove: 0, bySetTie: 0 }, removal: { tried: 0, ok: 0, ended: 0, passedToPair: 0, passedToRank: 0, sideEmpty: 0 },
  institution: { tried: 0, back: 0, conflictsSame: 0, conflictsDiffer: 0 }, undo: { tried: 0, inputUntouched: 0 }, remake: { tried: 0, bornKept: 0, bornLost: 0, homesAlike: 0 }, memoryKeys: {}, faults: [] };
const fault = (m) => { if (R.faults.length < 40) R.faults.push(m); };
/** After a step: both homes alike, and nothing speaks of a conflict that is gone. */
function check(before, after, where, { makerWords = [] } = {}) {
  if (JSON.stringify(after.conflicts) !== JSON.stringify(after.powerStructure?.conflicts)) fault(`${where}: the two homes differ`);
  const two = (c) => JSON.stringify([[...c.parties].sort(), String(c.issue).toLowerCase()]);
  const stands = new Set(after.conflicts.map(two));
  // what the record remembers of an institution that is out, to give it back as it was, is no page's sentence
  const memory = Object.keys(after).filter((k) => JSON.stringify(after[k] ?? null).includes('"quarrels":{"was"'));
  for (const k of memory) R.memoryKeys[k] = (R.memoryKeys[k] || 0) + 1;
  const { simulationTrace: _t, generationCoherenceReceipt: _r, ...all } = after;
  const rest = Object.fromEntries(Object.entries(all).filter(([k]) => !memory.includes(k)));
  const text = JSON.stringify(rest).toLowerCase();
  for (const c of before.conflicts) {
    if (stands.has(two(c))) continue;
    const issue = String(c.issue).toLowerCase();
    // the cause may stand in a conflict that still holds it (another pair's): only a gone cause is looked for
    if (!after.conflicts.some((x) => String(x.issue).toLowerCase() === issue) && text.includes(issue)) {
      const at = text.indexOf(issue);
      fault(`${where}: something still speaks of "${c.issue}": ...${text.slice(Math.max(0, at - 160), at + issue.length + 40)}...`);
    }
    for (const hook of c.plotHooks || []) if (text.includes(String(hook).toLowerCase())) fault(`${where}: a hook of the conflict that is gone still stands`);
    if (c.desc && text.includes(String(c.desc).toLowerCase())) fault(`${where}: the sentence of the conflict that is gone still stands`);
    const pair = `${c.parties[0]}\u0000${c.parties[1]}`;
    for (const row of after.powerStructure?.factionRelationships || []) if (Array.isArray(row.pair) && row.pair.includes(c.parties[0]) && row.pair.includes(c.parties[1]) && /at odds over/.test(String(row.narrative)) && !after.conflicts.some((x) => x.parties.includes(c.parties[0]) && x.parties.includes(c.parties[1]))) fault(`${where}: the note between ${pair} still says at odds`);
  }
}
const jobs = [];
for (const size of TIERS) for (let i = 0; i < per; i += 1) jobs.push([size, `proofc-${size}-${i}`, i % 5 === 4 ? [CRISES[(i + TIERS.indexOf(size)) % CRISES.length]] : []]);
jobs.forEach(([size, seed, crises], k) => {
  if (k % of !== shard) return;
  let s; try { s = birth(seed, size, crises); } catch { return; }
  R.towns += 1; R.conflicts += s.conflicts.length;
  // 1. peace between the point pair, tie by tie, by the maker's own steps
  for (const c of s.conflicts) {
    if (!pairsAtOdds(s.npcs, s.relationships, c.parties[0], c.parties[1]).length) continue;
    R.peace.tried += 1;
    let row = { id: 'x', settlement: copy(s) };
    for (let step = 0; step < 40; step += 1) {
      const now = row.settlement;
      const [best] = pairsAtOdds(now.npcs, now.relationships, c.parties[0], c.parties[1]);
      if (!best) break;
      const tie = now.relationships.find((t) => oddsOfTie(t) && [String(t.from), String(t.to)].sort().join() === [String(best.a.id), String(best.b.id)].sort().join());
      const tid = String(CARD_KINDS.relationship?.idOf ? CARD_KINDS.relationship.idOf(tie) : tie.id);
      let change = { kind: 'remove-tie', id: tid };
      if (step % 2 === 1) {
        const may = tieChoices(now, tid, {});
        const friendly = may?.kinds.find((x) => x.fits && ['genuine_respect', 'wary_alliance', 'long_acquaintance', 'shared_calling', 'shared_allegiance', 'elder_counsel'].includes(x.key));
        if (friendly) change = { kind: 'set-tie', id: tid, from: may.from, to: may.to, tie: friendly.key };
      }
      const frozen = JSON.stringify(row);
      const done = applyTownChange(row, change);
      R.undo.tried += 1; if (JSON.stringify(row) === frozen) R.undo.inputUntouched += 1; else fault(`${seed}: the door wrote the record it was handed`);
      if (!done.ok) { R.peace.refused += 1; break; }
      R.peace.steps += 1; R.peace[change.kind === 'set-tie' ? 'bySetTie' : 'byRemove'] += 1;
      const after = done.town.settlement;
      check(now, after, `${seed} peace ${c.parties.join('~')} step ${step}`);
      const here = after.conflicts.some((x) => idOf(x) === idOf(c));
      const pairs = pairsAtOdds(after.npcs, after.relationships, c.parties[0], c.parties[1]).length;
      if (!here) { R.peace.ended += 1; if (pairs) fault(`${seed}: ${c.parties.join('~')} ended with people at odds standing`); break; }
      if (!pairs) { R.peace.standsNobodyAtOdds += 1; break; }
      if (String(pointPeopleOf(after, c).people) !== String(pointPeopleOf(now, c).people)) R.peace.passed += 1;
      row = done.town;
    }
  }
  // 2. a point person removed
  for (const c of s.conflicts) {
    const was = pointPeopleOf(s, c);
    if (!was.people[0]) continue;
    R.removal.tried += 1;
    const done = applyTownChange({ id: 'x', settlement: copy(s) }, { kind: 'remove-person', id: was.people[0] });
    if (!done.ok) continue;
    R.removal.ok += 1;
    const after = done.town.settlement;
    check(s, after, `${seed} removal ${was.people[0]}`);
    if (!after.conflicts.some((x) => idOf(x) === idOf(c))) { R.removal.ended += 1; fault(`${seed}: a removal ended ${c.parties.join('~')}`); continue; }
    const now = pointPeopleOf(after, c);
    if (now.people.includes(was.people[0])) fault(`${seed}: the removed person still stands`);
    if (!now.people[0]) R.removal.sideEmpty += 1; else if (now.standing) R.removal.passedToPair += 1; else R.removal.passedToRank += 1;
  }
  // 3. an institution out and in again
  const faced = new Set(s.npcs.map((n) => n.institution?.key));
  for (const { name } of s.institutions.filter((i) => faced.has(i.name)).slice(0, 2)) {
    R.institution.tried += 1;
    const outStep = applyTownChange({ id: 'x', settlement: copy(s) }, { kind: 'remove-institution', name });
    if (!outStep.ok) continue;
    check(s, outStep.town.settlement, `${seed} ${name} out`);
    const back = applyTownChange({ id: 'x', settlement: copy(outStep.town.settlement) }, { kind: 'add-institution', name });
    if (!back.ok) continue;
    R.institution.back += 1;
    check(outStep.town.settlement, back.town.settlement, `${seed} ${name} in again`);
    const same = JSON.stringify(back.town.settlement.conflicts.map((x) => [x.parties, x.issue, x.intensity])) === JSON.stringify(s.conflicts.map((x) => [x.parties, x.issue, x.intensity]));
    if (same) R.institution.conflictsSame += 1; else { R.institution.conflictsDiffer += 1; (R.instNotes ||= []).push(`${seed} ${name}: ${s.conflicts.map((x) => x.parties.join('~')).join('|')} => out ${outStep.town.settlement.conflicts.map((x) => x.parties.join('~')).join('|')} => in ${back.town.settlement.conflicts.map((x) => x.parties.join('~')).join('|')}`); }
  }
  // 5. the people made anew
  R.remake.tried += 1;
  try {
    const { _preservation, _regenSeed, ...parts } = regenNPCsPipeline(copy(s), copy(s.config), { seed: `${seed}-anew` });
    const after = { ...copy(s), ...copy(parts) };
    if (JSON.stringify(after.conflicts) === JSON.stringify(after.powerStructure?.conflicts)) R.remake.homesAlike += 1; else fault(`${seed} anew: the two homes differ`);
    const kept = s.conflicts.every((c) => after.conflicts.some((x) => idOf(x) === idOf(c)));
    if (kept) R.remake.bornKept += 1; else R.remake.bornLost += 1;
    check(s, after, `${seed} anew`);
    for (const c of after.conflicts) { const f = pointPeopleOf(after, c); if (f.people[0] && f.people[0] === f.people[1]) fault(`${seed} anew: one person on both sides`); (R.remake.standing ||= {})[String(f.standing)] = ((R.remake.standing ||= {})[String(f.standing)] || 0) + 1; }
  } catch (e) { fault(`${seed} anew: ${String(e.message).slice(0, 160)}`); }
});
fs.writeFileSync(out, JSON.stringify(R, null, 1));
await server.close();
