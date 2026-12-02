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
 * A PERSON's RENAME OF THE AI NARRATIVE (point 124c, K2-10; K12-S13, the thirteenth chair's ruling of 20:07 UTC on 2026-11-30:
 * the AI copy is a SECOND TARGET of the record's own rule set). This keeps NO rule of its own: `pass` is the record's
 * (`domain/factionRename.js :: personAiCopyPass`). (1) The copy (`aiSettlement`) takes the record's cascade (`pass.cascade`),
 * which finds the same homes in the copy by the copy's own ids and keys: the card and the key homes by equality, the goals keyed
 * by id, the edges by their ids, the no-id homes by the no-id rule. (2) Every other leaf of the copy and of `aiDailyLife` (the
 * copy's own prose) takes the record's no-id rule (`pass.sentence`; none where it is null), except a home the cascade owns
 * (`pass.home`) and a leaf that IS the old name (a name: only its own home moves it, so another entity of the person's very
 * name keeps it). The copy's NAME REFERENCES (`pass.references`, K12-S14) are no prose: where `pass.referenceFollows` (the old name
 * was his alone), a leaf that IS the old name takes the new name, and a leaf naming him beside another party takes `pass.keyed`
 * (K12-S17), unless the new name stands in it already; elsewhere it stays as it stood. (3) The narrative server's id tokens (`⟦entity:<id>|Name⟧`, `⟦pronoun:<id>|word⟧`) are held out of both:
 * the person's NAME token (its id in `pass.ids`) takes the rule of a text keyed to the person (`pass.keyed`), every other token
 * comes back as it stood. Returns the same blob where nothing moved; never mutates `aiData`.
 * @param {any} aiData @param {string} oldName @param {string} newName
 * @param {{ cascade: (copy: any) => unknown, home?: (path: string) => boolean, sentence: ((v: unknown) => unknown) | null, keyed: ((v: unknown) => unknown) | null, ids?: readonly string[], references?: ReadonlySet<string>, referenceFollows?: boolean } | null} pass
 */
export function applyPersonRenameToAiData(aiData, oldName, newName, pass) {
  if (!aiData || !oldName || oldName === newName || !pass) return aiData;
  if (!(aiData.aiSettlement || aiData.aiDailyLife)) return aiData;
  const { cascade, home = () => false, sentence, keyed, ids = [], references = new Set(), referenceFollows = false } = pass;
  /** @type {Array<[string, string, string]>} the held tokens: [mode, id, shown] */
  const held = [];
  const TOKEN = /\u27E6(entity|pronoun):([^|\u27E7]+)\|([^\u27E7]+)\u27E7/gu;
  // a held token's place: no word character, outside the shields' (U+E000-U+E0FF) and the later mention's (U+F8FF) marks
  const mark = (/** @type {number} */ i) => `\uF8FE${String.fromCharCode(0xF000 + (i >> 11), 0xF000 + (i & 2047))}\uF8FE`;
  /** @param {unknown} v @returns {unknown} */
  const clash = JSON.stringify([aiData.aiSettlement, aiData.aiDailyLife]).includes('\uF8FE'); // FAIL CLOSED: a text holding the mark holds no token out
  const hold = (v) => (typeof v === 'string' ? (clash ? v : v.replace(TOKEN, (_m, mode, id, shown) => mark(held.push([mode, id, shown]) - 1)))
    : Array.isArray(v) ? v.map(hold) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, hold(x)])) : v);
  /** @param {unknown} v @returns {unknown} */
  const give = (v) => (typeof v === 'string' ? (clash ? v : v.replace(/\uF8FE([\uF000-\uF7FF])([\uF000-\uF7FF])\uF8FE/gu, (_m, hi, lo) => {
    const [mode, id, shown] = held[((hi.charCodeAt(0) - 0xF000) << 11) + (lo.charCodeAt(0) - 0xF000)];
    const said = mode === 'entity' && ids.includes(id) ? (keyed ? String(keyed(shown)) : shown.trim() === oldName ? newName : shown) : shown;
    return `\u27E6${mode}:${id}|${said}\u27E7`;
  })) : Array.isArray(v) ? v.map(give) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, give(x)])) : v);
  /** one string leaf of the copy (null: no string) @param {unknown} v @param {string} path @param {boolean} target @returns {string | null} */
  const leaf = (v, path, target) => {
    if (typeof v !== 'string') return null;
    // a NAME REFERENCE (K12-S14, K12-S17): where the old name was his alone, the bare name moves whole, and any other text there (a
    // party beside him) by the rule of a text that says whom it means; never where a new name that holds the old one stands in it
    // already (a put-back meeting a leaf the drop left: the bracket would be written twice)
    if (target && references.has(path)) return !referenceFollows ? v : v.trim() === oldName ? newName : keyed && !(newName.includes(oldName) && v.includes(newName)) ? String(keyed(v)) : v;
    return v.trim() === oldName || (target && home(path)) || !sentence ? v : String(sentence(v));
  };
  /** the copy's own prose: the no-id rule where the cascade owns no home @param {unknown} v @param {string} path @param {boolean} target @returns {unknown} */
  const prose = (v, path, target) => {
    const said = leaf(v, path, target); if (said !== null) return said;
    if (Array.isArray(v)) return v.map((x) => prose(x, `${path}[]`, target));
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, prose(x, path ? `${path}.${k}` : k, target)]));
    return v;
  };
  /** @param {unknown} v @param {boolean} target the copy (the cascade's second target), else the daily life (prose alone) */
  const pass1 = (v, target) => {
    if (!v || typeof v !== 'object') return v;
    const out = /** @type {any} */ (hold(v));
    if (target && !Array.isArray(out)) cascade(out);
    return give(prose(out, '', target && !Array.isArray(out)));
  };
  const settlement = pass1(aiData.aiSettlement, true);
  const daily = pass1(aiData.aiDailyLife, false);
  const same = JSON.stringify(settlement) === JSON.stringify(aiData.aiSettlement) && JSON.stringify(daily) === JSON.stringify(aiData.aiDailyLife);
  return same ? aiData : { ...aiData, aiSettlement: settlement, aiDailyLife: daily };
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
