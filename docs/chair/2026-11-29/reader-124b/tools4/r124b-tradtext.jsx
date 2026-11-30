// READER 124b 2: the traditions' text of the coup-only town (the world pulse's coup on the born town; no rename), owner's and reader's,
// with the roster as [position, name, power, archetype, hidden]. To lay one tree's keeper pick against another's.
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { governingFactionOf, nameOf, transferRulingPower } from 'TREE/src/domain/rulingPower.js';
import { seatCircumstancesOf } from 'TREE/src/domain/seat/seatCircumstances.js';
import { factionArchetype } from 'TREE/src/domain/factionArchetypes.js';
import { describeTraditions } from 'TREE/src/domain/traditions/traditionDescription.js';
import { descriptionSetOf } from 'TREE/src/domain/traditions/shownTraditions.js';
import { toPublicSafe } from 'TREE/src/domain/display/publicSafe.js';
import { projectShareVeil } from 'TREE/src/domain/display/galleryVeil.js';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const roster = (rec) => (rec.powerStructure?.factions || []).map((f, i) => [i, nameOf(f), f.power, factionArchetype(f), f.hidden === true, f.isGoverning === true]);
const texts = (rec, audience) => { const s = audience === 'reader' ? projectShareVeil(toPublicSafe(rec, { full: false, memberOverrides: null }), null) : rec; return describeTraditions(descriptionSetOf(s, audience), s, { audience }).map((r) => String(r?.text ?? '')).filter((t) => /in the keeping of|keeping falls to|kept by|keeps it/.test(t)); };
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
    const g = governingFactionOf(born);
    const rival = (born.powerStructure?.factions || []).filter((f) => f !== g && f?.isGoverning !== true).sort((a, b) => Number(b.power) - Number(a.power))[0];
    const handed = clone(born);
    const co = transferRulingPower(handed, nameOf(rival), { cause: 'coup', tick: null, losers: [], seatCircumstances: () => seatCircumstancesOf(handed) }).settlement;
    appendFileSync(out, JSON.stringify({ seed: row.seed, bornRoster: roster(born), coupRoster: roster(co), servedRoster: roster(projectShareVeil(toPublicSafe(co, { full: false, memberOverrides: null }), null)), born: { owner: texts(born, 'owner'), reader: texts(born, 'reader') }, coup: { owner: texts(co, 'owner'), reader: texts(co, 'reader') } }) + '\n');
  }
}
