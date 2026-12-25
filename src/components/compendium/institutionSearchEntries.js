/**
 * compendium/institutionSearchEntries.js: THE INSTITUTIONS IN THE COMPENDIUM'S ONE LIST (COMPENDIUM-HUB H6; second pass, row 1260).
 *
 * The 282 distinct institutions join `domain/compendium/searchIndex.js :: COMPENDIUM_INDEX` here, where the catalogue is at
 * hand, for the front page's search and the A to Z. They are not added to that list itself, whose ids the prerender and the
 * sitemap turn into pages of their own: an institution's address is its row on the Institutions page (`inst-<slug>`).
 *
 * The catalogue read and the de-duplication are InstitutionsTab's own (first name wins), and the shown term is the row's own
 * label (institutionHouseLabel). A house stays known by its stored name and by a name it printed before (`also`).
 */
import { getInstitutionalCatalog, getFullCatalogWithTierMeta } from '../../generators/lookups.js';
import { institutionDisplayName, institutionHouseLabel, nameMarkPrinted, earlierPrintedNames } from '../../domain/display/institutionDisplayName.js';
import { COMPENDIUM_INDEX, operationEntries } from '../../domain/compendium/searchIndex.js';
import { slug } from './registrySlug.js';
import { curly } from '../../domain/display/townText.js';
import { descPrintedBritish } from '../../domain/display/institutionDescBritish.js';
import { descForEveryCulture } from '../../domain/display/institutionDescPlain.js';
import { ownTextOf, themesLineOf } from '../../domain/compendium/institutionTexts.js';
import { institutionSizes } from '../../domain/townEdit/institutionSizes.js';
import { sizeSpan } from '../../copy/townFit.js';

/**
 * An institution's text (its description) as its row prints it: for every culture, in plain words and the one spelling. One whose stored text speaks of one
 * size says the Compendium's own line (`institutionTexts.js`); one the Themes can leave out says so after it. @param {{ name: string, desc?: string }} i
 */
export const institutionText = (i) => [ownTextOf(i.name) || curly(descPrintedBritish(descForEveryCulture(i.desc || ''))), themesLineOf(i)].filter(Boolean).join(' ');

/** The anchor id an institution card carries. @param {string} name @returns {string} */
export function institutionAnchor(name) {
  return `inst-${slug(name)}`;
}

/** The distinct institutions, in catalog order (InstitutionsTab's read). */
export function distinctInstitutions() {
  let catalog;
  try { catalog = getFullCatalogWithTierMeta(); }
  catch {
    try { catalog = getInstitutionalCatalog('all'); } catch { catalog = {}; }
  }
  const seen = new Set();
  return Object.entries(catalog || {}).flatMap(([cat, catData]) =>
    Object.entries(catData || {}).map(([name, props]) => ({ name, category: cat, ...props })),
  ).filter((i) => { if (!i.name || seen.has(i.name)) return false; seen.add(i.name); return true; });
}

let cached = null;
const printedNameOf = (i) => nameMarkPrinted(institutionHouseLabel(i)); // the name its row prints, without the catalogue's figures
/** The word beside a name; where two institutions print one name, their sizes tell them apart: "Institution, town". */
function wordsBeside(rows) {
  const times = new Map();
  for (const i of rows) times.set(printedNameOf(i), (times.get(printedNameOf(i)) || 0) + 1);
  return (i) => { const sizes = times.get(printedNameOf(i)) > 1 && institutionSizes(i.name); return sizes ? `Institution, ${sizeSpan(sizes).toLowerCase()}` : 'Institution'; };
}
/** The institutions as entries of the list. */
function institutionEntries() {
  if (cached) return cached;
  const rows = distinctInstitutions();
  const wordOf = wordsBeside(rows);
  return (cached = rows.map((i) => Object.freeze({
    id: institutionAnchor(i.name),
    term: printedNameOf(i),
    category: wordOf(i),
    tab: 'institutions',
    anchor: institutionAnchor(i.name),
    text: String(i.category || ''),
    also: Object.freeze([i.name, institutionDisplayName(i), ...earlierPrintedNames(i.name)]),
  })));
}
/** The Compendium's one list: the committed index, the operations of the doors that stand open now, and the institutions. */
export function compendiumGlobalSearchIndex() {
  return Object.freeze([...COMPENDIUM_INDEX.filter((e) => e.tab !== 'operations'), ...operationEntries(), ...institutionEntries()]);
}
