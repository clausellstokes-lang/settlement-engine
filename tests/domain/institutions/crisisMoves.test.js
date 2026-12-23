/**
 * IN A CRISIS EACH HOUSE DECIDES FOR ITSELF (R128, the owner's words of 2026-12-23: "temporarily some or all of the institutions, or the
 * relevant institutions, take their contributions from someplace else and give it to the military"), and its trade, its people's ties and the
 * powers' quarrels weigh on the answer (R129); how far the whole place rallies comes first (R130: "everyone supports the military vs a select
 * few"); and the power the crisis calls for always throws weight, whether or not it takes the seat (R131, R132: "within the top three powers
 * ... could be weaker than the ruler, could be stronger, could temporarily rule"). All of the same night.
 * @guards src/data/crisisMoves.js, src/domain/institutions/crisisMoves.js, src/domain/institutions/crisisAnswers.js, src/domain/institutions/houseTrade.js,
 *   src/domain/institutions/houseBonds.js, src/generators/power/crisisFigures.js, src/generators/power/crisisBonds.js
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { CRISIS_MOVES, CRISIS_NEED, FLOOR_OF_A_RISE, HOUSE_GROUPS, POWERS_OF_CRISIS } from '../../../src/data/crisisMoves.js';
import { BACKING_ROWS, backingRowFor } from '../../../src/data/institutionBacking.js';
import { crisisMovesOf, rallyOf, standingOfPlace } from '../../../src/domain/institutions/crisisAnswers.js';
import { hasItsFloor, risingKinds, sharesAfterMove, writtenMoves } from '../../../src/domain/institutions/crisisMoves.js';
import { houseBondsOf, heldBackOf } from '../../../src/domain/institutions/houseBonds.js';
import { tradePartnersOf } from '../../../src/domain/institutions/houseTrade.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { toPublicSafe } from '../../../src/domain/display/publicSafe.js';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';

const houses = (/** @type {string[]} */ ...names) => names.map((name) => ({ name }));
const siege = [{ type: 'under_siege' }];
const TOWN = houses('Blacksmiths (3-10)', 'Smelter', 'Town granary', 'Weekly market', 'Parish churches (2-5)', 'Jeweller', "Hunter's lodge", 'Town watch', 'Mills (2-5)', 'Inn (multiple)', 'Hired blades', 'Town hall');
const ask = (/** @type {any} */ seed, more = {}, crises = siege, list = TOWN) => crisisMovesOf(list, crises, { seed, raised: () => true, ...more });
const SEEDS = Array.from({ length: 300 }, (_, i) => `ask-${i}`);

describe('the table', () => {
  it('names houses of the catalogue alone, each in one group', () => {
    const known = new Set(Object.keys(BACKING_ROWS));
    const keys = Object.values(HOUSE_GROUPS).flat();
    expect(keys.filter((key) => !known.has(key))).toEqual([]);
    expect(keys.length).toBe(new Set(keys).size);
    const named = Object.values(CRISIS_MOVES).flat().flatMap((s) => [...s.close, ...s.touched]);
    expect(named.filter((n) => !Object.hasOwn(HOUSE_GROUPS, n) && !known.has(n))).toEqual([]);
    expect(Object.values(CRISIS_NEED).flatMap((n) => n.groups).filter((g) => !Object.hasOwn(HOUSE_GROUPS, g))).toEqual([]);
  });

  it('sends nobody to a power that works in secret, nor to Organized Crime', () => {
    expect(Object.values(CRISIS_MOVES).flat().map((s) => s.to).filter((to) => !['own', 'any', 'military', 'religious', 'noble', 'merchant'].includes(to))).toEqual([]);
    expect(Object.values(POWERS_OF_CRISIS).flat().filter((name) => /Old Faith|Resistance|Infiltrat|Crime/i.test(name))).toEqual([]);
  });
});

