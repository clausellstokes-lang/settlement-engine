/**
 * noCrossedTieOrGoal.test.js — FAITH-CURE D-3 (the fifteenth chair's unit of 2026-12-05, on the owner's word "fix those 10
 * before the release"): AR-28's two residues, on births. Since D-2 (allegiance.js :: assignHandlers admits no one who leads
 * or sits in another independent criminal power), a new town writes:
 * - no covert handler tie (`relationships`, `handler: true`) from an agent to a crossed handler;
 * - no ALLEGIANCE goal line (the agent's serve/escape line; the handler's keep-in-line line, whose target is the agent) of a
 *   crossed pair.
 * The towns are the nine of the 600 Create births (ACCEPT A's config, seeds ar28-create-<i>) whose record held such a pair
 * at 05013bf60c, the last commit before D-2: 10 ties and 6 goal lines among them.
 */
// RE-KEYED 2026-12-23 (RUN 16; the forge's figures set for the opening): the nine births of the 600 whose record holds a crossed pair with assignHandlers' pool off; 4, 430 and 460 stay, 220 268 406 418 562 581 hold none now and give way to 11 40 173 203 239 256
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { allegianceOf, handlerNameableOf } from '../../../src/domain/people/allegiance.js';

const RIDERS = { _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {}, _randomizePriorities: true };
const CREATE = Object.freeze({
  tradeRouteAccess: 'random_trade', culture: 'random_culture', contentProfile: 'grounded',
  contentBoundaries: null, settlementAgeMode: 'auto', settlementAgeYears: 0, monsterThreat: 'random_threat', priorityEconomy: 50,
  priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, magicExists: true, nearbyResourcesRandom: true,
  nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true,
  customName: '', customInstitutions: [], customResources: [], customTradeRoutes: [], powerDynamicsConfig: null,
  defenseScenarioConfig: null, ...RIDERS,
});
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
/** The nine towns whose record held a crossed pair before D-2 (index, name). */
const NINE = /** @type {const} */ ([[4, 'Melantopia'], [11, 'Cozyahualco'], [40, 'Megalzeugma'], [173, 'Somapat'], [203, 'Tepetlatlauhca'], [239, 'Periyaner'], [256, 'Hieraara'], [430, 'Charmura'], [460, 'Khor al-Tamr']]); // RE-AIMED 2026-12-14 by NAME FORMS BUILD 7: the signed place words (N-124 point 5) rename this birth's town

/** Every crossed pair's residue on the record: its ties and its ALLEGIANCE goal lines. @param {any} t */
function residuesOf(t) {
  const nameable = handlerNameableOf(t);
  const byId = new Map(t.npcs.map((/** @type {any} */ c) => [String(c.id), c]));
  /** @type {string[]} */ const out = [];
  let agents = 0;
  for (const agent of t.npcs) {
    const a = allegianceOf(agent);
    if (!a) continue;
    agents++;
    const handler = a.handler ? byId.get(a.handler) : null;
    if (!handler || nameable(a.power || a.house, handler)) continue;
    for (const r of t.relationships || []) if (r.handler === true && String(r.from) === String(agent.id) && String(r.to) === String(handler.id)) out.push(`tie ${agent.name} -> ${handler.name}`);
    for (const k of /** @type {const} */ (['short', 'long'])) {
      const i = agent.goal?.intent?.[k];
      if (i?.family === 'ALLEGIANCE') out.push(`goal ${agent.name}: ${agent.goal[k]}`);
      const j = handler.goal?.intent?.[k];
      if (j?.family === 'ALLEGIANCE' && j.target?.kind === 'npc' && String(j.target.id) === String(agent.id)) out.push(`goal ${handler.name}: ${handler.goal[k]}`);
    }
  }
  return { out, agents };
}

describe('D-3: a new town writes no crossed handler tie and no goal line of a crossed pair', () => {
  /** @type {any[]} */ let towns;
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    towns = NINE.map(([i]) => generateSettlementPipeline(birthConfig({ ...CREATE, settType: TIERS[i % 6] }), null, { seed: `ar28-create-${i}`, customContent: {} }));
  }, 300000);

  it('the nine births: 0 ties, 0 goal lines', () => {
    expect(towns.map((t) => t.name)).toEqual(NINE.map(([, n]) => n));
    const found = towns.flatMap((t) => residuesOf(t).out.map((x) => `${t.name}: ${x}`));
    expect(found).toEqual([]);
    expect(towns.every((t) => residuesOf(t).agents > 0), 'anti-vacuity: every town holds agents').toBe(true);
  });

  it('anti-vacuity: the handler ties and the ALLEGIANCE goal lines are still written, to plausible handlers', () => {
    const ties = towns.flatMap((t) => (t.relationships || []).filter((/** @type {any} */ r) => r.handler === true));
    const goals = towns.flatMap((t) => t.npcs.flatMap((/** @type {any} */ c) => ['short', 'long'].filter((k) => c.goal?.intent?.[k]?.family === 'ALLEGIANCE')));
    expect(ties.length).toBeGreaterThan(0);
    expect(goals.length).toBeGreaterThan(0);
  });
});
