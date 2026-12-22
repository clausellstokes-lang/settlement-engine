/** WHERE A PRESSED NAME GOES IN A RUMOUR'S WORDS (QUILLS 2): src/components/townPages/rumourNames.js. */
import { expect, test } from 'vitest';
import { nameIn } from '../../../src/components/townPages/rumourNames.js';

const npc = (id, name) => ({ id, name, group: 'npcs' });
const told = [{ slot: 'person', id: 'a', said: 'Ada Brook' }, { slot: 'other', id: 'b', said: 'Ben Cole' }];
const text = 'Ada Brook owes Ben Cole a cow.';
const names = ['Ada', 'Ada Brook', 'Ben Cole', 'Cass', 'Old Mill'];
const at = (over) => nameIn({ text, mark: null, name: npc('c', 'Cass'), told, names, ...over });

test('a line of the pool: the NPC the mark stands in, else the first, gives up its place; the two never become one', () => {
  expect(at({})).toEqual({ people: { person: 'c' } });
  expect(at({ mark: [18, 18] })).toEqual({ people: { other: 'c' } });
  expect(at({ name: npc('b', 'Ben Cole') })).toEqual({ people: { person: 'b', other: 'a' } });
});

test('elsewhere the name goes in at the mark and the words are the maker\'s own; a house or a power always so', () => {
  expect(at({ mark: [text.length - 1, text.length - 1] })).toEqual({ words: 'Ada Brook owes Ben Cole a cow Cass.', mark: [34, 34] });
  expect(at({ name: { id: 'h', name: 'Old Mill', group: 'institutions' } })).toEqual({ words: `${text} Old Mill`, mark: [39, 39] });
});

test('the maker\'s own words: the whole name the mark stands in, or the marked words, give way', () => {
  expect(at({ told: [], mark: [2, 2] })).toMatchObject({ words: 'Cass owes Ben Cole a cow.' });
  expect(at({ told: [], mark: [24, 29] })).toMatchObject({ words: 'Ada Brook owes Ben Cole Cass.' });
  expect(at({ told: [], text: '', mark: null })).toEqual({ words: 'Cass', mark: [4, 4] });
});
