/**
 * domain/people/ageStaysHere.js: NOBODY'S AGE LEAVES (RANKS A, the owner's order of 2026-12-24).
 *
 * A person's rough age stands in the record alone (`npc.physical.age`), where it keeps a family straight: a parent is
 * older than their child. No page, no book, no shared copy, no file and nothing that is sent carries it. These are the
 * one way it is left out, at every one of those doors. Copy-on-write: the very same value back where there is none.
 */

/** @param {unknown} v @returns {v is Record<string, unknown>} */
const isRec = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/** A person's `physical` without the age. @template T @param {T} physical @returns {T} */
export function looksWithoutAge(physical) {
  if (!isRec(physical) || !Object.hasOwn(physical, 'age')) return physical;
  return /** @type {T} */ (Object.fromEntries(Object.entries(physical).filter(([k]) => k !== 'age')));
}

/**
 * Any record (a settlement, a save, a campaign with its members) with no person's age anywhere in it.
 * @template T @param {T} value @returns {T}
 */
export function withoutAges(value) {
  if (Array.isArray(value)) {
    let moved = false;
    const next = value.map((item) => { const kept = withoutAges(item); if (kept !== item) moved = true; return kept; });
    return moved ? /** @type {T} */ (/** @type {unknown} */ (next)) : value;
  }
  if (!isRec(value)) return value;
  /** @type {Record<string, unknown> | null} */ let next = null;
  for (const [key, item] of Object.entries(value)) {
    const kept = withoutAges(key === 'physical' ? looksWithoutAge(item) : item);
    if (kept !== item) { next = next || { ...value }; next[key] = kept; }
  }
  return next ? /** @type {T} */ (next) : value;
}
