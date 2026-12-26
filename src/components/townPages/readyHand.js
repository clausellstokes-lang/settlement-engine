/**
 * townPages/readyHand.js: AT MOST FIVE READY ONES AT A TIME (REMOVING 1, (x); the owner's words of 2026-12-22, about 13:58 UTC, "just five below", and about
 * 15:35, "up to 5 ready text ... If people want more, you add the dice outline to the right and it rerolls ready text"). An NPC's page deals the five that
 * stand for a part: others than the one that stands in the line, which is on the page already; one that is pressed keeps its place among them;
 * the die brings five others. NOTHING THAT WAS SHOWN IS SHOWN AGAIN UNTIL EVERY OPTION HAS BEEN SHOWN.
 *
 * A hand is taken at even steps through the lister's own order, which keeps sentences of a kind together, so five show five kinds of thing.
 * No chance in it, nothing stored, nothing asked of the domain: the state is what has been shown on this visit, held by the page.
 *
 * @typedef {{ hand: string[], seen: string[] }} Dealt what stands, and everything shown since the last round began
 */

/** The most that stand at once. */
export const HAND = 5;

/** @param {ReadonlyArray<string>} list @param {number} n @returns {string[]} n of a list at even steps, all of a shorter one */
const evenly = (list, n) => (list.length <= n ? [...list] : Array.from({ length: n }, (_, i) => list[Math.floor((i * list.length) / n)]));
/** @param {ReadonlyArray<string>} list @param {ReadonlyArray<string>} out @returns {string[]} */
const less = (list, out) => { const gone = new Set(out); return list.filter((x) => !gone.has(x)); };

/**
 * What stands now: the hand dealt, less what is no longer offered, filled up to five from what is not in use and not shown yet.
 * @param {ReadonlyArray<string>} pool every ready option in the lister's order, the one in use among them @param {string | null} inUse null for the maker's own words
 * @param {Dealt | undefined} dealt @returns {string[]}
 */
export function handNow(pool, inUse, dealt) {
  // nothing dealt yet: five at even steps through them all, so that what stands is not dealt anew where another one comes into use by typing
  const hand = dealt ? dealt.hand.filter((x) => pool.includes(x)).slice(0, HAND) : evenly(pool, HAND).filter((x) => x !== inUse);
  const free = less(pool, inUse === null ? hand : [...hand, inUse]);
  hand.push(...evenly(less(free, dealt?.seen ?? []), HAND - hand.length));
  if (hand.length < HAND) hand.push(...evenly(less(free, hand), HAND - hand.length));
  return hand;
}

/** What has been shown, once the hand that stands is counted in. @param {string[]} hand what stands @param {Dealt | undefined} dealt @returns {Dealt} */
export const keepHand = (hand, dealt) => ({ hand, seen: [...new Set([...(dealt?.seen ?? []), ...hand])] });

/**
 * The die pressed: five others. Null where every one that is not in use stands already.
 * @param {ReadonlyArray<string>} pool @param {string | null} inUse @param {Dealt | undefined} dealt @returns {Dealt | null}
 */
export const otherHand = (pool, inUse, dealt) => othersThan(keepHand(handNow(pool, inUse, dealt), dealt), inUse === null ? pool : less(pool, [inUse]));

/** Five others than those that stand. @param {Dealt} stands @param {ReadonlyArray<string>} all every one that may stand @returns {Dealt | null} */
function othersThan({ hand, seen }, all) {
  const free = less(all, hand);
  if (!free.length) return null;
  const next = evenly(less(free, seen), HAND);
  const over = next.length < HAND; // the last few of a round, and with them the first of the next: those that are off the page before those that stand on it
  for (const from of [free, all]) next.push(...evenly(less(from, next), HAND - next.length));
  return { hand: next, seen: over ? [...next] : [...seen, ...next] };
}

/**
 * A LINE THAT HOLDS SEVERAL WORDS (a temperament, a flaw; the owner's words of 2026-12-25: "the button choices should allow several to be chosen at
 * once"): the five that stand, those of the line among them. At first the line's own come first, in its order. From then on NO PLACE MOVES: a word chosen
 * or taken out stays where it stands, and one that is offered no more (contrary to a word chosen since) gives its very place to another.
 * @param {ReadonlyArray<string>} offered every word that may be chosen now @param {ReadonlyArray<string>} chosen those of the line @param {Dealt | undefined} dealt @returns {string[]}
 */
export function handOfWords(offered, chosen, dealt) {
  if (!dealt) { const own = chosen.slice(0, HAND); return [...own, ...evenly(offered, HAND - own.length)]; }
  const places = Array.from({ length: HAND }, (_, i) => dealt.hand[i]).map((x) => (offered.includes(x) || chosen.includes(x) ? x : null));
  const free = less(offered, places.flatMap((x) => x ?? []));
  const open = places.filter((x) => x === null).length;
  const next = evenly(less(free, dealt.seen), open);
  next.push(...evenly(less(free, next), open - next.length));
  return places.flatMap((x) => x ?? next.shift() ?? []);
}

/** The die pressed over such a line: five others, none of the line's among them. @param {ReadonlyArray<string>} offered @param {ReadonlyArray<string>} chosen @param {Dealt | undefined} dealt @returns {Dealt | null} */
export const otherWords = (offered, chosen, dealt) => othersThan(keepHand(handOfWords(offered, chosen, dealt), dealt), offered);

/** @typedef {{ ok: boolean, options?: readonly string[], rows?: ReadonlyArray<{ behaviour?: unknown }> }} Listed what the lister of a person's lines answers (`domain/townEdit/personAttribute.js`) */
/**
 * Whether a line is listed for the settlement as it is printed and for the one as it is stored, and would lay the same words from either: the page
 * reads the first, the door writes on the second. @param {string} line @param {Listed} shown @param {Listed} stored @returns {boolean}
 */
export function listedAlike(line, shown, stored) {
  const [a, b] = [shown, stored].map((l) => (l.ok ? l.options ?? [] : []).indexOf(line));
  return a >= 0 && b >= 0 && shown.rows?.[a]?.behaviour === stored.rows?.[b]?.behaviour;
}
