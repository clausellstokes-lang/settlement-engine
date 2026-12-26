/**
 * tests/security/crisisMovesReaders.pglite.test.js: WHAT EACH HOUSE GAVE IN A CRISIS, on every road a reader takes (migrations 217 and 260 on the
 * whole chain, beside the page). No move speaks of a house or a power that is closed; with nothing closed every move stands; the houses that hold
 * back are the maker's own and are on no copy.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { PGLITE_BOOT_TIMEOUT_MS, T } from './makersOwnWordsBench.js';
import { newBench, ROADS, WHOLE, cardOf } from './newWordsBench.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { powerOfCrisis } from '../../src/domain/institutions/crisisMoves.js';
import { HOLDERS_HOUSES } from '../../src/domain/seat/readerFace.js';
import { STRESS_POWER_FACES } from '../../src/data/stressPowerFaces.js';
import * as unsaid from '../../src/domain/seat/crisisMovesUnsaid.js';
import { crisisTownWith, loadGenerationLawPayloads, movesOf } from '../helpers/crisisTowns.js';

const pageOf = (s, closed = [], full = false) => movesOf(projectShareVeil(toPublicSafe(s, { full }), writeShareVeil({}, closed.map((address) => ({ address, hidden: true })))));
const recordOf = (v) => v.data ?? v.dossier ?? v.settlement;
const withRow = (s, row, next) => ({ ...s, powerStructure: { ...s.powerStructure, factions: s.powerStructure.factions.map((f) => (f === row ? next : f)) } });

/** A power that works in secret by its nature: the criminals' own, and one its crisis raises in secret. */
const isSecret = (f) => f.category === 'criminal' || STRESS_POWER_FACES.some((x) => x.veiled && x.power === f.faction);

