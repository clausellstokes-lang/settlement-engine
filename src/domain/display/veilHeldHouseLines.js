/**
 * domain/display/veilHeldHouseLines.js: THE PAGE TWIN OF A FINDING SENT BY MESSAGE, CURED UNDER THE LINE RULE'S GUARANTEE
 * (EDIT TABS 8, unit (TW); the chair's ruling of 17:25 UTC on 2026-12-19). The readers' door's mirror of the server's rule in
 * 225, whose table the server's generator writes from the same corpus: where a house is held back whole, each saved line of its
 * kind, the town's name filled as served, is cut from the shipped words; nothing else of them moves; an open house keeps its
 * line. Called once, by galleryVeil.js :: dropVeiledPublicProse, on applyVeil's own clone (in place).
 */
import { DOSSIER_STATE_PROSE_DEFENSE } from '../../data/dossierStateProse/defense.generated.js';
import { processorPatternIdSet } from '../institutions/processorMatch.js';
import { isHideableHouse } from '../people/cardVeil.js';

/** The server generator's table (kindLines.mjs, 225): each pool by the patterns of the forge's own test of its kind. */
const HELD_KIND_LINES = /** @type {const} */ ([
  ['FIXTURE: black market', ['black market', 'black market bazaar']],
  ["FIXTURE: thieves' guild", ["thieves' guild chapter", "thieves' guild (powerful)"]],
  ['FIXTURE: smuggling', ['smuggling network', 'smuggling operation']],
  ['FIXTURE: gangs', ['multiple criminal', 'street gang']],
]);
const SITE = 'defense:criminal';

/** @param {unknown} v @returns {v is Record<string, any>} */
const isRec = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
/** The twelve-letter rule of the server's `_runs_pattern`. @param {unknown} name @param {string} pattern */
const runs = (name, pattern) => typeof name === 'string' && name.toLowerCase().includes(pattern.toLowerCase().slice(0, 12));

/**
 * @param {Record<string, any>} s the record being veiled
 * @param {Record<string, any>} blocks its `publicProse.blocks`
 * @param {readonly Record<string, any>[]} heldHouses the houses the veil holds back whole
 * @param {(h: Record<string, any>) => string[]} formsOf every form the product prints for a house (galleryVeil.js :: houseFormsOf)
 */
export function dropHeldHouseLines(s, blocks, heldHouses, formsOf) {
  const name = typeof s.name === 'string' ? s.name.trim() : '';
  const gone = (Array.isArray(s.goneInstitutions) ? s.goneInstitutions : []).filter((h) => isRec(h) && isHideableHouse(h));
  const held = [...heldHouses, ...gone];
  if (!isRec(blocks[SITE]) || !name || !held.length) return;
  /** @param {Record<string, any>} h @param {string} pattern */
  const houseRuns = (h, pattern) => (h.catalogId
    ? (typeof h.catalogId === 'string' && processorPatternIdSet(pattern).has(h.catalogId)) || formsOf(h).some((f) => runs(f, pattern))
    : runs(h.name, pattern));
  const pools = /** @type {Record<string, {text?: unknown}[]>} */ (/** @type {any} */ (DOSSIER_STATE_PROSE_DEFENSE['DS-DEF-4']).pools || {});
  /** @type {Set<string>} */
  const cut = new Set();
  for (const [key, patterns] of HELD_KIND_LINES) {
    if (!patterns.some((pattern) => held.some((h) => houseRuns(h, pattern)))) continue;
    for (const v of pools[key] || []) if (typeof v?.text === 'string' && v.text.includes('{settlement}')) cut.add(v.text.replaceAll('{settlement}', name));
  }
  if (!cut.size) return;
  let text = JSON.stringify(blocks[SITE]);
  for (const line of cut) { const k = JSON.stringify(line).slice(1, -1); text = text.replaceAll(` ${k}`, '').replaceAll(k, ''); }
  blocks[SITE] = JSON.parse(text);
}
