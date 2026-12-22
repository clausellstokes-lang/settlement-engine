/**
 * domain/display/veilHeldHouseLines.js: THE PAGE TWIN OF A FINDING SENT BY MESSAGE, CURED UNDER THE LINE RULE'S GUARANTEE
 * (EDIT TABS 8, unit (TW); the chair's ruling of 17:25 UTC on 2026-12-19). The readers' door's mirror of the server's rule in
 * 225, whose table the server's generator writes from the same corpus: where a house is held back whole, each saved line of its
 * kind, the town's name filled as served, is cut from the shipped words; nothing else of them moves; an open house keeps its
 * line. Called once, by galleryVeil.js :: dropVeiledPublicProse, on applyVeil's own clone (in place).
 * (EDIT TABS 9, the agreement row of a finding sent by message, cured under the line rule's guarantee) Where a house is held back whole, no line of its kind is kept by the
 * page, whatever size word the settlement speaks; the page and the server agree.
 */
import { DOSSIER_STATE_PROSE_DEFENSE } from '../../data/dossierStateProse/defense.generated.js';
import { TIER_ORDER } from '../../data/constants.js';
import { fillSlots, speakTierNoun } from './stateProse/stateProseKernel.js';
import { HELD_KIND_FORMER_LINES } from './veilHeldHouseFormerLines.js';
import { institutionMatchesProcessor, processorPatternIdSet } from '../institutions/processorMatch.js';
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
/** The twelve-letter rule of the server's `_runs_pattern`: a name alone, by the one matcher that holds the rule. @param {unknown} name @param {string} pattern */
const runs = (name, pattern) => typeof name === 'string' && institutionMatchesProcessor({ name }, pattern);
/** Every text one held kind's variants hold or have held, slot or none. @param {string} key @returns {string[]} */
const textsOf = (key) => {
  const pools = /** @type {Record<string, {text?: unknown}[]>} */ (/** @type {any} */ (DOSSIER_STATE_PROSE_DEFENSE['DS-DEF-4']).pools || {});
  return [...(pools[key] || []).map((v) => v?.text), ...(HELD_KIND_FORMER_LINES[key] || [])].filter((t) => typeof t === 'string');
};
/** @type {string[]|null} */
let SPOKEN = null;
/** As the server's generator derives them. @returns {string[]} */
const spokenWords = () => {
  if (SPOKEN) return SPOKEN;
  /** @param {string} t */
  const words = (t) => new Set(t.toLowerCase().split(/[^\p{L}]+/u).filter(Boolean));
  /** @type {Set<string>} */
  const out = new Set();
  for (const [key] of HELD_KIND_LINES) for (const t of textsOf(key)) for (const noun of TIER_ORDER) {
    const after = words(speakTierNoun(t, noun));
    for (const w of words(t)) if (!after.has(w)) out.add(w);
  }
  return (SPOKEN = [...out].sort());
};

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
  /** @type {Set<string>} */
  const cut = new Set();
  for (const [key, patterns] of HELD_KIND_LINES) {
    if (!patterns.some((pattern) => held.some((h) => houseRuns(h, pattern)))) continue;
    for (const t of textsOf(key)) {
      const filled = fillSlots(t, { settlement: name }) ?? t;
      for (const noun of TIER_ORDER) cut.add(speakTierNoun(filled, noun));
    }
  }
  if (!cut.size) return;
  const lower = name.toLowerCase();
  if (spokenWords().some((w) => lower.includes(w))) { delete blocks[SITE]; return; }
  let text = JSON.stringify(blocks[SITE]);
  for (const line of cut) { const k = JSON.stringify(line).slice(1, -1); text = text.replaceAll(` ${k}`, '').replaceAll(k, ''); }
  blocks[SITE] = JSON.parse(text);
}
