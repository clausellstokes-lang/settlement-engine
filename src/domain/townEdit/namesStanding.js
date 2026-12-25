/**
 * domain/townEdit/namesStanding.js: WHERE A REMOVED THING IS STILL NAMED (REMOVING 1, (g)). Asked of the record as a change leaves it, for
 * the removing page alone: the parts whose words still say the name, and apart from them those a maker wrote. It mends nothing: the
 * acts' own writers have been asked already, and a maker's words are never touched. Reads words, not marks: an id, a key and the
 * settings are no words. A longer name that still stands, an institution's ("Water mill" for "Mill") or an NPC's ("Anna Voss the Younger" for
 * "Anna Voss"), is not the removed one's.
 */
import { wholeNameTest } from './wholeName.js';

/** Parts that hold no words of a page, or the maker's own (read apart). */
const NOT_WORDS = new Set(['config', 'simulationTrace', 'generationCoherenceReceipt', 'goneInstitutions', 'spatialLayout', 'customContentProvenance', 'townPlaces']);
/** The maker's own words on the record. */
const OWN = new Set(['_userEdits', 'userCanon', 'dmNotes']);
/** A stored mark, not a word: one token of small letters with a joint ("grain_fields", "npc.trade.1"). */
const isMark = (/** @type {string} */ s) => /^[a-z0-9]+(?:[._:|-][a-z0-9]+)+$/i.test(s);

/**
 * @param {Record<string, any>} settlement the record after the change @param {string} name the removed name, as printed or as stored
 * @param {{ anyCase?: boolean, apart?: readonly string[] }} [options] anyCase: a good or a crisis, which a sentence says in small letters;
 *   apart: the fields to be told from their part ("history.currentTensions"), for the pages that print them elsewhere (copy/townPages.js)
 * @returns {{ parts: string[], own: string[] }} the record's parts, each once, a field told apart by its own path; `own`: those where a maker's own words say it
 */
export function namesStanding(settlement, name, { anyCase = false, apart = [] } = {}) {
  const whole = wholeNameTest(name.trim());
  if (!whole) return { parts: [], own: [] };
  const test = anyCase ? new RegExp(whole.source, 'iu') : whole;
  const longer = [settlement.institutions, settlement.npcs].flatMap((all) => (Array.isArray(all) ? all : [])).map((/** @type {any} */ one) => String(one?.name ?? ''))
    .filter((n) => n !== name && test.test(n)).sort((a, b) => b.length - a.length);
  const says = (/** @type {string} */ s) => test.test(s) && !isMark(s) && test.test(longer.reduce((words, n) => words.split(n).join(' '), s));
  /** @type {Set<string>} */ const parts = new Set();
  /** @type {Set<string>} */ const own = new Set();
  const alone = new Set(apart);
  // `at` is the path walked, `part` the longest of it that is told alone
  const walk = (/** @type {unknown} */ v, /** @type {string} */ part, /** @type {boolean} */ mine, at = part) => {
    if (typeof v === 'string') { if (says(v)) (mine ? own : parts).add(part); return; }
    if (Array.isArray(v)) { for (const x of v) walk(x, part, mine, at); return; }
    if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (!/^(id|key)$|(Id|Key|Ids|Keys)$/.test(k)) walk(x, alone.has(`${at}.${k}`) ? `${at}.${k}` : part, mine || OWN.has(k), `${at}.${k}`);
  };
  for (const [part, value] of Object.entries(settlement)) {
    if (NOT_WORDS.has(part) || (part.startsWith('_') && !OWN.has(part))) continue;
    // the maker's notes hold one part for each page they stand on (`dmNotes.rumours`)
    if (part === 'dmNotes' && value && typeof value === 'object') for (const [page, words] of Object.entries(value)) walk(words, page, true);
    else walk(value, part, OWN.has(part));
  }
  return { parts: [...parts], own: [...own] };
}
