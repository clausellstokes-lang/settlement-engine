/**
 * domain/editKit/ready/tie.js: A TIE'S READY TEXTS (QUILLS 2, pool 4): the other lines of the tie's own kind that are true of these
 * two people and of this settlement. One index picks the description and the tension, so a pick lays both.
 */
import { HANDLER_TIE_ARCHETYPES, REVERSED_TIE, STRESS_ECONOMIC_EFFECTS } from '../../../data/npcData.js';
import { tiePairPool } from '../../../generators/power/relationshipArchetypes.js';
import { defenseFactsOf, forceWordsOf } from '../../defense/defenseFacts.js';
import { factsOf } from '../../facts/factsOf.js';
import { filterDeclared } from '../../facts/drawDeclared.js';
import { personShownOf } from '../../seat/rulerTitleShown.js';
import { cardAt } from './past.js';

/** @param {import('./index.js').Asked} asked @returns {import('./six.js').Ready[]} */
export function ready({ settlement, address }) {
  const ties = settlement.relationships || [];
  const tie = cardAt(ties, 'relationship', address);
  const kind = tie && /** @type {Record<string, any>} */ ({ ...HANDLER_TIE_ARCHETYPES, ...STRESS_ECONOMIC_EFFECTS })[tie.archetypeKey];
  const [from, to] = [tie?.from, tie?.to].map((id) => (settlement.npcs || []).find((/** @type {any} */ p) => p.id === id));
  if (!kind || !from || !to) return [];
  const [one, two] = [from, to].map((card) => personShownOf(settlement, card));
  // a pair with a tie back holds what that one says of their trust: no line that speaks of it
  const answered = ties.some((/** @type {any} */ t) => t !== tie && t.from === tie.to && t.to === tie.from);
  const turned = Number(tie.proseVariant) >= REVERSED_TIE ? REVERSED_TIE : 0;
  const force = forceWordsOf(defenseFactsOf({ institutions: settlement.institutions || [] }));
  const fields = ['description', 'tension'].filter((key) => typeof tie[key] === 'string' && tie[key]);
  return filterDeclared(tiePairPool(kind), { facts: factsOf(settlement), ctx: { pair: [from, to] }, poolId: `ready:${tie.archetypeKey}`, surface: 'relationships', drawKind: 'A' })
    .filter((/** @type {any} */ row) => !(answered && row.trust))
    .map((/** @type {any} */ row) => {
      const said = /** @type {Record<string, string>} */ ({ description: kind.desc(one, two, turned + row.id, force), tension: kind.tension(one, two, turned + row.id, force) });
      return { lay: fields.map((key) => ({ field: [key], words: said[key] })), words: fields.map((key) => said[key]).join(' ') };
    });
}
