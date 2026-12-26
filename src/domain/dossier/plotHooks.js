import { compareCodepoint } from '../deterministicSort.js'; import { churchLineShown, placeLineShown } from '../display/churchLinesElsewhere.js'; // SOUTH ASIAN BUILD 1, U1
import { orderByName } from '../display/nameOrder.js';
import { hookPartyRosterOf, hookPartyViolations, hookTruthViolations, settlementHookFacts, speakHookTruthfully } from '../coherence/hookTruth.js';
import { traditionHook } from '../traditions/prose.js';
import { factsOf } from '../facts/factsOf.js';
import { normalizePlotHook, plotHookText } from '../../lib/proseSeams.js';
import { themeOfText } from '../hookThemes.js';
import { createConflictHookDraw, foodGapHookLine } from './hookLines.js';
import { retainHooks, retentionKey, editedHookTextKeys } from './hookRetention.js';
import { crisisHooksOf, leverAndLoserOf } from '../crisis/crisisHooks.js';
import { effectiveCastOf } from '../crisis/crisisCast.js';
import { firstPowerOf as cardFirstPowerOf, powerOrderOf } from '../people/cardPowers.js';
import { EVENT_KIND_NAMES, tensionNameOf } from '../display/historyKindNames.js'; import { eventHookBeside } from '../display/historyBesideItself.js';
import { withStop } from '../display/townText.js'; import { crisisNamePrinted } from '../display/crisisNamePrinted.js';

/** THE NAMES OVER THE FOOD AND TRADE HOOKS (row 507): the stored names are the hooks' keys; two food bands' own names say nothing here. */
const PLACE_HOOK_NAMES = Object.freeze({
  'Survival Crisis': 'Food shortfall',
  Pressured: 'Food shortfall',
  'Import-Dependent': 'Food shortfall',
});
/** @param {unknown} category @returns {string} */
function placeHookName(category) {
  const name = typeof category === 'string' && category ? category : 'Economy';
  return PLACE_HOOK_NAMES[/** @type {keyof typeof PLACE_HOOK_NAMES} */ (name)] || name[0] + name.slice(1).toLowerCase();
}

export const PLOT_HOOK_CATEGORIES = Object.freeze({
  npc: { color: '#2a3a7a', label: 'NPCs' },
  faction: { color: '#8b1a1a', label: 'Powers' },
  tension: { color: '#b8860b', label: 'Tensions' },
  economics: { color: '#a0762a', label: 'Economy' },
  safety: { color: '#5a2a8a', label: 'Safety' },
  history: { color: '#1c1409', label: 'History' },
  // ⛔ `relationship` DELETED (PEOPLE-3 HOOKS, 2026-11-07): unemitted since chair ruling X-2
  // (2026-10-30) — a relationship's `tension` is a fact of the tie and lives on the
  // Relationships tab beside it. A stored hook that still carries the token renders under the
  // tension colour (every reader's fallback).
});

/**
 * THE THREE CLASSES (the people car, PEOPLE-3 HOOKS; the owner: "one plot hook per NPC rather than
 * multiple … It should be both tensions, people, and history and it doesn't mean that hooks are
 * between specific individual people it could be between powers, groups, or historical").
 *   person  — the ONE hook each representative carries (its party: the person);
 *   tension — the place's tensions: the current tensions (parties: their camps, a power where the
 *             camp is one), the crisis hooks (the role's face and the power), the traditions
 *             (the rite's community), the conflict line (the TWO POWERS), and — R-P6 — the
 *             economics and safety hooks as tensions of the place (party: the place);
 *   history — the historical events' hooks (party: the event).
 * Every collected hook carries `class` and `parties` beside its `category`, which stays the
 * surfaces' render token (colour, label, source page, the framing pools) until PEOPLE-5 reads the
 * class and the parties everywhere, as `links` stays beside `parties`.
 */
export const PLOT_HOOK_CLASSES = Object.freeze(['person', 'tension', 'history']);

/** @type {Readonly<Record<string, 'person' | 'tension' | 'history'>>} the class of each source category */
const CLASS_OF_CATEGORY = Object.freeze({
  npc: 'person',
  faction: 'tension',
  tension: 'tension',
  economics: 'tension',
  safety: 'tension',
  history: 'history',
});

/**
 * The class of one hook (a stored hook from before the classes reads by its category).
 * @param {{ class?: unknown, category?: unknown } | null | undefined} hook
 * @returns {'person' | 'tension' | 'history'}
 */
export function plotHookClassOf(hook) {
  const declared = String(hook?.class ?? '');
  if (PLOT_HOOK_CLASSES.includes(declared)) return /** @type {'person' | 'tension' | 'history'} */ (declared);
  return CLASS_OF_CATEGORY[String(hook?.category ?? '')] || 'tension';
}

/**
 * THE PAGE EACH HOOK'S SOURCE FACT LIVES ON (chair ruling X-2 / RULINGS-T1 Plot Hooks). The
 * Plot Hooks tab is the hooks' one home and groups its cards by that page, under a caption
 * naming it, so a DM can see which page holds the fact a hook grows from. Keyed on the
 * collector's own category; traditions ride the `tension` category and are told apart by
 * the source label the collector writes for them. Labels are the strip's own tab labels.
 * @type {ReadonlyArray<{ id: string, label: string }>}
 */
