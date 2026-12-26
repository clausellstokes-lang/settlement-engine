/** typedLinesStand.test.js: a Constraint or a Want that a maker typed for the head of a trade stands word for word on the page, in the PDF, in the search and in the Foundry export, whatever words of
 * the forge's it holds; the forge's own lines of a smaller house, which are matched whole, give way in the same four places (SLIPS POWER, the chair's points of 2026-12-26). */
import { beforeAll, describe, expect, test } from 'vitest';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { npcGoalShownOf, npcOnImportsOf } from '../../../src/domain/display/npcInteriorityRead.js';
import { LIMITS_OF_THE_FIRST, WANTS_OF_THE_FIRST } from '../../../src/domain/people/cardPlaceShown.js';
import { enumerateDossierObjects } from '../../../src/domain/dossier/dossierSearch.js';
import { buildViewModel } from '../../../src/pdf/lib/viewModel.js';
import { buildJournalPages, esc } from '../../../src/foundry/journalPages.js';
import { forgeTowns, frozenSave } from './townEditTowns.js';

const PLACE = 'Runs a smaller house behind the leading one.';
const LIMIT = 'Too many small houses are after the same custom.';
const WANT = 'Win more custom without treading on the biggest house in the trade.';

/** The heads of a trade, one of each settlement that has one told in the PDF, holding the row the forge once dealt for a smaller house. */
let heads;
beforeAll(() => {
  heads = forgeTowns().flatMap(({ label, settlement }) => {
    const trades = new Set(settlement.powerStructure.factions.filter((f) => !f.of && (f.category === 'economy' || f.category === 'crafts')).map((f) => f.faction));
    const told = foundryOf(settlement).map((p) => p.name);
    const head = settlement.npcs.find((n) => told.includes(n.name) && trades.has(n.memberships?.find((m) => m.rank === 1)?.power));
    if (!head) return [];
    const town = structuredClone(settlement);
    Object.assign(town.npcs.find((n) => n.id === head.id), { structuralPosition: PLACE, activeConstraint: LIMIT, goal: { ...head.goal, short: WANT } });
    return [{ label, id: head.id, town }];
  });
}, 120_000);

const foundryOf = (town) => buildJournalPages(buildViewModel({ settlement: town }));
const cardOf = (town, id) => town.npcs.find((n) => n.id === id);
/** What each of the four prints of this person's limit and want: the PDF and the Foundry export print the want alone. */
function printed(town, id) {
  const card = cardOf(town, id);
  const found = enumerateDossierObjects(town).objects.find((o) => o.type === 'npc' && o.id === id);
  return {
    page: { limit: npcOnImportsOf(town, card).activeConstraint, want: npcGoalShownOf(town, card).goal.short },
    pdf: buildViewModel({ settlement: town }).npcs.all.find((n) => n.name === card.name).motivation,
    search: found.text.join('\n'),
    foundry: foundryOf(town).find((p) => p.name === card.name).markdown,
  };
}
const typed = (town, id, change, words) => {
  const result = applyTownChange(frozenSave(town), { kind: 'set-person-attribute', id, ...change, typed: words });
  expect(result.ok, result.code).toBe(true);
  return result.town.settlement;
};

describe('the head of a trade', () => {
  test('there are heads to ask', () => { expect(heads.length).toBeGreaterThan(2); });

  test.each([
    ['Her hand is already spoken for, and the big houses know it.', 'Marry into one of the big houses before the spring'],
    ['Too many small houses are after the same custom, and hers burned down.', 'Win more custom without treading on the biggest house in the trade, or on her brother'],
    ['The bigger houses watch every cart she sends.', 'Sit at the table of the biggest house in the trade'],
  ])('"%s" and "%s" stand as typed', (limit, want) => {
    for (const { label, id, town } of heads) {
      const after = typed(typed(town, id, { attribute: 'constraint' }, limit), id, { attribute: 'goal', part: 'short' }, want);
      const said = printed(after, id);
      expect(said.page, label).toEqual({ limit, want });
      expect(said.pdf, label).toContain(want);
      expect(said.search, label).toContain(limit);
      expect(said.search, label).toContain(want);
      expect(said.foundry, label).toContain(esc(want));
    }
  });

  test('the forge\'s own lines of a smaller house give way in all four', () => {
    for (const { label, id, town } of heads) {
      const said = printed(town, id);
      expect(LIMITS_OF_THE_FIRST, label).toContain(said.page.limit);
      expect(WANTS_OF_THE_FIRST, label).toContain(said.page.want);
      expect(said.pdf, label).toContain(said.page.want);
      expect(said.search, label).toContain(said.page.limit);
      expect(said.foundry, label).toContain(esc(said.page.want));
      for (const text of [said.pdf, said.search, said.foundry]) expect(text, label).not.toContain(WANT);
      expect(said.search, label).not.toContain(LIMIT);
    }
  });
});