describe('a house\'s answer', () => {
  it('is read off the seed and its name: the same for the same place, whatever the order of the houses', () => {
    expectNoSeedFailures(collectSeedFailures(SEEDS.slice(0, 40), (seed) => {
      const forward = Object.fromEntries(ask(seed));
      expect(Object.fromEntries(ask(seed, {}, siege, [...TOWN].reverse()))).toEqual(forward);
    }), 'the order of the houses moves no answer');
    expect(new Set(SEEDS.map((seed) => JSON.stringify([...ask(seed).keys()]))).size).toBeGreaterThan(50); // two besieged towns come out differently
  });

  it('never gives more than half, never what it owes Organized Crime, and gives exactly what the others lose', () => {
    expectNoSeedFailures(collectSeedFailures(SEEDS, (seed) => {
      for (const [house, move] of ask(seed)) {
        expect(move.part).toBeLessThanOrEqual(0.5);
        const row = /** @type {any} */ (backingRowFor(house));
        const { shares, given } = sharesAfterMove(row.shares, move);
        expect(shares.criminal).toBe(row.shares.criminal);
        expect(Object.values(shares).reduce((a, b) => a + b, 0) + given).toBeCloseTo(1, 9);
      }
    }), 'no house gives more than half, nor what it owes Organized Crime');
  });

  const times = (/** @type {string} */ house, more = {}) => SEEDS.filter((seed) => ask(seed, more).has(house)).length / SEEDS.length;

  it('comes from the houses whose work stands close far more often than from the rest, and never from one that backs the power whole', () => {
    expect(times('Blacksmiths (3-10)')).toBeGreaterThan(0.6);
    expect(times('Blacksmiths (3-10)')).toBeGreaterThan(times('Smelter'));
    expect(times('Smelter')).toBeGreaterThan(times('Jeweller') + 0.1);
    const plague = SEEDS.map((seed) => ask(seed, { trust: -1 }, [{ type: 'plague_onset' }], [...TOWN, ...houses('Small hospital', 'Almshouse')]));
    const toReligion = (/** @type {string} */ house) => plague.filter((m) => m.get(house)?.to === 'religious').length;
    expect([toReligion('Small hospital'), toReligion('Almshouse')]).toEqual([0, 0]); // they give Religion all they have already
    expect(toReligion('Weekly market')).toBeGreaterThan(0);
  });

  it('an outlaw house, an unknown one, and any house in a crisis nobody knows of, move nothing', () => {
    expect(SEEDS.filter((seed) => ask(seed, {}, siege, houses('Underground network', 'The Long Table')).size)).toEqual([]);
    expect(SEEDS.filter((seed) => ask(seed, {}, [{ type: 'infiltrated' }]).size)).toEqual([]);
    expect(ask('x', {}, []).size).toBe(0);
  });

  it('may be to stand by whoever rules: more often the more they were trusted, and never in a crisis of their own making', () => {
    const loyal = (more = {}, crises = siege) => SEEDS.reduce((sum, seed) => sum + [...ask(seed, more, crises).values()].filter((m) => m.to === 'government').length, 0);
    expect(loyal({ trust: 1 })).toBeGreaterThan(2 * loyal({ trust: -1 }));
    expect(loyal({ trust: -1 })).toBeGreaterThan(0);
    expect(loyal({ trust: 1 }, [{ type: 'indebted' }])).toBe(0);
  });

  it('a crisis\'s own power always has one house behind it', () => {
    for (const type of ['famine', 'indebted', 'religious_conversion', 'mass_migration', 'slave_revolt', 'insurgency']) {
      expectNoSeedFailures(collectSeedFailures(SEEDS.slice(0, 60), (seed) => {
        const moves = ask(seed, { bond: () => -1 }, [{ type }], houses('Jeweller', 'Town hall'));
        expect([type, seed, [...moves.values()].some((m) => m.to === 'own' && m.part > 0)]).toEqual([type, seed, true]);
      }), `${type}: one house stands behind the crisis's own power`);
    }
  });
});

