/**
 * domain/townEdit/namesStanding.js: WHERE A REMOVED THING IS STILL NAMED (REMOVING 1, (g)). Asked of the record as a change leaves it, for
 * the removing page alone: the parts whose words still say the name, and apart from them those a maker wrote. It mends nothing: the
 * acts' own writers have been asked already, and a maker's words are never touched. Reads words, not marks: an id, a key and the
 * settings are no words. A longer name that still stands, an institution's, a person's or a power's ("Water mill" for "Mill", "Ana Maria" for
 * "Ana"), is not the removed one's.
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
 * @param {{ anyCase?: boolean }} [options] anyCase: a good or a crisis, which a sentence says in small letters
 * @returns {{ parts: string[], own: string[] }} the record's parts, each once; `own`: those where a maker's own words say it
 */
export function namesStanding(settlement, name, { anyCase = false } = {}) {
  const whole = wholeNameTest(name.trim());
  if (!whole) return { parts: [], own: [] };
  const test = anyCase ? new RegExp(whole.source, 'iu') : whole;
  const longer = [settlement.institutions, settlement.npcs, settlement.powerStructure?.factions].flatMap((/** @type {unknown} */ l) => (Array.isArray(l) ? l : []))
    .flatMap((/** @type {any} */ i) => [i?.name, i?.faction]).map((n) => String(n ?? '')).filter((n) => n !== name.trim() && test.test(n)).sort((a, b) => b.length - a.length);
  const says = (/** @type {string} */ s) => test.test(s) && !isMark(s) && test.test(longer.reduce((words, n) => words.split(n).join(' '), s));
  /** @type {Set<string>} */ const parts = new Set();
  /** @type {Set<string>} */ const own = new Set();
  const walk = (/** @type {unknown} */ v, /** @type {string} */ part, /** @type {boolean} */ mine) => {
    if (typeof v === 'string') { if (says(v)) (mine ? own : parts).add(part); return; }
    if (Array.isArray(v)) { for (const x of v) walk(x, part, mine); return; }
    if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (!/^(id|key)$|(Id|Key|Ids|Keys)$/.test(k)) walk(x, part, mine || OWN.has(k));
  };
  for (const [part, value] of Object.entries(settlement)) {
    if (NOT_WORDS.has(part) || (part.startsWith('_') && !OWN.has(part))) continue;
    // the maker's notes hold one part for each page they stand on (`dmNotes.rumours`)
    if (part === 'dmNotes' && value && typeof value === 'object') for (const [page, words] of Object.entries(value)) walk(words, page, true);
    else walk(value, part, OWN.has(part));
  }
  return { parts: [...parts], own: [...own] };
}
