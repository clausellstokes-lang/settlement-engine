/**
 * domain/autonomy/signalNames.js: THE PRINTED NAME OF A SIGNAL (row 1808). The registry's
 * ids are stored words and stay as they are; every surface that prints one reads it here,
 * so no dotted id reaches the page. Pure and headless.
 *
 * The sixteen settlement variables wear the names the settlement's page prints
 * (causalState.js VARIABLE_LABEL, with the three that page spells its own way).
 */

import { VARIABLE_LABEL } from '../causalState.js';
import { displayLabel } from '../display/humanizeEngineTokens.js';
import { signalById } from './signalRegistry.js';

/** Where the settlement's page prints another name than VARIABLE_LABEL. @type {Readonly<Record<string, string>>} */
const PAGE_NAME = Object.freeze({
  food_security: 'Food security',
  labor_capacity: 'Labour capacity',
  defense_readiness: 'Defence readiness',
});

/** @type {Readonly<Record<string, string>>} */
const PRESSURE_NAME = Object.freeze({
  food: 'Food pressure',
  disease: 'Disease pressure',
  conflict: 'Conflict pressure',
  hostility: 'Hostility pressure',
  trade: 'Trade pressure',
  economy: 'Economy pressure',
  legitimacy: 'Legitimacy pressure',
  defense: 'Defence pressure',
  crime: 'Crime pressure',
});

/** The signals that read one plain fact, by how they are read. @type {Readonly<Record<string, string>>} */
const FACT_NAME = Object.freeze({
  prosperityBand: 'Prosperity',
  legitimacyScore: 'Legitimacy',
  atWar: 'At war',
  pairRelationship: 'Relationship',
  tick: 'Week',
  season: 'Season',
});

/**
 * A signal's name in a sentence.
 * @param {unknown} signalId
 * @returns {string}
 */
export function signalName(signalId) {
  const read = signalById(String(signalId ?? ''))?.read;
  const key = read?.key || '';
  const named = read?.kind === 'pressure'
    ? PRESSURE_NAME[key]
    : (PAGE_NAME[key] || VARIABLE_LABEL[key] || FACT_NAME[read?.kind || '']);
  return named || displayLabel('signal', String(signalId ?? '').replace(/\./g, ' '));
}

/**
 * A signal's name in the list, where a variable stands twice: as a word, and as a number
 * on its own scale. The number says its scale.
 * @param {import('./signalRegistry.js').SignalEntry} entry
 * @returns {string}
 */
export function signalOptionName(entry) {
  const name = signalName(entry.id);
  return entry.type === 'number' && entry.max !== undefined ? `${name}, ${entry.min ?? 0} to ${entry.max}` : name;
}

/**
 * One value of a signal, as a word or a figure.
 * @param {unknown} value
 * @returns {string}
 */
export function signalValueName(value) {
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  return typeof value === 'string' ? displayLabel('signal', value) : String(value);
}

/**
 * A signal and the settlements it is read at: "Food in Ashford".
 * @param {{ signalId: string, settlementId?: string|null, otherId?: string|null }} test
 * @param {(id: string) => string} settlementName an empty answer leaves the place unsaid
 * @returns {string}
 */
export function signalAt({ signalId, settlementId, otherId }, settlementName) {
  const place = settlementId ? settlementName(settlementId) : '';
  const other = otherId ? settlementName(otherId) : '';
  const name = signalName(signalId);
  if (place && other) return `${name} of ${place} and ${other}`;
  return place ? `${name} in ${place}` : name;
}