describe('how far the place rallies', () => {
  const list = (/** @type {Array<[string | undefined, number]>} */ ...rows) => rows.map(([group, weight]) => ({ group, row: { weight } }));
  const rally = (/** @type {any} */ held, /** @type {number} */ unity) => SEEDS.map((seed) => rallyOf(held, 'under_siege', { seed, unity }));
  const mean = (/** @type {number[]} */ a) => a.reduce((x, y) => x + y, 0) / a.length;

  it('further the less it has to meet the crisis with, and the better it holds together; one roll keeps two like places apart', () => {
    const [bare, walled] = [list(['trade', 9]), list(['trade', 4], ['walls', 5])];
    expect(mean(rally(bare, 0))).toBeGreaterThan(mean(rally(walled, 0)) + 0.5);
    expect(mean(rally(bare, 1))).toBeGreaterThan(mean(rally(bare, -1)) + 0.5);
    expect(new Set(rally(bare, 0)).size).toBeGreaterThan(100);
    expect(Math.min(...rally(walled, -1))).toBeGreaterThanOrEqual(-1);
    expect(Math.max(...rally(bare, 1))).toBeLessThanOrEqual(2);
  });

  it('from a select few of its houses to nearly all of them', () => {
    const [walls, bare] = [/watch|wall|garrison|barracks|blades/i, TOWN.filter((h) => !/watch|wall|garrison|barracks|blades/i.test(h.name))];
    expect(TOWN.some((h) => walls.test(h.name))).toBe(true);
    const answers = [...SEEDS.map((seed) => ask(seed, { unity: 1 }, siege, bare)), ...SEEDS.map((seed) => ask(seed, { unity: -1 }))];
    const able = new Set(answers.flatMap((m) => [...m.keys()])).size; // a watch or a band of hired blades has nothing left to bring
    const joined = answers.map((m) => m.size / able);
    expect(joined.filter((share) => share <= 0.35).length).toBeGreaterThan(20);
    expect(joined.filter((share) => share >= 0.75).length).toBeGreaterThan(20);
  });

  it('trust is what the place\'s fortune gave its ruler; smallness and quiet between its powers hold it together', () => {
    const at = (/** @type {string} */ tier, /** @type {string} */ fortune, /** @type {any} */ conflicts = null) => standingOfPlace({ tier, economicState: { prosperityStanding: fortune }, conflicts });
    expect([at('town', 'Comfortable').trust, at('town', 'Struggling').trust]).toEqual([0, -1]);
    expect(at('town', 'Prosperous').trust).toBeGreaterThan(0);
    expect(at('thorp', 'Moderate').unity).toBeGreaterThan(at('city', 'Moderate').unity);
    expect(at('town', 'Moderate', []).unity).toBeGreaterThan(at('town', 'Moderate', [{ intensity: 'High' }, { intensity: 'Moderate' }]).unity);
  });
});

describe('the power the crisis calls for', () => {
  it('throws weight as one of the three strongest and at least half as strong as whoever rules', () => {
    expect([FLOOR_OF_A_RISE.place, FLOOR_OF_A_RISE.ofTheRuler]).toEqual([3, 0.5]);
    expect(hasItsFloor(12, 24, [24, 20, 5])).toBe(true); // weaker than the ruler, and third
    expect(hasItsFloor(11, 24, [24, 20, 5])).toBe(false); // under half of the ruler
    expect(hasItsFloor(14, 15, [15, 20, 16])).toBe(false); // fourth
    expect([risingKinds('under_siege', false), risingKinds('famine', true), risingKinds('occupied', true)]).toEqual([['military'], ['own'], []]);
  });

  it('is called for again until it has its floor, and never without end', () => {
    let calls = 0;
    const plain = ask('again-1', { unity: -1 });
    const pressed = ask('again-1', { unity: -1, enough: () => { calls += 1; return calls > 4; } });
    expect(pressed.size).toBeGreaterThan(plain.size);
    calls = 0;
    ask('again-1', { enough: () => { calls += 1; return false; } });
    expect(calls).toBeLessThan(20);
  });
});

describe('its trade', () => {
  it('is read from the recipes of supply, both ways', () => {
    const partners = tradePartnersOf(houses('Smelter', 'Blacksmiths (3-10)', 'Mills (2-5)', 'Bakers (5-15)', 'Jeweller'));
    expect(partners.get('Smelter')).toContain('Blacksmiths (3-10)');
    expect(partners.get('Blacksmiths (3-10)')).toContain('Smelter');
    expect(partners.get('Bakers (5-15)')).toContain('Mills (2-5)');
    expect([...partners].filter(([house, with_]) => with_.includes(house) || with_.some((other) => !partners.get(other)?.includes(house)))).toEqual([]);
  });

  it('brings a house in more often, and for more, where its partners stand behind the power', () => {
    const list = houses('Smelter', 'Blacksmiths (3-10)');
    const partners = tradePartnersOf(list);
    const with_ = SEEDS.flatMap((seed) => ask(seed, { partners }, siege, list).get('Smelter')?.part ?? []);
    const without = SEEDS.flatMap((seed) => ask(seed, {}, siege, list).get('Smelter')?.part ?? []);
    expect(with_.length).toBeGreaterThan(without.length);
    expect(with_.reduce((a, b) => a + b, 0) / with_.length).toBeGreaterThan(without.reduce((a, b) => a + b, 0) / without.length);
  });
});

