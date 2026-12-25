/**
 * handlerPoolAdmits.test.js — FAITH-CURE D-2 (the fifteenth chair's unit of 2026-12-05, on the owner's word "fix those 10
 * before the release"; vetoable by the owner): THE BIRTH ROOT OF AR-28. `allegiance.js :: assignHandlers` deals a criminal
 * power's agents only to people who may plausibly handle for THAT power: its pool (`handlerPoolOf`, given `admits`) holds
 * no one who leads or sits in ANOTHER independent criminal power of the town (`handlerNameableOf`, AR-28's reader, which
 * stays as the belt for towns saved before this). The houses' pool names no power and is dealt as before. A criminal
 * governing power is set apart, as in AR-28 (Nandakudi's handler who sits in his own Guild and the criminal Senate stays).
 *
 * The towns are AR-28's:
 * (at first; each is re-keyed where it stands below)
 * - Uaxachuitz (ACCEPT B W3-3, seed accb-1204-w3-3): each network's leader was dealt the other's agents.
 * - Breitenholz (ar28-create-268): the Thieves' Guild's leader was dealt an Underground agent.
 * - Vedavaram (ar28-create-430): the Black Circle's leader was dealt a Thieves' Guild agent of the ruling three.
 * - Nandakudi (ar28-create-239): kept.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig as newBirth, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { allegianceOf, handlerNameableOf, handlerPoolOf } from '../../../src/domain/people/allegiance.js';

/** BORN UNDER LAW 2 (the dial at 3, 2026-12-22): a second independent criminal power stands only under the law before the grid of governments. @param {any} c */
const birthConfig = (c) => ({ ...newBirth(c), _seatLawVersion: 2 });
const RIDERS = { _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {}, _randomizePriorities: true };
/** ACCEPT A's plan row w1-town-1's config (AR-28's measure base), the size set per town. */
const CREATE = Object.freeze({
  tradeRouteAccess: 'random_trade', culture: 'random_culture', contentProfile: 'grounded',
  contentBoundaries: null, settlementAgeMode: 'auto', settlementAgeYears: 0, monsterThreat: 'random_threat', priorityEconomy: 50,
  priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, magicExists: true, nearbyResourcesRandom: true,
  nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true,
  customName: '', customInstitutions: [], customResources: [], customTradeRoutes: [], powerDynamicsConfig: null,
  defenseScenarioConfig: null, ...RIDERS,
});

/** Every agent's handler, by name (agent -> handler). @param {any} t */
function handlersOf(t) {
  const name = new Map(t.npcs.map((/** @type {any} */ c) => [String(c.id), c.name]));
  return Object.fromEntries(t.npcs.filter((/** @type {any} */ c) => allegianceOf(c)?.handler).map((/** @type {any} */ c) => [c.name, name.get(allegianceOf(c)?.handler)]));
}
/** Every stored handler the AR-28 reader would withhold (agent -> handler). @param {any} t */
function crossedOf(t) {
  const nameable = handlerNameableOf(t);
  const byId = new Map(t.npcs.map((/** @type {any} */ c) => [String(c.id), c]));
  return t.npcs.flatMap((/** @type {any} */ c) => {
    const a = allegianceOf(c);
    const h = a?.handler ? byId.get(a.handler) : null;
    return a && h && !nameable(a.power || a.house, h) ? [`${c.name} -> ${h.name}`] : [];
  });
}

