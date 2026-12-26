/** cardPlaceShown.test.js: a card's place in the order beside what else the settlement says (SLIPS POWER). */
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { isLimitOfASmallerHouse, isPlaceOfASmallerHouse, isWantOfASmallerHouse } from '../../../src/data/people/linesOfASmallerHouse.js';
import { FIRST_OF_A_TRADE_LINES, LIMITS_OF_THE_FIRST, WANTS_OF_THE_FIRST, cardPlaceShown, cardRowShown, limitsThatHold } from '../../../src/domain/people/cardPlaceShown.js';
import { npcGoalShownOf, npcOnImportsOf } from '../../../src/domain/display/npcInteriorityRead.js';

const town = (over = {}) => ({ powerStructure: { factions: [{ faction: 'Officials', power: 16, isGoverning: true }, { faction: 'Merchants', power: 15, category: 'economy' }, { faction: 'Artisans', power: 9, category: 'economy' }, { faction: 'The Trade Compact', power: 5, category: 'economy', of: 'merchant' }, { faction: 'Military', power: 12 }] }, relationships: [], ...over });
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
  expect(cardPlaceShown(card(LITTLE, 'Merchants'), town())).toBe('Heads the leading house in the trade, and has a hand in most of the business done.'); // set to the new truth: a steady trade is claimed beside no trouble of today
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

test('the whole row goes together: the limit and the want of a smaller house leave with the place', () => {
  const dealt = card(SMALLER, 'Artisans', 1, { activeConstraint: 'On market days buyers go to the biggest name first.', goal: { short: 'Win more custom without treading on the biggest house in the trade.', long: 'Retire rich.' } });
  const row = cardRowShown(dealt, town());
  expect(FIRST_OF_A_TRADE_LINES).toContain(row.place);
  expect(LIMITS_OF_THE_FIRST).toContain(row.limit);
  expect(WANTS_OF_THE_FIRST).toContain(row.want);
  // a settlement saved between has the new place already, and beside it the old limit and the old want
  expect(cardRowShown({ ...dealt, structuralPosition: row.place }, town())).toEqual(row);
  expect(npcOnImportsOf(town(), dealt)).toMatchObject({ structuralPosition: row.place, activeConstraint: row.limit });
  expect(npcGoalShownOf(town(), dealt).goal).toEqual({ short: row.want, long: 'Retire rich.' });
  for (const line of [...LIMITS_OF_THE_FIRST, ...WANTS_OF_THE_FIRST]) expect(line).not.toMatch(/bigger|biggest|smaller/);
});
test('a limit true of any house stays, a second keeps the row, and a maker\'s own field stays', () => {
  const any = 'Whatever the house wins in the disorder it can lose again just as fast.';
  expect(cardRowShown(card(SMALLER, 'Artisans', 1, { activeConstraint: any }), town()).limit).toBe(any);
  const limit = 'The leading house will not let a smaller one grow into its trade.';
  expect(cardRowShown(card(SMALLER, 'Artisans', 2, { activeConstraint: limit }), town())).toMatchObject({ place: SMALLER, limit });
  expect(cardRowShown(card(SMALLER, 'Artisans', 1, { activeConstraint: limit, _userEdits: { activeConstraint: {} } }), town()).limit).toBe(limit);
});
test('the leading house, with smaller ones behind it, is no smaller house; nor is the head of a group that leans on a trade the head of the trade', () => {
  const leading = 'Heads the leading house in the trade of a large place, with many smaller houses behind it.';
  expect(cardPlaceShown(card(leading, 'Merchants'), town())).toBe(leading);
  expect(cardPlaceShown(card(SMALLER, 'The Trade Compact'), town())).toBe(SMALLER);
  expect(cardPlaceShown(card(SMALLER, 'Military'), town())).toBe(SMALLER);
});
test('the limits a maker may choose for the head of a trade hold none of a smaller house', () => {
  const lines = ['Too many small houses are after the same custom.', 'What people will still buy in a shortage can change overnight.'];
  expect(limitsThatHold(lines, card(SMALLER, 'Artisans'), town())).toEqual([...LIMITS_OF_THE_FIRST, lines[1]]);
  expect(limitsThatHold(lines, card(SMALLER, 'Artisans', 2), town())).toEqual(lines);
});

test('every line of the forge that names a bigger house, or tells of a smaller one, is known whole; none is known by a word of it', () => {
  const root = new URL('../../../src/', import.meta.url);
  const source = ['generators/npcStructure.js', 'data/npcStructureVariants.js', 'data/people/linesSaidBefore.js'].map((f) => readFileSync(new URL(f, root), 'utf8')).join('\n').replace(/^\s*(?:\/\/|\*|\/\*).*$/gm, '');
  const lines = [...source.matchAll(/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"/g)].map((m) => (m[1] ?? m[2]).replace(/\\(.)/g, '$1'));
  const ofOne = lines.filter((l) => /\b(?:bigger|biggest|big|smaller|many small) (?:\w+ )?(?:house|houses|name|ones?|dealers)\b/.test(l) && !/^(?:Heads |Must keep the smaller |The council sets )/.test(l));
  expect(ofOne.length).toBeGreaterThan(25);
  const known = (l) => isPlaceOfASmallerHouse(l) || isLimitOfASmallerHouse(l) || isWantOfASmallerHouse(l);
  expect(ofOne.filter((l) => !known(l))).toEqual([]);
  expect(isLimitOfASmallerHouse('The best of the raw wool trade is already spoken for.')).toBe(true); // a filled place
  for (const l of ofOne) for (const own of [`She says: ${l}`, `${l} So she says.`]) expect(known(own), own).toBe(false);
});
