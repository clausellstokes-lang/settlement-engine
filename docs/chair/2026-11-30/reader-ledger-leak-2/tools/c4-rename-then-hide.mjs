#!/usr/bin/env node
/**
 * READER LEDGER-LEAK 2, probe c4-rename-then-hide: LL-7 (5), RE-MEASURED.
 *
 *   TOWNS=300 node c4-rename-then-hide.mjs <out.json>
 *
 * The chair's named limit: a house RENAMED and then hidden may still show its BORN name.
 * FIRST, CAN A DM RENAME A HOUSE ON PRODUCTION? `src/domain/institutionRename.js ::
 * applyInstitutionRenameToSettlement` is the product's cascade; this probe also greps both
 * trees for any caller of it (and of `institutionRenameChanges`) outside its own module.
 * THEN the measure, by that cascade: every house the default veil hides whole is renamed, one
 * at a time, in a copy of the born record; the reader's page at the resting veil is searched
 * (every string leaf; whole words; any case; the name and the name less its tier parenthesis)
 * for the BORN name and for the NEW name, on master and on the cure.
 */
import { writeFileSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { CURE, MASTER, TOWNS, tree, load, configSweep, birth, seedOf, json, leaves, overridesOf, now } from './lib.mjs';

const out = process.argv[2] || 'c4-rename-then-hide.json';
const C = await tree(CURE); const M = await tree(MASTER); const cfg = configSweep(MASTER);
const { applyInstitutionRenameToSettlement } = await load(CURE, 'src/domain/institutionRename.js');
const callers = (root) => { const hits = []; (function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (/\.(js|jsx)$/.test(f) && !p.endsWith('domain/institutionRename.js') && /institutionRenameChanges|applyInstitutionRenameToSettlement/.test(readFileSync(p, 'utf8'))) hits.push(p.slice(root.length + 1)); } })(join(root, 'src')); return hits; };
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const words = (n) => new RegExp(`(?:^|[^A-Za-z0-9])${esc(n)}(?:$|[^A-Za-z0-9])`, 'i');
const lessTier = (n) => n.replace(/\s*\([^)]*\)\s*$/, '');
const gen = (p) => p.replace(/\[\d+\]/g, '[]');
const R = { probe: 'c4-rename-then-hide', at: now(), towns: TOWNS, callersOfTheCascade: { master: callers(MASTER), cure: callers(CURE) }, houses: 0, stillHiddenAfterRename: 0, cascadeTouched: {}, bornNameLeft: { master: {}, cure: {} }, housesWithBornNameLeft: { master: 0, cure: 0 }, housesWithBornNamePRINTABLE: { master: 0, cure: 0 }, newNameLeft: { master: {}, cure: {} }, examples: [] };
const PRINTED = /^economicState\.incomeSources\[\]\.(source|desc)$/; // the Economics tab prints these two
for (let k = 0; k < TOWNS; k += 1) {
  const clean = json(birth(M, cfg, k));
  const pub = C.V.galleryPayloadFor(clean, {});
  const idOf = C.V.CARD_KINDS.institution.idOf;
  const cardIds = C.V.defaultVeilFor(pub).filter(d => d.address.startsWith('card:institution:')).map(d => d.address.slice('card:institution:'.length));
  const hidden = (pub.institutions || []).filter(h => cardIds.includes(idOf(h)));
  for (const [n, h] of hidden.entries()) {
    R.houses += 1;
    const rec = json(clean);
    const newName = `Quiet Lantern Hall ${n}`;
    const { touched } = applyInstitutionRenameToSettlement(rec, h.name, newName);
    for (const t of touched) R.cascadeTouched[t] = (R.cascadeTouched[t] || 0) + 1;
    for (const [side, T] of [['master', M], ['cure', C]]) {
      const p2 = T.V.galleryPayloadFor(rec, {});
      const rest = T.V.projectShareVeil(p2, overridesOf(T));
      if (side === 'cure' && !(rest.institutions || []).some(x => x.name === newName)) R.stillHiddenAfterRename += 1;
      const lv = leaves(rest, { indexed: true });
      let born = false; let printable = false;
      for (const nm of new Set([h.name, lessTier(h.name)])) for (const [p, t] of lv) if (words(nm).test(t)) { born = true; if (PRINTED.test(gen(p))) printable = true; R.bornNameLeft[side][gen(p)] = (R.bornNameLeft[side][gen(p)] || 0) + 1; if (side === 'cure' && R.examples.length < 12) R.examples.push(`${seedOf(k)} born "${h.name}" -> "${newName}" @ ${p} = ${JSON.stringify(t.slice(0, 90))}`); }
      if (born) R.housesWithBornNameLeft[side] += 1;
      if (printable) R.housesWithBornNamePRINTABLE[side] += 1;
      for (const [p, t] of lv) if (t.includes(newName)) R.newNameLeft[side][gen(p)] = (R.newNameLeft[side][gen(p)] || 0) + 1;
    }
  }
}
writeFileSync(out, JSON.stringify(R, null, 1));
console.log('callers of the house-rename cascade outside its own module:', JSON.stringify(R.callersOfTheCascade));
console.log(JSON.stringify({ towns: R.towns, housesHiddenWhole: R.houses, stillHiddenAfterRename: R.stillHiddenAfterRename, housesWithBornNameLeft: R.housesWithBornNameLeft, onAPrintedIncomeRow: R.housesWithBornNamePRINTABLE }));
console.log('what the cascade touches:', JSON.stringify(R.cascadeTouched));
console.log('born name left, master:', JSON.stringify(R.bornNameLeft.master));
console.log('born name left, cure:  ', JSON.stringify(R.bornNameLeft.cure));
console.log('NEW name left, master:', JSON.stringify(R.newNameLeft.master), ' cure:', JSON.stringify(R.newNameLeft.cure));
for (const e of R.examples.slice(0, 8)) console.log('   ', e);
