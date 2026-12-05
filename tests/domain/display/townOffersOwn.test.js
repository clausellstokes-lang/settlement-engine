// BH-4: what a town lets you hold (houses, shops, land, a permit to build), and the town's conditions that
// hold a row back. The hall sells; the lord's man lets land held from the lord; the voice of a small place
// lets open ground go to whoever works it. Each condition is pinned both ways.
import { describe, expect, it } from 'vitest';
import { townOffersOf } from '../../../src/domain/display/townOffers.js';
import { expectAbsentWithAnchor } from '../../helpers/anchoredNegatives.js';
import { seatVacantOf } from '../../../src/domain/seat/seatCircumstances.js';
import { SIEGE_ARCHETYPE } from '../../../src/domain/facts/siegeMotion.js';

const house = (name) => ({ name });
/** @param {string} tier @param {string[]} houses @param {object} [extra] */
const town = (tier, houses, extra = {}) => ({
  tier, config: { priorityMagic: 60 }, institutions: houses.map(house),
  availableServices: { other: houses.map((h) => ({ name: `${h} business`, institution: h })) }, ...extra,
});
const OWN = ['Land tenancy', 'Land claims', 'Property sales', 'Land sales', 'Building permits'];
const owns = (rec) => townOffersOf(rec).filter((r) => r.derived && OWN.includes(r.name)).map((r) => `${r.name} @ ${r.institution}`);
const named = (rec) => townOffersOf(rec).filter((r) => r.derived).map((r) => r.name);

const SIEGE = { stress: [{ type: 'under_siege' }], activeConditions: [{ archetype: SIEGE_ARCHETYPE, status: 'holding' }] };

describe('the OWN rows', () => {
  it('a town hall sells houses, shops and land; it grants no building permit (its own permit row serves)', () => {
    expect(owns(town('town', ['Town hall']))).toEqual(['Property sales @ Town hall', 'Land sales @ Town hall']);
  });

  it('a city hall sells houses, shops and land, and grants a building permit', () => {
    expect(owns(town('city', ['City hall']))).toEqual(['Property sales @ City hall', 'Land sales @ City hall', 'Building permits @ City hall']);
  });

  it('where the lord\'s man stands, land is held from the lord and the hall sells none', () => {
    expect(owns(town('town', ['Town hall', "Lord's appointee"]))).toEqual([
      "Land tenancy @ Lord's appointee", 'Property sales @ Town hall',
    ]);
    expect(owns(town('hamlet', ["Lord's steward"]))).toEqual(["Land tenancy @ Lord's steward"]);
    expect(owns(town('thorp', ["Lord's reeve"]))).toEqual(["Land tenancy @ Lord's reeve"]);
  });

  it('one bearer of the lord\'s family, the steward first', () => {
    expect(owns(town('city', ['Royal seat', "Lord's steward", 'City hall']))).toEqual([
      "Land tenancy @ Lord's steward", 'Property sales @ City hall', 'Building permits @ City hall',
    ]);
  });

  it('a small place\'s own voice lets open ground go to whoever works it', () => {
    expect(owns(town('village', ['Village headman']))).toEqual(['Land claims @ Village headman']);
    expect(owns(town('thorp', ['Household elder']))).toEqual(['Land claims @ Household elder']);
  });

  it('a village reeve keeps the strips for the lord: land is held from the lord there, and no claim is open', () => {
    expect(owns(town('village', ['Village reeve']))).toEqual(['Land tenancy @ Village reeve']);
    expect(owns(town('village', ['Village reeve'], { stress: [{ type: 'succession_void' }] }))).toEqual([]);
  });

  it('no line prints a price; the lord\'s row never says buy, the claim names no seller', () => {
    const rows = townOffersOf(town('city', ['City hall', "Lord's steward", 'Village headman'])).filter((r) => r.derived);
    expect(rows.map((r) => r.name)).toEqual(['Land tenancy', 'Land claims', 'Property sales', 'Building permits']);
    // anchored: the exact four rows are asserted on the line above, so the loop below reads every line they print
    for (const r of rows) expect(r.desc, r.name).not.toMatch(/\d|coin|gold|silver|price/i);
    const tenancy = rows.find((r) => r.name === 'Land tenancy');
    expect(tenancy?.desc).toContain('from the lord');
    // anchored: the line above asserts the tenancy's own wording is the one read here
    expect(tenancy?.desc).not.toMatch(/\bbuy\b/i);
  });
});

