/**
 * domain/people/oustedPlace.js: WHOEVER IS OUSTED HOLDS NO RANK. Where a person is marked ousted, their rank in every power is cleared with
 * the mark; the places themselves stay. So the maker's record and the reader's face read alike: nobody ousted leads a power or stands for
 * one in a conflict, on either. The places are never laid for one who is ousted (generators/people/standing.js), so the rank stays clear.
 * @enforced-by tests/security/conflictPeopleServed.test.js
 */

/**
 * The mark and what goes with it, to lay over a card: `ousted`, and the places with no rank where one held a rank.
 * @template {{ memberships?: unknown }} T @param {T} card @returns {{ ousted: true } & Partial<Pick<T, 'memberships'>>}
 */
export function oustedMark(card) {
  const places = card.memberships;
  if (!Array.isArray(places) || places.every((m) => !m || typeof m !== 'object' || m.rank == null)) return { ousted: true };
  const cleared = places.map((m) => (m && typeof m === 'object' && m.rank != null ? { ...m, rank: null } : m));
  return { ousted: true, .../** @type {Partial<Pick<T, 'memberships'>>} */ ({ memberships: cleared }) };
}

/**
 * A card marked ousted, with no rank in any power; its keys stay in their order. @template {{ memberships?: unknown }} T @param {T} card
 * @returns {T & { ousted: true }}
 */
export const oustedCard = (card) => ({ ...card, ...oustedMark(card) });
