/**
 * placeLines.test.js: a line says no more of a place than the place holds (the slips 11, 44, 45, 59, 70, 73, 89, 95, 118, 141, 151, 152, 159,
 * 166, 205, 206, 215, 247, 248, 275 and 279 of docs/chair/2026-12-25/slips/place.md): the words of its size, the houses in its culture's own
 * build, its house of worship by one name, and one house or many.
 */
import { describe, expect, test } from 'vitest';
import { PLACE_LINES } from '../../../src/data/placeLines.js';
import { institutionalCatalog } from '../../../src/data/institutionalCatalog.js';
import { INSTITUTION_DESC_VARIANTS } from '../../../src/data/institutionDescVariants.js';
import { INSTITUTION_SERVICES } from '../../../src/data/institutionServices.js';
import { churchLineShown, houseNameFormsOf, houseNameShownIn } from '../../../src/domain/display/churchLinesElsewhere.js';
import { churchNameHeld, inWorshipWords, worshipHouseWords } from '../../../src/domain/display/churchWordCultures.js';
import { institutionDescShown } from '../../../src/domain/display/institutionDescShown.js';
import { deriveSafetyLine } from '../../../src/domain/display/defenseDisplay.js';
import { eachSaidOfMany, saidOfMany } from '../../../src/domain/display/oneHouseOrMany.js';
import { cultureScopeLine } from '../../../src/domain/summary/settlementQuickGuide.js';
import { variantByVid } from '../../helpers/drawnProse.js';