export const PLOT_HOOK_SOURCE_PAGES = Object.freeze([
  Object.freeze({ id: 'npcs', label: 'NPCs' }),
  Object.freeze({ id: 'power', label: 'Power' }),
  Object.freeze({ id: 'history', label: 'History' }),
  Object.freeze({ id: 'traditions', label: 'Traditions' }),
  Object.freeze({ id: 'viability', label: 'Outlook' }),
  Object.freeze({ id: 'defense', label: 'Defence' }),
  Object.freeze({ id: 'crisis', label: 'Crisis' }),
]);

/** @type {Readonly<Record<string, string>>} */
const SOURCE_PAGE_OF_CATEGORY = Object.freeze({
  npc: 'npcs',
  faction: 'power', // a conflict between two powers
  tension: 'history',
  history: 'history',
  economics: 'viability',
  safety: 'defense',
});

/**
 * The source page of one hook, as an entry of PLOT_HOOK_SOURCE_PAGES. A hook read off the crisis now running stands under the
 * page Crisis, whatever its category.
 * @param {{ category?: unknown, source?: unknown, tradition?: unknown, crisis?: unknown }|null|undefined} hook
 * @returns {{ id: string, label: string }}
 */
export function plotHookSourcePage(hook) {
  const id = hook?.crisis
    ? 'crisis'
    : hook?.tradition === true || hook?.source === 'Traditions'
    ? 'traditions'
    : (SOURCE_PAGE_OF_CATEGORY[String(hook?.category ?? '')] || 'history');
  return PLOT_HOOK_SOURCE_PAGES.find((page) => page.id === id) || PLOT_HOOK_SOURCE_PAGES[2];
}

/**
 * The hooks grouped by source page, the pages A to Z by their labels (LISTS 2, Part 18), each group keeping the
 * collector's own order. Empty pages are absent.
 * @template {{ category?: unknown, source?: unknown }} H
 * @param {ReadonlyArray<H>} hooks
 * @returns {Array<{ page: { id: string, label: string }, hooks: H[] }>}
 */
export function groupPlotHooksBySourcePage(hooks) {
  /** @type {Map<string, H[]>} */
  const byPage = new Map();
  for (const hook of hooks || []) {
    const { id } = plotHookSourcePage(hook);
    if (!byPage.has(id)) byPage.set(id, []);
    /** @type {H[]} */ (byPage.get(id)).push(hook);
  }
  // the groups are sorted, never the table: a hook of no known page falls to its third entry by place (plotHookSourcePage)
  return orderByName(PLOT_HOOK_SOURCE_PAGES.filter((page) => byPage.has(page.id)), (page) => page.label)
    .map((page) => ({ page, hooks: /** @type {H[]} */ (byPage.get(page.id)) }));
}

/**
 * A raw hook as produced by the generators: either a bare string, or an object
 * carrying the prose under `hook`/`text` (plus optional category/severity).
 * @typedef {string | { hook?: unknown, text?: unknown, category?: unknown, severity?: unknown }} PlotHookRaw
 */

/**
 * Where a hook's line stands: the list its thing is in, the thing's place in it, the line's place on the thing.
 * @typedef {{ kind: 'npc'|'quarrel'|'tension'|'event'|'outlook'|'defense', index: number, line: number }} HookPlace
 */

/**
 * A normalized dossier plot hook.
 * @typedef {Object} PlotHook
 * @property {string} text
 * @property {string} [source]
 * @property {string} [role]
 * @property {(string|null)} [sub]
 * @property {string} category
 * @property {number} priority
 * @property {boolean} [accent]
 * @property {'person' | 'tension' | 'history'} [class] the hook's class (PLOT_HOOK_CLASSES)
 * @property {Array<import('../coherence/hookTruth.js').HookParty>} [parties] who or what the hook is between
 * @property {Array<{ kind: string, label: unknown, id: unknown }>} [links]
 * @property {{ words?: string, gone?: boolean }} [own] the maker's own words in this line's place (QUILLS 1)
 * @property {HookPlace} [at] where the line stands in the record, where the caller asked (`options.own`)
 * @property {boolean} [tradition] the hook grows from a tradition (its page is Traditions)
 * @property {string} [crisis] the crisis kind a crisis hook belongs to (absent on every other hook)
 */

// Hook-prefix cleanup is the shared display chokepoint (src/lib/proseSeams.js);
// `normalizePlotHook` here is byte-identical to the local `cleanHook` it replaced.

