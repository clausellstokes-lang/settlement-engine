/** linesSaidAnew.test.js: a stored line that another denied is said in its new words where it is printed (SLIPS POWER). */
import { expect, test, vi } from 'vitest';
import { LINES_SAID_ANEW, lineSaidAnew } from '../../../src/domain/display/linesSaidAnew.js';
import { churchLineShown } from '../../../src/domain/display/churchLinesElsewhere.js';

vi.unmock('../../../src/domain/display/townPrinted.js');

test('every old phrase is said in its new words, alone and inside a longer line, and a new one stays', () => {
  for (const [was, is] of LINES_SAID_ANEW) {
    expect(lineSaidAnew(was), was).toBe(is);
    expect(lineSaidAnew(`Before it. ${was} After it.`), was).toBe(`Before it. ${is} After it.`);
    expect(lineSaidAnew(is), is).toBe(is);
  }
});
test('the lines that hold a name', () => {
  expect(lineSaidAnew('Find out whether Olga Sviatopolkova has been meeting anyone from Religion in private.')).toBe('Find out who Olga Sviatopolkova has been meeting in private.');
  expect(lineSaidAnew('Let the rest of the Manor see Marcus Claudius Corvus get something wrong.')).toBe('Let people see Marcus Claudius Corvus get something wrong.');
  expect(lineSaidAnew('Only the masters of the Artisans know how to make what the Merchants sell, so the merchants pay their price.')).toBe('Nobody else here can make what the Artisans make, so the merchants pay their price.');
  expect(lineSaidAnew('In every quarrel this place has, Balduin Frühauf and Autberta Brandt are on the same side, and they seldom need to ask.')).toBe('In most quarrels here, Balduin Frühauf and Autberta Brandt are on the same side, and they seldom need to ask.');
});
test('a few words of a line of the forge, in another sentence, are no line of the forge', () => {
  for (const typed of ['Get the two houses to vote together against the new wall.', "Find out why the hall's offices have taken most of the grain."]) expect(lineSaidAnew(typed)).toBe(typed);
  expect(lineSaidAnew('The Merchants and the Artisans vote together against the Manor, then fight over who keeps the profit.')).toBe('The Merchants and the Artisans side together against the Manor, then fight over who keeps the profit.');
});
test('a line that a maker typed on the page of one person stands, the whole of a line of the forge among them', () => {
  const typed = 'Holds the seat, and people accept it.';
  expect(churchLineShown(typed, { config: { culture: 'latin' } })).not.toBe(typed);
  expect(churchLineShown(typed, { config: { culture: 'latin' }, npcs: [{ name: 'A', activeConstraint: typed, _userEdits: { activeConstraint: { value: typed } } }] })).toBe(typed);
});
test('what a maker wrote is never touched, and what is no line comes back', () => {
  const own = "The Manor still has its titles, but the hall's offices have taken most of its power.";
  expect(churchLineShown(own, { config: { culture: 'latin' } })).toBe('The Manor still has its titles, but those who govern have taken most of its power.');
  expect(lineSaidAnew(undefined)).toBeUndefined();
  expect(lineSaidAnew('A quiet season for the mill.')).toBe('A quiet season for the mill.');
});
