// READER 124b: the tradition keeper's candidates (merchant/craft powers) and their power, on the coup-only town and after the renames.
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { governingFactionOf, nameOf, transferRulingPower } from 'TREE/src/domain/rulingPower.js';
import { seatCircumstancesOf } from 'TREE/src/domain/seat/seatCircumstances.js';
import { factionArchetype } from 'TREE/src/domain/factionArchetypes.js';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
    const g = governingFactionOf(born);
    const rival = (born.powerStructure?.factions || []).filter((f) => f !== g && f?.isGoverning !== true).sort((a, b) => Number(b.power) - Number(a.power))[0];
    const handed = clone(born);
    const co = transferRulingPower(handed, nameOf(rival), { cause: 'coup', tick: null, losers: [], seatCircumstances: () => seatCircumstancesOf(handed) });
    const facs = (rec) => (rec.powerStructure?.factions || []).map((f, i) => ({ i, n: nameOf(f), power: f.power, arch: factionArchetype(f), gov: !!f.isGoverning }));
    const trad = (rec) => (rec.traditions || rec.culturalIdentity?.traditions || []).map((t) => ({ name: t.name, ownerKind: t.ownerKind, ownerLabel: t.ownerLabel, want: t.ownerWant ?? t.want ?? null })).slice(0, 8);
    appendFileSync(out, JSON.stringify({ seed: row.seed, born: facs(born), coup: facs(co.settlement), tradBorn: trad(born), tradCoup: trad(co.settlement) }) + '\n');
  }
}
