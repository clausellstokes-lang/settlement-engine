/**
 * tests/domain/personRenameReachesSentences.test.js — POINT 124c, unit K12 (the twelfth chair's ruling of 16:52 UTC on
 * 2026-11-29; the measure `docs/chair/2026-11-28/twelfth/rename-tail/K12-MEASURE.md`).
 *
 * THE PERSON's RENAME REACHES THE STORED SENTENCES. The product's person rename (`renameNpcImpl` ->
 * `factionRename.js :: applyNpcRenameToSettlement`) rewrote the name KEYS only, so every stored sentence kept the old name
 * (C 465 leaves on 61 towns, V 542 on 67; plain-named people 91 of 91) and the owner's page printed it. The writer now passes
 * the person's stored sentence homes (by a sweep of every C and V birth: `relationships[].description` / `.tension`,
 * `npcs[].goal.short` / `.long`, `npcs[].secret.what` / `.stakes`, `prominentRelationship.full` / `.phrasing` / `.tension`,
 * `pressureSentence`; and `prominentRelationship.npc1` / `.npc2` by equality) through `townRename.js :: personNameRewrite`,
 * the town's shielded, fail-closed rule, which knows TWO FORMS: the full stored name, and the possessive the generator writes
 * for a born name that holds its role in brackets, "Masao Deng the brewer's".
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { applyNpcRenameToSettlement } from '../../src/domain/factionRename.js';

const HEAVY = 120_000;
const NEW = 'Odalric Venn';
const V_CONFIG = Object.freeze({ settType: 'city', population: 1500, tradeRouteAccess: 'random_trade', culture: 'random_culture', contentProfile: 'grounded', contentBoundaries: null, settlementAgeMode: 'auto', settlementAgeYears: 0, monsterThreat: 'random_threat', priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, magicExists: true, nearbyResourcesRandom: true, nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true, customName: '', customInstitutions: [], customResources: [], customTradeRoutes: [], powerDynamicsConfig: null, defenseScenarioConfig: null, _randomizePriorities: true });
/** @type {Record<string, any>} */ const born = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  born.V = generateSettlementPipeline(birthConfig(V_CONFIG), null, { seed: 'dp-city-21', customContent: {} });
  born.C = generateSettlementPipeline(birthConfig({ settType: 'town' }), null, { seed: 'dp-town-2', customContent: {} });
}, HEAVY);

/** @param {unknown} v @returns {string[]} */
const strings = (v) => (typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(strings) : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);
/** every other person's and house's name @param {any} s @param {string} except */
const otherNames = (s, except) => [...(s.npcs || []).map((n) => n.name).filter((n) => n !== except), ...(s.institutions || []).map((i) => i.name)];
const clone = (v) => JSON.parse(JSON.stringify(v));

/** the renamed person: V's bracketed seat holder, and C's first plain-named person a stored sentence names */
function personOf(k) {
  const s = born[k];
  if (k === 'V') return 'Senggum Chagatai (the senior guild master)';
  return (s.npcs || []).map((n) => n.name).find((n) => !/\(/.test(n) && (s.relationships || []).some((r) => String(r.description || '').includes(n)));
}

/** no stored sentence keeps the old name, in either form @param {'V'|'C'} k */
function reachesTheSentences(k) {
  const s = born[k]; const who = personOf(k);
  expect(who && (s.npcs || []).some((n) => n.name === who), `${k}: the premise: the person stands`).toBe(true);
  const before = strings(s).filter((t) => t !== who && t.includes(who));
  expect(before.length, `${k}: the premise: stored sentences name the person`).toBeGreaterThan(2);
  const rec = clone(s);
  expect(applyNpcRenameToSettlement(rec, who, NEW).changed).toBe(true);
  const stripped = who.replace(/\s*\(([^)]+)\)$/, ' $1');
  expect(strings(rec).filter((t) => t.includes(who)), `${k}: the full old name left`).toEqual([]);
  if (stripped !== who) expect(strings(rec).filter((t) => t.includes(`${stripped}'s`)), `${k}: the possessive left`).toEqual([]);
  expect(strings(rec).filter((t) => t.includes(NEW)).length, `${k}: the new name stands in the sentences`).toBeGreaterThanOrEqual(before.length);
  expect(otherNames(rec, NEW), `${k}: every other person's and house's name unmoved`).toEqual(otherNames(s, who));
}

describe('K12: the person\'s rename reaches the stored sentences', () => {
  it('V dp-city-21, a bracketed name: no stored sentence keeps the old name, in either form', () => { reachesTheSentences('V'); });
  it('C dp-town-2, a plain name: no stored sentence keeps the old name', () => { reachesTheSentences('C'); });
  it('a rename back is byte for byte (both towns)', () => {
    for (const k of ['V', 'C']) {
      const s = born[k]; const who = personOf(k);
      const rec = clone(s);
      applyNpcRenameToSettlement(rec, who, NEW);
      applyNpcRenameToSettlement(rec, NEW, who);
      expect(JSON.stringify(rec), k).toBe(JSON.stringify(s));
    }
  });
});