const SIZES = /** @type {const} */ (['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);
const place = (/** @type {string} */ culture, /** @type {string} */ tier = 'town', /** @type {any[]} */ institutions = []) => /** @type {any} */ ({
  name: 'Testholm', tier, population: 900, config: { culture, terrainType: 'plains', tradeRouteAccess: 'road' }, institutions, culturalIdentity: { key: culture, label: culture } });

describe('the words of a size', () => {
  test('every row finds a line that some writer still holds, or one its test below names', () => {
    /** @param {unknown} v @returns {string[]} */ const lines = (v) => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(lines) : []);
    const texts = lines([institutionalCatalog, INSTITUTION_DESC_VARIANTS, INSTITUTION_SERVICES]); // each line whole: a row takes its writer's whole clause
    const found = PLACE_LINES.filter((r) => texts.some((l) => { r.re.lastIndex = 0; return r.re.test(l); }));
    expect(found.length).toBeGreaterThan(8);
  });
  test.each([
    ['House colours, guild uniforms, city watch livery.', 'House colours, guild uniforms, livery for the watch.'],
    ['Issue letters of credit honoured at affiliated guilds in other cities.', 'Issue letters of credit honoured at affiliated guilds elsewhere.'],
    ['Several congregations, each with its own district or community.', 'Several congregations, each with a house of its own.'],
    ['Toll collected on goods sold. A share goes to the lord or municipality.', 'Toll collected on goods sold. A share goes to those who govern.'],
    ['Transport foot travellers and small goods across the river.', 'Carts, beasts and walkers taken across the river.'],
    ['A creditor\'s agent is in town, finding out what there is to seize', 'A creditor\'s agent is here, finding out what there is to seize'],
    ['Has no say over the church or its clergy, and can only ask.', 'Has no say over the clergy, and can only ask.'],
  ])('%s', (stored, said) => expect(churchLineShown(stored, place('west_african'))).toBe(said));
  test('a line about round foundations belongs to a Celtic town, whose villages still live in roundhouses', () => {
    const l = 'Old round foundations and earth banks still show between the newer halls.';
    expect(churchLineShown(l, place('celtic', 'town'))).toBe(l);
    expect(churchLineShown(l, place('celtic', 'thorp'))).toBe('Old earth banks still show between the houses.');
  });
  test('a village\'s office is said without the village in a hamlet and in a town, and each form is known where a house is withheld', () => {
    expect(houseNameShownIn('Village headman', place('germanic', 'village'))).toBe('Village headman');
    expect(houseNameShownIn('Village headman', place('germanic', 'hamlet'))).toBe('Headman');
    expect(houseNameShownIn('Village green', place('germanic', 'town'))).toBe('Village green'); // a maker's own name stands
    expect(houseNameShownIn('Citizen militia', place('east_asian', 'town'))).toBe('Militia');
    expect(houseNameFormsOf('Village headman')).toEqual(expect.arrayContaining(['Village headman', 'Headman']));
    expect(houseNameFormsOf('Citizen militia')).toEqual(expect.arrayContaining(['Village militia', 'Militia']));
  });
});

describe('the houses people live in are built as the first line says', () => {
  /** @type {Record<string, RegExp>} what each culture's houses may not be said to be, where its first line names a material */
  const DENIED = { latin: /timber/i, west_african: /timber|wattle|thatch|storey|tenement/i, east_african: /timber|storey|tenement/i, slavic: /stone buildings|tenement/i };
  const linesOf = (/** @type {string} */ tier) => {
    const [name, r] = /** @type {[string, any]} */ (Object.entries(/** @type {any} */ (institutionalCatalog)[tier].Infrastructure).find(([n]) => /^(?:Dwellings|Housing) \(/.test(n)));
    return [r.desc, .../** @type {any} */ (INSTITUTION_DESC_VARIANTS)[`${tier}|Infrastructure|${name}`]].map((desc) => ({ name, desc }));
  };
  test.each(Object.keys(DENIED))('%s, at every size whose first line names what it is built of', (culture) => {
    let asked = 0;
    for (const tier of SIZES) {
      const s = place(culture, tier); const scope = cultureScopeLine(s);
      if (!/masonry|earth|round thatched|timber compounds/.test(scope)) continue;
      for (const h of linesOf(tier)) {
        const said = institutionDescShown(h, s, { audience: 'owner' }); asked += 1;
        if (culture === 'slavic' && tier !== 'town' && tier !== 'city' && tier !== 'metropolis') continue; // timber houses, as the line says
        expect(said, `${tier}: ${h.desc}`).not.toMatch(DENIED[culture]);
        expect(said.length).toBeGreaterThan(20);
      }
    }
    expect(asked).toBeGreaterThan(8);
  });
  test('the smallest Germanic places are built in timber alone, as their houses are', () => {
    expect(cultureScopeLine(place('germanic', 'hamlet'))).toMatch(/built in timber(?! and stone)/);
    expect(cultureScopeLine(place('germanic', 'town'))).toMatch(/built in timber and stone/);
  });
});

describe('the house of worship has one name', () => {
  const church = [{ name: 'Parish church' }];
  test('the graveyard lies about the house as it is named: a church, a temple, a shrine, a sacred enclosure', () => {
    const said = (/** @type {string} */ culture) => institutionDescShown({ name: 'Graveyard', desc: 'Hallowed ground about the church.' }, place(culture, 'village', church), { audience: 'owner' });
    expect(['germanic', 'slavic'].map(said)).toEqual(['Hallowed ground about the church.', 'Hallowed ground about the church.']);
    expect(['latin', 'greek', 'norse', 'steppe'].map(said)).toEqual(Array(4).fill('Hallowed ground about the temple.'));
    expect(['west_african', 'east_african'].map(said)).toEqual(Array(2).fill('Hallowed ground about the shrine.'));
    expect([said('celtic'), said('arabic')]).toEqual(['Hallowed ground about the sacred enclosure.', 'Hallowed ground about the prayer hall.']);
  });
  test('the great house is a temple in every culture that has a name, a sanctuary in the Celtic one, and as stored where none is named', () => {
    const l = 'The great cathedral\'s spire is the tallest thing for miles.';
    for (const culture of ['germanic', 'slavic', 'latin', 'west_african', 'steppe']) expect(churchLineShown(l, place(culture))).toBe('The great temple\'s spire is the tallest thing for miles.');
    expect(churchLineShown(l, place('celtic'))).toBe('The great sanctuary\'s spire is the tallest thing for miles.');
    expect(churchLineShown(l, /** @type {any} */ ({ name: 'Testholm' }))).toBe(l);
  });
  test('merchants pay for the houses that stand', () => {
    const l = 'Merchants pay for churches, charities and indulgences, and they set the terms.';
    expect(churchLineShown(l, place('east_african', 'city', church))).toBe('Merchants pay for shrines, charities and festivals, and they set the terms.');
    expect(churchLineShown(l, place('germanic', 'city', church))).toBe(l);
  });
  test('whose word it is', () => {
    expect(worshipHouseWords(place('celtic'))).toEqual({ one: 'sacred enclosure', several: 'sacred enclosures' });
    expect(['germanic', 'latin', 'steppe'].map((c) => churchNameHeld(place(c)))).toEqual([true, false, false]);
    expect(inWorshipWords('The grand temple and the temples', place('west_african'))).toBe('The grand temple and the shrines');
  });
});

describe('a house beside its services, one house or many', () => {
  test('a trader\'s line says what it buys and sells, and never which service stands: a shared page may withhold one', () => {
    const trader = { name: 'Pack animal trader', desc: 'Trades in mules, donkeys, and draught horses. A traveller or a merchant can rent one for the road.' };
    const s = (/** @type {string[]} */ names) => ({ ...place('steppe', 'village', [trader]), availableServices: { transport: names.map((name) => ({ name, institution: 'Pack animal trader' })) } });
    for (const names of [['Pack animal sales', 'Pack animal hire'], ['Pack animal sales'], []]) {
      for (const audience of ['owner', 'reader']) expect(institutionDescShown(trader, s(names), /** @type {never} */ ({ audience }))).toBe('Trades in mules, donkeys, and draught horses.');
    }
  });
  test('several guilds are not one charter hall, and a town\'s hall stands', () => {
    const many = place('latin', 'city', [{ name: 'Multiple adventurers\' guilds' }]), one = place('latin', 'town', [{ name: 'Adventurers\' charter hall' }]);
    /** The pool's own line. @param {string} poolKey @param {number} vid */ const hall = (poolKey, vid) => variantByVid({ leaf: 'defense', blockId: 'DS-DEF-5', poolKey, vid, slots: { settlement: 'Testholm' } });
    /** The pool's own line of a town's one hall, and what a city of several guilds says in its place: the whole sentence. */
    const lines = /** @type {const} */ ([
      ['The charter hall handles anything beyond the garrison’s usual work.', /^The adventurers' guilds handle anything beyond the garrison’s usual work\.$/],
      [hall('charter hall PRESENT (specialist monster response)', 3), /^Testholm keeps adventurers' guilds for trouble that ordinary arms cannot handle, and they are busy\.$/],
      [`Testholm has walls. ${hall('FIXTURE: charter hall', 4)}`, /^Testholm has walls\. The adventurers' guilds at Testholm are where the town finds people to take its contracts, and where they find the work\.$/],
      [hall('FIXTURE: charter hall', 6), /^The adventurers' guilds at Testholm take up only what is posted there\. If nobody posts a trouble, the guilds never hear of it\.$/],
      [hall('FIXTURE: charter hall', 5), /^Contracts go up at the adventurers' guilds at Testholm and come down again as they are taken\.$/],
      [hall('FIXTURE: charter hall', 1), /^Adventurers at Testholm take their contracts at the adventurers' guilds, and the town posts its worst problems there\.$/],
      ['Law is thin. The charter hall deals with threats from outside and leaves this alone.', /^Law is thin\. The adventurers' guilds deal with threats from outside and leave this alone\.$/],
      ['The adventurers\' charter hall handles threats the watch cannot.', /^The adventurers' guilds handle threats the watch cannot\.$/],
    ]);
    for (const [stored, said] of lines) { expect(saidOfMany(stored, many)).toMatch(said); expect(saidOfMany(stored, one)).toBe(stored); }
    // the public-order paragraph has its own door to the page
    const order = (/** @type {any} */ p) => deriveSafetyLine({ ...p, economicState: { safetyProfile: { safetyLabel: 'Safe', safetyDesc: 'Visitors can walk anywhere. The adventurers\' charter hall handles threats the watch cannot.' } } }, { audience: 'owner' });
    expect(order(many)).toMatch(/adventurers.? guilds handle threats/); expect(order(one)).toMatch(/charter hall handles threats/);
    const desk = Object.freeze({ a: Object.freeze({ text: lines[0][0] }), n: 3 });
    expect(eachSaidOfMany(desk, many)).toEqual({ a: { text: saidOfMany(lines[0][0], many) }, n: 3 }); expect(eachSaidOfMany(desk, one)).toBe(desk);
  });
});
