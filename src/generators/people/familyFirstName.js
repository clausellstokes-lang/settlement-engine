/**
 * generators/people/familyFirstName.js: A PEOPLE'S NAME WITH THE FAMILY NAME FIRST (NAMES WIRE 4: the East-Asian-inspired
 * culture's Chinese, Japanese and Korean towns). THE FAMILY NAME, then the given name ("Li Wei", "Minamoto Yoshitsune"), at every
 * size and standing; a woman's in the same order; no byname, no "son of", no one name alone. Beside the maker (`nameMaker.js`,
 * which hands it its keyed hash and its rule of a taken name). No draw: every pick is the keyed hash.
 * @enforced-by tests/generators/people/nameRowsEastAsian.test.js
 */
/** @typedef {import('../../data/people/nameFormRows.js').NameFormRow} NameFormRow */
/** @typedef {import('./nameMaker.js').NameInput} NameInput */

/**
 * No whole name twice in a town while a pick is free; no family name before the same word as a given name.
 * @param {NameFormRow} row @param {NameInput} input
 * @param {{ at: (label: string) => number, pickAt: <T>(list: ReadonlyArray<T>, at: number) => T,
 *   taken: (name: string, takenNames?: ReadonlySet<string>, takenGivens?: ReadonlySet<string>) => boolean,
 *   fallback: (input: NameInput) => string }} tools the maker's own
 * @returns {{ name: string, form: string }}
 */
export function familyFirstName(row, input, { at, pickAt, taken, fallback }) {
  const { families, givens } = row.pools;
  /** @type {string | null} */ let first = null;
  for (let k = 0; k < 24; k += 1) {
    const pick = (/** @type {ReadonlyArray<string>} */ list, /** @type {string} */ label) => pickAt(list, at(k ? `${label}:${k}` : label));
    const family = pick(families, 'family'); const given = pick(givens[input.gender === 'female' ? 'female' : 'male'], 'given');
    if (family === given) continue;
    const name = `${family} ${given}`;
    first = first || name;
    if (!taken(name, input.takenNames, input.takenGivens)) return { name, form: 'family' };
  }
  return { name: first || fallback(input), form: 'family' };
}

/**
 * EVERY NAME THE MAKER ABOVE CAN MAKE for the sex, over the family and given names that are `near`.
 * @param {NameFormRow} row @param {'male' | 'female'} sex @param {{ add: (name: string) => unknown }} out @param {(part: string) => boolean} near
 */
export function offerFamilyFirst(row, sex, out, near) {
  const givens = row.pools.givens[sex].filter(near);
  for (const family of row.pools.families.filter(near)) for (const given of givens) if (family !== given) out.add(`${family} ${given}`);
}
