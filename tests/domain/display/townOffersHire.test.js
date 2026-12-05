// BH-3: whom a town lets you hire, derived at print from the houses it holds. A hire prints only at a
// house that is itself many, under one bearer per town, and yields where the house's own menu already
// hires out the same kind of person.
import { describe, expect, it } from 'vitest';
import { townOffersOf, offerFamiliesOfService, servicesShownOf } from '../../../src/domain/display/townOffers.js';

const house = (name) => ({ name });
const row = (name, institution) => ({ name, desc: `${name}.`, institution });
/** Each house prints a row of its own (a thieves' house a criminal one), plus the rows given.
 * @param {string[]} houses @param {Record<string, unknown[]>} [services] @param {object} [extra] */
const town = (houses, services = {}, extra = {}) => {
  /** @type {Record<string, unknown[]>} */ const own = { other: [], criminal: [] };
  for (const h of houses) (/Thieves|Underground/.test(h) ? own.criminal : own.other).push(row(`${h} business`, h));
  const merged = { ...own };
  for (const [k, v] of Object.entries(services)) merged[k] = [...(merged[k] || []), ...v];
  return { tier: 'city', config: { priorityMagic: 60, tradeRouteAccess: 'road' }, institutions: houses.map(house), availableServices: merged, ...extra };
};
const HIRE_CATEGORIES = ['employment', 'criminal'];
const hires = (rec) => townOffersOf(rec).filter((r) => r.derived && HIRE_CATEGORIES.includes(r.category)).map((r) => `${r.name} @ ${r.institution}`);

describe('the HIRE rows', () => {
  it('each hire prints under its house', () => {
    const rec = town(["Mages' guild", 'Parish churches (10-30)', 'Elder Grove Council', "Thieves' guild chapter", 'Colosseum/arena',
      "Caravan masters' exchange", 'Bardic college', 'Major monasteries (5-10)', 'Alchemist quarter']);
    expect(hires(rec)).toEqual([
      "Mage hire @ Mages' guild",
      'Priest hire @ Parish churches (10-30)',
      'Grove guide hire @ Elder Grove Council',
      "Thief hire @ Thieves' guild chapter",
      'Pit-fighter hire @ Colosseum/arena',
      "Route guide hire @ Caravan masters' exchange",
      'Performer hire @ Bardic college',
      'Pilgrim escort @ Major monasteries (5-10)',
      'Artisan hire @ Alchemist quarter',
    ]);
  });

  it('no hire at a single house: a lone parish church or a single monastery hires out no one', () => {
    expect(hires(town(['Parish church', 'Monastery or friary', 'Theaters']))).toEqual([]);
  });

  it('the thief yields where the powerful guild already prints Burglary, and is hired at the chapter instead', () => {
    const both = ["Thieves' guild (powerful)", "Thieves' guild chapter"];
    expect(hires(town(both))).toEqual(["Thief hire @ Thieves' guild (powerful)"]);
    const burgled = town(both, { criminal: [row('Burglary', "Thieves' guild (powerful)")] });
    expect(hires(burgled)).toEqual(["Thief hire @ Thieves' guild chapter"]);
    const alone = town(["Thieves' guild (powerful)"], { criminal: [row('Burglary', "Thieves' guild (powerful)")] });
    expect(hires(alone)).toEqual([]);
  });

  it('THE TWO PAGES DIFFER IN ONE PLACE: a house with no row of its own gives its row to the owner, not to players', () => {
    const silent = { tier: 'city', config: {}, institutions: [house('Bardic college')], availableServices: {} };
    const owners = (rec) => townOffersOf(rec, { audience: 'owner' }).filter((r) => r.derived).map((r) => `${r.name} @ ${r.institution}`);
    // BH-8 (BARDS, the fifteenth chair, 2026-12-05): the college is the last bearer of "Illusion shows" where magic works, so
    // the owner's page of a silent college lists it too (re-keyed by measurement); the players' page still lists no row of it
    expect(owners(silent)).toEqual(['Illusion shows @ Bardic college', 'Performer hire @ Bardic college']);
    expect(hires(silent)).toEqual([]);
    expect(townOffersOf(silent).filter((r) => r.derived).map((r) => r.name), 'the players\' page: no derived row at a silent college').toEqual([]);
    // the owner's criminal row still needs a house the page prints as criminal
    const lawfulRow = { information: [row('Rumours', "Thieves' guild chapter")] };
    expect(owners({ tier: 'city', config: {}, institutions: [house("Thieves' guild chapter")], availableServices: lawfulRow })).toEqual([]);
    const criminalHouse = { tier: 'city', config: {}, institutions: [{ name: "Thieves' guild chapter", category: 'Criminal' }], availableServices: lawfulRow };
    expect(owners(criminalHouse)).toEqual(["Thief hire @ Thieves' guild chapter"]);
    expect(hires(criminalHouse)).toEqual([]);
  });

  it('a house that prints no row of its own gives no derived row; a thief needs a criminal row of its own', () => {
    const silent = { tier: 'city', config: {}, institutions: [house('Bardic college')], availableServices: {} };
    expect(hires(silent)).toEqual([]);
    const lawful = { tier: 'city', config: {}, institutions: [house("Thieves' guild chapter")], availableServices: { information: [row('Rumours', "Thieves' guild chapter")] } };
    expect(hires(lawful)).toEqual([]);
  });

  it('the pit-fighter yields at a Gladiatorial school that already hires out gladiators', () => {
    const rec = town(['Gladiatorial school', 'Fighting pits'], { employment: [row('Gladiator hire', 'Gladiatorial school')] });
    expect(hires(rec)).toEqual(['Pit-fighter hire @ Fighting pits']);
    expect(offerFamiliesOfService('Gladiator hire')).toEqual(['pit_fighter_hire']);
    expect(offerFamiliesOfService('Burglary')).toEqual(['thief_hire']);
  });

  it('an isolated town: no pilgrim escort and no grove guide (no travellers come); the caravans\' guide still hires', () => {
    const houses = ['Major monasteries (5-10)', 'Elder Grove Council', "Caravan masters' exchange"];
    expect(hires(town(houses))).toEqual(['Grove guide hire @ Elder Grove Council', "Route guide hire @ Caravan masters' exchange", 'Pilgrim escort @ Major monasteries (5-10)']);
    const isolated = town(houses, {}, { config: { priorityMagic: 60, tradeRouteAccess: 'isolated' } });
    expect(hires(isolated)).toEqual(["Route guide hire @ Caravan masters' exchange"]);
  });

  it('no mage for hire where magic does not work; the rest still hire', () => {
    const rec = town(["Mages' guild", 'Bardic college'], {}, { config: { priorityMagic: 60, magicExists: false, tradeRouteAccess: 'road' } });
    expect(hires(rec)).toEqual(['Performer hire @ Bardic college']);
  });

  it('a hire takes its category: the thief under criminal, the rest under employment', () => {
    const shown = servicesShownOf(town(["Thieves' guild chapter", 'Bardic college']), { audience: 'owner' });
    expect(shown.criminal.map((r) => r.name)).toEqual(["Thieves' guild chapter business", 'Thief hire']);
    expect(shown.employment.map((r) => r.name)).toEqual(['Performer hire']);
  });
});