// ── Anti-repetition: the aggregator owns final cross-tab uniqueness ───────────
// Generators keep their OWN source varied (the settlement-scoped draw registry in
// npcGenerator; see hookVariety.js). collectPlotHooks is the single point where
// every source converges, so it owns the guarantee that the DM never reads the
// same hook twice ACROSS tabs — by two layers of dedup on the priority-sorted
// list, keeping the first (highest-priority) occurrence.
//
// Echo prefixes: historyGenerator reframes older present-tense hooks as archival
// discoveries ("Old records suggest …"). Those are paraphrase VARIANTS of one hook
// family, so the family key strips them before comparing — otherwise the same beat
// reads once live and once reframed. A match list, never printed (CENSUS-1e: row 91); the printed copy
// in historyGenerator.js is ruled {colour} (CENSUS-2e, R-R).
const ECHO_PREFIXES = [
  // W5 HIS (2026-11-07): the five tellings the generator now prints, then the five it printed before,
  // so a saved page's hooks still fold to their family.
  'an old story from that time: ',
  'a letter found this year tells it this way: ',
  'families who lived through it tell it this way: ',
  'the records of that time say: ',
  'what survives from that time says: ', 'family accounts passed down from that time tell it this way: ', // the second: [2]'s twin past sixty years (COHERENCE-PRESUME)
  'old records suggest ',
  'a recently surfaced document implies ',
  'family accounts passed down from the time claim ',
  "an archivist's notes from that period reveal ",
  'evidence that survived the years indicates ',
];

/** Exact-text key: identical prose, modulo case/whitespace/edge punctuation.
 *  Delegates to the estate's ONE fold (hookThemes.hookThemeKey, re-exported here
 *  as hookRetention.retentionKey) — byte-identical to the local spelling it
 *  replaces, and now impossible to drift away from the theme lookup and the
 *  protected-key sets that must agree with it about what "the same hook" means.
 *  @param {unknown} text @returns {string} */
function normHookText(text) {
  return retentionKey(text);
}

/** Family key: the exact-text key with known reframing prefixes stripped, so
 *  paraphrase variants of one authored hook collapse to a single family.
 *  @param {unknown} text @returns {string} */
function hookFamilyId(text) {
  let key = normHookText(text);
  for (const prefix of ECHO_PREFIXES) {
    if (key.startsWith(prefix)) { key = key.slice(prefix.length); break; }
  }
  return key.trim();
}

/**
 * Drop cross-tab repeats from a priority-sorted hook list, keeping the FIRST
 * (highest-priority) occurrence. A hook is dropped when either its exact text OR
 * its family id has already been kept — belt-and-suspenders: exact-text catches
 * identical prose emitted by two sources; the family layer additionally catches
 * reframed variants of the same authored beat.
 * @param {PlotHook[]} sorted
 * @returns {PlotHook[]}
 */
function dedupeHooks(sorted) {
  /** @type {Set<string>} */ const seenText = new Set();
  /** @type {Set<string>} */ const seenFamily = new Set();
  /** @type {PlotHook[]} */ const out = [];
  for (const hook of sorted) {
    if (hook.own) { // QUILLS 1: the maker's own line leaves only where the same words stand already, never for a likeness
      if (seenText.has(`own|${hook.text}`)) continue;
      seenText.add(`own|${hook.text}`);
      out.push(hook);
      continue;
    }
    // A PARTY IS A FACT (PEOPLE-3 HOOKS): a person hook is the hook OF that person, so two
    // representatives whose pools ran dry onto the same authored line are two hooks, each the
    // card's one (the owner's "one plot hook per NPC"); every other hook folds as it always did.
    const person = hook.class === 'person' ? (hook.parties || []).find((p) => p.kind === 'person') : undefined;
    const by = person && person.kind === 'person' ? `person:${person.id}|` : '';
    const textKey = normHookText(hook.text) && `${by}${normHookText(hook.text)}`;
    const familyKey = `${by}${hookFamilyId(hook.text)}`;
    if (!textKey) continue;
    if (seenText.has(textKey) || seenFamily.has(familyKey)) continue;
    seenText.add(textKey);
    seenFamily.add(familyKey);
    out.push(hook);
  }
  return out;
}

// ── THE TRUTH GATE: A HOOK CHECKS THE PLACE BEFORE IT SPEAKS ─────────────────
// (the chair's rulings 1, 2 and 4, 2026-11-03; docs/GENERATION_ROOT_CAUSES_2026-11-02.md
// traces 1, 4 and 8.) Measured on this lane's 120-settlement corpus BEFORE the gate: 36 of
// 120 settlements read "The settlement is starving. Villagers are turning to banditry…"
// while the engine's own food analysis called them Import-Dependent with 1.9 months of
// grain in store; 5 of 5 "N days of reserves" hooks printed the harvest share × 30 rather
// than the store; 4 named soldiers where no force existed; 21 called the residents of a
// town, city or metropolis "villagers"; 4 of 60 small places read "the town's leaders".
//
// ⚠ THIS IS THE DISPLAY'S DOOR, NOT THE WRITER'S CURE, AND THE DIFFERENCE IS RECORDED.
// The sentences are stored on the RECORD by writers this lane does not own —
// `src/generators/economy/foodBalance.js :: deriveSupplyRiskAnalysis` (the food crisis and
// the reserves figure), `src/generators/power/conflicts.js :: buildConflictPlotHooks` (the
// two fixed conflict hooks), `src/data/historyData.js` (the "town's leaders" line) — so the
// collector, which is the ONE point every surface's hooks pass through, is where a false
// sentence can be refused today. `src/domain/coherence/hookTruthFindings.js ::
// hookTruthFindings` reports the record's own remaining debt so the cure at the writer is
// not quietly papered over by this gate.
//
// WHAT IT DOES, IN ORDER: reword what is merely mis-worded (the stored figure, the tier
// noun), then REFUSE what the record contradicts outright. A display layer may not invent
// the fact that would make a claim true, so a refused hook is dropped, not rewritten
// (HK-LAW-1 — drop or redraw, never rewrite).