describe('the land claim\'s fallback (BH-7): a rural place with no governing house claims its open ground by custom', () => {
  /** A place whose houses print no row of their own (a farm with no menu). @param {string} tier @param {string[]} houses @param {object} [extra] */
  const bare = (tier, houses, extra = {}) => ({ tier, config: { priorityMagic: 60 }, institutions: houses.map(house), availableServices: {}, ...extra });
  const playersOwn = (rec) => townOffersOf(rec, { audience: 'player' }).filter((r) => r.derived && OWN.includes(r.name)).map((r) => `${r.name} @ ${r.institution}`);
  const ownersOwn = (rec) => townOffersOf(rec, { audience: 'owner' }).filter((r) => r.derived && OWN.includes(r.name)).map((r) => `${r.name} @ ${r.institution}`);

  it('the claim falls back to the common, then the farmland, then the subsistence farm', () => {
    expect(owns(town('hamlet', ['Subsistence farming', 'Common grazing land']))).toEqual(['Land claims @ Common grazing land']);
    expect(owns(town('village', ['Farmland', 'Subsistence farming']))).toEqual(['Land claims @ Farmland']);
    expect(owns(town('thorp', ['Subsistence farming']))).toEqual(['Land claims @ Subsistence farming']);
  });

  it('a place whose governing house speaks for its land gains no second land row from the fallback', () => {
    expect(owns(town('village', ['Village headman', 'Common grazing land']))).toEqual(['Land claims @ Village headman']);
    expect(owns(town('village', ["Lord's steward", 'Common grazing land']))).toEqual(["Land tenancy @ Lord's steward"]);
    expect(owns(town('village', ['Village reeve', 'Farmland']))).toEqual(['Land tenancy @ Village reeve']);
    // a governing house held back by a condition still speaks for the land: nothing falls back
    expect(owns(town('village', ["Lord's steward", 'Farmland'], { stress: [{ type: 'succession_void' }] }))).toEqual([]);
  });

  it('land tenancy never falls back, and nothing falls back above a village', () => {
    expect(owns(town('town', ['Farmland', 'Common grazing land']))).toEqual([]);
    const rows = townOffersOf(town('thorp', ['Subsistence farming'])).filter((r) => r.derived).map((r) => r.name);
    expect(rows).toEqual(['Land claims']);
  });

  it('no claim under siege or in an occupied place', () => {
    expect(owns(town('hamlet', ['Common grazing land'], { stress: [{ type: 'occupied' }] }))).toEqual([]);
    expect(owns(town('hamlet', ['Common grazing land'], SIEGE))).toEqual([]);
  });

  it('the players\' page prints the claim only under a land house that shows a row of its own', () => {
    const farm = bare('thorp', ['Subsistence farming']);
    expect(ownersOwn(farm)).toEqual(['Land claims @ Subsistence farming']);
    expect(playersOwn(farm)).toEqual([]);
    const common = { ...bare('hamlet', ['Common grazing land']), availableServices: { food: [{ name: 'Pasturage', institution: 'Common grazing land' }] } };
    expect(playersOwn(common)).toEqual(['Land claims @ Common grazing land']);
  });
});

describe('the conditions, each both ways', () => {
  it('an empty seat: no land or property row from the seat, and the read is the narrow one', () => {
    const base = town('city', ['City hall', "Lord's steward"]);
    expect(owns(base).length).toBe(3);
    const empty = { ...base, stress: [{ type: 'succession_void' }] };
    expect(seatVacantOf(empty)).toBe(true);
    expect(owns(empty)).toEqual([]);
    // a contested legitimacy alone does not empty the seat
    const contested = { ...base, powerStructure: { publicLegitimacy: { isContested: true } } };
    expect(seatVacantOf(contested)).toBe(false);
    expect(owns(contested).length).toBe(3);
  });

  it('an occupied town: no land, property or permit row', () => {
    const rec = town('city', ['City hall', 'Village headman'], { stress: [{ type: 'occupied' }] });
    expect(owns(rec)).toEqual([]);
    expect(owns(town('city', ['City hall', 'Village headman'])).length).toBe(4);
  });

  it('a siege: no property sales and no land claims; land sales and permits stand', () => {
    const rec = town('city', ['City hall', 'Village headman'], SIEGE);
    expect(owns(rec)).toEqual(['Land sales @ City hall', 'Building permits @ City hall']);
  });

  it('a contested faith: no priest for hire; the rest stand', () => {
    const houses = ['Parish churches (10-30)', 'Bardic college'];
    // BH-8 (BARDS, the fifteenth chair, 2026-12-05): the college bears "Illusion shows" where magic works (re-keyed by measurement;
    // the faith's condition is unchanged: the priest leaves, the rest stand)
    expect(named(town('city', houses))).toEqual(['Illusion shows', 'Priest hire', 'Performer hire']);
    expect(named(town('city', houses, { stress: [{ type: 'religious_conversion' }] }))).toEqual(['Illusion shows', 'Performer hire']);
  });
});
