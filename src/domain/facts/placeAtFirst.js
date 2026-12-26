/**
 * domain/facts/placeAtFirst.js: THE PLACE A SETTLEMENT HAD AT FIRST (round 3 of 2026-12-26, lands.md classes 1 to 3).
 *
 * A change of place writes the new size, land and road into the settings, and lays beside them what they were at first
 * (`_config.placeWas`, townEdit/placeSettings.js). What a settlement brings from its past reads that memory here: where its people came
 * from, which feasts it has kept since the founding, whether a road ever brought what it now lacks. What it is today is read of the
 * record itself. A settlement whose place nobody changed was always what it is, and so was one whose copy carries no settings as chosen.
 *
 * Imports nothing. Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/facts/placeAtFirst.test.js
 */

/** The memory's key, in the settings as chosen (`_config`). */
export const PLACE_WAS = 'placeWas';

/** @param {unknown} v @returns {Record<string, any>} */
const rec = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? /** @type {Record<string, any>} */ (v) : {});
/** @param {unknown} v @returns {v is string} */
const said = (v) => typeof v === 'string' && v !== '';

/**
 * The settlement by its first place: the same object where its place never changed, else a copy whose size, number of people, land and
 * road are those it had at first. For a reader of the past alone; nothing of it is ever stored.
 * @template T @param {T} settlement @returns {T}
 */
export function atItsFirstPlace(settlement) {
  const s = rec(settlement);
  const was = rec(rec(s._config)[PLACE_WAS]);
  const [size, ground] = [rec(rec(was.population).at), rec(rec(was.ground).at)];
  if (!said(size.size) && !said(ground.terrain) && !said(ground.route)) return settlement;
  const config = { ...rec(s.config),
    ...(said(size.size) ? { tier: size.size, settType: size.size } : {}),
    ...(said(ground.terrain) ? { terrainType: ground.terrain, terrainOverride: ground.terrain } : {}),
    ...(said(ground.route) ? { tradeRouteAccess: ground.route } : {}) };
  return /** @type {T} */ (/** @type {unknown} */ ({ ...s, config,
    ...(said(size.size) ? { tier: size.size } : {}), ...(typeof size.population === 'number' ? { population: size.population } : {}) }));
}
