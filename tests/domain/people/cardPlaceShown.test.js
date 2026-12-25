/** cardPlaceShown.test.js: a card's place in the order beside what else the settlement says (SLIPS POWER). */
import { expect, test } from 'vitest';
import { FIRST_OF_A_TRADE_LINES, cardPlaceShown } from '../../../src/domain/people/cardPlaceShown.js';

const town = (over = {}) => ({ powerStructure: { factions: [{ faction: 'Officials', power: 16, isGoverning: true }, { faction: 'Merchants', power: 15 }, { faction: 'Artisans', power: 9 }, { faction: 'Military', power: 12 }] }, relationships: [], ...over });
const card = (structuralPosition, power, rank = 1, more = {}) => ({ id: 'npc_x', name: 'Amra al-Labidiyya', structuralPosition, memberships: [{ power, rank }], ...more });
const SMALLER = 'Runs a smaller house behind the leading one, in a place that sends out raw gemstones.';
const LITTLE = 'Heads the leading house in the trade, though its word counts for little beyond the trade.';

test('the first of the Artisans runs no smaller house; its second may', () => {
  const said = cardPlaceShown(card(SMALLER, 'Artisans'), town());
  expect(FIRST_OF_A_TRADE_LINES).toContain(said);
  expect(FIRST_OF_A_TRADE_LINES.filter((l) => /artisans|merchants|smaller/i.test(l))).toEqual([]); // a maker may rename the power
  expect(cardPlaceShown(card(SMALLER, 'Artisans'), town())).toBe(said);
  expect(cardPlaceShown(card(SMALLER, 'Artisans', 2), town())).toBe(SMALLER);
});
test('the word of one of the two strongest powers counts beyond its trade; that of a lesser one may not', () => {
  expect(cardPlaceShown(card(LITTLE, 'Merchants'), town())).toBe('Heads the leading house in the trade, and business is steady.');
  expect(cardPlaceShown(card(LITTLE, 'Artisans'), town())).toBe(LITTLE);
});
test('a ruler appointed to judge does not leave judging to the court', () => {
  const line = 'Holds the seat, and leaves judging to the court. Still the miller as well.';
  const judges = { relationships: [{ tension: 'Amra al-Labidiyya has been appointed to judge a case in which Gajere is a party.' }] };
  expect(cardPlaceShown(card(line, 'Officials'), town(judges))).toBe('Holds the seat, and deals with whatever comes to its door. Still the miller as well.');
  expect(cardPlaceShown(card(line, 'Officials'), town())).toBe(line);
});
test('an old line is said anew, a maker\'s own stays, and a card without one has none', () => {
  expect(cardPlaceShown(card('Holds the seat in a quiet season, with time to act.', 'Officials'), town())).toBe('Holds the seat, and deals with whatever comes to its door.');
  expect(cardPlaceShown(card(SMALLER, 'Artisans', 1, { _userEdits: { structuralPosition: {} } }), town())).toBe(SMALLER);
  expect(cardPlaceShown({ id: 'a' }, town())).toBe('');
});
