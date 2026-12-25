/**
 * domain/traditions/epithetShown.js: THE LINE UNDER A RITE, BESIDE ITS WEEKS (the slips of 2026-12-25: a rite of two weeks is no day). The
 * corpus draws a rite's epithet and its weeks each by itself (`data/traditionCorpus.js :: TRADITION_EPITHETS`, `genesis.js`), so where a rite
 * runs for more than a week the three that call it a day are printed in words that fit its weeks. Nothing stored moves. An epithet its maker
 * wrote is printed as written.
 *
 * Pure: no randomness, no clock, no write.
 *
 * @enforced-by tests/domain/traditionTwoWeeks.test.js
 */
/** @type {Readonly<Record<string, string>>} */
const OVER_WEEKS = Object.freeze({
  'the day every door is kept shut': 'kept behind shut doors',
  'the day everyone comes home for': 'when everyone comes home',
  'a day people here do not forget': 'people here do not forget it',
});

/** An epithet that supposes a charter, which no page of the place knows (round 1 of 2026-12-25, place.md class 6). */
const NO_CHARTER = Object.freeze({ 'older than any charter kept here': 'older than anything written down here' });

/** @param {unknown} rec the rite's row @returns {string | null} its epithet as a page prints it, or null where it has none */
export function epithetShown(rec) {
  const r = /** @type {{ id?: unknown, custom?: unknown, window?: { weeks?: unknown } | null, expression?: { epithet?: unknown } | null } | null | undefined} */ (rec);
  const said = r?.expression?.epithet;
  if (typeof said !== 'string' || !said) return null;
  const makers = r?.custom === true || String(r?.id ?? '').startsWith('custom:');
  if (!makers && Object.hasOwn(NO_CHARTER, said)) return NO_CHARTER[/** @type {keyof typeof NO_CHARTER} */ (said)];
  return !makers && Number(r?.window?.weeks) > 1 && Object.hasOwn(OVER_WEEKS, said) ? OVER_WEEKS[said] : said;
}
