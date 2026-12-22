/**
 * tests/domain/seat/seatRead.test.js: THE DOMAIN'S READERS OF A GOVERNMENT AND A SEAT (GOVERNMENT ONE 5).
 *   (a) a saved town's figures hold: weighed as it was born, no score, band, count or place moves when its council leaves the powers;
 *   (b) a reader of the government's NAME answers with the government, a reader of the POWER with the power;
 *   (c) no word test decides where the record holds the stored word: both forms of a title answer alike;
 *   (d) a criminal power in the seat is still crime.
 */
import { describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { deriveCausalState } from '../../../src/domain/causalState.js';
import { deriveAllCapacities } from '../../../src/domain/capacityModel.js';
import { deriveSystemState } from '../../../src/domain/state/deriveSystemState.js';
import { coupContenders, coupRiskLabel } from '../../../src/domain/rulingPowerCoup.js';
import { rulerPlaceOf } from '../../../src/domain/factions/rulerPlace.js';
import { criminalStructureKeyOf } from '../../../src/domain/facts/criminalStructureKey.js';
import { rulerKindOf } from '../../../src/domain/facts/rulerKind.js';
import { rulingBodyOf } from '../../../src/domain/facts/rulingBody.js';
import { officesOf } from '../../../src/domain/facts/officeForms.js';
import { sovereignOf } from '../../../src/domain/facts/sovereign.js';
import { pairSeatHeld } from '../../../src/domain/facts/seatHeld.js';
import { seatMembersOf } from '../../../src/domain/facts/seatMembers.js';
import { hallCaptureOf, writeHallCapture } from '../../../src/domain/people/hallCapture.js';
import { organizedCrimeOf } from '../../../src/domain/people/allegiance.js';
import { baseContextOf } from '../../../src/domain/institutions/backingBase.js';
import { backingArchetypeOf } from '../../../src/domain/dossier/powerSupport.js';
import { governsLine } from '../../../src/domain/summary/settlementQuickGuide.js';
import { governanceAccountOf } from '../../../src/domain/display/governanceAccount.js';
import { institutionBackingFactionName } from '../../../src/domain/display/institutionBackingFaction.js';
import { holderOf } from '../../../src/domain/seat/holderOfSeat.js';
import { governmentNameOf, seatPowerOf } from '../../../src/domain/seat/governmentRecord.js';
import { printedRuleNameOf, weighedRecordOf } from '../../../src/domain/seat/seatRead.js';
import { foldedOf, seatedAs } from '../../helpers/seatedTown.js';

const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
/** @type {Array<[string, any]>} */
const TOWNS = TIERS.flatMap((settType) => [0, 1, 2, 3, 4].map((n) => /** @type {[string, any]} */ ([`${settType} ${n}`,
  generateSettlementPipeline({ settType }, null, { seed: `seat-read-${settType}-${n}`, customContent: {} })])));

describe('(a) a saved town keeps its figures', () => {
  test('the corpus folds: some councils had a holder beside them, some had none', () => {
    const apart = TOWNS.filter(([, t]) => foldedOf(t).powerStructure.seat.born.own);
    expect(apart.length).toBeGreaterThan(5);
    expect(apart.length).toBeLessThan(TOWNS.length);
  });

  test.each(TOWNS)('%s', (_label, town) => {
    const folded = foldedOf(town);
    expect(folded.powerStructure.factions.some((/** @type {any} */ f) => f.faction === town.powerStructure.government)).toBe(false);
    const was = deriveCausalState(town);
    const is = deriveCausalState(folded);
    expect(is.scores).toEqual(was.scores);
    expect(is.bands).toEqual(was.bands);
    expect(deriveAllCapacities(folded)).toEqual(deriveAllCapacities(town));
    // the one figure that is no reader's to hold: a quarrel of the council with its own power leaves the record with the fold
    // (`layGovernment`), and each quarrel is 5 points of volatility
    const quarrels = (/** @type {any} */ s) => Math.min(20, 5 * (s.powerStructure.conflicts || s.conflicts || []).length);
    expect(deriveSystemState(folded).volatility.value + quarrels(town) - quarrels(folded)).toBe(deriveSystemState(town).volatility.value);
    expect(rulerPlaceOf(folded)).toBe(rulerPlaceOf(town));
    expect(coupRiskLabel(coupContenders(folded))).toBe(coupRiskLabel(coupContenders(town)));
    expect({ ...coupContenders(folded).incumbent, name: null }).toEqual({ ...coupContenders(town).incumbent, name: null });
    expect(coupContenders(folded).challengers).toEqual(coupContenders(town).challengers);
    expect(criminalStructureKeyOf(folded)).toBe(criminalStructureKeyOf(town));
    expect(organizedCrimeOf(folded)).toBe(organizedCrimeOf(town));
    expect(baseContextOf(folded, backingArchetypeOf)).toEqual(baseContextOf(town, backingArchetypeOf));
    expect([rulerKindOf(folded), rulingBodyOf(folded), officesOf(folded), sovereignOf(folded)]).toEqual([rulerKindOf(town), rulingBodyOf(town), officesOf(town), sovereignOf(town)]);
    expect(weighedRecordOf(folded)).toBe(weighedRecordOf(folded)); // one view a record
    expect(weighedRecordOf(town)).toBe(town);
  });
});

const TOWN = TOWNS.find(([label, t]) => label.startsWith('town') && t.powerStructure.factions.some((/** @type {any} */ f) => f.faction === 'Military'))?.[1];

describe('(b) the government and the power are two things', () => {
  const s = seatedAs(TOWN, { power: 'Military', way: 'council' });

  test('the name is the government\'s, the power the power\'s', () => {
    expect(governmentNameOf(s)).toBe('Military Council');
    expect(seatPowerOf(s)).toBe('Military');
    expect(governsLine(s).startsWith('Military Council')).toBe(true);
    expect(governanceAccountOf(s)?.text).toContain('the Military Council');
    expect(holderOf(s, { audience: 'reader' })).toMatchObject({ rule: 'seat', holderName: 'Military', kind: 'military' });
    expect(institutionBackingFactionName({ priorityCategory: 'government' }, s)).toBe('Military');
  });

  test('a seat is held by a member of the power, and the government is no one\'s power', () => {
    const card = (/** @type {string} */ id, /** @type {string} */ power) => ({ id, category: 'military', memberships: [{ power, rank: 2 }] });
    const pair = [card('a', 'Military'), { id: 'b', category: 'economy', memberships: [] }];
    expect(pairSeatHeld({ ...s, npcs: pair }, pair)).toBe(true);
    const other = [card('a', 'Religion'), pair[1]];
    expect(pairSeatHeld({ ...s, npcs: other }, other)).toBe(false);
  });

  test('a name of before the grid is printed in its capitals, and the record is not rewritten', () => {
    const old = foldedOf({ ...TOWN, powerStructure: { ...TOWN.powerStructure, governingName: 'Merchant oligarchy', government: 'Merchant oligarchy',
      factions: TOWN.powerStructure.factions.map((/** @type {any} */ f) => (f.isGoverning ? { ...f, faction: 'Merchant oligarchy' } : f)) } });
    expect(old.powerStructure.government).toBe('Merchant oligarchy');
    expect(printedRuleNameOf(old, () => '')).toBe('Merchant Oligarchy');
  });
});

describe('(c) the stored word decides, never the name', () => {
  const verdicts = (/** @type {any} */ v) => ({ ruler: 'lord', body: false, office: null, form: { order: 'lawful', war: 'none', faith: { law: 'royal', mandate: 'royal', rule: 'traditional' }, sovereign: true }, ...v });
  test('a Merchant Lord and a Merchant Lady answer alike', () => {
    const [him, her] = ['male', 'female'].map((sex) => seatedAs(TOWN, { power: 'Merchants', kind: 'merchant', way: 'crown', sex, verdicts: verdicts({}) }));
    expect([governmentNameOf(him), governmentNameOf(her)]).toEqual(['Merchant Lord', 'Merchant Lady']);
    for (const read of [rulerKindOf, rulingBodyOf, sovereignOf]) expect(read(her), read.name).toEqual(read(him));
    expect([rulerKindOf(her), rulingBodyOf(her), sovereignOf(her)]).toEqual(['lord', false, true]);
    expect(seatMembersOf(her, () => rulingBodyOf(her))).toBe(false); // one rules, however many stand in the power
  });
});

describe('(d) Organized Crime in the seat', () => {
  const crimeTown = TOWNS.map(([, t]) => t).find((t) => ['town', 'city'].includes(t.tier) && t.powerStructure.factions.some((/** @type {any} */ f) => f.category === 'criminal' && !f.isGoverning));
  const crime = crimeTown.powerStructure.factions.find((/** @type {any} */ f) => f.category === 'criminal' && !f.isGoverning).faction;
  const s = seatedAs(crimeTown, { power: crime, kind: 'criminal', way: 'council' });
  test('the hall is in criminal hands, and the state is the seat\'s own word, on no power\'s row', () => {
    const hall = hallCaptureOf(s);
    expect(['corrupted', 'capture']).toContain(hall.state);
    expect(hall.rulerCriminal).toBe(true);
    expect(hall.underworld).toBe(crime);
    const wrote = /** @type {any} */ (writeHallCapture(s.powerStructure, hall));
    expect([wrote.criminalCaptureState, wrote.seat.captureState]).toEqual([hall.state, hall.state]);
    expect(wrote.factions.every((/** @type {any} */ f) => !('captureState' in f))).toBe(true);
  });
  test('it still counts as organized crime, and the structure is organized', () => {
    expect(criminalStructureKeyOf({ ...s, institutions: [] })).toBe('organized');
    expect(organizedCrimeOf({ ...s, institutions: [] })).toBeGreaterThan(0);
  });
});
