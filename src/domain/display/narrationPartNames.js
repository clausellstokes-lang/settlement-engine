/**
 * domain/display/narrationPartNames.js: A NARRATION'S PARTS BY THE NAMES THEIR PAGES HAVE (row 452). The service names the parts
 * that were not narrated by its inside keys (supabase/functions/generate-narrative/prompts.ts); a page prints them here, each
 * name once, A to Z. A pure leaf but for the look's one order.
 */
import { orderByName } from '../../design/organic/lookOrder.js';
import { humanizeToken } from './humanizeEngineTokens.js';

/** @type {Readonly<Record<string, string>>} */
const PART_NAMES = Object.freeze({
  opening: 'Arrival scene',
  coherenceNotes: 'What the facts leave out',
  stressors: 'Crisis',
  stress: 'Crisis',
  factions: 'Power',
  'powerStructure.factions': 'Power',
  conflicts: 'Relationships',
  'powerStructure.conflicts': 'Relationships',
  history: 'History',
  institutions: 'Institutions',
  npcs: 'NPCs',
  safety: 'Defence',
  identityMarkers: 'What sets it apart',
  frictionPoints: 'Grievances',
  connectionsMap: 'Connections',
  dmCompass: 'Guidance',
  tabNotes: 'The note on each page',
  narrativeNotes: 'The note on each page',
});

/** @param {unknown} key @returns {string} */
function nameOf(key) {
  const k = String(key ?? '');
  if (Object.hasOwn(PART_NAMES, k)) return PART_NAMES[k];
  if (k.split('.')[0] === 'dailyLife') return 'Daily life';
  const words = humanizeToken(k);
  return words ? words[0].toUpperCase() + words.slice(1) : '';
}

/** @param {unknown} keys the parts' inside keys @returns {string} the names, each once, or '' */
export function narrationPartNames(keys) {
  const names = [...new Set((Array.isArray(keys) ? keys : []).map(nameOf).filter(Boolean))];
  return orderByName(names, (n) => n).join(', ');
}
