/**
 * THE SECOND PASS'S ROW 434: the person's page offers, takes and keeps the line the card prints under "How they deal"
 * (`presentation.behaviour`). Typed words go there and are printed; a change of temperament does not deal over them; a
 * chosen line is saved as it always was, by the row's own key.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { personAttributeOptions } from '../../../src/domain/townEdit/personAttribute.js';
import { dealingShown } from '../../../src/components/new/npcComponents.jsx';
import { forgeTowns, frozenSave } from './townEditTowns.js';

let s;
let born;
beforeAll(() => {
  s = forgeTowns()[5].settlement;
  born = s.npcs.find((n) => personAttributeOptions(s, n.id, 'presentation').rows?.length);
}, 120_000);

const card = (town, id) => town.npcs.find((n) => n.id === id);
const set = (town, change) => {
  const result = applyTownChange(frozenSave(town), { kind: 'set-person-attribute', id: born.id, ...change });
  expect(result.ok, result.code).toBe(true);
  return result.town.settlement;
};
const WORDS = 'Weighs every word before the price is named';

describe('how a person deals, on their own page (row 434)', () => {
  test("the maker's typed words are the line the card prints, and the stored impression stays", () => {
    const after = set(s, { attribute: 'presentation', typed: WORDS });
    expect(dealingShown(card(after, born.id))).toBe(WORDS);
    expect(card(after, born.id).presentation.impression).toBe(born.presentation?.impression);
  });
  test('emptied, the line leaves', () => {
    const after = set(set(s, { attribute: 'presentation', typed: WORDS }), { attribute: 'presentation', typed: '' });
    expect(dealingShown(card(after, born.id))).toBe('');
    expect(Object.hasOwn(card(after, born.id).presentation || {}, 'behaviour')).toBe(false);
  });
  test('a change of temperament does not deal over typed words', () => {
    let town = set(s, { attribute: 'presentation', typed: WORDS });
    const listed = personAttributeOptions(town, born.id, 'temperament', { part: 'temperament' });
    for (const value of listed.options.slice(0, 6)) {
      town = set(town, { attribute: 'temperament', part: 'temperament', value });
      expect(dealingShown(card(town, born.id))).toBe(WORDS);
    }
  });
  test('a chosen line is saved as today: the whole row, by its own key', () => {
    const row = personAttributeOptions(s, born.id, 'presentation').rows[0];
    const after = set(s, { attribute: 'presentation', value: row.impression });
    expect(card(after, born.id).presentation).toEqual({ ...born.presentation, ...row });
  });
});
