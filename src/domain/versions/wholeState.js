/**
 * domain/versions/wholeState.js: ONE WHOLE STATE OF A SETTLEMENT, AND WHETHER TWO ARE THE SAME (VERSIONS, 2026-12-24). It imports nothing, so
 * the page may read it at once; what opens a version stands in layVersion.js.
 *
 * @typedef {{ aiSettlement: any, aiDailyLife: any, narrativeMode: string, narrativeGeneratedAt: any, narrativeSourceFingerprint: any, enhancement?: any }} Narration
 * @typedef {{ settlement: any, dossierEdits: any[], aiData: Narration | null, name: string, tier: string | null, closed: string[] | null,
 *   closings: number | null, eyes: any, over?: any }} Whole
 *   as the past page draws it (components/dossier/PastDossier.jsx). `aiData` null: it held no narration. What was
 *   hidden from readers is the server's own word and goes back to it as it came: `closed`, the addresses closed then; `closings`, the number of the last
 *   hide by then; `eyes`, the list of hides itself; each null where that is not known. `over`: the list that must still stand for `eyes` to be laid
 */

/** The record's own keys that are never taken from another state: which settlement it is, and the ties whose other half stands elsewhere. */
export const TODAYS_KEYS = Object.freeze(['id', 'neighbourNetwork', 'interSettlementRelationships', 'crossSettlementConflicts', 'peaceOffers']);
/** The record's two homes of its configuration, and the roads made by hand in them: each road stands on both settlements. */
export const CONFIG_HOMES = Object.freeze(['config', '_config']);
export const ROADS_KEY = '_userRoutes';

/** @param {unknown} v @returns {v is Record<string, any>} */
export const isRecord = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

/** Without the stamp for readers, which every save writes afresh. @param {any} record @returns {any} */
export function unstamped(record) {
  if (!isRecord(record) || !Object.hasOwn(record, 'publicProse')) return record;
  const { publicProse: _stamp, ...rest } = record;
  return rest;
}

/** The narration a row holds, or null. @param {any} aiData @returns {Narration | null} */
export function narrationOf(aiData) {
  if (!isRecord(aiData) || !(aiData.aiSettlement || aiData.aiDailyLife)) return null;
  return {
    aiSettlement: unstamped(aiData.aiSettlement) ?? null,
    aiDailyLife: aiData.aiDailyLife ?? null,
    narrativeMode: aiData.narrativeMode === 'narrated' ? 'narrated' : 'raw',
    narrativeGeneratedAt: aiData.narrativeGeneratedAt ?? null,
    narrativeSourceFingerprint: aiData.narrativeSourceFingerprint ?? null,
    ...(isRecord(aiData.enhancement) ? { enhancement: aiData.enhancement } : null),
  };
}

/** Every object's keys in one order. @param {any} v @returns {any} */
const ordered = (v) => (Array.isArray(v) ? v.map(ordered)
  : isRecord(v) ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, ordered(v[k])])) : v);

/** The letters of a record that a state answers for, worked out once for each record. @type {WeakMap<object, string>} */
const letters = new WeakMap();
/** @param {any} record @returns {string} */
function lettersOf(record) {
  if (!isRecord(record)) return JSON.stringify(record ?? null);
  const known = letters.get(record);
  if (known !== undefined) return known;
  const own = { ...unstamped(record) };
  for (const key of TODAYS_KEYS) delete own[key];
  for (const home of CONFIG_HOMES) {
    if (!isRecord(own[home]) || !Object.hasOwn(own[home], ROADS_KEY)) continue;
    const { [ROADS_KEY]: _roads, ...rest } = own[home];
    own[home] = rest;
  }
  const text = JSON.stringify(ordered(own));
  letters.set(record, text);
  return text;
}
/** @param {Narration | null} n */
const narrationLetters = (n) => (n ? JSON.stringify([lettersOf(n.aiSettlement), ordered(n.aiDailyLife), n.narrativeMode, n.narrativeGeneratedAt, n.narrativeSourceFingerprint, ...(n.enhancement ? [ordered(n.enhancement)] : [])]) : '');

/**
 * A state that had no narration deletes none: the row keeps the one it has, put away, and stands in that state all the same.
 * @param {Narration | null} now @param {Narration | null} then @returns {boolean}
 */
const sameNarration = (now, then) => (then ? narrationLetters(now) === narrationLetters(then) : now?.narrativeMode !== 'narrated');

/**
 * Is a row in this state? What is always today's, the stamps, and what is hidden from readers are left out.
 * @param {any} row the Library's row @param {Whole} state @returns {boolean}
 */
export function rowInState(row, state) {
  if (!isRecord(row?.settlement) || !isRecord(state?.settlement)) return false;
  return String(row.name || row.settlement.name || '') === state.name
    && JSON.stringify(ordered(Array.isArray(row.dossier_edits) ? row.dossier_edits : [])) === JSON.stringify(ordered(state.dossierEdits))
    && lettersOf(row.settlement) === lettersOf(state.settlement)
    && sameNarration(narrationOf(row.aiData), narrationOf(state.aiData));
}
