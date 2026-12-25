/**
 * data/legitimacyHeld.js: WHEN MOST ACCEPT THE RULE, the words of the tension on the right to rule (`historyData.js`, which reads and
 * hands them on; a leaf of its own, so that a page may read a saved settlement's tension by them without the history's tables).
 * No import, pure.
 */

export const LEGITIMACY_HELD_TWINS = Object.freeze({
  'The right of the current authority to rule was openly and widely questioned, and no one could agree on who, if anyone, held a legitimate claim':
    'The right of the current authority to rule was openly questioned, and though most here came to accept it, the doubters never quite let the question drop',
  'The right of the current authority to rule is openly and widely questioned, and no one can agree on who, if anyone, holds a legitimate claim':
    "Most here accept the current authority's right to rule, but some question it openly and will not let the question drop",
  'Those in power are paying people to speak for them at the gatherings, because no one will do it for free':
    'Those in power are paying people to speak for them at the gatherings, so that their backers sound louder than the doubters',
});
/** Do most here accept the rule? Approved, endorsed or put up with (SLIPS POWER: "openly and widely questioned" stood beside "puts up with"). @param {{ isApproved?: boolean, label?: unknown } | null | undefined} legitimacy */
export const ruleIsAccepted = (legitimacy) => legitimacy?.isApproved === true || legitimacy?.label === 'Tolerated';
