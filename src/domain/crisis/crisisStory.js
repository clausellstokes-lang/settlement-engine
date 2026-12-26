/**
 * domain/crisis/crisisStory.js: THE CRISIS'S OWN ACCOUNT, AS EVERY PAGE PRINTS IT. (R1 CRISIS.)
 *
 * A crisis's stored account (`stress[].summary`) was drawn before the seat, the powers and the prices settled, so it can tell of a leader who
 * died where a council holds the seat. The Crisis page has always read it on the finished settlement; the Overview of a player's page and of
 * the shared copy, the search, the printed book, the quick guide and the chronicle printed it as it was drawn. All of them ask here.
 *
 * Pure: reads the settlement, writes nothing; the stored account stays as drawn, and the maker's own words stand (`churchLineShown` asks).
 * @enforced-by tests/domain/coherence/round1CrisisLines.test.js
 */
import { churchLineShown } from '../display/churchLinesElsewhere.js';
import { pricedText } from '../display/priceLines.js';
import { thorpePrinted } from '../display/thorpePrinted.js';

/**
 * @param {unknown} settlement the settlement the page renders @param {{ summary?: unknown } | null | undefined} entry one crisis of it
 * @returns {string} the account as printed; '' where the crisis has none
 */
export function crisisStoryOf(settlement, entry) {
  const stored = typeof entry?.summary === 'string' ? entry.summary.replace(/\s+/g, ' ').trim() : '';
  return stored ? String(thorpePrinted(churchLineShown(pricedText(stored, settlement), /** @type {never} */ (settlement))) ?? '') : '';
}