/** A place with a smithy, a potter, a garrison; `ties` and `conflicts` as the case needs them. */
const place = (/** @type {any[]} */ ties, /** @type {any[]} */ conflicts = [], more = {}) => {
  const at = (/** @type {string} */ id, /** @type {string} */ key, /** @type {any[]} */ memberships, veiled = false) => ({ id, name: id, institution: { kind: 'house', key, veiled }, memberships });
  return {
    institutions: houses('Blacksmiths (3-10)', 'Potter', 'Town watch', 'Barracks', 'Town hall'),
    powerStructure: { seat: { from: 'born', kind: 'government' }, factions: [
      { faction: 'Officials', power: 40, isGoverning: true, category: 'government' }, { faction: 'Military', power: 30, category: 'military' }, { faction: 'Artisans', power: 30, category: 'craft' },
    ] },
    npcs: [
      at('captain', 'Barracks', [{ power: 'Military', rank: 1, share: 1 }]), at('watchman', 'Town watch', [{ power: 'Military', rank: null, share: 1 }]),
      at('smith', 'Blacksmiths (3-10)', [{ power: 'Artisans', rank: 1, share: 1 }]), at('striker', 'Blacksmiths (3-10)', [{ power: 'Artisans', rank: null, share: 1 }]),
      at('spy', 'Barracks', [{ power: 'Military', rank: null, share: 1, veiled: true }]), at('ghost', 'Blacksmiths (3-10)', [{ power: 'Artisans', rank: null, share: 1 }], true),
    ],
    relationships: ties.map(([from, to, type, archetypeKey], i) => ({ id: `t${i}`, from, to, type, archetypeKey })), conflicts, ...more,
  };
};
const bond = (/** @type {any} */ s, house = 'Blacksmiths (3-10)', to = 'military') => houseBondsOf(s)(house, to, 'under_siege')?.value ?? null;

describe('its people and the powers\' quarrels', () => {
  it('add up: whoever leads counts double, and two friendships outweigh one feud', () => {
    expect(bond(place([]))).toBe(0);
    const heads = bond(place([['smith', 'captain', 'rival']]));
    const hands = bond(place([['striker', 'watchman', 'rival']]));
    expect(heads).toBeLessThan(/** @type {number} */ (hands));
    expect(hands).toBeLessThan(0);
    expect(bond(place([['smith', 'watchman', 'rival'], ['striker', 'watchman', 'ally'], ['striker', 'captain', 'ally']]))).toBeGreaterThan(0);
  });

  it('a conflict between the power it mostly backs and the rising one counts against, a high one twice', () => {
    const parties = ['Artisans', 'Military'];
    expect(bond(place([], [{ parties, intensity: 'high' }]))).toBeCloseTo(2 * /** @type {number} */ (bond(place([], [{ parties, intensity: 'moderate' }]))), 9);
    expect(bond(place([], [{ parties: ['Officials', 'Military'], intensity: 'high' }]))).toBe(0);
  });

  it('no secret tie counts: a debt, a hold, a handler, a hidden member, a hidden person', () => {
    for (const tie of [['smith', 'captain', 'debtor_creditor'], ['smith', 'captain', 'political'], ['smith', 'captain', 'enemy', 'handler_ring'], ['smith', 'spy', 'enemy'], ['ghost', 'captain', 'enemy']]) {
      expect([tie, bond(place([tie]))]).toEqual([tie, 0]);
    }
  });

  it('a bad bond stops a house whose work is not close, and slows one whose work is to the least there is', () => {
    const with_ = (/** @type {number} */ value) => SEEDS.map((seed) => ask(seed, { bond: () => value }, siege, houses('Blacksmiths (3-10)', 'Jeweller')));
    const [plain, bad, good] = [with_(0), with_(-1), with_(1)];
    const moved = (/** @type {typeof plain} */ all, /** @type {string} */ house) => all.filter((m) => (m.get(house)?.part || 0) > 0);
    expect(moved(bad, 'Jeweller')).toEqual([]);
    expect(moved(bad, 'Blacksmiths (3-10)').length).toBe(moved(plain, 'Blacksmiths (3-10)').length);
    expect(new Set(moved(bad, 'Blacksmiths (3-10)').map((m) => m.get('Blacksmiths (3-10)')?.part))).toEqual(new Set([0.1]));
    expect(moved(good, 'Jeweller').length).toBeGreaterThan(moved(plain, 'Jeweller').length);
    // one step of nearness at most: a friend's jeweller moves about as often as a house the crisis touches, not as a smithy
    expect(moved(good, 'Jeweller').length).toBeLessThan(moved(plain, 'Blacksmiths (3-10)').length);
  });

  it('who holds back is named with the reason the record can give, and only there', () => {
    const s = place([['smith', 'captain', 'rival']], [], { crisisHolds: [{ house: 'Blacksmiths (3-10)', crisis: 'under_siege', to: 'military' }, { house: 'Potter', crisis: 'under_siege', to: 'military' }] });
    const [row, ...more] = heldBackOf(s).get('Military') || [];
    expect([row.house, row.tie?.a.name, row.tie?.b.name, more.length]).toEqual(['Blacksmiths (3-10)', 'smith', 'captain', 0]);
    expect(heldBackOf({ ...s, relationships: [] }).size).toBe(0);
  });
});

