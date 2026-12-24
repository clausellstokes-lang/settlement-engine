/**
 * domain/townEdit/placeWords.js: THE LINES THAT STAY WHERE A PLACE CHANGED, TOLD FOR THE PLACE IT IS NOW (the owner's orders 98 and 99 of
 * 2026-12-24). The institutions, the people and the crises stay row for row; what they say of the place's size follows it:
 *   - an institution's description the catalogue knows is the same line, spoken in the new size's noun, as a birth speaks it
 *     (stateProseKernel.js :: speakTierNoun), so every reading of it by its text still finds it;
 *   - a line that calls the settlement by its old size ("the city's trade") calls it by the new one ("the village's trade").
 * An institution's own name stays ("the city granaries"), a comparison and an office stay (TIER_NOUN_KEPT), the past stays, and a word its
 * maker wrote is never touched. The land, the road and the water stand in the lines a print answers on the finished record itself
 * (institutionDescShown.js, the people's cards) and in the parts the working writes, so nothing of them is told here.
 *
 * Pure: no randomness, no clock.
 */
import { speakTierNoun, tierNounKeptSpans } from '../display/stateProse/stateProseKernel.js';
import { tierNounFor } from '../display/stateProse/weaveBlock.js';
import { descPrintedBritish, descTableLines } from '../display/institutionDescBritish.js';
import { asThePoolsSpell } from '../display/poolSpelling.js';
import { getEditedPaths } from '../userEdits.js';

/** @typedef {Record<string, any>} Rec */
/** @param {unknown} v @returns {Rec} */
const rec = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? /** @type {Rec} */ (v) : {});

/** The nouns a line of a settlement of this size calls it by, that are untrue at the other. @param {string} was @param {string} now */
const oldNouns = (was, now) => (was === 'metropolis' ? ['metropolis', 'city'] : was === 'thorp' ? ['thorpe', 'thorp'] : [was]).filter((noun) => noun !== now && (now !== 'metropolis' || noun !== 'city'));

/**
 * How a line of the settlement's old size is told at its new one.
 * @param {string} was the size before @param {string} now the size after @param {readonly string[]} names the names that stay as they are
 * @returns {(line: string) => string}
 */
export function toldAtSize(was, now, names) {
  const nouns = oldNouns(was, now);
  if (!nouns.length) return (line) => line;
  const said = new RegExp(`(^|[^\\p{L}\\p{N}_-])((?:The|the|This|this)(?: whole| subject| bound)? |[Tt]hroughout |[Ff]or |[Ww]ithin |[Aa]ppointed |[Cc]ontrol )(${nouns.join('|')})(?=['’]s|[^\\p{L}\\p{N}_'’-]|$)`, 'gu');
  // "a city this size" speaks of this one
  const ofThisSize = new RegExp(`(^|[^\\p{L}\\p{N}_-])(A|a)n? (?:${nouns.join('|')})(?= this size| of this s)`, 'gu');
  const kept = names.map((name) => name.toLowerCase()).filter((name) => nouns.some((noun) => name.startsWith(`${noun} `)));
  return (told) => {
    const line = told.replace(ofThisSize, `$1$2 ${now}`);
    const spans = tierNounKeptSpans(line, now);
    return line.replace(said, (match, before, article, noun, offset) => {
      const at = offset + before.length;
      const rest = line.slice(at + article.length).toLowerCase();
      if (kept.some((name) => rest.startsWith(name)) || spans.some(([a, b]) => at < b && a < offset + match.length)) return match;
      return `${before}${article}${now}`;
    });
  };
}

/** @type {Map<string, Map<string, string>>} a size's noun: each line of the catalogue as it is stored there, and as the tables hold it */
const TABLES = new Map();
/** @param {string} noun */
function tableAt(noun) {
  let table = TABLES.get(noun);
  if (!table) TABLES.set(noun, (table = new Map(descTableLines().map((line) => [speakTierNoun(line, noun).trim(), line]))));
  return table;
}

