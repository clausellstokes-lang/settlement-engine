/**
 * generators/people/ownParent.js: NO PARENT BEARS THE PERSON'S OWN NAME (NAMES WIRE 4). Beside the maker (`nameMaker.js`), which
 * stays inside its ceiling. No draw.
 * @enforced-by tests/generators/people/noOwnParent.test.js
 */
/** @template T @param {ReadonlyArray<T>} list @param {number} at @returns {T} as the maker's own pick */
const pickAt = (list, at) => list[Math.floor(at * list.length) % list.length];

/**
 * WHETHER A PARENT'S WORD NAMES THE BEARER THEMSELF (the chair's word of 07:23 UTC on 2026-12-22): a father or a mother never bears the
 * person's own name. The word is the parent's given name, or in the Slavic-inspired rows the son's form of it ("Ivanov", "Goranović").
 * @param {Record<string, any>} pools @param {string} parent @param {string} given
 */
export const isOwnParent = (pools, parent, given) => parent === given || pools.fatherOf?.[parent] === given
  || (/ić$/.test(parent) && [parent.replace(/ić$/, ''), parent.replace(/[oe]vić$/, '')].includes(given.replace(/[aeio]$/, '')));
/** The first pick of a parent's pool that is not the bearer's own name; the picks after the first are keyed apart, so no other name moves. */
export const pickParent = (/** @type {Record<string, any>} */ pools, /** @type {ReadonlyArray<string>} */ list, /** @type {(label: string) => number} */ at, /** @type {string} */ label, /** @type {string} */ given) => {
  let parent = pickAt(list, at(label));
  for (let j = 1; j < 24 && isOwnParent(pools, parent, given); j += 1) parent = pickAt(list, at(`${label}:not-own:${j}`));
  return parent;
};
