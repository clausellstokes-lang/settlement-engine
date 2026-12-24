/**
 * tests/domain/changeLog/printedBeside.test.js: A RECORD READ BESIDE THE OPEN PAGE IS PRINTED AS ITS MAKER TYPED IT (CHRONICLE 2). The Chronicle reads
 * a settlement's pages while its maker looks at another page of it, or at another settlement: the words they gave themselves stand in the entry as
 * typed, and once the reading has ended the open page prints as it printed before.
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

vi.unmock('../../../src/domain/display/townPrinted.js');
const { alsoAsTyped, keepAsTyped, townPrinted } = await import('../../../src/domain/display/townPrinted.js');

const own = (/** @type {string} */ name) => ({ npcs: [{ name, id: 'npc_added_1' }] });
beforeEach(() => keepAsTyped(null));
afterEach(() => keepAsTyped(null));

it('holds its own words for as long as it is read, beside the open page\'s, and lets go of them alone', () => {
  const turned = [townPrinted("The Miller's Rest"), townPrinted("The Widow's Well")];
  expect(turned, 'the page has a mark of its own for both').not.toEqual(["The Miller's Rest", "The Widow's Well"]);
  keepAsTyped(own("The Miller's Rest"));
  const letGo = alsoAsTyped([own("The Widow's Well")]);
  expect([townPrinted("The Miller's Rest"), townPrinted("The Widow's Well")]).toEqual(["The Miller's Rest", "The Widow's Well"]);
  letGo(); letGo();
  expect([townPrinted("The Miller's Rest"), townPrinted("The Widow's Well")]).toEqual(["The Miller's Rest", turned[1]]);
});

it('two readings of the same words: the first to end takes nothing from the other', () => {
  const [first, second] = [alsoAsTyped([own("The Widow's Well")]), alsoAsTyped([own("The Widow's Well")])];
  first();
  expect(townPrinted("The Widow's Well")).toBe("The Widow's Well");
  second();
  expect(townPrinted("The Widow's Well")).not.toBe("The Widow's Well");
});

it('another page opened meanwhile keeps the words of the reading', () => {
  const letGo = alsoAsTyped([own("The Widow's Well")]);
  keepAsTyped(own("The Miller's Rest"));
  expect(townPrinted("The Widow's Well")).toBe("The Widow's Well");
  letGo();
});
