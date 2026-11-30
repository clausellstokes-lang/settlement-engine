// K8-13's ORDER PROBE (RENAME-BUILD 4): does a birth reach coupContenders' tie? The field is computed twice, its last key (the born
// position) read forward and reversed (the bundle's onLoad swaps it under globalThis.__tieRev); where the two fields differ (the
// rows chosen or their order), a tie among the first three decides, so the name order could have. On the born town and after the
// world pulse's coup by the strongest open power (R4's coup arm).
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { governingFactionOf, nameOf, transferRulingPower } from 'TREE/src/domain/rulingPower.js';
import { seatCircumstancesOf } from 'TREE/src/domain/seat/seatCircumstances.js';
import { coupContenders } from 'TREE/src/domain/rulingPowerCoup.js';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
function coup(rec) {
  const g = governingFactionOf(rec);
  const rival = (rec.powerStructure?.factions || []).filter((f) => f && f !== g && f.isGoverning !== true && !f.hidden).sort((a, b) => Number(b.power) - Number(a.power))[0];
  if (!g || !rival) return null; const handed = clone(rec);
  const co = transferRulingPower(handed, nameOf(rival), { cause: 'coup', tick: null, losers: [], seatCircumstances: () => seatCircumstancesOf(handed) });
  return co.error ? null : co.settlement;
}
const field = (rec, rev) => { globalThis.__tieRev = rev; try { return coupContenders(rec).challengers.map((c) => [c.name, c.weight, c.power]); } finally { globalThis.__tieRev = false; } };
const reach = (rec) => { const a = field(rec, false); const b = field(rec, true); return JSON.stringify(a) === JSON.stringify(b) ? null : { fwd: a, rev: b }; };
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) { const line = { seed: row.seed, size: row.size };
    try { const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      if (process.env.PLANT) { const nm = born.powerStructure.factions.map((f) => nameOf(f)); const [x, y] = coupContenders(born).challengers.map((c) => nm.indexOf(c.name)); const A = born.powerStructure.factions[x]; const B = born.powerStructure.factions[y]; B.category = A.category; B.power = A.power; if ('rawPower' in A) B.rawPower = A.rawPower; if ('powerLabel' in A) B.powerLabel = A.powerLabel; line.planted = [x, y]; } // the negative control: the reader's plant
      line.n = field(born, false).length; line.born = reach(born); const c = coup(born); line.coup = c ? 1 : 0; if (c) line.afterCoup = reach(c);
    } catch (e) { line.error = String(e?.stack || e).slice(0, 800); }
    appendFileSync(out, `${JSON.stringify(line)}\n`); }
}
