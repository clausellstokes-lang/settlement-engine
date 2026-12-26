/** whoRulesLines.test.js: single lines of the lists of rounds 1 and 2 on who rules, each beside what it needs. */
import { expect, test } from 'vitest';
import { powerDeskRead, powerDeskReadings } from '../../../src/components/new/powerDeskRead.js';
import { PAID_RULE_DISQUALIFIERS, corpusAdmittingCrimeLines, crimeLineFactsOf } from '../../../src/domain/display/stateProse/crimeLineDisqualifiers.js';
import { descBesideShown } from '../../../src/domain/dossier/powerStrata.js';
import { houseBacksOnPageOf } from '../../../src/domain/dossier/powerSupport.js';
import { seatHeadOf } from '../../../src/domain/dossier/seatHead.js';
import { cardPlaceShown } from '../../../src/domain/people/cardPlaceShown.js';
import { hookFits, secretFits } from '../../../src/domain/people/linesThatFit.js';
import { DOSSIER_STATE_PROSE_POWER } from '../../../src/data/dossierStateProse/power.generated.js';
import { GOVERNMENT_BOXES } from '../../../src/data/governmentGrid.js';

const keeper = (key, over = {}) => ({ id: key, name: 'Ada', memberships: [{ power: 'Religion', rank: 1 }], institution: { kind: 'house', key }, ...over });
test('the faith of a large place is led by the keeper of its largest house', () => {
  const line = 'Leads the faith across a large place, where its people are too many for one priest to know.';
  const s = { institutions: [{ name: 'Great cathedral', category: 'Religious' }, { name: 'Parish church', category: 'Religious' }], powerStructure: { factions: [] } };
  expect(cardPlaceShown(keeper('Great cathedral', { structuralPosition: line }), s)).toBe(line);
  expect(cardPlaceShown(keeper('Parish church', { structuralPosition: line }), s)).toBe('Leads the faith, and sees to its weddings, feast days and burials.');
});
test('the head of a crew stands beside those who keep order only where somebody does', () => {
  const card = { id: 'c', structuralPosition: 'Heads the crew, which works only where those who keep order choose not to look.' };
  expect(cardPlaceShown(card, { institutions: [{ name: 'Town watch' }] })).toBe(card.structuralPosition);
  expect(cardPlaceShown(card, { institutions: [] })).toBe('Heads the crew, which works in a place where nobody keeps watch.');
});
test('the occupiers rule through somebody from here where one who keeps an institution of the place stands first of them', () => {
  const box = GOVERNMENT_BOXES.find((b) => b.power === 'occupiers' && b.tiers.includes('town'));
  const place = (institution) => ({ name: 'Ashford', tier: 'town', config: {}, institutions: [], stress: [{ type: 'occupied' }], npcs: [{ id: 'a', name: 'Ada', role: 'the mayor', memberships: [{ power: 'The Occupiers', rank: 1 }], institution }],
    powerStructure: { governingName: 'The Occupiers', factions: [{ faction: 'The Occupiers', category: 'military', power: 40, powerLabel: 'Dominant', isGoverning: true }], seat: { v: 1, from: 'born', way: 'office', kind: 'occupation', name: box.name, title: box.ruler, desc: box.line } } });
  expect(seatHeadOf(place({ kind: 'house', key: 'Town hall' })).line).toBe('The occupiers rule through someone from here, and the old laws stand only where they allow them.');
  expect(seatHeadOf(place({ kind: 'power', key: 'The Occupiers' })).line).toBe(box.line);
});
test('a power keeps the last thing it has to say of itself, though the row above says it too', () => {
  const shared = 'Merchants who act together and want a larger share of the trade here.';
  expect(descBesideShown(shared, [shared])).toBe(shared);
  expect(descBesideShown(`${shared} They keep to themselves.`, [shared])).toBe('They keep to themselves.');
});
test('an empty seat decides nothing, quickly or slowly', () => {
  const place = (vacant) => ({ name: 'Ashford', tier: 'town', _seed: 'a', config: {}, institutions: [], npcs: [], stress: null, powerStructure: { governingName: 'Merchants', stability: 'Stable', publicLegitimacy: { label: 'Tolerated' },
    factions: [{ faction: 'Merchants', category: 'economy', power: 40, powerLabel: 'Dominant', isGoverning: true }, { faction: 'Religion', category: 'religious', power: 20, powerLabel: 'Significant' }], seat: { v: 1, from: 'born', way: 'council', kind: 'merchant', name: 'Council', vacant } } });
  const read = (vacant) => { const s = place(vacant); return powerDeskRead(s, { readings: powerDeskReadings(s) }).rulingStructure; };
  expect(read(false)?.sentence).toBeTruthy();
  expect(read(true)).toBeNull();
});
test('the bribe is offered to paid officials, or to those who decide without pay; the proof of a bribe is asked for every reader', () => {
  const texts = (s, audience) => corpusAdmittingCrimeLines({ 'DS-POW-6': { pools: { 'capture pressure ADVANCING (weak security, poor prosperity)': [{ vid: 3 }, { vid: 12 }], 'capture pressure RECOVERING (strong security, prosperity)': [{ vid: 2 }, { vid: 4 }, { vid: 5 }] } } }, 'DS-POW-6', crimeLineFactsOf(s, audience))['DS-POW-6'].pools;
  const place = (tier, ruler, tensions = []) => ({ tier, npcs: [], history: { currentTensions: tensions.map((type) => ({ type })) }, powerStructure: { factions: [{ faction: ruler, isGoverning: true, power: 30 }] } });
  const vids = (pools) => Object.values(pools).map((pool) => pool.map((v) => v.vid));
  expect(vids(texts(place('town', 'Officials'), 'dm'))).toEqual([[3], [2, 4]]);
  expect(vids(texts(place('village', 'Elders'), 'dm'))).toEqual([[12], [2, 5]]);
  expect(vids(texts(place('hamlet', 'Manor'), 'dm'))).toEqual([[12], [2, 5]]);
  for (const audience of ['dm', 'player']) expect(vids(texts(place('town', 'Officials', ['corruption_scandal']), audience))[1]).toEqual([]);
});
test('every line on the paid and the unpaid is the one its number names', () => {
  for (const [key, declared] of Object.entries(PAID_RULE_DISQUALIFIERS)) {
    const [block, pool] = key.split('::');
    for (const [vid, d] of Object.entries(declared)) expect(DOSSIER_STATE_PROSE_POWER[block].pools[pool].find((v) => v.vid === Number(vid))?.text.startsWith(d.opens), `${key} ${vid}`).toBe(true);
  }
});
test('patrols to sell and somebody to arrest are asked of the place and of the person\'s house', () => {
  const secret = 'Has been selling patrol routes and schedules to someone outside the settlement', hook = 'They owe their life to someone they have since been told to arrest.';
  const card = (key) => ({ id: 'a', category: 'military', title: 'the captain', role: 'the captain', institution: { kind: 'house', key } });
  expect(secretFits(secret, card('Town watch'), { patrolled: true })).toBe(true);
  expect(secretFits(secret, card('Town watch'), { patrolled: false })).toBe(false);
  expect(hookFits(hook, card('Town watch'), {})).toBe(true);
  expect(hookFits(hook, card('Mercenary quarter'), {})).toBe(false);
});
test('a record with no institutions lists no house behind a power', () => { expect(houseBacksOnPageOf(/** @type {any} */ ({ powerStructure: { factions: [] } })).size).toBe(0); });
