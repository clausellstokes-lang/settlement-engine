/**
 * generators/people/ownNames.js: THE NAMES THAT ARE ONE PEOPLE'S ALONE in a culture of blocks, by which the town's people is read from
 * its cast (`nameMaker.js`, beside which it stands so the maker stays inside its ceiling).
 * @enforced-by tests/generators/people/nameRowsEastAsian.test.js
 */
/** @typedef {import('../../data/people/nameFormRows.js').NameFormRow} NameFormRow */
/** @typedef {Array<{ key: string, givens: Set<string>, seconds: Set<string> }>} OwnNames */
/** @type {WeakMap<object, OwnNames>} */ const OWN_NAMES = new WeakMap();
/**
 * Each block's own given names and own second parts (a family name, a clan or a tribe), none of another block's, read once a row.
 * @param {NonNullable<NameFormRow['blocks']>} blocks @returns {OwnNames}
 */
export function ownNamesOf(blocks) {
  const held = OWN_NAMES.get(blocks);
  if (held) return held;
  const all = Object.entries(blocks).map(([key, b]) => ({ key, givens: new Set([...b.pools.givens.male, ...b.pools.givens.female]), seconds: new Set([...(b.pools.families || []), ...(b.pools.clans || [])]) }));
  const alone = (/** @type {'givens' | 'seconds'} */ of, /** @type {{ key: string, givens: Set<string>, seconds: Set<string> }} */ b) => new Set([...b[of]].filter((n) => all.every((o) => o.key === b.key || !o[of].has(n))));
  const own = all.map((b) => ({ key: b.key, givens: alone('givens', b), seconds: alone('seconds', b) }));
  OWN_NAMES.set(blocks, own);
  return own;
}
