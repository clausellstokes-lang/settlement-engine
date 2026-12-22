/**
 * (P3) WHAT THE ENGINE WORKS OUT, NEVER SET (TOWN PEOPLE 6; the town chair's rulings of 03:55 and 04:12 UTC on 2026-12-19,
 * on the owner's word: "They cannot edit what's in an institution or derived calculations if the engine such as power
 * and the likes"). STANDING (the band the role and the office give; the card's row worked from the ranks) and THE TITLE
 * (a house's one face, the seat's from the governing power, the culture's one word for the role, the gender's form) are
 * not attributes the editor sets: they stand in `ENGINE_WORKED`, for the page to show read-only, never in
 * `PERSON_ATTRIBUTES`, and the lister and the kind answer `engine_worked` for each, value or ask. On the fourteen towns,
 * every fifth person; nothing of the town is changed.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { expectAbsentWithAnchor } from '../../helpers/anchoredNegatives.js';

const { applyTownChange } = await import('../../../src/domain/townEdit/door.js');
const { forgeTowns, frozenSave } = await import('./townEditTowns.js');
const { personAttributeOptions, PERSON_ATTRIBUTES, ENGINE_WORKED } = await import('../../../src/domain/townEdit/personAttribute.js');

/** @type {any[]} */
let towns;
beforeAll(() => { towns = forgeTowns(); }, 120_000);

/** @param {string} word @param {(card: any) => unknown} valueOf */
function answersEngineWorked(word, valueOf) {
  expect(ENGINE_WORKED).toContain(word);
  expectAbsentWithAnchor(PERSON_ATTRIBUTES, word, 'constraint');
  let seen = 0;
  for (const town of towns) {
    const save = frozenSave(town.settlement);
    const s = save.settlement;
    s.npcs.forEach((/** @type {any} */ card, /** @type {number} */ k) => {
      if (k % 5) return;
      const label = `${town.label} ${card.id}`;
      expect(personAttributeOptions(s, card.id, word), label).toEqual({ ok: false, code: 'engine_worked' });
      expect(applyTownChange(save, { kind: 'set-person-attribute', id: card.id, attribute: word, value: valueOf(card) }), label).toEqual({ ok: false, code: 'engine_worked' });
      expect(applyTownChange(save, { kind: 'set-person-attribute', id: card.id, attribute: word, ask: 2 }), label).toEqual({ ok: false, code: 'engine_worked' });
      seen += 1;
    });
  }
  expect(seen).toBeGreaterThan(40);
}

describe('town editor: what the engine works out is never set', () => {
  test('standing answers engine_worked, the lister and the kind alike', () => {
    answersEngineWorked('standing', (card) => card.influence ?? 'high');
  }, 600_000);

  test('the title answers engine_worked, the lister and the kind alike; no typed title is taken', () => {
    answersEngineWorked('title', () => 'Warden of the Ford');
  }, 600_000);
});
