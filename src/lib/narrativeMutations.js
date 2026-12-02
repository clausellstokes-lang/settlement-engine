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
 * (`domain/townRename.js :: personNameRewrite`, handed in as `rewrite`): whole word, the record's other stored names shielding,
 * and nothing rewritten where the old name IS another stored name (`rewrite` null). Every string leaf, the person's own name
 * fields among them (the person IS that entry).
 * @param {any} aiData @param {string} oldName @param {string} newName
 * @param {((v: unknown) => unknown) | null} rewrite
 */
export function applyPersonRenameToAiData(aiData, oldName, newName, rewrite) {
  if (!aiData || !oldName || oldName === newName || !rewrite) return aiData;
  if (!(aiData.aiSettlement || aiData.aiDailyLife)) return aiData;
  return {
    ...aiData,
    aiSettlement: aiData.aiSettlement ? mapStrings(aiData.aiSettlement, rewrite) : aiData.aiSettlement,
    aiDailyLife:  aiData.aiDailyLife  ? mapStrings(aiData.aiDailyLife,  rewrite) : aiData.aiDailyLife,
  };
}

/**
 * A POWER's rename of the AI copy (point 124e; the thirteenth chair's rulings 124e-2 and 124e-7): the copy is a second target
 * of the record's own power cascade, so this module keeps no rule of its own. `pass` is the cascade's
 * (`domain/factionRename.js :: powerRenameOfAiCopy`), its one call site; without one nothing moves. Returns the same blob where
 * nothing moved.
 * @param {any} aiData
 * @param {((aiSettlement: unknown, aiDailyLife: unknown) => { aiSettlement: unknown, aiDailyLife: unknown, changed: boolean }) | null} pass
 */
export function applyPowerRenameToAiData(aiData, pass) {
  if (!aiData || !pass || !(aiData.aiSettlement || aiData.aiDailyLife)) return aiData;
  const next = pass(aiData.aiSettlement ?? null, aiData.aiDailyLife ?? null);
  if (!next.changed) return aiData;
  return { ...aiData, aiSettlement: aiData.aiSettlement ? next.aiSettlement : aiData.aiSettlement, aiDailyLife: aiData.aiDailyLife ? next.aiDailyLife : aiData.aiDailyLife };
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
