/**
 * tests/domain/powerRenameWalkBar.test.js — POINT 124e, the fourteenth chair's ruling 124e-9 (1): THE BAR OF THE WALK, a slice.
 *
 * The walk (`docs/chair/2026-11-30/power-cascade-2/results/cut2/`) ran every chain of 2 to 4 renames, ending back, on twenty
 * powers, the record and the AI copy. This holds its bar for the chains that pass through NO name another POWER holds (that
 * class merges two rows: the line's own collision, named): a fresh name ("Zyx Quorum"), a third ("Ashen Hand"), a HOUSE's name,
 * back. THE SLICE: every power of C dp-town-14 (F2's "Military/Guard", F3's host) and V dp-city-32 (F7's titled tension, F6's
 * possessive, the article-born rosters), 30 chains a power; the copy built as the server builds it (its own passes over a
 * refinement that rewrites every string, then its entity tokens). WHY IT BITES: on the line the copy does not come back through
 * a house's name (the walk: 2,240 leaves) and every token of a renamed power resolves to none until it is renamed back; 124e-2's
 * copy wrote "The <body>" into names. Held, after every act: every power token resolves to the power it named at birth; no leaf
 * holds a doubled form; at the chain's end the record and the copy are their births, byte for byte (the stored kind aside).
 * People's names are left to the walk (a power renamed to a person's name and back is the line's own collision there).
 */
import { describe, test, expect, beforeAll } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { applyFactionRenameToSettlement, powerRenameOfAiCopy } from '../../src/domain/factionRename.js';
import { applyPowerRenameToAiData } from '../../src/lib/narrativeMutations.js';
import { factionIdFromName } from '../../src/lib/entities.js';
import { withFactionRenamed } from '../../src/components/settlements/helpers.js';
import { REFINEMENT_PASSES } from '../../supabase/functions/generate-narrative/prompts.ts';
import { wrapEntityRefsInProse } from '../../supabase/functions/generate-narrative/entityRefWrapper.ts';

const HEAVY = 600_000;
/** @param {unknown} v @returns {any} */ const clone = (v) => JSON.parse(JSON.stringify(v));
const V_CITY = { settType: 'city', population: 1500, tradeRouteAccess: 'random_trade', culture: 'random_culture', contentProfile: 'grounded',
  contentBoundaries: null, settlementAgeMode: 'auto', settlementAgeYears: 0, monsterThreat: 'random_threat', priorityEconomy: 50,
  priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, magicExists: true, nearbyResourcesRandom: true,
  nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true,
  customName: '', customInstitutions: [], customResources: [], customTradeRoutes: [], powerDynamicsConfig: null,
  defenseScenarioConfig: null, _randomizePriorities: true };
