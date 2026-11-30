// the coup arm's category per birth (R4's coup(): the strongest open power), no pages: none / kept / arm, with the error if any
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { governingFactionOf, nameOf, transferRulingPower } from 'TREE/src/domain/rulingPower.js';
import { seatCircumstancesOf } from 'TREE/src/domain/seat/seatCircumstances.js';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) { const line = { seed: row.seed };
    try { const rec = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      const g = governingFactionOf(rec);
      const rival = (rec.powerStructure?.factions || []).filter((f) => f && f !== g && f.isGoverning !== true && !f.hidden).sort((a, b) => Number(b.power) - Number(a.power))[0];
      if (!g || !rival) line.cat = 'no rival'; else { const handed = clone(rec);
        const co = transferRulingPower(handed, nameOf(rival), { cause: 'coup', tick: null, losers: [], seatCircumstances: () => seatCircumstancesOf(handed) });
        if (co.error) { line.cat = 'error'; line.err = String(co.error).slice(0, 200); } else { const to = nameOf(governingFactionOf(co.settlement)); line.cat = to === nameOf(g) ? 'kept' : 'arm'; line.from = nameOf(g); line.to = to; line.rival = nameOf(rival); } }
    } catch (e) { line.cat = 'throw'; line.err = String(e).slice(0, 300); }
    appendFileSync(out, `${JSON.stringify(line)}\n`); }
}
