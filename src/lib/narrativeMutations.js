/**
 * narrativeMutations.js — Pure helpers for keeping AI narrative in sync with
 * settlement edits.
 *
 * The AI narrative layer refines the settlement's prose. When the user edits
 * the underlying settlement, the narrative must decide what to do:
 *
 *   cosmetic:   mechanical substitution is enough (rename NPC / faction).
 *               We walk every string inside the narrative and substitute
 *               whole-word occurrences of the old name for the new one.
 *
 *   structural: the change altered something the narrative reasons ABOUT
 *               (institutions added/removed, stressors, goods, priorities).
 *               Search-and-replace can't fix it — the UI prompts the user
 *               to Regenerate or Revert to Raw. Progression evolves the
 *               existing narrative against the diff.
 *
 *   seismic:    fundamental identity change (tier, culture, government).
 *               The narrative's premise no longer holds. Same UX as
 *               structural today; may get its own heavier modal later.
 *
 * This module is deliberately pure — no store, no persistence. Callers
 * (aiSlice) are responsible for writing the mutated blob back to disk.
 */
import { substituteWholeWord } from './wholeWord.js';

/** Map a settlement change type to a tier. Unknown types default to 'structural'. */
export function classifyChange(type) {
  switch (type) {
    // Cosmetic: name-only swaps that don't change the narrative's claims.
    case 'renameNpc':
    case 'renameFaction':
    case 'renameSettlement':
      return 'cosmetic';

    // Structural: alters what the narrative reasons about.
    case 'addInstitution':
    case 'removeInstitution':
    case 'addStressor':
    case 'removeStressor':
    case 'addTradeGood':
    case 'removeTradeGood':
    case 'addResource':
    case 'removeResource':
    case 'setResourceState':
    case 'setPrioritySlider':
      return 'structural';

    // Seismic: changes the settlement's fundamental identity.
    case 'changeTier':
    case 'changeCulture':
    case 'changeGovernment':
    case 'changeTerrain':
      return 'seismic';

    default:
      return 'structural';
  }
}

/**
 * Walk `value` (any shape) and return a transformed copy where every string
 * leaf has had `fn` applied to it. Leaves arrays/objects structurally intact,
 * does not mutate the input.
 */
function mapStrings(value, fn) {
  if (value == null) return value;
  if (typeof value === 'string') return fn(value);
  if (Array.isArray(value)) return value.map(v => mapStrings(v, fn));
  if (typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = mapStrings(v, fn);
    return out;
  }
  return value;
}

// K2-6 (point 124): `substituteWholeWord` lives in the leaf `lib/wholeWord.js`, which an eager module (the town's rename,
// `domain/townRename.js`) may import without pulling this module (a FIX-B2 lazy chunk) into first paint. Re-exported here, so
// every existing importer reads the one helper.
export { substituteWholeWord };

/**
 * Apply a cosmetic rename to an ai_data blob. Returns a new blob (or the
 * original reference if no narrative exists to touch). Safe to call when
 * aiData is null/empty — just returns the input.
 */
export function applyRenameToAiData(aiData, oldName, newName) {
  if (!aiData || !oldName || oldName === newName) return aiData;
  const hasNarrative = aiData.aiSettlement || aiData.aiDailyLife;
  if (!hasNarrative) return aiData;

  const rewrite = (s) => substituteWholeWord(s, oldName, newName);
  return {
    ...aiData,
    aiSettlement: aiData.aiSettlement ? mapStrings(aiData.aiSettlement, rewrite) : aiData.aiSettlement,
    aiDailyLife:  aiData.aiDailyLife  ? mapStrings(aiData.aiDailyLife,  rewrite) : aiData.aiDailyLife,
  };
}

/**
 * THE TOWN's RENAME OF THE AI NARRATIVE (point 124's cure, the chair's ruling K2-3 (B)): the same rule as the record's
 * cascade, by its one helper (`domain/townRename.js :: townNameRewrite`, handed in as `rewrite`): whole word, the record's
 * other stored names shielding ("Ana Ford", "Ford Abbey"), and nothing rewritten where the old name IS another stored name
 * (`rewrite` null: then only the copy's own top-level `name` moves, as the record's does). The AI copy's NAME FIELDS of
 * its people, houses and powers (`name`, `faction` on a list's entry) are never touched by a town's rename.
 * @param {any} aiData @param {string} oldName @param {string} newName
 * @param {((v: unknown) => unknown) | null} rewrite
 */