/** @type {RegExp} */
// The two fixed conflict sentences `buildConflictPlotHooks` writes unconditionally: one
// naming nobody at all, one wearing the two faction names. Matched narrowly, by the shape
// the writer gives them, so a flag-conditioned conflict hook (which IS specific, and true)
// passes through untouched. SWITCH THIS to a drawn library at the writer when the engine
// side opens; the matcher is this lane's door, not a preference.
const FIXED_CONFLICT_HOOK = /^Evidence has surfaced suggesting a third party is deliberately escalating the tension between the two (?:factions|powers)\.$|^A letter has turned up showing that someone outside both (?:factions|powers) paid for the last clash between them\.$|^A neutral figure is being pressured by both .+ to take a side before .+\.$/;
/** Whether a quarrel's stored line is one of the two fixed ones, for which one drawn line is printed. @param {string} text */
export const isFixedConflictHook = (text) => FIXED_CONFLICT_HOOK.test(normalizePlotHook(text));

/**
 * @param {PlotHook[]} out
 * @param {Record<string, unknown>} hook
 */
function push(out, hook) {
  const text = hook.own ? String(hook.text).trim() : normalizePlotHook(hook.text);
  if (!text) return;
  out.push(/** @type {PlotHook} */ ({
    ...hook,
    text,
    category: hook.category || 'tension',
    class: plotHookClassOf(hook),
    parties: Array.isArray(hook.parties) ? hook.parties : [],
    priority: Number.isFinite(hook.priority) ? hook.priority : 5,
    accent: Boolean(hook.accent),
  }));
}

/**
 * Every collected hook, spoken as this place may speak it.
 *
 * A hook whose only fault is a word is REWORDED (the stored figure, the tier noun); a hook
 * the record contradicts is REFUSED. When the refusal takes the place's only food hook away
 * and the record still shows a real gap, one drawn food-gap line takes its slot, so a place
 * with a shortfall still hands the DM a food hook — the chair's ruling 1: a grain-price hook
 * for a moderate gap, nothing for a fed place.
 *
 * @param {PlotHook[]} collected
 * @param {import('../coherence/hookTruth.js').HookFacts} facts
 * @param {PlotHookSettlement} settlement
 * @returns {PlotHook[]}
 */
function speakHooks(collected, facts, settlement) {
  /** @type {PlotHook[]} */
  const out = [];
  let refusedFamine = false;
  let keptFoodHook = false;
  const roster = hookPartyRosterOf(settlement);
  for (const hook of collected) {
    if (hook.own) { out.push(hook); continue; } // QUILLS 1: the maker's own words, as written
    // THE PARTY ARM (PEOPLE-3 HOOKS): a hook about a person not on the roster, or a power that
    // does not exist, is refused before its words are read.
    if (hookPartyViolations(hook.parties, roster).length > 0) continue;
    const text = speakHookTruthfully(hook.text, facts);
    const violations = hookTruthViolations(text, facts);
    if (violations.length > 0) {
      if (violations.some((finding) => finding.code === 'famine_words_on_a_fed_place')) {
        refusedFamine = true;
      }
      continue;
    }
    if (hook.category === 'economics' && /\bgrain\b|\bfood\b|\bharvest\b/i.test(text)) {
      keptFoodHook = true;
    }
    out.push(text === hook.text ? hook : /** @type {PlotHook} */ ({ ...hook, text }));
  }
  if (refusedFamine && !keptFoodHook && facts.foodGap) {
    push(out, {
      text: foodGapHookLine({ name: settlement.name, id: /** @type {{ id?: unknown }} */ (settlement).id, band: facts.foodBand }, () => factsOf(settlement)),
      source: 'Economy',
      role: '',
      category: 'economics',
      parties: [{ kind: 'place' }],
      priority: 7,
    });
  }
  return out;
}

/**
 * @typedef {Object} PlotHookNpc
 * @property {PlotHookRaw[]} [plotHooks]
 * @property {string} [name]
 * @property {string} [role]
 * @property {string} [title]
 * @property {string} [factionAffiliation]
 * @property {Array<{ power?: unknown, rank?: unknown }>} [memberships]
 * @property {string} [influence]
 * @property {number} [power]
 * @property {string} [id]
 */
/**
 * @typedef {Object} PlotHookConflict
 * @property {PlotHookRaw[]} [plotHooks]
 * @property {string} [intensity]
 * @property {string[]} [parties]
 * @property {string} [issue]
 */
/**
 * @typedef {Object} PlotHookTension
 * @property {PlotHookRaw[]} [plotHooks]
 * @property {string} [type]
 * @property {string} [description]
 */
/**
 * @typedef {Object} PlotHookEvent
 * @property {PlotHookRaw[]} [plotHooks]
 * @property {string} [type]
 * @property {number} [yearsAgo]
 * @property {unknown} [name]
 * @property {boolean} [anchored]
 */
