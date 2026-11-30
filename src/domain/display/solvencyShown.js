/**
 * domain/display/solvencyShown.js — WHERE A LINE THAT SAYS THE PLACE HAS SAVINGS, PAYS ITS WAY OR OWES NO ONE STANDS
 * DOWN (RULING-R, the eleventh chair, 2026-11-27: R5, R10, R12; unit B2).
 *
 * The page's other side says one of two things, and each is read here from the record the page prints it from:
 *   · THE PLACE OWES A DEBT NOW (`owesDebtShown`): the `indebted` stress (its card, "owes an outside power more than it
 *     can ever repay", and the governing modifier "the creditors have a say in every decision"); the `outside_debt`
 *     tension ("The settlement owes a heavy debt to an outside power, and the power is preparing to collect"). NOTHING
 *     ELSE (RULING 122-B-5, the eleventh chair, 2026-11-28, overturning 122-B-1 (i) in that part): a past Debt Crisis of
 *     the timeline (`outside_debt` event) lies 5 to 79 years back on the corpora and is the town's past, not a debt in
 *     force, whether or not its hook prints (a hook is the DM's seed about an old debt's loose end); a past event never
 *     makes a present debt.
 *   · IT HAS NOTHING LAID BY (`nothingLaidByShown`): the Economic Survival row reads Weak or Critical
 *     (`defenseScoreBands.js :: economicSurvivalBandOf`, the one home the Defense desk's DS-DEF-2 row is keyed on: "has
 *     nothing laid by to pay for a long defence", "would have to borrow the money first").
 * A pays-its-way line beside the Weak GRADE alone is ruled no fault (one is a margin, the other a shock), so the
 * viability rows read the debt alone; the savings lines read both. Pure, display only.
 * SURVEY S-B (RULING S-B-1, 2026-11-28): each is now the ONE reader of an atom of the fact vocabulary: `place debt` is
 * `owesDebtShown` (answered at the desks' door, `facts/factsAnswered.js`, where S-B put it to avoid an import cycle through
 * `plotHooks.js`; since 122-B-5 this reader no longer reaches `plotHooks.js`, and whether the atom moves onto plain `factsOf`
 * is the chair's to rule), and `nothing laid by` is `nothingLaidByShown`, moved to its fact home (`facts/nothingLaidBy.js`)
 * and re-exported below. The lines that say otherwise declare them on the excludes side.
 */

/**
 * @param {unknown} settlement @returns {boolean} the page says the place owes a debt now
 */
export function owesDebtShown(settlement) {
  const s = /** @type {{ stress?: unknown, history?: { currentTensions?: unknown } | null } | null | undefined} */ (settlement);
  const stress = Array.isArray(s?.stress) ? s.stress : s?.stress ? [s.stress] : [];
  if (stress.some((e) => /** @type {{ type?: unknown } | null} */ (e)?.type === 'indebted')) return true;
  const tensions = s?.history?.currentTensions;
  return Array.isArray(tensions) && tensions.some((t) => /** @type {{ type?: unknown } | null} */ (t)?.type === 'outside_debt');
}

export { nothingLaidByShown } from '../facts/nothingLaidBy.js'; // SURVEY S-B: moved to its fact home, re-exported for its callers
