/**
 * lib/intent/settingNames.js: A DRAFTED SETTING AS THE FORGE PAGE PRINTS IT (row 1800).
 * The size, the cultural traditions and the realm's three knobs come from the exports
 * their own controls read; the rest are the words of ConfigurationPanel.jsx and
 * PrioritySliders.jsx, which export none.
 * @enforced-by tests/lib/settingNames.test.js (each word is read back from those files)
 */

import { SIZE_LABEL } from '../../config/tierFacts.js';
import { CULTURE_PROFILES } from '../../domain/cultureProfiles.js';
import { displayLabel } from '../../domain/display/humanizeEngineTokens.js';
import { REALM_SIZES, TONES, MAP_KINDS } from '../../domain/instantWorld/worldPlan.js';
import { formatCount } from '../../domain/formatNumber.js';

/** @typedef {Readonly<Record<string, string>>} Words */

/** @type {Words} */
export const SETTING_NAME = Object.freeze({
  settType: 'Size',
  population: 'Population',
  priorityEconomy: 'Economy',
  priorityMilitary: 'Military',
  priorityMagic: 'Magic',
  priorityReligion: 'Religion',
  priorityCriminal: 'Criminal',
  magicExists: 'Magic in the world',
  culture: 'Cultural tradition',
  contentProfile: 'Themes',
  tradeRouteAccess: 'Trade route',
  monsterThreat: 'Regional threat',
  settlementAgeMode: 'Age',
  settlementAgeYears: 'Custom years',
  selectedStressesRandom: 'Stress',
  customName: 'Name',
  realmSize: 'Realm size',
  tone: 'Tone',
  mapKind: 'Map kind',
});

/** @type {Readonly<Record<string, Words>>} */
export const VALUE_NAME = Object.freeze({
  contentProfile: Object.freeze({ heroic: 'Heroic', grounded: 'Grounded', grim: 'Grim' }),
  tradeRouteAccess: Object.freeze({
    road: 'Road', river: 'River', port: 'Port', crossroads: 'Crossroads', isolated: 'Isolated', mountain_pass: 'Mountain pass',
  }),
  monsterThreat: Object.freeze({ heartland: 'Safe heartland', frontier: 'Active frontier', plagued: 'Embattled region' }),
  settlementAgeMode: Object.freeze({ auto: 'Random', custom: 'Custom years' }),
  settType: Object.freeze({ custom: 'Custom…' }),
  culture: Object.freeze({ mixed: 'Mixed' }),
});

/** @param {ReadonlyArray<{ id: string, label: string }>} list @param {unknown} id */
const labelIn = (list, id) => list.find((item) => item.id === id)?.label;

/**
 * @param {string} key the stored setting
 * @returns {string} its printed name; a key the Forge page has none for prints as plain words
 */
export function settingName(key) {
  return SETTING_NAME[key] || displayLabel('setting', key);
}

/**
 * @param {string} key the stored setting
 * @param {unknown} value its stored value
 * @returns {string} the value as the Forge page prints it
 */
export function settingValue(key, value) {
  if (key === 'customName') return String(value);
  if (key === 'selectedStressesRandom') return value ? 'Random' : 'None';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (typeof value === 'number') return key === 'population' ? formatCount(value) : String(value);
  const word = String(value ?? '');
  if (key === 'realmSize') return /** @type {Record<string, { label: string }>} */ (REALM_SIZES)[word]?.label || displayLabel('setting', word);
  if (key === 'tone') return labelIn(TONES, word) || displayLabel('setting', word);
  if (key === 'mapKind') return labelIn(MAP_KINDS, word) || displayLabel('setting', word);
  if (/^random/.test(word)) return 'Random';
  return VALUE_NAME[key]?.[word]
    || (key === 'settType' && /** @type {Record<string, string>} */ (SIZE_LABEL)[word])
    || (key === 'culture' && /** @type {Record<string, { label: string }>} */ (/** @type {unknown} */ (CULTURE_PROFILES))[word]?.label)
    || displayLabel('setting', word);
}
