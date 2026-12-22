/**
 * domain/editKit/ready/tie.js: A TIE'S READY TEXTS (QUILLS 2, pool 4): the other lines of the tie's own kind that are true of these
 * two people and of this settlement, the forge's own first and the house's ready ones (data/readyLines/ties.js) beside them. One row
 * holds the description and the tension, so a pick lays both; the two stand in it in the order the kind's own lines name them.
 */
import { HANDLER_TIE_ARCHETYPES, REVERSED_TIE, STRESS_ECONOMIC_EFFECTS, tieIndexOf } from '../../../data/npcData.js';
import { TIE_LINES } from '../../../data/readyLines/ties.js';
import { secondMentions } from '../../../data/people/personMention.js';
import { tiePairPool } from '../../../generators/power/relationshipArchetypes.js';
import { defenseFactsOf, forceWordsOf } from '../../defense/defenseFacts.js';
import { factsOf } from '../../facts/factsOf.js';
import { filterDeclared } from '../../facts/drawDeclared.js';
import { personShownOf } from '../../seat/rulerTitleShown.js';
import { cardAt } from './past.js';

/** @type {Readonly<Record<string, any>>} */
const KINDS = Object.freeze({ ...HANDLER_TIE_ARCHETYPES, ...STRESS_ECONOMIC_EFFECTS });

/** @param {import('./index.js').Asked} asked @returns {import('./handful.js').Ready[]} */
export function ready({ settlement, houses, address }) {
  const ties = settlement.relationships || [];
  const tie = cardAt(ties, 'relationship', address);
  const kind = tie && KINDS[tie.archetypeKey];
  const [from, to] = [tie?.from, tie?.to].map((id) => (settlement.npcs || []).find((/** @type {any} */ p) => p.id === id));
  if (!kind || !from || !to) return [];
  const [one, two] = [from, to].map((card) => personShownOf(settlement, card));
  // a pair with a tie back holds what that one says of their trust: no line that says the other thing
  const back = ties.find((/** @type {any} */ t) => t !== tie && t.from === tie.to && t.to === tie.from);
  const trust = back && KINDS[back.archetypeKey] ? tiePairPool(KINDS[back.archetypeKey])[tieIndexOf(Number(back.proseVariant))]?.trust : undefined;
  const turned = Number(tie.proseVariant) >= REVERSED_TIE ? REVERSED_TIE : 0;
  const force = forceWordsOf(defenseFactsOf({ institutions: houses }));
  const fields = ['description', 'tension'].filter((key) => typeof tie[key] === 'string' && tie[key]);
  const admitted = (/** @type {ReadonlyArray<any>} */ rows) => filterDeclared(rows, { facts: factsOf(settlement), ctx: { pair: [from, to] }, poolId: `ready:${tie.archetypeKey}`, surface: 'relationships', drawKind: 'A' });
  // a ready line's two names, in the order the kind's own lines name the pair, each later mention as the forge writes it
  const ends = kind.desc.ends(one, two, turned);
  const named = (/** @type {string} */ line) => secondMentions(line.replace(/\{([ab])\}/g, (_, slot) => ends[slot === 'a' ? 0 : 1].name), ends);
  /** @type {Array<Record<string, string>>} */
  const said = [
    ...admitted(tiePairPool(kind)).filter((/** @type {any} */ row) => !trust || !row.trust || row.trust === trust)
      .map((/** @type {any} */ row) => ({ description: kind.desc(one, two, turned + row.id, force), tension: kind.tension(one, two, turned + row.id, force) })),
    ...admitted(TIE_LINES[tie.archetypeKey] || []).map((/** @type {any} */ row) => ({ description: named(row.desc), tension: named(row.tension) })),
  ];
  return said.map((line) => ({ lay: fields.map((key) => ({ field: [key], words: line[key] })), words: fields.map((key) => line[key]).join(' ') }));
}
