/**
 * domain/display/seedDraw.js : THE DOOR FOR A DRAW THAT STANDS ON THE STORED SEED (PLAYERS GAIN BUILD 3; the twentieth
 * chair's T-13 point 2).
 *
 *   seedDrawOf(settlement, label)   a draw in [0, 1), or null where the record holds no seed
 *
 * WHAT HOLDS: a draw whose outcome a reader's page may withhold stands on the record's stored seed, which the served record
 * does not carry; a record that holds no seed gives no such draw. From all the outcomes a reader sees on one record, no
 * outcome the page withholds can be told by a search smaller than the seed's own. Nothing new is stored.
 * @enforced-by tests/domain/rumors/rumorsKeyReach.test.js
 */
import { sha256Hex } from '../content/contentFingerprint.js';

/**
 * @param {unknown} settlement the maker's own record
 * @param {string} label the draw's own text (what is drawn, and for whom)
 * @returns {number | null}
 */
export function seedDrawOf(settlement, label) {
  const raw = settlement && typeof settlement === 'object' ? /** @type {{ _seed?: unknown }} */ (settlement)._seed : null;
  const seed = typeof raw === 'string' ? raw.trim() : typeof raw === 'number' && Number.isFinite(raw) ? String(raw) : '';
  if (!seed) return null;
  return parseInt(sha256Hex(`${String(label)}::${seed}`).slice(0, 13), 16) / 4503599627370496; // 2 to the 52nd
}
