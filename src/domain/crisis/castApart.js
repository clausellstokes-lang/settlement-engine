/**
 * domain/crisis/castApart.js: WHO IS KEPT APART IN A CRISIS'S CAST (SLIPS POWER, 2026-12-25), a small reading of `crisisCast.js`.
 * A leaf: no import, no draw.
 * @enforced-by tests/domain/crisis/castApart.test.js
 */

/** @typedef {{ role: string, kind: string, id: unknown, name: string, reason: string, temporary?: boolean }} Row */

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

/**
 * A stored cast without a waverer of the power that stirs its crisis: a settlement saved before may hold one, even the same person twice. The part is
 * left out where it is read (`crisisCast.js :: effectiveCastOf`), and the record is not written. A cast its maker set is not handed here.
 * @template {{ roles: ReadonlyArray<Row> }} C @param {C | null} cast @param {unknown} people the settlement's people @returns {C | null} the same cast where nothing is left out
 */
export function castHeldApart(cast, people) {
  const roles = Array.isArray(cast?.roles) ? /** @type {Row[]} */ (cast.roles) : [];
  const stirs = roles.find((r) => r.role === 'instigator');
  if (!cast || !stirs) return cast;
  const byId = (/** @type {unknown} */ id) => (Array.isArray(people) ? people : []).find((/** @type {{ id?: unknown, name?: unknown }} */ p) => (p?.id ?? p?.name) === id);
  /** @param {Row} r @returns {string[]} the powers a part stands in: a person's memberships, or the power itself */
  const powersOf = (r) => {
    if (r.kind === 'faction') return [String(r.id), r.name];
    const memberships = byId(r.id)?.memberships;
    return (Array.isArray(memberships) ? memberships : []).map((/** @type {{ power?: unknown }} */ m) => String(m?.power));
  };
  const stirred = powersOf(stirs);
  const onBothSides = (/** @type {Row} */ r) => (r.kind === stirs.kind && r.id === stirs.id) || powersOf(r).some((power) => stirred.includes(power));
  const left = roles.filter((r) => r.role !== 'waverer' || !onBothSides(r));
  return left.length === roles.length ? cast : { ...cast, roles: left };
}
