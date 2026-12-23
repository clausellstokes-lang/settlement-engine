/**
 * domain/facts/sharedPower.js — THE SHARED-POWER HOME (R2-CODE-A-14, the chair's ruling (s1) of 2026-11-14:
 * "THE WORD IS GRANTED": ONE atom, `shared power`, a PAIR's fact). A line about a bloc presumes that the two
 * people it names sit in one power together; the vocabulary held no fact about a pair, so the tie line
 * "share a council bloc and a list of enemies" printed for pairs that share none (487 of its 1,101 prints on
 * the reader's 3,048 births).
 *
 *   sharesPower(a, b)            whether two cards share a power (any membership in common): the tie
 *                                generator's own rule (`people/ties.js` weights a target by it), moved here
 *                                VERBATIM so the draw's weight and the line's condition are one reading;
 *                                `people/ties.js` re-exports it
 *   pairSharesPower(record, pair) THE ONE READER of the atom: the pair `[from, to]` (the cards the tie names),
 *                                each read as the record's own card of that id when the record holds a roster
 *                                (the final record: the birth self-check re-asserts against it), else as handed
 *                                (a birth in progress, whose partial record carries no roster);
 *                                `undefined` when the pair is not two cards (unanswered: fail-closed)
 *
 * Pure: no randomness, no clock, no write.
 *
 * @enforced-by tests/domain/facts/sharedPower.test.js
 */

/**
 * A card as these readers read it: its id (the roster's key) and its memberships (`{ power }` each).
 * @typedef {{ id?: unknown, memberships?: unknown }} PowerCard
 */

/** The powers a card belongs to. @param {PowerCard | null | undefined} card @returns {Set<string>} */
export const powersOf = (card) => new Set((Array.isArray(card?.memberships) ? card.memberships : [])
  .map((/** @type {{ power?: unknown } | null | undefined} */ m) => String(m?.power || '')).filter(Boolean));

/**
 * Whether two cards share a power (any membership in common).
 * @param {PowerCard | null | undefined} a @param {PowerCard | null | undefined} b
 * @returns {boolean}
 */
export function sharesPower(a, b) {
  return powersMeet(powersOf(a), powersOf(b));
}
/** The same, for two cards whose powers are read already (`powersOf`): a pass over every pair reads each card once. @param {ReadonlySet<string>} mine @param {ReadonlySet<string>} theirs @returns {boolean} */
export function powersMeet(mine, theirs) {
  if (mine.size) for (const p of theirs) if (mine.has(p)) return true;
  return false;
}

/**
 * THE ONE READER of `shared power`.
 * @param {{ npcs?: unknown } | null | undefined} record
 * @param {unknown} pair the two cards the line names, `[from, to]`
 * @returns {boolean | undefined}
 */
export function pairSharesPower(record, pair) {
  if (!Array.isArray(pair) || pair.length !== 2) return undefined;
  const roster = Array.isArray(record?.npcs) ? /** @type {Array<PowerCard | null | undefined>} */ (record.npcs) : null;
  /** @param {unknown} card @returns {PowerCard | null} */
  const cardOf = (card) => {
    if (!card || typeof card !== 'object') return null;
    const id = /** @type {{ id?: unknown }} */ (card).id;
    const held = roster && id != null ? roster.find((n) => n && String(n.id) === String(id)) : null;
    return held || /** @type {PowerCard} */ (card);
  };
  const a = cardOf(pair[0]); const b = cardOf(pair[1]);
  if (!a || !b) return undefined;
  return sharesPower(a, b);
}
