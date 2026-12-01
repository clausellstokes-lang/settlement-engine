// READER 127 (third seat) Q3: a later holder, a DM edit, a rename, an empty seat, a seat that changes hands, for the 8 women
// holders of the Elder Priest office, on TREE's code, over a births dir. Writes variant records for the page harness.
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import { applyNpcRenameToSettlement } from 'TREE/src/domain/factionRename.js';
import { transferRulingPower, RULING_POWER_CAUSES } from 'TREE/src/domain/rulingPower.js';
import { poolValues } from 'TREE/src/domain/edit/pools.js';
import { cardHatsOf, cardOfficeOf, cardPowerLine, governingNameOf } from 'TREE/src/domain/people/cardPowers.js';
import { connectionOf, shownHonorificOf } from 'TREE/src/domain/people/seatKeeperDisplay.js';
import { keeperFormOf, seatKeeperLineOf } from 'TREE/src/domain/people/seatKeeper.js';
import { toPublicSafe } from 'TREE/src/domain/display/publicSafe.js';
import { loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
const ld = (f) => JSON.parse(gunzipSync(readFileSync(f)).toString('utf8'));
const wr = (f, t) => writeFileSync(f, gzipSync(JSON.stringify(t)));
const clone = (x) => JSON.parse(JSON.stringify(x));
const lines = (rec, name) => { const c = (rec.npcs || []).find((n) => n.name === name); if (!c) return { missing: name };
  const conn = connectionOf(c, rec, true); return { role: c.role, title: c.title, office: cardOfficeOf(c), hats: cardHatsOf(c), powerLine: cardPowerLine(c, [], governingNameOf(rec)),
    conn: `${conn.name}${conn.tail}`, honorific: shownHonorificOf(c, rec), keeperForm: keeperFormOf(rec), keeperLine: seatKeeperLineOf(rec),
    ties: (rec.relationships || []).flatMap((r) => ['1', '2'].filter((s) => r[`npc${s}Name`] === name).map((s) => r[`npc${s}Role`])) }; };
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  const res = [];
  for (const row of plan) {
    const town = ld(row.file); const name = row.name; const r = { id: row.id, name };
    r.base = lines(town, name); r.basePub = lines(toPublicSafe(town), name);
    // (a) a rename of her, by the product's own function
    const rn = clone(town); const rr = applyNpcRenameToSettlement(rn, name, `${name.split(' ')[0]} Wendt`);
    r.renameReceipt = rr; r.rename = lines(rn, `${name.split(' ')[0]} Wendt`); wr(`${row.outPrefix}-rename.json.gz`, rn);
    // (b) a DM's role edit: the editor writes npcs[i].role to a value of its own pool ('npc.role'); her tie rows are not touched
    const pool = poolValues('npc.role', town) || []; r.pool = [...pool].slice(0, 40);
    const pick = [...pool].find((v) => v && v !== r.base.role);
    const edited = clone(town); for (const n of edited.npcs) if (n.name === name) n.role = pick; r.roleEdit = { to: pick, ...lines(edited, name) }; wr(`${row.outPrefix}-roleedit.json.gz`, edited);
    // (c) her seat empty: the governing power's `vacant` modifier
    const vac = clone(town); for (const f of vac.powerStructure?.factions || []) if (f?.isGoverning) f.modifiers = [...new Set([...(f.modifiers || []), 'vacant'])];
    r.vacant = lines(vac, name); r.vacantPub = lines(toPublicSafe(vac), name); wr(`${row.outPrefix}-vacant.json.gz`, vac);
    // (d) every seat transfer, each cause: does any card's role move?
    const powers = (town.powerStructure?.factions || []).filter((f) => !f.isGoverning).map((f) => f.faction || f.name);
    r.transfers = [];
    for (const p of powers) for (const cause of RULING_POWER_CAUSES) {
      const t = transferRulingPower(clone(town), p, { cause });
      if (t.error) { r.transfers.push({ p, cause, error: t.error }); continue; }
      const moved = []; const before = new Map(town.npcs.map((n) => [n.id, n.role]));
      for (const n of t.settlement.npcs || []) if (before.get(n.id) !== n.role) moved.push(`${n.name}: ${before.get(n.id)} -> ${n.role} (${n.gender})`);
      r.transfers.push({ p, cause, kept: t.settlement.powerStructure.governingName === town.powerStructure.governingName, gov: t.settlement.powerStructure.governingName, moved });
    }
    // (e) the named case planted: she is also first of a second power; the seat passes to a third
    if (powers.length >= 2) {
      r.plant = []; r.plantTried = [];
      for (const second of powers) for (const winner of powers.filter((x) => x !== second)) for (const cause of RULING_POWER_CAUSES) {
        const pl = clone(town); for (const n of pl.npcs) if (n.name === name) n.memberships = [...(n.memberships || []), { power: second, rank: 1 }];
        const t = transferRulingPower(pl, winner, { cause });
        if (t.error) { r.plantTried.push(`${second}/${winner}/${cause}: ${t.error}`); continue; }
        r.plantTried.push(`${second}/${winner}/${cause}: gov ${t.settlement.powerStructure.governingName}`);
        const moved = []; const before = new Map(pl.npcs.map((n) => [n.id, n.role]));
        for (const n of t.settlement.npcs || []) if (before.get(n.id) !== n.role) moved.push(`${n.name}: ${before.get(n.id)} -> ${n.role} (${n.gender})`);
        if (moved.length) { r.plant.push({ second, winner, cause, moved }); if (!r.plantWritten) { wr(`${row.outPrefix}-transfer.json.gz`, t.settlement); r.plantWritten = `${winner}/${cause}`; } }
      }
    }
    res.push(r);
  }
  writeFileSync(out, JSON.stringify(res, null, 1));
  return res.length;
}
