#!/usr/bin/env node
/**
 * READER LEDGER-LEAK 2, probe c3-criminal-income-row: THE CRIMINAL INCOME ROW AT REST.
 *
 *   TOWNS=300 node c3-criminal-income-row.mjs <out.json>
 *
 * `src/generators/economy/economicState.js` writes ONE income row for the criminal economy
 * and LABELS IT FROM THE CRIMINAL HOUSES ON THE ROSTER (a guild: "Thieves' Guild Revenue";
 * smuggling or fronts: "Smuggling Network Revenue"; both a guild and a market: "Criminal
 * Syndicate Revenue"; else "Shadow Economy (untaxed)" / "Black Market Revenue"). The default
 * veil hides those houses whole. For each unedited town, at the resting veil, on master and
 * on the cure: is the row served, with which label; are ALL the houses the label was chosen
 * from hidden whole; does a VISIBLE power carry the label's name (the named limit "a power of
 * the same name") or does the row stand alone as the only word of the hidden house?
 */
import { writeFileSync } from 'node:fs';
import { CURE, MASTER, TOWNS, tree, configSweep, birth, seedOf, json, leaves, overridesOf, now } from './lib.mjs';

const out = process.argv[2] || 'c3-criminal-income-row.json';
const C = await tree(CURE); const M = await tree(MASTER); const cfg = configSweep(MASTER);
const R = { probe: 'c3-criminal-income-row', at: now(), towns: TOWNS, bornWithRow: {}, served: { master: {}, cure: {} }, guildRowAlone: [], guildRowWithPower: [], rows: [] };
for (let k = 0; k < TOWNS; k += 1) {
  const clean = json(birth(M, cfg, k));
  const bornRow = (clean.economicState?.incomeSources || []).find(r => r && r.isCriminal);
  if (!bornRow) continue;
  R.bornWithRow[bornRow.source] = (R.bornWithRow[bornRow.source] || 0) + 1;
  const crim = clean.economicState?.safetyProfile?.criminalInstitutions || [];
  const guildish = crim.filter(n => /guild|thieves/i.test(n));
  const view = {};
  for (const [side, T] of [['master', M], ['cure', C]]) {
    const pub = T.V.galleryPayloadFor(clean, {});
    const rest = T.V.projectShareVeil(pub, overridesOf(T));
    const row = (rest.economicState?.incomeSources || []).find(r => r && r.isCriminal);
    const on = new Set((rest.institutions || []).map(h => String(h.name).toLowerCase()));
    const hidden = (pub.institutions || []).filter(h => !on.has(String(h.name).toLowerCase())).map(h => h.name);
    view[side] = { row: row ? row.source : null, hidden, rest };
    if (row) R.served[side][row.source] = (R.served[side][row.source] || 0) + 1;
  }
  const c = view.cure;
  if (c.row === "Thieves' Guild Revenue") {
    const guildHouses = (clean.institutions || []).filter(h => /guild|thieves/i.test(h.name) && String(h.category).toLowerCase() === 'criminal').map(h => h.name);
    const allHidden = guildHouses.length > 0 && guildHouses.every(n => c.hidden.includes(n));
    const elsewhere = leaves(c.rest, { indexed: true }).filter(([p, t]) => /thieves/i.test(t) && !/incomeSources/.test(p));
    const rec = { town: seedOf(k), tier: clean.tier, guildHouses, allHidden, criminalInstitutions: guildish, mentionsElsewhere: elsewhere.length, share: (c.rest.economicState.incomeSources.find(r => r.isCriminal) || {}).percentage };
    R.rows.push(rec);
    if (allHidden && elsewhere.length === 0) R.guildRowAlone.push(rec); else if (allHidden) R.guildRowWithPower.push(rec);
  }
}
writeFileSync(out, JSON.stringify(R, null, 1));
console.log('born with a criminal income row, by label:', JSON.stringify(R.bornWithRow));
console.log('served at rest, master:', JSON.stringify(R.served.master));
console.log('served at rest, cure:  ', JSON.stringify(R.served.cure));
console.log(`"Thieves' Guild Revenue" served by the cure with EVERY guild house hidden whole and NO other word of a thieves' guild on the page: ${R.guildRowAlone.length}`);
for (const r of R.guildRowAlone) console.log('   ', JSON.stringify(r));
console.log(`the same with a visible power of that name beside it: ${R.guildRowWithPower.length}`);
for (const r of R.guildRowWithPower.slice(0, 12)) console.log('   ', JSON.stringify(r));