/**
 * @typedef {Object} PlotHookSettlement
 * @property {string} [name]
 * @property {PlotHookNpc[]} [npcs]
 * @property {PlotHookConflict[]} [conflicts]
 * @property {{ currentTensions?: PlotHookTension[], historicalEvents?: PlotHookEvent[], [key: string]: unknown }} [history]
 * @property {{ plotHooks?: PlotHookRaw[] }} [economicViability]
 * @property {{ safetyProfile?: { plotHooks?: PlotHookRaw[] } }} [economicState]
 * @property {unknown[]} [traditions]  THE TRADITIONS mirror (T-5) — outcome/relation hooks
 * @property {unknown} [stress]  the crisis container: one entry or a list, each carrying its `cast`
 */

/**
 * The crisis container as a list of entries (one entry, a list, or nothing).
 * @param {unknown} stress
 * @returns {Array<{ type?: unknown, label?: unknown, cast?: unknown }>}
 */
function crisisEntriesOf(stress) {
  const list = Array.isArray(stress) ? stress : stress && typeof stress === 'object' ? [stress] : [];
  return list.filter((e) => !!e && typeof e === 'object');
}

/**
 * The card's first power — the power it ranks best in, read from its memberships (PEOPLE-5A: the
 * shim's `factionAffiliation` is no longer read), ties by the powers' order — the order the shim
 * derived its field by, so the line is the same.
 * @param {PlotHookNpc} npc @param {PlotHookSettlement} settlement @returns {string | null}
 */
function firstPowerOf(npc, settlement) {
  return cardFirstPowerOf(npc, powerOrderOf(settlement));
}

/**
 * A crisis hook's parties: the cast hook's role holder (a person, or the power or house it names)
 * and that person's power; the lever hook's holder and the power that loses.
 * @param {{ bound?: unknown, link?: { kind: string, id: string, label: string } | null }} hook
 * @param {unknown} cast @param {PlotHookSettlement} settlement
 * @returns {Array<import('../coherence/hookTruth.js').HookParty>}
 */
function crisisPartiesOf(hook, cast, settlement) {
  /** @type {Array<import('../coherence/hookTruth.js').HookParty>} */
  const out = [];
  const npcs = settlement.npcs || [];
  const person = (/** @type {unknown} */ id) => {
    if (id === null || id === undefined || id === '') return;
    out.push({ kind: 'person', id: String(id) });
    const npc = npcs.find((n) => String(n?.id ?? n?.name) === String(id));
    const power = npc ? firstPowerOf(npc, settlement) : null;
    if (power) out.push({ kind: 'power', name: power });
  };
  if (hook.bound === 'lever') {
    const { lever, loser } = leverAndLoserOf(/** @type {never} */ (cast), settlement);
    if (lever?.holderId) out.push({ kind: 'person', id: String(lever.holderId) });
    if (loser?.factionId) out.push({ kind: 'power', name: String(loser.factionId) });
    return out;
  }
  const link = hook.link;
  if (!link) return out;
  if (link.kind === 'npc') person(link.id);
  else if (link.kind === 'faction') out.push({ kind: 'power', name: String(link.id) });
  else out.push({ kind: 'group', name: String(link.label || link.id) });
  return out;
}

/**
 * A current tension's parties: each camp it names, a POWER where the camp is one on the roster,
 * else the GROUP the camp names (the owner's "between powers, groups").
 * @param {PlotHookTension & { factions?: unknown }} tension @param {Set<string>} powerNames
 * @returns {Array<import('../coherence/hookTruth.js').HookParty>}
 */
function campPartiesOf(tension, powerNames) {
  const camps = Array.isArray(tension.factions) ? tension.factions.filter((c) => typeof c === 'string' && c.trim()) : [];
  return camps.map((name) => (powerNames.has(name) ? { kind: 'power', name } : { kind: 'group', name }));
}

/** A historical event's key: its name (the record writes no event id). @param {PlotHookEvent & { name?: unknown }} event */
function eventIdOf(event) {
  return typeof event.name === 'string' && event.name !== '' ? event.name : null;
}

/** The link kinds a hook card can carry. */
const CRISIS_LINK_KINDS = new Set(['npc', 'faction']);

/**
 * @param {PlotHookSettlement} [settlement]
 * @param {{ retention?: boolean, gate?: ((text: string, where: { kind: 'npc' } | { kind: 'event', type: unknown }) => string | null) | null, own?: ((at: HookPlace) => { words?: string, gone?: boolean } | null) | null }} [options]
 *   `gate`: SURVEY S-A-2's re-answer of a stored hook, injected by the caller (none: as handed). `retention: true` engages the HK-2
 *   theme-retention layer (src/domain/dossier/hookRetention.js). It is OFF by
 *   default and every existing caller leaves it off, so this function's output
 *   is byte-identical to its pre-HK-2 output — see the seam note at the tail.
 *   `own` (QUILLS 1): the maker's word on the line at a place, `{ words }` in its stead, `{ gone }` where it was taken out, null where
 *   it is the forged one; given, each hook also says where it stands (`at`). A maker's own line passes every gate as written.
 * @returns {PlotHook[]}
 */
