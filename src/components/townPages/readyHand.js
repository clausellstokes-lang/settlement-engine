/**
 * townPages/readyHand.js: AT MOST FIVE READY SENTENCES AT A TIME (REMOVING 1, (x); the owner's words of 2026-12-22, about 13:58 UTC, "just five below"). The
 * page's own dealing for a part whose ready options are sentences (a goal, a secret, a presentation, a hook): the one in use and four others,
 * and at the die's press a new one in use and four others with it. NOTHING THAT WAS SHOWN IS SHOWN AGAIN UNTIL EVERY OPTION HAS BEEN SHOWN.
 *
 * A hand is taken at even steps through the lister's own order, which keeps sentences of a kind together, so five show five kinds of thing.
 * No chance in it, nothing stored, nothing asked of the domain: the state is what has been shown on this visit, held by the page.
 *
 * @typedef {{ hand: string[], seen: string[], turn: number }} Dealt what stands, everything shown since the last round began, the die's presses
 */

/** The most that stand at once. */
export const HAND = 5;

/** @param {ReadonlyArray<string>} list @param {number} n @returns {string[]} n of a list at even steps, all of a shorter one */
const evenly = (list, n) => (list.length <= n ? [...list] : Array.from({ length: n }, (_, i) => list[Math.floor((i * list.length) / n)]));
/** @param {ReadonlyArray<string>} list @param {ReadonlyArray<string>} out @returns {string[]} */
const less = (list, out) => { const gone = new Set(out); return list.filter((x) => !gone.has(x)); };

/**
 * What stands now: the hand dealt, less what is no longer offered, with the one in use in it, filled up to five where the pool holds as many.
 * @param {ReadonlyArray<string>} pool every ready option in the lister's order, the one in use among them @param {string | null} inUse null for the maker's own words
 * @param {Dealt | undefined} dealt @returns {string[]}
 */
export function handNow(pool, inUse, dealt) {
  if (pool.length <= HAND) return [...pool];
  const kept = (dealt?.hand ?? []).filter((x) => pool.includes(x));
  const held = inUse !== null && pool.includes(inUse) && !kept.includes(inUse) ? [inUse, ...kept] : kept;
  const hand = held.slice(0, HAND);
  const fresh = less(pool, [...hand, ...(dealt?.seen ?? [])]);
  hand.push(...evenly(fresh, HAND - hand.length));
  if (hand.length < HAND) hand.push(...evenly(less(pool, hand), HAND - hand.length));
  return hand;
}

/** What has been shown, once the hand that stands is counted in. @param {string[]} hand what stands @param {Dealt | undefined} dealt @returns {Dealt} */
export const keepHand = (hand, dealt) => ({ hand, seen: [...new Set([...(dealt?.seen ?? []), ...hand])], turn: dealt?.turn ?? 0 });

/**
 * The die pressed: the new one in use, and the hand it stands in. Null where there is nothing else to choose.
 * @param {ReadonlyArray<string>} pool @param {string | null} inUse @param {Dealt | undefined} dealt @returns {{ value: string, dealt: Dealt } | null}
 */
export function dealAgain(pool, inUse, dealt) {
  const { hand, seen, turn } = keepHand(handNow(pool, inUse, dealt), dealt);
  if (pool.length <= HAND) {
    // all of them stand: the next after the one in use, round and round
    const value = pool[(pool.indexOf(inUse ?? '') + 1) % Math.max(pool.length, 1)];
    return value === undefined || value === inUse ? null : { value, dealt: { hand, seen, turn: turn + 1 } };
  }
  const unseen = less(pool, seen);
  const next = evenly(unseen, HAND);
  // the last few of a round, and with them the first of the next: those that have stood longest away from the page
  const over = next.length < HAND;
  if (over) next.push(...evenly(less(pool, [...next, ...hand]), HAND - next.length));
  if (next.length < HAND) next.push(...evenly(less(pool, next.concat(inUse ?? [])), HAND - next.length));
  // the new one is of those not shown yet, where there is one, and not always the first of its kind
  const value = next[turn % Math.max(Math.min(unseen.length, HAND), 1)];
  return { value, dealt: { hand: next, seen: over ? [...next] : [...seen, ...next], turn: turn + 1 } };
}
