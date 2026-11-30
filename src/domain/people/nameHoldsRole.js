/**
 * domain/people/nameHoldsRole.js — DOES THIS NAME ALREADY HOLD THIS ROLE (point 124c, K10; the twelfth chair's ruling of 05:13
 * UTC on 2026-11-29; the measure `docs/chair/2026-11-28/twelfth/rename-tail/K10-MEASURE.md`).
 *
 * The generator tells two people of one name apart by a born name that holds the role in brackets ("Senggum Chagatai (the
 * senior guild master)"). A view that prints a person's role beside the name leaves it out where the name already holds it,
 * so the role is printed once. Lifted VERBATIM from the two views that already asked it (`seatKeeper.js :: seatKeeperLineOf`,
 * `seatKeeperDisplay.js :: connectionOf`: `String(name).includes(`(${title})`)`), which now call it. View time only: the born
 * name is never rewritten. A LEAF: it imports nothing.
 */

/**
 * @param {unknown} name a person's name as it is stored @param {unknown} role the role a view would print beside it
 * @returns {boolean} true where the role is not empty and the name already holds it in brackets
 */
export function nameHoldsRole(name, role) {
  const r = String(role ?? '');
  return r !== '' && String(name ?? '').includes(`(${r})`);
}