/** a refinement that rewrites every string it is handed @param {unknown} v @returns {unknown} */
const refine = (v) => (typeof v === 'string' ? `R⟨${v}⟩` : Array.isArray(v) ? v.map(refine) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'id' ? x : refine(x)])) : v);
/** the AI copy as the server builds it (generate-narrative/index.ts: deepClone, the passes, the tokens) @param {any} record */
function narrated(record) {
  const c = clone(record);
  c.thesis = `R⟨${record.powerStructure.factions.map((/** @type {any} */ f) => f.faction).join('; ')}⟩`;
  for (const spec of Object.values(/** @type {Record<string, any>} */ (REFINEMENT_PASSES))) {
    let payload; try { payload = spec.extract(record, { pinnedNpcIds: [] }); } catch { continue; }
    if (payload == null) continue;
    try { spec.apply(c, refine(payload)); } catch { /* a pass the payload does not fit */ }
  }
  wrapEntityRefsInProse(c);
  return c;
}
/** @param {any} r */ const noKind = (r) => { const x = clone(r); for (const f of x?.powerStructure?.factions || []) delete f.kind; return x; };
/** @param {unknown} v @param {string} [p] @param {Array<[string, string]>} [out] @returns {Array<[string, string]>} */
const leaves = (v, p = '', out = []) => {
  if (typeof v === 'string') out.push([p, v]);
  else if (Array.isArray(v)) v.forEach((x, i) => leaves(x, `${p}[${i}]`, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) leaves(x, `${p}.${k}`, out);
  return out;
};
const DOUBLE = /(?<![\p{L}])(\p{Lu}[\p{L}'’-]+)\s+\1(?![\p{L}])|(?<![\p{L}])[Tt]he\s+[Tt]he(?![\p{L}])/u;
const TOKEN = /⟦entity:(faction\.[^|⟧]+)\|[^⟧]+⟧/gu;
/** the row a power id resolves to, as the client index resolves it @param {any} s @param {string} id */
const rowOf = (s, id) => s.powerStructure.factions.findIndex((/** @type {any} */ f) => factionIdFromName(f.faction) === id || f.id === id);

/** @type {Record<string, any>} */ const born = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  born['C dp-town-14'] = generateSettlementPipeline(birthConfig({ settType: 'town' }), null, { seed: 'dp-town-14', customContent: {} });
  born['V dp-city-32'] = generateSettlementPipeline(birthConfig({ ...V_CITY }), null, { seed: 'dp-city-32', customContent: {} });
}, HEAVY);

describe('the walk\'s bar, chains through no other power\'s name', () => {
  for (const town of ['C dp-town-14', 'V dp-city-32']) {
    test(`${town}: every power, every chain of 2 to 4 over a fresh name, a third, a house's name, back`, () => {
      const rec0 = born[town];
      const copy0 = narrated(rec0);
      const house = rec0.institutions.map((/** @type {any} */ i) => i.name).find(Boolean);
      const tokens0 = [...JSON.stringify(copy0).matchAll(TOKEN)].map((m) => rowOf(copy0, m[1]));
      expect(tokens0.filter((r) => r >= 0).length, 'the copy carries power tokens').toBeGreaterThan(0);
      const born0 = { rec: new Map(leaves(noKind(rec0))), copy: new Map(leaves(noKind(copy0))) };
      /** @type {string[]} */ const failures = [];
      let chains = 0;
      for (const [fi, row] of rec0.powerStructure.factions.entries()) {
        const P = row.faction;
        /** @type {Record<string, string>} */ const A = { N: 'Zyx Quorum', X: 'Ashen Hand', H: house, P };
        /** @type {string[][]} */ const all = [];
        const grow = (/** @type {string[]} */ c) => { if (c.length >= 2 && c.at(-1) === 'P') all.push(c); if (c.length === 4) return; for (const k of Object.keys(A)) if (k !== c.at(-1) && (c.length || k !== 'P')) grow([...c, k]); };
        grow([]);
        for (const chain of all) {
          chains += 1;
          let rec = rec0; let ai = { aiSettlement: copy0, aiDailyLife: null };
          for (const k of chain) {
            const from = rec.powerStructure.factions[fi].faction;
            const next = clone(rec);
            applyFactionRenameToSettlement(next, from, A[k], { storeKind: true });
            ai = applyPowerRenameToAiData(ai, powerRenameOfAiCopy(next, from, A[k], { storeKind: true }));
            rec = next;
            const now = [...JSON.stringify(ai.aiSettlement).matchAll(TOKEN)].map((m) => rowOf(ai.aiSettlement, m[1]));
            if (now.some((r, i) => tokens0[i] >= 0 && r !== tokens0[i])) failures.push(`${P} ${chain.join('>')} at ${k}: a token no longer resolves to its power`);
            for (const [side, v] of /** @type {Array<[string, any]>} */ ([['record', rec], ['copy', ai.aiSettlement]])) {
              for (const [p, t] of leaves(noKind(v))) {
                const was = /** @type {Map<string, string>} */ (side === 'record' ? born0.rec : born0.copy).get(p) ?? '';
                if (t !== was && DOUBLE.test(t) && !DOUBLE.test(was)) failures.push(`${P} ${chain.join('>')} at ${k}: ${side} doubled ${p}: ${t.slice(0, 120)}`);
              }
            }
          }
          if (JSON.stringify(noKind(rec)) !== JSON.stringify(noKind(rec0))) failures.push(`${P} ${chain.join('>')}: the record not back`);
          if (JSON.stringify(noKind(ai.aiSettlement)) !== JSON.stringify(noKind(copy0))) failures.push(`${P} ${chain.join('>')}: the copy not back`);
        }
      }
      expect(failures.slice(0, 8)).toEqual([]);
      expect(chains).toBeGreaterThanOrEqual(30 * 4);
    }, HEAVY);
  }
});

describe('the walk\'s refused acts (ruling 124e-10 (3)): a chain through a name another power or a person goes by stops there', () => {
  for (const town of ['C dp-town-14', 'V dp-city-32']) {
    test(`${town}: every power renamed to every other power's name and every person's full name is refused, the record unmoved`, () => {
      const rec = born[town];
      const save = { id: 's', settlement: rec };
      const powers = rec.powerStructure.factions.map((/** @type {any} */ f) => f.faction);
      const people = rec.npcs.map((/** @type {any} */ n) => n.name).filter(Boolean);
      /** @type {string[]} */ const moved = [];
      let acts = 0;
      for (const P of powers) for (const to of [...powers.filter((/** @type {string} */ n) => n !== P), ...people]) {
        acts += 1;
        if (withFactionRenamed(save, true, rec.name, P, to) !== save) moved.push(`${P} -> ${to}`);
      }
      expect(moved.slice(0, 5)).toEqual([]);
      expect(acts).toBeGreaterThan(powers.length * 5);
    });
  }
});
