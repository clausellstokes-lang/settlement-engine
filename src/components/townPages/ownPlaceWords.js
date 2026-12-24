import { namesStanding } from '../../domain/townEdit/namesStanding.js';
import { wholeNameTest } from '../../domain/townEdit/wholeName.js';
import { placeOf, resourceStateOf } from '../../domain/townEdit/placeFit.js';
import { readEdits } from '../../domain/editKit/editEntry.js';
import { partKindOf, PART_KINDS } from '../../domain/editKit/partFields.js';
import { resourceDisplayName } from '../../domain/display/resourceDisplayName.js';
import { orderByName } from '../../design/organic/lookOrder.js';
import { namedPage, ownNamesLine } from '../../copy/townPages.js';
import { placeShown } from './placeShown.js';

/**
 * townPages/ownPlaceWords.js: THE MAKER'S OWN WORDS THAT STILL SAY WHAT A PLACE WAS (the owner's orders 98 and 99 of 2026-12-24). Every line the site
 * tells is told again after such a change; the maker's own are never touched, and are named here as they are where a removed name stands in
 * them (heldNames.js): on the record, and in the row's list of the words written on the editing page. It writes nothing.
 */

/** The record's part an address of the editing page stands in. @param {string} address */
function partOf(address) {
  const kind = partKindOf(address);
  const k = kind ? PART_KINDS[kind] : null;
  return String((k?.home ?? k?.lists?.[0] ?? k?.item)?.[0] ?? '');
}

/** What the settlement was and is no longer, by the words a sentence would say it with. @param {any} before @param {any} after @returns {Array<{ name: string, words: string[] }>} */
function wasSaid(before, after) {
  const [was, now] = [placeShown(before), placeShown(after)];
  const [old, at] = [placeOf(before), placeOf(after)];
  const lost = (Array.isArray(before?.config?.nearbyResources) ? before.config.nearbyResources : []).map(String).filter((/** @type {string} */ key) => resourceStateOf(after?.config, key) === 'none');
  return [
    ...(old.population !== at.population ? [{ name: was.population, words: [was.population, String(old.population)] }] : []),
    ...(/** @type {const} */ (['size', 'terrain', 'route', 'threat'])).filter((part) => was[part] !== now[part]).map((part) => ({ name: was[part], words: [was[part]] })),
    ...lost.map((key) => ({ name: resourceDisplayName(key), words: [resourceDisplayName(key)] })),
  ];
}

/** A line for each that the maker's own words still say, with the pages they stand on. @param {any} before @param {any} after @param {unknown} edits the row's own list @returns {string[]} */
export function ownPlaceWords(before, after, edits) {
  const written = readEdits(edits).map((e) => ({ part: partOf(e.part), words: e.html.replace(/<[^>]*>/g, ' ') }));
  return wasSaid(before, after).flatMap(({ name, words }) => {
    const tests = [...new Set(words)].flatMap((w) => { const whole = wholeNameTest(w); return whole ? [new RegExp(whole.source, 'iu')] : []; });
    const parts = [...words.flatMap((w) => namesStanding(after, w, { anyCase: true }).own), ...written.filter((e) => tests.some((t) => t.test(e.words))).map((e) => e.part)];
    const pages = orderByName([...new Set(parts.map(namedPage).filter(Boolean))], (p) => String(p)).map(String);
    return pages.length ? [ownNamesLine(name, pages)] : [];
  });
}
