/**
 * readerTabs.js: WHICH PAGES A READER'S DOSSIER HAS (the owner's order of 2026-12-26). Foundations and Outlook go whole; Defence stands while walls,
 * gates, towers, a watch or a garrison stand, and Relationships while the settlement has a neighbour. The rule is domain/display/gmOnly.js's; what
 * stands in the settlement is read as the two pages read it.
 */
import { deriveArmedForces } from '../../domain/display/defenseDisplay.js';
import { PARTS, READER_FORCES, isReader, readerHas } from '../../domain/display/gmOnly.js';
import { relationshipsDeskLists } from '../../domain/display/stateProse/relationshipsDeskRead.js';

/** @param {string} id the page's id @param {import('../../domain/display/gmOnly.js').Audience} audience @param {any} settlement @returns {boolean} */
export function readerHasTab(id, audience, settlement) {
  if (`tab.${id}` in PARTS) return readerHas(`tab.${id}`, audience);
  if (audience.copy && !isReader(audience) && id === 'relationships') return settlement?.relationships?.length > 0 || relationshipsDeskLists(settlement).neighbours.length > 0; // on a copy its new maker keeps, no page says "none" of what did not come with it
  if (!isReader(audience)) return true;
  if (id === 'defense') { const f = /** @type {Record<string, unknown[]>} */ (/** @type {unknown} */ (deriveArmedForces(settlement))); return READER_FORCES.some((key) => f[key].length > 0); }
  return id !== 'relationships' || relationshipsDeskLists(settlement).neighbours.length > 0;
}