export function collectPlotHooks(settlement = {}, options = {}) {
  /** @type {PlotHook[]} */
  const hooks = [];
  const facts = settlementHookFacts(settlement);
  const drawConflictHook = createConflictHookDraw(() => factsOf(settlement), foodHolderOf(settlement));
  const powerNames = hookPartyRosterOf(settlement).rosterPowerNames || new Set();
  const ownOf = typeof options.own === 'function' ? options.own : null;
  /** The maker's word on a line: the caller's, else the laid record's own (display/makersWords.js). @param {HookPlace} at @param {unknown} words */
  const mine = (at, words) => (ownOf ? ownOf(at) : isMakersWords(settlement, words) ? { words: String(words) } : null);
  /** One stored line, the maker's word on it first. @param {HookPlace} at @param {unknown} words @param {(words: unknown) => unknown} said @param {Record<string, unknown>} rest */
  const pushAt = (at, words, said, rest) => {
    const own = mine(at, words);
    if (own?.gone) return;
    push(hooks, { ...rest, text: own ? own.words : pricedText(said(words), settlement), ...(own ? { own } : {}), ...(ownOf ? { at } : {}) });
  };

  // ── THE CRISIS HOOKS, FIRST (the HOOKS-UNDER-STRESS lane, SOAK-1000 §3) ─────────────────
  // Each active crisis adds the hooks its cast derives (`src/domain/crisis/crisisHooks.js ::
  // crisisHooksOf`): one naming a line role's holder with the role's reason, one naming the lever
  // and the faction that loses. They are read off the cast HERE, never stored, and off the cast
  // the page shows (`effectiveCastOf`: the DM's word where the DM spoke). They are collected
  // ahead of every other source and marked `crisis`, and the sort below keeps them first, so the
  // place's own hooks are the floor of the count and not the whole. A calm place has no entry,
  // so nothing here runs for it.
  crisisEntriesOf(settlement.stress).forEach((entry) => {
    const kind = typeof entry.type === 'string' ? entry.type : '';
    const label = typeof entry.label === 'string' && entry.label ? entry.label : 'Crisis';
    const { cast } = effectiveCastOf(/** @type {never} */ (settlement), /** @type {never} */ (entry));
    crisisHooksOf(settlement, { type: kind, cast }, facts).forEach((hook) => {
      push(hooks, {
        text: hook.text,
        source: crisisNamePrinted(label),
        role: '',
        category: 'tension',
        priority: 10,
        accent: true,
        crisis: kind,
        links: hook.link && CRISIS_LINK_KINDS.has(hook.link.kind) ? [{ kind: hook.link.kind, label: hook.link.label, id: hook.link.id }] : [],
        parties: crisisPartiesOf(hook, cast, settlement),
      });
    });
  });

  // THE PERSON HOOKS (PEOPLE-3 HOOKS; the owner: "one plot hook per NPC rather than multiple"):
  // each card carries ONE, drawn at birth by its house's title (people/poolMap.js :: hookPoolFor);
  // its party is the person. `links` stays beside `parties` so the surfaces render until PEOPLE-5
  // reads `parties`.
  // SURVEY S-A-2: a hook stored at birth is re-answered on the FINAL record by the gate the CALLER injects
  // (`storedHookShown.js :: storedHookGate`, through `collectPlotHooksShown`); with none, the hooks print as handed (a
  // reader's page; the PDF worker and the Foundry module, handed a record already gated: `display/printRecord.js`).
  const gate = typeof options.gate === 'function' ? options.gate : null;
  const onFinal = (/** @type {unknown} */ text, /** @type {{ kind: 'npc' } | { kind: 'event', type: unknown }} */ where) => (gate && typeof text === 'string' ? gate(text, where) : text);
  (settlement.npcs || []).forEach((npc, index) => {
    (npc.plotHooks || []).forEach((hook, line) => pushAt({ kind: 'npc', index, line }, plotHookText(hook), (words) => (isChosen(npc, `plotHooks.${line}`) ? words : churchLineShown(onFinal(words, { kind: 'npc' }), /** @type {never} */ (settlement))), { // SOUTH ASIAN BUILD 1, U1: the culture's words
      source: npc.name || 'NPC',
      role: officeAsHeld(personShownOf(settlement, npc)) || npc.title || '', // 127-33: the office as printed (the one print door)
      sub: [
        firstPowerOf(npc, settlement),
        npc.influence === 'high' ? 'High influence' : npc.influence === 'moderate' ? 'Moderate influence' : null,
      ].filter(Boolean).join(' · '),
      category: 'npc',
      priority: npc.power || (npc.influence === 'high' ? 8 : 5),
      accent: npc.influence === 'high',
      links: [{ kind: 'npc', label: npc.name, id: npc.id || npc.name }],
      parties: [{ kind: 'person', id: npc.id || npc.name }],
    }));
  });

  (settlement.conflicts || []).forEach((conflict, index) => {
    const intensity = conflict.intensity || 'moderate';
    // ONE HOOK PER CONFLICT, CHOSEN (the chair's ruling 3). The two sentences
    // `buildConflictPlotHooks` writes for every conflict in the estate are replaced by one
    // line drawn from this issue's own library, naming both parties and the issue from the
    // record; the writer's FLAG-CONDITIONED hooks are specific already and ride through.
    const stored = (conflict.plotHooks || []).map((hook, line) => {
      const words = plotHookText(hook);
      return { line, words, text: normalizePlotHook(words), own: mine({ kind: 'quarrel', index, line }, words) };
    });
    const fixed = stored.filter((h) => FIXED_CONFLICT_HOOK.test(h.text));
    // the drawn line stands in the place of the first of the two; where the maker wrote in either place, theirs stands and none is drawn
    const draw = fixed.length ? [...drawConflictHook(conflict)] : []; // asked all the same, so no other quarrel's line moves
    const drawn = fixed.some((h) => h.own) ? [] : draw.map((text) => ({ ...fixed[0], text: String(text) }));
    const texts = [...drawn, ...stored.filter((h) => h.own || !fixed.includes(h))];
    texts.forEach((hook) => pushAt({ kind: 'quarrel', index, line: hook.line }, hook.words, () => riteLineShown(hook.text, settlement), {
      source: (conflict.parties || []).join(' against ') || 'Conflict',
      role: riteLineShown(conflict.issue || '', settlement),
      sub: `${intensity} tension`,
      category: 'faction',
      priority: intensity === 'high' ? 9 : intensity === 'low' ? 5 : 7,
      accent: intensity === 'high',
      links: (conflict.parties || []).filter(Boolean).map(party => ({ kind: 'faction', label: party, id: party })),
      // between the TWO POWERS (the owner's "between powers")
      parties: (conflict.parties || []).filter(Boolean).map((name) => ({ kind: 'power', name: String(name) })),
    }));
  });

  (settlement.history?.currentTensions || []).forEach((tension, index) => {
    // SW-6 CRISIS-SURFACES (B3): a type the table lacks is said in words, never its raw key ("corruption_scandal").
    const label = tensionNameOf(tension.type) || 'Tension';
    (tension.plotHooks || []).forEach((hook, line) => pushAt({ kind: 'tension', index, line }, plotHookText(hook), (words) => withStop(riteLineShown(String(placeLineShown(String(words ?? ''), /** @type {never} */ (settlement))), settlement)), {
      source: label,
      // Full description — tension prose runs ~95 chars and the role renders
      // small/muted; a hard slice left mid-word fragments ('…resist investi').
      role: typeof tension.description === 'string' ? tension.description : '',
      category: 'tension',
      // between its camps: a power where the camp is one, else the group the camp names
      parties: campPartiesOf(tension, powerNames),
      priority: 7,
    }));
  });

  // ⛔ NO RELATIONSHIP-TENSION CATEGORY (chair ruling X-2, 2026-10-30). A relationship's
  // `tension` is a FACT of the tie, not a hook: it renders on the Relationships tab beside
  // its tie, and the Plot Hooks collector no longer repeats it as a card.

  (settlement.economicViability?.plotHooks || []).forEach((hook, index) => {
    const h = /** @type {{ hook?: unknown, text?: unknown, category?: unknown, severity?: unknown }} */ (typeof hook === 'object' && hook ? hook : { hook });
    // a gap of food that is rounding has no hook (`facts/foodGap.js`)
    pushAt({ kind: 'outlook', index, line: 0 }, plotHookText(h), (words) => (speaksOfAFoodGap(words) && foodGapStands(settlement) === false ? '' : riteLineShown(words, settlement)), {
      source: placeHookName(h.category),
      role: '',
      sub: ['high', 'critical'].includes(/** @type {string} */ (h.severity)) ? `${h.severity} severity` : null,
      category: 'economics',
      // R-P6: a tension of the place (the food gap), no person
      parties: [{ kind: 'place' }],
      priority: h.severity === 'critical' ? 9 : h.severity === 'high' ? 8 : 7,
      accent: h.severity === 'critical' || h.severity === 'high',
    });
  });

  (settlement.economicState?.safetyProfile?.plotHooks || []).forEach((hook, index) => pushAt({ kind: 'defense', index, line: 0 }, plotHookText(hook), (words) => churchLineShown(words, /** @type {never} */ (settlement)), { // SOUTH ASIAN BUILD 1, U1: the culture's words
    source: 'Safety and crime',
    role: '',
    category: 'safety',
    // R-P6: a tension of the place (the crime), no person
    parties: [{ kind: 'place' }],
    priority: 8,
  }));

  const occupied = [settlement.stress].flat().some((x) => /** @type {{ type?: unknown } | null | undefined} */ (x)?.type === 'occupied');
  (settlement.history?.historicalEvents || []).forEach((event, index) => {
    const label = (typeof event.name === 'string' && event.name.trim()) || EVENT_KIND_NAMES[String(event.type)] || EVENT_KIND_NAMES.political;
    (event.plotHooks || []).forEach((hook, line) => pushAt({ kind: 'event', index, line }, plotHookText(hook), (words) => { const final = onFinal(words, { kind: 'event', type: event.type }); return withStop(/** @type {string} */ (typeof final === 'string' ? placeLineShown(eventHookBeside(final, event, { occupied }), /** @type {never} */ (settlement)) : final)); }, {
      source: label,
      role: event.yearsAgo ? `${event.yearsAgo}y ago` : '',
      sub: event.anchored ? 'Still affecting this settlement' : null,
      category: 'history',
      parties: [{ kind: 'history', eventId: eventIdOf(event) }],
      priority: event.anchored ? 7 : 5,
      accent: Boolean(event.anchored),
    }));
  });

  // THE TRADITIONS wave (T-5) — outcome/relation-conditioned hooks off the festival
  // register (settlement.traditions MIRROR). A failed/cancelled/triumphant festival, a
  // rite suppressed under an overlord / just liberated / carried in by settlers each raise
  // a seeded hook. Absent mirror (dark / draft) ⇒ nothing added, byte-identical.
  (settlement.traditions || []).forEach((rec) => {
    const hook = traditionHook(/** @type {Parameters<typeof traditionHook>[0]} */ (rec), { town: settlement.name, facts: () => factsOf(settlement) });
    if (!hook) return;
    push(hooks, {
      text: hook.text,
      source: hook.source || 'Traditions', // the tradition's own name (row 508)
      tradition: true, // the page's heading is found by this mark; they ride the existing 'tension' category
      role: hook.source, // the tradition's name
      category: 'tension',
      parties: [{ kind: 'group', name: String(hook.source || 'the rite\'s keepers') }],
      priority: hook.priority,
      accent: hook.priority >= 8,
    });
  });

  // THE TRUTH GATE runs before the sort, so a reworded sentence is the one the dedupe
  // folds on and a refused one never competes for a slot.
  const spoken = speakHooks(hooks, facts, settlement);

  // Sort by priority (then category, for a stable tiebreak), THEN dedupe so the
  // kept instance of any repeated hook is always the highest-priority one. A crisis hook
  // leads every other (the first key); between two hooks that are not crisis hooks the first
  // key is 0, so a calm place's order is the order it always had.
  const sorted = spoken.sort((a, b) => (Number(Boolean(b.crisis)) - Number(Boolean(a.crisis)))
    || b.priority - a.priority || compareCodepoint(a.category, b.category));
  const deduped = dedupeHooks(sorted);

  // ── HK-2 SEAM (dark by default) ────────────────────────────────────────────
  // Layer 3 — theme retention — runs only when a caller asks for it. It is off
  // by default and no caller in the tree turns it on yet, so the line above is
  // still this function's answer and every consumer (the three tabs, the PDF
  // view model, the briefs, the quick guide, tonight-at-the-table) is
  // byte-unmoved. The measurement behind that caution is in the HK-2 report:
  // at the §5 K defaults this layer drops 15% of a hamlet's hooks and 40% of a
  // metropolis's, because K caps typed survivors at K × |HOOK_THEMES| rather
  // than at a share of the settlement. Lighting it is an owner-signed K away,
  // not a rewrite — everything below is built, tested, and waiting.
  if (!options.retention) return deduped;
  return /** @type {PlotHook[]} */ (retainHooks(deduped, {
    themeOf: (hook) => themeOfText(hook.text),
    editedTextKeys: editedHookTextKeys(/** @type {import('../userEdits.js').EditableEntity} */ (settlement)),
    // HK-LAW-4's set is EMPTY here, and deliberately so: no hook in this estate
    // anchors an escalation clock. deriveEscalationClocks derives every clock
    // from supply-chain state and faction profiles — it never references a hook
    // — so there is no join to read, and inventing one by keyword-matching hook
    // prose to clock stages is exactly the fuzzy classification HK-LAW-3 bans.
    // Reported, not papered over; retainHooks honours the set the day one exists.
    scaleBand: /** @type {{ tier?: unknown }} */ (settlement).tier,
  }));
}

