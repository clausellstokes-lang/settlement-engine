/**
 * rulerChoose.test.js: THE MAKER CHOOSES WHO RULES (R82). The mark moves and no figure; the Elders or the Officials come and go with the seat;
 * the reason is the facts'; the cut of legitimacy once; nothing tells that it was chosen; a reader's page tells nothing of a criminal ruler.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import choose, { rulerChoicesOf } from '../../../src/domain/townEdit/rulerChoose.js';
import { governmentChoicesOf } from '../../../src/domain/townEdit/governmentChoose.js';
import { withRulerPlaceCut } from '../../../src/domain/factions/legitimacyPlace.js';
import { recordInvariants } from '../../../src/domain/edit/recordInvariants.js';
import { whyLineOf } from '../../../src/domain/seat/whyThisGovernment.js';
import { publicVeiledRecordOf, toPublicSafe } from '../../../src/domain/display/publicSafe.js';
import { buildShareCardSvg, settlementToShareSummary } from '../../../src/lib/shareImage.js';
import { GOVERNMENT_BOXES } from '../../../src/data/governmentGrid.js';
import { expectAbsentWithAnchor } from '../../helpers/anchoredNegatives.js';

const copy = (x) => JSON.parse(JSON.stringify(x));
const forge = (settType, seed) => copy(generateSettlementPipeline({ settType, _seatLawVersion: 3 }, null, { seed, customContent: {} }));
let CITY; let TOWN;
beforeAll(() => { CITY = forge('city', 'ch-city-0'); TOWN = forge('town', 'ch-town-2'); });
const seat = (s, power) => {
  const done = applyTownChange({ id: 'r', name: s.name, settlement: copy(s) }, { kind: 'choose-ruler', power });
  expect(done.ok, `${power}: ${done.code} ${JSON.stringify(done.detail)}`).toBe(true);
  return done.town.settlement;
};
const figures = (s) => Object.fromEntries(s.powerStructure.factions.map((f) => [f.faction, f.power]));
const marked = (s) => s.powerStructure.factions.filter((f) => f.isGoverning).map((f) => f.faction);
const first = (s, power) => s.npcs.find((n) => (n.memberships || []).some((m) => m.power === power && m.rank === 1));

describe('who may be chosen', () => {
  test('the powers of the list and the Officials beside them; no bloc; nobody while the occupiers rule', () => {
    expect(rulerChoicesOf(TOWN).map((c) => c.id).sort()).toEqual(['Artisans', 'Gentry', 'Merchants', 'Military', 'Officials', 'Religion']);
    expect(rulerChoicesOf(TOWN).filter((c) => c.on).map((c) => c.id)).toEqual(['Artisans']);
    const withBloc = copy(TOWN);
    withBloc.powerStructure.factions.push({ faction: 'The Creditors', of: 'merchant', category: 'economy', power: 5 });
    expectAbsentWithAnchor(rulerChoicesOf(withBloc).map((c) => c.id), 'The Creditors', 'Artisans');
    const held = copy(TOWN);
    held.powerStructure.seat.kind = 'occupation';
    expect(rulerChoicesOf(held)).toEqual([]);
    expect(choose.apply(held, { kind: 'choose-ruler', power: 'Merchants' })).toEqual({ ok: false, code: 'not_an_option' });
    expect(choose.apply(copy(TOWN), { kind: 'choose-ruler', power: 'Artisans' })).toEqual({ ok: false, code: 'not_an_option' });
  });
});

describe('the choice', () => {
  test('the mark moves and no figure; the government and the title are the new power\'s; the former ruler stays; no house changes', () => {
    const s = seat(TOWN, 'Merchants');
    expect(marked(s)).toEqual(['Merchants']);
    expect(figures(s)).toEqual(figures(TOWN));
    const { seat: laid } = s.powerStructure;
    expect(laid).toMatchObject({ kind: 'merchant', officePart: 0 });
    expect(GOVERNMENT_BOXES.filter((b) => b.power === 'merchants').map((b) => b.key)).toContain(laid.box);
    expect(governmentChoicesOf(s).filter((c) => c.on)).toHaveLength(1);
    expect(first(s, 'Merchants').id).toBe(first(TOWN, 'Merchants').id);
    expect(first(s, 'Artisans').id).toBe(first(TOWN, 'Artisans').id);
    expect(s.npcs.map((n) => n.id)).toEqual(TOWN.npcs.map((n) => n.id));
    expect(s.institutions.map((i) => i.name)).toEqual(TOWN.institutions.map((i) => i.name));
    expect(recordInvariants(s)).toEqual(recordInvariants(TOWN));
  });
  test('the Officials come onto the list with the seat at their own weight, and leave it with the seat', () => {
    const s = seat(TOWN, 'Officials');
    expect(marked(s)).toEqual(['Officials']);
    expect(figures(s).Officials).toBe(19); // 23 beside a hundred
    expect(first(s, 'Officials')).toBeTruthy();
    const back = seat(s, 'Artisans');
    expectAbsentWithAnchor(Object.keys(figures(back)), 'Officials', 'Artisans');
    expect(marked(back)).toEqual(['Artisans']);
    for (const [name, figure] of Object.entries(figures(TOWN))) expect(Math.abs(figures(back)[name] - figure), name).toBeLessThanOrEqual(1);
  });
  test('the reason is read from the facts, and the cut of the place is taken once', () => {
    const strongest = seat(TOWN, 'Merchants');
    expect(strongest.powerStructure.seat.why).toEqual({ seat: 'strongest', way: [] });
    expect(strongest.powerStructure.publicLegitimacy.breakdown.place).toBeUndefined();
    expect(strongest.powerStructure.publicLegitimacy.score).toBe(TOWN.powerStructure.publicLegitimacy.score - TOWN.powerStructure.publicLegitimacy.breakdown.place);
    const weak = seat(TOWN, 'Gentry');
    expect(whyLineOf(weak)).toMatch(/though the Merchants are stronger/);
    expect(weak.powerStructure.publicLegitimacy.breakdown.place).toBeLessThan(0);
    expect(withRulerPlaceCut(weak).powerStructure.publicLegitimacy).toEqual(weak.powerStructure.publicLegitimacy);
  });
  test('no line of the record tells that it was chosen', () => {
    const s = seat(TOWN, 'Merchants');
    for (const key of ['previousGovernments', 'stability', 'conflicts']) expect(s.powerStructure[key], key).toEqual(TOWN.powerStructure[key]);
    // the old line stands, and only the government's name in it is the new one's
    expect(s.powerStructure.recentConflict).toBe(TOWN.powerStructure.recentConflict.replaceAll('Guild Council', s.powerStructure.government));
    expect(s.powerStructure.factionRelationships).toEqual(TOWN.powerStructure.factionRelationships);
    const told = (x) => JSON.stringify(x.powerStructure).match(/ascendant|appointment|fell_from_power|chosen/gi) ?? [];
    expect(told(s)).toEqual(told(TOWN));
  });
});

describe('Organized Crime, chosen by the maker', () => {
  test('nothing on a reader\'s page, in a share or in the readings of a place tells it', () => {
    const s = seat(CITY, 'Organized Crime');
    expect(marked(s), 'anchored: the maker\'s own record says it').toEqual(['Organized Crime']);
    const honest = seat(seat(CITY, 'Merchants'), 'Officials');
    for (const [road, of] of [['players', toPublicSafe], ['readings', publicVeiledRecordOf]]) {
      const [r, twin] = [of(copy(s)), of(copy(honest))];
      expect(marked(r), road).toEqual(['Officials']);
      expect(r.powerStructure.seat.kind, road).toBe('government');
      expect(Object.keys(r.powerStructure.seat), road).toEqual(Object.keys(twin.powerStructure.seat));
      expect(JSON.stringify(r), road).not.toMatch(/Organized Crime/i); // anchored: the maker's record above names it
      expect(JSON.stringify(r.powerStructure), road).not.toMatch(/criminal/i);
      // the people of a criminal trade are the ones the same city shows with the Officials truly in the seat, and never one more
      const trade = (x) => x.npcs.filter((n) => n.category === 'criminal').map((n) => n.name);
      expect(trade(twin).length, road).toBeGreaterThan(0);
      expect(trade(twin), road).toEqual(expect.arrayContaining(trade(r)));
    }
    const picture = settlementToShareSummary(s);
    expect(JSON.stringify([picture, buildShareCardSvg(picture)])).toContain(s.name);
    expect(JSON.stringify([picture, buildShareCardSvg(picture)])).not.toMatch(/Organized Crime|criminal/i); // anchored: the same picture and card are found to name the town on the line above
  });
});
