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
import { speakTierNoun } from '../display/stateProse/stateProseKernel.js';
import { tierNounFor } from '../display/stateProse/weaveBlock.js';
import { descTableLines } from '../display/institutionDescBritish.js';
import { toldAtSize } from '../display/toldAtSize.js';
import { asThePoolsSpell } from '../display/poolSpelling.js';
import { getEditedPaths } from '../userEdits.js';

export { toldAtSize };

/** @typedef {Record<string, any>} Rec */
/** @param {unknown} v @returns {Rec} */
const rec = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? /** @type {Rec} */ (v) : {});

/** @type {Map<string, Map<string, string>>} a size's noun: each line of the catalogue as it is stored there, and as the tables hold it */
const TABLES = new Map();
/** @param {string} noun */
function tableAt(noun) {
  let table = TABLES.get(noun);
  if (!table) TABLES.set(noun, (table = new Map(descTableLines().map((line) => [speakTierNoun(line, noun).trim(), line]))));
  return table;
}

/** Where a thorp or a hamlet walks to the village nearby for what it lacks ("the nearest house of worship is the village's"), another place is named: in one that grew past that size it is the next village, and never the settlement itself. */
const VILLAGE_NEARBY = /\bthe (?:next )?village(?= house of worship|['’]s must serve|['’]s lies usually|['’]s, (?:a (?:few|long|short|walk)|usually) )/;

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
 * How the rows of a settlement are told at another size than the one they were written at; null where both sizes go by one noun.
 * @param {unknown} was @param {unknown} now @param {readonly string[]} names the institutions' names, which stay as they are
 * @returns {{ tell: (line: string) => string, rows: (rows: any) => any, house: (inst: Rec) => Rec } | null} `house`: an institution, its description told; its maker's own stays
 */
export function tellerBetween(was, now, names) {
  const [then, today] = [was, now].map((size) => tierNounFor(/** @type {any} */ (size)));
  if (!then || !today || then === today) return null;
  const tell = toldAtSize(then, today, names);
  const known = tableAt(then);
  const describe = (/** @type {string} */ desc) => {
    if (VILLAGE_NEARBY.test(desc)) return desc.replace(VILLAGE_NEARBY, today === 'thorp' || today === 'hamlet' ? 'the village' : 'the next village');
    const line = known.get(asThePoolsSpell(desc.trim()));
    if (line === undefined) return tell(desc);
    // a line of the tables stays theirs, spoken in the new size's word: what else it says of a size is told where it prints (institutionDescShown.js)
    return speakTierNoun(line, today);
  };
  const stays = (/** @type {Rec} */ inst) => typeof inst.desc !== 'string' || inst.isCustom || inst.source === 'custom' || getEditedPaths(inst).includes('desc');
  return { tell, rows: (rows) => rowsTold(rows, tell), house: (inst) => { const desc = stays(inst) ? inst.desc : describe(inst.desc); return desc === inst.desc ? inst : { ...inst, desc }; } };
}

/**
 * The lines that stay, told for the size the settlement has now; written in place on the record.
 * @param {Rec} settlement the record after the change @param {unknown} was the size before
 */
export function tellAtItsSize(settlement, was) {
  const institutions = Array.isArray(settlement.institutions) ? settlement.institutions.map(rec) : [];
  const teller = tellerBetween(was, settlement.tier, institutions.map((inst) => String(inst.name ?? '')));
  if (!teller) return;
  const { tell } = teller;
  /** @type {Map<string, string>} */ const descs = new Map();
  if (institutions.length) {
    settlement.institutions = institutions.map((inst) => {
      const told = teller.house(inst);
      if (told !== inst) descs.set(String(inst.name), told.desc);
      return told;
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