describe('a forged place', () => {
  beforeAll(loadGenerationLawPayloads);
  const forge = (/** @type {string[]} */ crises, settType = 'town', n = 0, law = 3) => generateSettlementPipeline({ ...birthConfig({ settType, selectedStresses: crises, selectedStressesRandom: false }), _seatLawVersion: law }, null, { seed: `houses-${settType}-${n}`, customContent: {} });

  it('under siege holds the houses\' answers beside its powers, which still make a hundred; without a crisis, or under an older law, none', () => {
    let held = 0;
    for (const size of ['thorp', 'village', 'town']) for (const n of [0, 1, 2]) {
      const s = forge(['under_siege'], size, n);
      expect(s.powerStructure.factions.reduce((/** @type {number} */ a, /** @type {any} */ f) => a + f.power, 0)).toBe(100);
      for (const m of s.powerStructure.crisisMoves || []) expect([['military', 'government'].includes(m.to), m.part > 0 && m.part <= 0.5, Object.hasOwn(m, 'less')]).toEqual([true, true, false]);
      const rows = s.powerStructure.factions;
      const [military, ruler] = [rows.find((/** @type {any} */ f) => f.faction === 'Military'), rows.find((/** @type {any} */ f) => f.isGoverning)];
      expect([size, n, Boolean(military && ruler)]).toEqual([size, n, true]);
      if (military !== ruler) expect([size, n, military.power >= 0.45 * ruler.power, rows.filter((/** @type {any} */ f) => f.power > military.power).length < 3]).toEqual([size, n, true, true]);
      held += s.crisisHolds?.length || 0;
      // the reader's face: this key is the maker's own
      expect(Object.hasOwn(/** @type {any} */ (toPublicSafe(s)), 'crisisHolds')).toBe(false);
      const calm = forge([], size, n);
      expect([calm.powerStructure.crisisMoves, calm.crisisHolds]).toEqual([undefined, undefined]);
    }
    expect(held).toBeGreaterThan(0);
    expect(forge(['under_siege'], 'town', 0, 2).powerStructure.crisisMoves).toBeUndefined();
  }, 120_000);
});

it('the catalogue still has rows for the houses these cases name', () => {
  const rows = BACKING_ROWS && TOWN.map((h) => [h.name, Boolean(backingRowFor(h.name))]);
  expect(rows.filter(([, stands]) => !stands)).toEqual([]);
  expect(writtenMoves(new Map())).toEqual({ crisisMoves: [], crisisHolds: [] });
});