describe('the houses\' moves in a crisis, on every road a reader takes', () => {
  let w;
  let siege;
  let famine;
  let held;
  let seated;
  let guard;
  let grain;
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    const oneGuard = (s) => s.powerStructure.factions.filter((f) => f.category === 'military');
    siege = crisisTownWith('under_siege', (s) => s.crisisHolds?.length > 0 && movesOf(s).filter((m) => m.to === 'military').length > 2 && oneGuard(s).length === 1 && !oneGuard(s)[0].isGoverning && oneGuard(s)[0].hidden !== true);
    [guard] = oneGuard(siege);
    famine = crisisTownWith('famine', (s) => movesOf(s).some((m) => m.to === 'own') && !!powerOfCrisis(s.powerStructure.factions, 'famine'));
    grain = powerOfCrisis(famine.powerStructure.factions, 'famine');
    held = crisisTownWith('occupied', (s) => movesOf(s).length > 0 && s.powerStructure.factions.some(isSecret));
    seated = crisisTownWith('famine', (s) => s.powerStructure.factions.some((f) => f.isGoverning && f.category === 'noble') && movesOf(s).some((m) => m.to === 'government'));
    w = await newBench();
  }, PGLITE_BOOT_TIMEOUT_MS);
  /** What each road sends of a settlement with these cards closed. */
  const sent = async (town, hide = [], full = false) => {
    await w.share(town);
    if (full) await w.q('update public.settlements set gallery_share_dm = true where id = $1', [T]);
    return w.served([], { hide });
  };

  it('the two tables are one', async () => {
    const [t] = await w.q('select public._reader_move_kinds() as kinds, public._reader_crisis_powers() as powers');
    expect(t).toEqual({ kinds: JSON.parse(JSON.stringify(unsaid.MOVE_KINDS)), powers: JSON.parse(JSON.stringify(unsaid.CRISIS_POWERS)) });
  });

  it('with nothing closed the moves stand whole on each road; the houses that hold back, and what the settlement remembers of its seats, are on none, the whole share among them', async () => {
    const remembers = { ...siege, townPlaces: { ...siege.townPlaces, seats: [{ power: 'Religion', id: null }] } };
    const pass = async (/** @type {boolean} */ full) => {
      const all = await sent(remembers, [], full);
      for (const road of ROADS) {
        expect(movesOf(recordOf(all[road])), `${road} full ${full}`).toEqual(movesOf(siege));
        // anchored: the settlement holds both (beforeAll asks for one that holds back), and the road sends its moves
        for (const own of ['crisisHolds', 'townPlaces']) {
          expect(JSON.stringify(all[road]).includes(own), `${own}: ${road} full ${full}`).toBe(false);
          expect(JSON.stringify(toPublicSafe(remembers, { full })).includes(own), `${own}: the page, full ${full}`).toBe(false);
        }
      }
    };
    await pass(false);
    await pass(true);
  });

  it('a closed house\'s move leaves every road, and no other', async () => {
    const { house } = movesOf(siege)[0];
    const hide = [cardOf('institution', siege.institutions.find((i) => i.name === house))];
    const rest = movesOf(siege).filter((m) => m.house !== house);
    const pass = async (/** @type {boolean} */ full) => {
      const all = await sent(siege, hide, full);
      expect(pageOf(siege, hide, full)).toEqual(rest);
      for (const road of ROADS) {
        expect(recordOf(all[road]).institutions.some((i) => i.name === house), `positive control: ${road}`).toBe(true);
        expect(movesOf(recordOf(all[road])), `${road} full ${full}`).toEqual(rest);
      }
    };
    await pass(false);
    await pass(true);
  });

  const renamed = () => ({ ...grain, faction: 'The Barn Keepers', formerNames: [grain.faction] });
  const others = (s, to) => movesOf(s).filter((m) => m.to !== to);
  it.each([
    ['the guard, hidden', () => [withRow(siege, guard, { ...guard, hidden: true }), [], others(siege, 'military')]],
    ['the guard, closed', () => [siege, [cardOf('faction', guard)], others(siege, 'military')]],
    ['the crisis\'s own, hidden', () => [withRow(famine, grain, { ...grain, hidden: true }), [], others(famine, 'own')]],
    ['the crisis\'s own, renamed and hidden', () => [withRow(famine, grain, { ...renamed(), hidden: true }), [], others(famine, 'own')]],
    ['the crisis\'s own, renamed and closed', () => [withRow(famine, grain, renamed()), [cardOf('faction', renamed())], others(famine, 'own')]],
  ])('a move to a power that is hidden, or whose card is closed, leaves every road, and no other: %s', async (what, made) => {
    const [town, hide, left] = made();
    expect(movesOf(town).length, 'positive control').toBeGreaterThan(left.length);
    expect(pageOf(town, hide)).toEqual(left);
    const all = await sent(town, hide);
    for (const road of ROADS) expect(movesOf(recordOf(all[road])), road).toEqual(left);
    if (what !== 'the guard, hidden') return;
    const whole = await sent(town, hide, true); // the maker's own opening of everything
    for (const road of WHOLE) expect(movesOf(recordOf(whole[road])), `the whole share: ${road}`).toEqual(movesOf(town));
  });

  it('where the power in the seat is hidden, no move speaks of it nor of a house of its government; the moves to whoever rules stand', async () => {
    const ruler = seated.powerStructure.factions.find((f) => f.isGoverning);
    const house = HOLDERS_HOUSES.nobility[0];
    const town = withRow(seated, ruler, { ...ruler, hidden: true });
    town.institutions = [...town.institutions, { name: house, category: 'government' }];
    town.powerStructure.crisisMoves = [...movesOf(seated), { house, crisis: 'famine', to: 'own', part: 0.2 }, { house: movesOf(seated)[0].house, crisis: 'famine', to: 'noble', part: 0.1 }];
    expect(pageOf(town)).toEqual(movesOf(seated));
    const all = await sent(town);
    for (const road of ROADS) expect(movesOf(recordOf(all[road])), road).toEqual(movesOf(seated));
  });

  it('a power that works in secret is named by no move of a birth, and the moves of its settlement stand', async () => {
    const secret = held.powerStructure.factions.filter(isSecret);
    expect(secret.length, 'positive control').toBeGreaterThan(0);
    const own = powerOfCrisis(held.powerStructure.factions, 'occupied');
    expect(own, 'positive control: the one its moves go to').toBeTruthy();
    expect([secret.includes(own), [...new Set(movesOf(held).map((m) => m.to))]]).toEqual([false, ['own']]);
    // the same with a power hidden from its birth beside it
    const beside = { ...held, powerStructure: { ...held.powerStructure, factions: [...held.powerStructure.factions, { faction: 'The Quiet Table', category: 'other', power: 15, hidden: true, desc: 'x' }] } };
    for (const town of [held, beside]) {
      expect(pageOf(town)).toEqual(movesOf(held));
      const all = await sent(town);
      for (const road of ROADS) {
        expect(movesOf(recordOf(all[road])), road).toEqual(movesOf(held));
        expect(JSON.stringify(all[road]).includes('The Quiet Table'), road).toBe(false); // anchored: the road sends the moves, on the line above
      }
    }
  });
});

// What is proven here stands beneath the last cut, and is read there (tests/helpers/beneathGmOnly.js says why).
import { vi } from 'vitest';
import { proveBeneath } from '../helpers/beneathGmOnly.js';
proveBeneath();
vi.mock('../../src/domain/display/gmOnly.js', async (original) => (await import('../helpers/beneathGmOnly.js')).beneath(original));
