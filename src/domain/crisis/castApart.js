/**
 * domain/crisis/castApart.js: WHO IS KEPT APART IN A CRISIS'S CAST (SLIPS POWER, 2026-12-25), two small readings of `crisisCast.js`.
 * A leaf: no import, no draw.
 * @enforced-by tests/domain/crisis/castApart.test.js
 */

/** @typedef {{ role: string, kind: string, id: unknown, name: string, reason: string, temporary?: boolean }} Row */

/** A power of the crafts by its own name (`dossier/powerSupport.js :: CRAFT_SAID`, the page's own word for it): its members are no merchants. */
export const OF_THE_CRAFTS = /artisan|craft|maker/i;

/**
 * The waverers without the instigator's own power: a power that stirs the crisis could not go either way in it.
 * @template {Row} R @template {{ candidates: R[] }} C
 * @param {Row | undefined} instigator @param {C} c @param {ReadonlyArray<{ name: string, members: ReadonlyArray<Row> }>} powers each power with its members as rows
 * @returns {C}
 */
export function waverersApartFrom(instigator, c, powers) {
  if (!instigator) return c;
  const same = (/** @type {Row} */ a, /** @type {Row} */ b) => a.kind === b.kind && a.id === b.id;
  const stirred = powers.filter((p) => (instigator.kind === 'faction' ? p.name === instigator.name : p.members.some((m) => same(m, instigator)))).flatMap((p) => p.members);
  return { ...c, candidates: c.candidates.filter((r) => !stirred.some((m) => same(m, r))) };
}
