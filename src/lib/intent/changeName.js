/**
 * lib/intent/changeName.js: THE PRINTED NAME OF A PROPOSED CHANGE (row 1824), and of what
 * stands on its card (row 1797). The one road every Surveyor surface reads: the card, the
 * chat's list, the lines that say what was applied, left out or not applied. The stored
 * key is matched and sent as it is; it is never printed.
 *
 * Each name is the one its own page prints: an event's from the settlement page
 * (actionLabel), a party deed's from the party vocabulary, a store operation's from the
 * operation registry. A word none of them holds prints as plain words.
 */

import { actionLabel } from '../../domain/events/actionLabel.js';
import { PARTY_IMPACT_KINDS } from '../../domain/worldPulse/partyImpactKinds.js';
import { buildOpVocabulary } from '../../domain/intent/opVocabulary.js';
import { displayLabel } from '../../domain/display/humanizeEngineTokens.js';
import { operationLabel } from '../../store/operationRegistry.js';

/**
 * @param {unknown} opType the change's stored key
 * @returns {string} its printed name; empty where there is no key
 */
export function changeName(opType) {
  const key = String(opType || '');
  const party = /** @type {Record<string, { label: string }>} */ (PARTY_IMPACT_KINDS)[key]?.label;
  if (party) return party;
  const named = [actionLabel(key), operationLabel(key)].find((name) => name !== key);
  return named || displayLabel('change', key);
}

/**
 * The kinds of change a card's Edit offers: those of the proposal's own family (the family
 * is not edited, so a kind of the other family could not be applied), its own kind always
 * among them.
 * @param {string|undefined} family
 * @param {string|undefined} current
 * @returns {Array<{ key: string, name: string }>}
 */
export function changeKinds(family, current) {
  const { canonEventTypes, partyImpactKinds } = buildOpVocabulary();
  const keys = [
    ...(family === 'party_impact' ? [] : canonEventTypes),
    ...(family === 'canon_event' ? [] : partyImpactKinds),
  ];
  if (current && !keys.includes(current)) keys.unshift(current);
  return keys.map((key) => ({ key, name: changeName(key) }));
}

/** Details whose key does not read as a plain name; the composer's own labels where it has one. */
const DETAIL_NAME = /** @type {Readonly<Record<string, string>>} */ (Object.freeze({
  archetype: 'Condition',
  attackerLabel: 'Attacker',
  attackerSettlementId: 'Attacker',
  deityRef: 'Patron deity',
  factionId: 'Power',
  instigatorNeighbour: 'Instigating neighbour',
  label: 'Name',
  npcId: 'NPC',
  partnerSaveId: 'Neighbour',
  partyCaused: 'Caused by the party',
  relationshipKey: 'Relationship',
  relationshipType: 'Relationship',
  stressorId: 'Crisis',
  stressorType: 'Stressor',
  swapWithNpcId: 'Swap with NPC',
}));

/** @param {string} key @returns {string} */
function detailName(key) {
  return DETAIL_NAME[key] || displayLabel('detail', key.replace(/Ids?$/, ''), displayLabel('detail', key));
}

/**
 * A change's details as rows of a plain name and a value; a group of details (the event's
 * payload) gives its own rows rather than its raw text.
 * @param {unknown} params
 * @returns {Array<{ name: string, value: string }>}
 */
export function changeDetails(params) {
  if (!params || typeof params !== 'object') return [];
  return Object.entries(params).flatMap(([key, value]) => {
    if (value === null || value === undefined) return [];
    if (Array.isArray(value) && value.every((item) => typeof item !== 'object')) {
      return value.length ? [{ name: detailName(key), value: value.join(', ') }] : [];
    }
    if (Array.isArray(value)) return value.flatMap(changeDetails);
    if (typeof value === 'object') return changeDetails(value);
    return [{ name: detailName(key), value: typeof value === 'boolean' ? (value ? 'Yes' : 'No') : String(value) }];
  });
}