/** Every text under a value told again, but those at the paths its maker wrote. @param {any} v @param {(line: string) => string} tell @param {string} at @param {ReadonlySet<string>} own @returns {any} */
function toldIn(v, tell, at, own) {
  if (own.has(at)) return v;
  if (typeof v === 'string') return tell(v);
  if (Array.isArray(v)) return v.map((x, i) => toldIn(x, tell, `${at}.${i}`, own));
  if (!v || typeof v !== 'object') return v;
  return Object.fromEntries(Object.entries(v).map(([key, x]) => [key, WORDS_OF_NOBODY.test(key) ? x : toldIn(x, tell, at ? `${at}.${key}` : key, own)]));
}
/** Keys that hold a mark, a name or the maker's words, never a sentence of the page. */
const WORDS_OF_NOBODY = /^_|^(id|key|name|type|kind|faction|role|category|catalogId|institution|tags|receipt)$|(Id|Key|Ids|Keys)$/;

/** @param {any} rows @param {(line: string) => string} tell @returns {any} */
const rowsTold = (rows, tell) => (Array.isArray(rows) ? rows.map((row) => toldIn(row, tell, '', new Set(getEditedPaths(row)))) : rows);

/**
 * The lines that stay, told for the size the settlement has now; written in place on the record.
 * @param {Rec} settlement the record after the change @param {unknown} was the size before
 */
export function tellAtItsSize(settlement, was) {
  const [then, now] = [tierNounFor(/** @type {any} */ (was)), tierNounFor(settlement.tier)];
  if (!then || !now || then === now) return;
  const institutions = Array.isArray(settlement.institutions) ? settlement.institutions.map(rec) : [];
  const tell = toldAtSize(then, now, institutions.map((inst) => String(inst.name ?? '')));
  const known = tableAt(then);
  const describe = (/** @type {string} */ desc) => {
    const line = known.get(asThePoolsSpell(desc.trim()));
    if (line === undefined) return tell(desc);
    const spoken = speakTierNoun(line, now);
    // a line of the tables that names a size of its own ("the city's trade") is told as it prints, for no table holds it at this size
    return tell(spoken) === spoken ? spoken : tell(descPrintedBritish(spoken, now));
  };
  /** @type {Map<string, string>} */ const descs = new Map();
  if (institutions.length) {
    settlement.institutions = institutions.map((inst) => {
      if (typeof inst.desc !== 'string' || inst.isCustom || inst.source === 'custom' || getEditedPaths(inst).includes('desc')) return inst;
      const desc = describe(inst.desc);
      if (desc === inst.desc) return inst;
      descs.set(String(inst.name), desc);
      return { ...inst, desc };
    });
  }
  // the defence holds copies of its institutions (S-A-5: a copy is the same house)
  const copies = rec(settlement.defenseProfile).institutions;
  if (copies && typeof copies === 'object') {
    settlement.defenseProfile = { ...settlement.defenseProfile, institutions: Object.fromEntries(Object.entries(copies).map(([kind, rows]) => [kind, Array.isArray(rows)
      ? rows.map((row) => (row && typeof row === 'object' && descs.has(String(row.name)) ? { ...row, desc: descs.get(String(row.name)) } : row)) : rows])) };
  }
  for (const part of ['npcs', 'relationships', 'conflicts', 'stress', 'stressors', 'activeConditions']) {
    if (Array.isArray(settlement[part])) settlement[part] = rowsTold(settlement[part], tell);
    else if (settlement[part] && typeof settlement[part] === 'object') settlement[part] = rowsTold([settlement[part]], tell)?.[0];
  }
  if (settlement.availableServices) settlement.availableServices = toldIn(settlement.availableServices, tell, '', new Set());
  const powers = settlement.powerStructure;
  if (powers && typeof powers === 'object') {
    settlement.powerStructure = { ...powers, ...(powers.seat ? { seat: toldIn(powers.seat, tell, '', new Set()) } : {}),
      ...(typeof powers.recentConflict === 'string' ? { recentConflict: tell(powers.recentConflict) } : {}),
      ...(powers.conflicts ? { conflicts: rowsTold(powers.conflicts, tell) } : {}), ...(powers.factions ? { factions: rowsTold(powers.factions, tell) } : {}) };
  }
  if (typeof settlement.pressureSentence === 'string') settlement.pressureSentence = tell(settlement.pressureSentence);
  const tensions = rec(settlement.history).currentTensions;
  if (Array.isArray(tensions)) settlement.history = { ...settlement.history, currentTensions: rowsTold(tensions, tell) };
}