describe('D-2: a new town deals no handler who leads or sits in another independent criminal power', () => {
  /** @type {Record<string, any>} */ const town = {};
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    const born = (/** @type {number} */ i, /** @type {string} */ settType) => generateSettlementPipeline(birthConfig({ ...CREATE, settType }), null, { seed: `ar28-create-${i}`, customContent: {} });
    town.uax = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, culture: 'mesoamerican', magicExists: false, priorityMagic: 0, settType: 'city', ...RIDERS }), null, { seed: 'accb-1204-w3-12', customContent: {} });
    town.breit = born(4, 'city');
    town.veda = born(430, 'city');
    town.nanda = born(38, 'metropolis');
  }, 180000);

  it('the births: no stored handler crosses, and every agent is still handled', () => {
    expect(Object.values(town).map((t) => t.name)).toEqual(['Chalyahualco', 'Melantopia', 'Charmura', 'Disandra']); // RE-AIMED 2026-12-14 by NAME FORMS BUILD 7: the signed place words (N-124 point 5) rename this birth's town
    for (const t of Object.values(town)) {
      expect(crossedOf(t), t.name).toEqual([]);
      const agents = t.npcs.filter((/** @type {any} */ c) => allegianceOf(c));
      expect(agents.length, `anti-vacuity: ${t.name} holds agents`).toBeGreaterThan(0);
      expect(agents.filter((/** @type {any} */ c) => !allegianceOf(c)?.handler).map((/** @type {any} */ c) => c.name), t.name).toEqual([]);
    }
  });

  it('the re-deals, by name: each network is handled by its own people', () => {
    // RE-KEYED 2026-12-25: Chiatzonco (accb-1204-w3-3) -> Chalyahualco (accb-1204-w3-12), the lowest of its family where two networks stand and the admission moves an
    // agent (Chiatzonco has one network today, so nobody could cross): without it Two Dog and Eight Serpent go to other handlers
    expect(handlersOf(town.uax)).toEqual({ 'Nine Vulture': 'Three Flower', 'One Deer': 'Nine Wind', 'Eight Rabbit': 'Ten Rabbit', 'Five Grass': 'Nine Flower', 'Two Dog': 'Three Flower', 'Eight Serpent': 'Ten Rabbit' });
    // RE-AIMED 2026-12-22 (the names by people, the crime road): the same four births; Vedavaram's re-deal is named whole
    // RE-PINNED 2026-12-13 (NAME FORMS BUILD 5; the nineteenth chair's N-43 point 4 (h), signed in advance within bounds, a name, a sentence, a count or a digest alone): the three names of Breitenholz's re-deal
    // ("Liutgar Gärtner", "Aleidis Lenz", "Herbert Schwarz" -> "Liutgar Leonhard", "Aleidis Berger", "Herbert Licht"). THE CAUSE: the
    // Germanic-inspired name forms (N-43 (a)); the same two agents, handled by the same one of their own network.
    // RE-KEYED 2026-12-25: ar28-create-268 -> 4, the lowest city of the family where the admission moves an agent (one network stands in 268 today): without it
    // Theokritos and Theodora are handled by others
    expect(handlersOf(town.breit)).toEqual({ 'Theokritos son of Lichas': 'Bion son of Kephisophon', 'Theodora daughter of Hypsikles': 'Bion son of Kephisophon', 'Theodote of Enneaskopia': 'Theaitetos son of Exainetos' });
    // RE-KEYED BY IDENTITY 2026-12-23 (RUN 15; the forge's figures were set for the opening, 3d53e4737e to d4c98b156a): the same
    // seven agents and the same handlers' pool, dealt otherwise. Without the admission two of them, Kumarasena and Chandramukha, go to
    // the rival network, so the case is still the town's
    // RE-KEYED 2026-12-25: the same town and handlers, its agents dealt otherwise (seven, six today; the ranks, 7b38d8bb4): without the admission three of them,
    // Kumārasena, Ambaraprabhā and Somapāla, are handled by others
    expect(handlersOf(town.veda)).toEqual({ 'Kumārasena from Vellatala': 'Bhāratīdevī daughter of Shashi', 'Ambaraprabhā daughter of Milla': 'Bhāratīdevī daughter of Shashi', 'Vasudattā daughter of Ulhana': 'Sūryamatī daughter of Sujji', 'Kumudikādevī daughter of Lakshmaka': 'Ravi from Belpadra', Chandramukha: 'Ajināvatī daughter of Devaprasāda', Somapāla: 'Sūryamatī daughter of Sujji' });
    // kept: a handler of his own Guild who also sits in the criminal Senate (the governing power is set apart)
    // RE-KEYED 2026-12-25: ar28-create-239 -> 38, the lowest metropolis of the family whose governing power is a criminal one and whose handler sits in it too (239 is
    // governed by merchants today)
    expect(town.nanda.powerStructure.factions.find((/** @type {any} */ f) => f.isGoverning), 'premise: a criminal power governs').toMatchObject({ faction: 'Senate', category: 'criminal' });
    expect(handlersOf(town.nanda)['Devakī from Pūnwārī']).toBe('Mohan son of Manoratha');
  });

  it('the pool: `admits` takes a rival network\'s leader and member out; omitted, everyone stays', () => {
    const card = (/** @type {string} */ id, /** @type {Array<[string, number | null]>} */ ms, /** @type {string} */ house) => ({ id, name: id, memberships: ms.map(([power, rank]) => ({ power, rank })), institution: { kind: 'house', key: house } });
    const own = card('own', [["Thieves' Guild", 2]], 'Black market');
    const rivalHead = card('rival', [['The Underground', 1]], 'Smuggling network');
    const rivalMember = card('member', [['The Underground', 2]], 'Whisper market');
    const crimHouses = new Map([['Black market', {}], ['Smuggling network', {}], ['Whisper market', {}]]);
    const cards = [own, rivalHead, rivalMember];
    expect(handlerPoolOf(cards, "Thieves' Guild", crimHouses, 1).map((c) => c.id)).toEqual(['own', 'rival', 'member']);
    const settlement = { powerStructure: { factions: [{ faction: 'Council', isGoverning: true }, { faction: "Thieves' Guild", category: 'criminal' }, { faction: 'The Underground', category: 'criminal' }] } };
    const nameable = handlerNameableOf(settlement);
    expect(handlerPoolOf(cards, "Thieves' Guild", crimHouses, 1, (c) => nameable("Thieves' Guild", c)).map((c) => c.id)).toEqual(['own']);
  });
});
