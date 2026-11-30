// READER 124b 2: THE IDENTITY CLASS's candidates, every birth (no pages): a power born with a HOUSE's name (an institution of the same
// name). Only such a birth can hold the class R4 shows (the renamed power's name becomes a door, the house keeping the born name).
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { nameOf } from 'TREE/src/domain/rulingPower.js';
import { appendFileSync } from 'node:fs';
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    let line;
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      const powers = (born.powerStructure?.factions || []).map((f) => nameOf(f));
      const houses = new Set((born.institutions || []).map((i) => String(i?.name ?? '')));
      line = { seed: row.seed, size: row.size, shared: powers.map((n, i) => (n && houses.has(n) ? [i, n] : null)).filter(Boolean) };
    } catch (e) { line = { seed: row.seed, error: String(e?.stack || e).slice(0, 400) }; }
    appendFileSync(out, `${JSON.stringify(line)}\n`);
  }
}