export function applyTownRenameToAiData(aiData, oldName, newName, rewrite) {
  if (!aiData || !oldName || oldName === newName) return aiData;
  if (!(aiData.aiSettlement || aiData.aiDailyLife)) return aiData;
  const NAME_KEYS = new Set(['name', 'faction']);
  /** @param {unknown} v @param {boolean} entry an entry of a list (a person, a house, a power) */
  const walk = (v, entry) => {
    if (typeof v === 'string') return rewrite ? rewrite(v) : v;
    if (Array.isArray(v)) return v.map((x) => walk(x, true));
    if (v && typeof v === 'object') {
      /** @type {Record<string, unknown>} */ const out = {};
      for (const [k, x] of Object.entries(v)) out[k] = entry && NAME_KEYS.has(k) ? x : walk(x, false);
      return out;
    }
    return v;
  };
  /** @param {any} copy */
  const ownName = (copy) => (copy && typeof copy === 'object' && copy.name === oldName ? { ...copy, name: newName } : copy);
  const settlement = aiData.aiSettlement ? (rewrite ? walk(aiData.aiSettlement, false) : ownName(aiData.aiSettlement)) : aiData.aiSettlement;
  return {
    ...aiData,
    aiSettlement: settlement,
    aiDailyLife: aiData.aiDailyLife && rewrite ? walk(aiData.aiDailyLife, false) : aiData.aiDailyLife,
  };
}

/**
 * A PERSON's RENAME OF THE AI NARRATIVE (point 124c, K2-10): the town's rule for a person, by its one helper
 * (`domain/personRename.js :: personNameRewrite`, handed in as `rewrite`): whole word, the record's other stored names and
 * printed forms shielding. K12-S9 (point 124d; the thirteenth chair's ruling of 18:07 UTC on 2026-11-30): the copy is never
 * returned whole because the rule is null (K12-S4: another entity holds the new name; K12-S7: the old or the new name is another
 * entity's printed form, a bracket dropped to a namesake's base). (a) A NAME KEY is a key, not a sentence: a leaf of a person's
 * key home (a list entry's `name`, an edge's `npc1Name` / `npc2Name`, `npc1` / `npc2`, a lever's `holderName`) EQUAL to the old
 * name moves, as the record's keys do, after every act. (b) Every other leaf takes the rule where it is not null (it moves
 * whole, shields kept), and is left as it stood where it is null: never written under a namesake's form. Returns the same blob
 * where nothing moved. K12-S11 (K12-S6 applied to the copy): an EDGE of the copy (a list entry with `npc1Name` / `npc2Name`) whose
 * own name keys hold the person and no `namesakes` name says whom it means: its sentences take the KEYED rule `edge`.
 * @param {any} aiData @param {string} oldName @param {string} newName
 * @param {((v: unknown) => unknown) | null} rewrite
 * @param {((v: unknown) => unknown) | null} [edge] the keyed rule (`personRename.js :: personAiCopyRules`)
 * @param {readonly string[]} [namesakes] the other people's stored names that print the old or the new name
 */
export function applyPersonRenameToAiData(aiData, oldName, newName, rewrite, edge = null, namesakes = []) {
  if (!aiData || !oldName || oldName === newName) return aiData;
  if (!(aiData.aiSettlement || aiData.aiDailyLife)) return aiData;
  const KEYS = new Set(['npc1Name', 'npc2Name', 'npc1', 'npc2', 'holderName']);
  let moved = false;
  /** @param {unknown} v @param {string | null} key the property holding `v` @param {boolean} entry the object holding `v` is a list's entry @param {((v: unknown) => unknown) | null} rule */
  const walk = (v, key, entry, rule) => {
    if (typeof v === 'string') {
      const isKey = key !== null && (KEYS.has(key) || (key === 'name' && entry));
      const next = isKey ? (v === oldName ? newName : v) : rule ? String(rule(v)) : v;
      if (next !== v) moved = true;
      return next;
    }
    if (Array.isArray(v)) return v.map((x) => (x && typeof x === 'object' && !Array.isArray(x) ? fields(x, true) : walk(x, null, false, rewrite)));
    if (v && typeof v === 'object') return fields(v, false);
    return v;
  };
  /** an edge of the copy whose own name keys hold the person and no namesake (K12-S11) @param {Record<string, unknown>} o */
  const ownEdge = (o) => {
    if (!edge || !('npc1Name' in o || 'npc2Name' in o)) return false;
    const ends = [o.npc1Name, o.npc2Name];
    return ends.includes(oldName) && !ends.some((n) => typeof n === 'string' && namesakes.includes(n));
  };
  /** @param {object} o @param {boolean} entry */
  const fields = (o, entry) => {
    const rec = /** @type {Record<string, unknown>} */ (o);
    const rule = entry && ownEdge(rec) ? edge : rewrite;
    /** @type {Record<string, unknown>} */ const out = {};
    for (const [k, x] of Object.entries(rec)) out[k] = walk(x, k, entry, rule);
    return out;
  };
  const settlement = aiData.aiSettlement ? walk(aiData.aiSettlement, null, false, rewrite) : aiData.aiSettlement;
  const daily = aiData.aiDailyLife ? walk(aiData.aiDailyLife, null, false, rewrite) : aiData.aiDailyLife;
  return moved ? { ...aiData, aiSettlement: settlement, aiDailyLife: daily } : aiData;
}

/**
 * Apply multiple cosmetic renames in one pass. Useful when a single edit
 * triggers several substitutions (e.g. renaming a faction also renames
 * cross-settlement references to it).
 */
export function applyRenamesToAiData(aiData, pairs) {
  if (!aiData || !pairs || !pairs.length) return aiData;
  let out = aiData;
  for (const { oldName, newName } of pairs) {
    out = applyRenameToAiData(out, oldName, newName);
  }
  return out;
}
