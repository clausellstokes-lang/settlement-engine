/**
 * domain/townEdit/institutionChoices.js: THE LIST A MAKER PICKS FROM (TOWN FIT 1, unit F5), as data only.
 *
 * For a saved town: every institution of the catalogue that the town does not hold, grouped as the Compendium's
 * Institutions page groups them (by class, in the catalogue's order), each with its facts as that page prints them, its
 * sizes, its fit with its reasons, and what it would take in; narrowed by the page's size filter and its search.
 * NOTHING IS LEFT OUT FOR NOT FITTING (H3). What the Compendium's page does not show a reader is not offered either: the
 * page shows every distinct catalogue name, the first placement of a name winning
 * (`src/components/compendium/CatalogTabs.jsx` lines 440 to 445), and so does this list. It draws nothing and changes
 * nothing; the adding page that draws it is another builder's.
 */
import { getFullCatalogWithTierMeta } from '../../data/institutionLookups.js';
import { institutionFacts } from '../compendium/institutionFacts.js';
import { institutionDisplayName } from '../display/institutionDisplayName.js';
import { foldNameMarks } from '../display/nameMarks.js';
import { institutionSizes } from './institutionSizes.js';
import { institutionFit } from './institutionFit.js';
import { institutionAbsorbs } from './institutionAbsorbs.js';

/**
 * @typedef {{
 *   name: string, category: string, required: boolean, desc: string,
 *   facts: import('../compendium/institutionFacts.js').InstitutionFacts,
 *   sizes: import('./institutionSizes.js').InstitutionSizes | null,
 *   fit: import('./institutionFit.js').InstitutionFit,
 *   absorbs: import('./institutionAbsorbs.js').InstitutionAbsorbs,
 * }} InstitutionChoice
 * @typedef {{ category: string, rows: InstitutionChoice[] }} ChoiceGroup
 */

/** The Compendium page's entries: every distinct catalogue name with its class and row, the first placement winning. */
function compendiumEntries() {
  const catalog = /** @type {Record<string, Record<string, Record<string, unknown>>>} */ (getFullCatalogWithTierMeta());
  const seen = new Set();
  /** @type {Array<Record<string, unknown> & { name: string, category: string }>} */
  const out = [];
  for (const [category, rows] of Object.entries(catalog)) {
    for (const [name, row] of Object.entries(rows || {})) {
      if (!name || seen.has(name)) continue;
      seen.add(name);
      out.push({ name, category, ...row });
    }
  }
  return out;
}

/**
 * The page's search: a row is kept where its name, its printed name, its text, its class or a tag holds the typed
 * words (case folded), as `InstitutionsTab`'s first match reads them (CatalogTabs.jsx, the `filtered` memo).
 * @param {Record<string, unknown>} entry @param {string} typed the typed words, case folded
 */
function searchHolds(entry, typed) {
  const q = foldNameMarks(typed);
  return foldNameMarks(String(entry.name || '').toLowerCase()).includes(q)
    || foldNameMarks(institutionDisplayName(entry).toLowerCase()).includes(q)
    || foldNameMarks(String(entry.desc || '').toLowerCase()).includes(q)
    || String(entry.category || '').toLowerCase().includes(q)
    || (Array.isArray(entry.tags) ? entry.tags : []).some((t) => String(t || '').toLowerCase().includes(q));
}

/**
 * THE LIST A MAKER PICKS FROM.
 * @param {Record<string, unknown>} town a saved town record (read, never changed)
 * @param {{ size?: string | null, search?: string }} [options] `size` the page's size filter (null or absent: all
 *   sizes); `search` the page's search
 * @returns {{ count: number, groups: ChoiceGroup[] }}
 */
export function institutionChoices(town, options = {}) {
  const held = new Set((Array.isArray(town?.institutions) ? town.institutions : []).map((inst) => String(inst?.name ?? '')));
  const size = options.size || null;
  const q = String(options.search || '').trim().toLowerCase();
  /** @type {Map<string, InstitutionChoice[]>} */
  const byClass = new Map();
  for (const entry of compendiumEntries()) {
    if (held.has(entry.name)) continue;
    const sizes = institutionSizes(entry.name);
    if (size && !(sizes?.sizes || []).includes(size)) continue;
    if (q && !searchHolds(entry, q)) continue;
    const rows = byClass.get(entry.category) || byClass.set(entry.category, []).get(entry.category) || [];
    rows.push({
      name: entry.name,
      category: entry.category,
      required: entry.required === true,
      desc: typeof entry.desc === 'string' ? entry.desc : '',
      facts: institutionFacts(/** @type {{ name: string }} */ (entry)),
      sizes,
      fit: institutionFit(town, entry.name),
      absorbs: institutionAbsorbs(town, entry.name),
    });
  }
  const groups = [...byClass.entries()].map(([category, rows]) => ({ category, rows }));
  return { count: groups.reduce((sum, g) => sum + g.rows.length, 0), groups };
}
