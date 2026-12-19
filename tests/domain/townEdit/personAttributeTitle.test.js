/**
 * (P3) A PERSON'S TITLE, ANOTHER OPTION (TOWN PEOPLE 6): THE TITLE IS NOT DRAWN. A house's face is its one face
 * (`representatives.js :: faceOfInstitution`), the seat's its governing power's (`seatMintTitleFor`), a cultural title
 * the culture's one word for the role (`npcGenerator.js :: pickCulturalTitle`, a lookup), each in its holder's form by
 * the gender (`titleForHolder`): what stands above the title leaves exactly one, the person's own. So the lister gives no
 * option (the current beside), and a change is refused: a value `not_an_option`, an ask `no_option` (the maker is left
 * with typed words). On the fourteen towns, every fifth person; nothing of the town is changed.
 */
import { beforeAll, describe, expect, test } from 'vitest';

const { applyTownChange } = await import('../../../src/domain/townEdit/door.js');
const { forgeTowns, frozenSave } = await import('./townEditTowns.js');
const { personAttributeOptions } = await import('../../../src/domain/townEdit/personAttribute.js');

/** @type {any[]} */
let towns;
beforeAll(() => { towns = forgeTowns(); }, 120_000);

describe('town editor: a person\'s title, another option', () => {
  test('no option fits beside what stands above it; a value and an ask are refused', () => {
    let seen = 0;
    for (const town of towns) {
      const save = frozenSave(town.settlement);
      const s = save.settlement;
      s.npcs.forEach((/** @type {any} */ card, /** @type {number} */ k) => {
        if (k % 5) return;
        const label = `${town.label} ${card.id}`;
        const listed = personAttributeOptions(s, card.id, 'title');
        expect(listed, label).toEqual({ ok: true, options: [], current: typeof card.title === 'string' && card.title.trim() ? card.title.trim() : null });
        const other = s.npcs.find((/** @type {any} */ p) => p.id !== card.id && p.title && p.title !== card.title);
        if (other) expect(applyTownChange(save, { kind: 'set-person-attribute', id: card.id, attribute: 'title', value: other.title }), label).toEqual({ ok: false, code: 'not_an_option' });
        expect(applyTownChange(save, { kind: 'set-person-attribute', id: card.id, attribute: 'title', ask: 2 }), label).toEqual({ ok: false, code: 'no_option' });
        seen += 1;
      });
    }
    expect(seen).toBeGreaterThan(40);
  }, 600_000);
});
