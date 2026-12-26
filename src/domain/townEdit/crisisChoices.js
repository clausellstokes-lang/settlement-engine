/**
 * domain/townEdit/crisisChoices.js: THE CRISES A MAKER PICKS FROM (TOWN FIT 2, unit F6), as data only.
 *
 * For a saved town: every crisis of the catalogue that the town does not have, in the Compendium's order, each with its
 * facts as the Compendium's crisis page prints them (its name, its note, its line at the table) and its fit with its
 * reasons; narrowed by the page's search. NOTHING IS LEFT OUT FOR NOT FITTING. The page shows every crisis of the
 * catalogue, in the catalogue's order (`src/components/compendium/CatalogTabs.jsx :: StressTab`, `Object.values` of
 * the map), and so does this list. It draws nothing and changes nothing; the adding page that draws it is another
 * builder's.
 */
import { foldNameMarks } from '../display/nameMarks.js';
import { STRESS_TYPE_MAP } from '../../data/stressTypes.js';
import { crisisNoteFor } from '../crisis/crisisHooks.js';
import { crisisFit, crisisTownFacts } from './crisisFit.js';

/**
 * @typedef {{ type: string, label: string, note: string, hook: string, fit: import('./crisisFit.js').CrisisFit }} CrisisChoice
 */

/**
 * THE CRISES A MAKER PICKS FROM.
 * @param {Record<string, unknown>} town a saved town record (read, never changed)
 * @param {{ search?: string }} [options] `search` the page's search: a crisis is kept where its name, its note or its
 *   line at the table holds the typed words (case folded), as StressTab's filter reads them
 * @returns {{ count: number, rows: CrisisChoice[] }}
 */
export function crisisChoices(town, options = {}) {
  const held = new Set(crisisTownFacts(town).heldTypes);
  const q = foldNameMarks(String(options.search || '').trim().toLowerCase());
  /** @type {CrisisChoice[]} */
  const rows = [];
  for (const [type, data] of Object.entries(STRESS_TYPE_MAP)) {
    if (held.has(type)) continue;
    const label = String(data.label || '');
    const note = crisisNoteFor(town, { viabilityNote: data.viabilityNote }); // as this place will read it (R1 CRISIS, class 16)
    const hook = String(data.crisisHook || '');
    if (q && ![label, note, hook].some((text) => foldNameMarks(text.toLowerCase()).includes(q))) continue;
    rows.push({ type, label, note, hook, fit: crisisFit(town, type) });
  }
  return { count: rows.length, rows };
}