/**
 * @param {PlotHook[]} [hooks]
 * @returns {Record<string, number>}
 */
export function countPlotHookCategories(hooks = []) {
  return hooks.reduce((/** @type {Record<string, number>} */ acc, hook) => {
    acc[hook.category] = (acc[hook.category] || 0) + 1;
    return acc;
  }, {});
}
import { officeAsHeld } from '../../data/officeHolderForms.js'; // CULTURE-TRUE 127 (127-33): the one print door of a person's office; at the end of the file, so no cited line moves
import { personShownOf } from '../../domain/seat/rulerTitleShown.js'; // R90: the ruler by the official title, never by the trade
import { isChosen } from '../people/chosenLines.js'; import { isMakersWords } from '../display/makersWords.js'; // QUILLS 1: a maker's own hook, as written
import { riteLineShown } from '../display/riteOfTheDead.js'; // a quarrel over a grave, where the dead are burned; at the end of the file, so no cited line moves

/** The power a famine raised that holds what is left of the food, by the name it was born with; '' where none stands openly. @param {PlotHookSettlement} settlement @returns {string} */
function foodHolderOf(settlement) {
  const powers = /** @type {{ powerStructure?: { factions?: unknown } | null }} */ (settlement).powerStructure?.factions;
  const row = (Array.isArray(powers) ? powers : []).find((f) => f && f.hidden !== true && RAISED_VOICES.famine.powers.includes(String(bornNameOf(String(f.faction ?? f.name ?? '')))));
  return row ? String(row.faction ?? row.name) : '';
}
import { RAISED_VOICES } from '../crisis/crisisCast.js'; import { bornNameOf } from '../../data/basePowerNames.js'; // R1 CRISIS, class 12
import { pricedText } from '../display/priceLines.js'; // a hook of a settlement saved before is said on the prices it holds, as a new one is
import { speaksOfAFoodGap } from '../display/wantingLines.js';
import { foodGapStands } from '../facts/foodGap.js';
