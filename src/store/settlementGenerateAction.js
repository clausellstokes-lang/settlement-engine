/**
 * settlementGenerateAction.js — THE GENERATION LANE, lifted out of the slice.
 *
 * The store keeps the action KEY (`generateSettlement`) on its literal and
 * delegates the body here through a dynamic import, the established idiom
 * (`queueEdit: (kind, payload) => queuePendingEditAction(set, get, kind, payload)`), so the
 * operation-registry walker still sees the action and the eager first-paint
 * closure no longer carries the lane.
 *
 * ⭐ WHAT MOVED AND WHAT DID NOT. The five phases of the old action are here
 * verbatim except for ONE seam: phase B, the work itself, now goes through
 * `runGeneration` so it can run in a Web Worker. The pre-flight gates, the
 * post-steps, the commit and the analytics are unchanged code in a new home.
 *
 * ⭐ THE CONTRACT THE CALLERS SEE IS UNCHANGED.
 * `generateSettlement(seedOverride?) -> Promise<settlement|null>` was already
 * async and every caller already awaits it. The one observable difference is
 * that resolution now takes a macrotask rather than a microtask; no caller
 * reads store state synchronously in the same tick after the call.
 *
 * ⚠ THE HISTORY LIST COMES OFF THE RESULT PACKET, NOT OFF THE RELAYED STEPS.
 * A transport failure after step 7 of 14 makes the in-thread run emit all 14
 * again. A body that pushed one row per relayed step would commit 21 rows, the
 * reveal would replay 21 steps, and store state would then differ by transport
 * OUTCOME — a fork by the law's own definition. So relayed steps only stamp
 * receipt TIMES; the authoritative list is the one the core returns.
 *
 * ⭐ THE LANE HAS A SECOND LANDING PLACE, AND ONLY ONE PATH TO IT (EM-F2, design §2.8).
 * `options.promote` names a phantom SAVE ROW: the forge then takes the phantom's own
 * seed, traits and name, and the finished world REPLACES that row's minimal record in
 * place, on the same primary key, carrying whatever the estate had written onto it. There
 * is no promotion action beside this one — the generation lane is where a world is made,
 * so it is also where a phantom becomes one, and a second writer could disagree with it.
 *
 * ⚠ DECLARED TELEMETRY SHIFT (owner row WK-8): `duration_ms` is main's
 * wall-clock around the whole await, so it now includes the transport and, on
 * the first generation of a session, the lazy fetch of the generation core.
 * Starting the clock after the core resolved would time the two paths
 * differently, which is the fork this design exists to prevent.
 */

import { createPRNG, generateSeed } from '../kernel/prng.js'; import { forgeReason, choicesForged } from '../lib/usageReasons.js'; import { endedAction, tookTime } from '../lib/usage.js';
import { deriveSystemState } from '../domain/state/deriveSystemState.js'; import { CRISIS_KINDS, crisisOf } from '../domain/facts/crisisKind.js';
import { reconcileSettlementChange } from '../domain/settlementReconciliation.js';
import { anonAtCap, incrementAnonFull, incrementAnonReroll } from '../lib/anonGenCounter.js';
import { REFUSAL_REASONS, refusalOf } from '../lib/refusalReasons.js';
import { engineRefusalOf, engineSessionSuperseded } from '../lib/engineRefusal.js';
import { GENERATION_INTENT_SAMPLE_FORK, forkPrioritiesRolled, intentOf } from '../lib/generationIntent.js';
import { isChunkLoadError } from '../lib/staleDeploy.js';
import { DEFAULT_CONFIG } from './configSlice.js';
import { userContentTunableIntentForPatch } from '../domain/content/userContentTunableIntent.js';
import { anonDraftExpired } from './persistMerge.js';

/**
 * The DISPLAY label for a size token, and the ceiling label for an account tier.
 * Both frozen maps are keyed by literal unions, so a plain `string` index is a type
 * error at the call site; narrowing once here keeps the refusal sites readable and
 * keeps a raw tier token off the page when a map has no row.
 * @param {string|undefined} token
 */
const sizeLabelOf = (token) => (token
  ? (/** @type {Record<string, string>} */ (SIZE_LABEL)[token] || token) : '');
/** The size's name as it stands inside a sentence, in small letters (row 1034). @param {string|undefined} token */
const sizeInSentence = (token) => sizeLabelOf(token).toLowerCase();
/** @param {string|undefined} tier */
const ceilingLabelOf = (tier) => (tier
  ? (/** @type {Record<string, { maxSizeLabel: string }>} */ (TIER_FACTS)[tier]?.maxSizeLabel || '') : '');
/**
 * Was the refusal the FLOOR rather than the ceiling? Asked only of a size the gate has
 * already refused. The slice owns the rank table and answers; a store that predates the
 * selector (or a hand-built one in a test) answers `false`, which is exactly the
 * behaviour this gate had before the floor had its own sentence.
 * @param {any} st the store state the gate is reading
 * @param {string|undefined} token
 */
const belowFloor = (st, token) => typeof st?.isTierBelowFloor === 'function'
  && st.isTierBelowFloor(token) === true;
/**
 * ⛔ THE RUNGS A 'random' FORGE MAY ACTUALLY HAND THIS ACCOUNT.
 *
 * The generator's ladder starts at `thorp`; an anonymous visitor's gate starts at
 * `hamlet`. So one roll in six was resolved, populated, staffed, narrated — and then
 * DISCARDED by the post-resolution re-gate below, which answered a reader who had asked
 * for nothing in particular with a refusal about a size they never picked.
 *
 * `null` when the account reaches the whole ladder, and `null` when the range admits
 * NOTHING (a gate that refuses every size is a gate misconfiguration, not a pool): in
 * both cases the sentinel reaches the pipeline untouched and the generator's own roll
 * runs exactly as it always has.
 *
 * @param {any} st the store state the gate is reading
 * @returns {string[]|null}
 */
const allowedTierPoolOf = (st) => {
  if (typeof st?.isTierAllowed !== 'function') return null;
  const pool = TIER_ORDER.filter((rung) => st.isTierAllowed(rung) === true);
  return pool.length > 0 && pool.length < TIER_ORDER.length ? pool : null;
};
import { accountHolderPhrase, ANON_SIZES, SIZE_LABEL, TIER_FACTS } from '../config/tierFacts.js';
// THE LADDER the generator's 'random' rolls over, read here so the pool this lane sends
// is cut from the same array `resolveConfig` picks from rather than from a parallel list.
// No new first-paint cost: components/HomeHero.jsx already holds this leaf eagerly.
import { TIER_ORDER } from '../data/constants.js';
import { flag } from '../lib/flags.js';
import { runGeneration } from '../lib/generationClient.js';
import { loadGenerationCore } from '../lib/localEngine.js';
import {
  GENERATION_PROTOCOL_VERSION,
  GENERATION_REQUEST_KIND,
} from '../lib/generationProtocol.js';
import { curatedForgeContentState, loadSettlementContentRuntimeOptions } from './settlementContentRuntime.js';
import { customContentMayDraw } from '../lib/customContentDraw.js';
import {
  carryLockedSections, remapLocksAfterGenerate,
} from './settlementSliceHelpers.js';
// ⛔ THE CREATE BOUNDARY IS IMPORTED DIRECTLY, NOT THROUGH THE HELPERS LEAF, AND
// THAT EDGE IS A FIRST-PAINT MEASUREMENT. `settlementSliceHelpers.js` is EAGER;
// while it re-exported `birthConfig` the boundary module sat in src/main.jsx's
// static closure even though its only two callers — this lane and the realm
// composer — are both lazy. This lane is reached solely through
// settlementSlice.js's dynamic import, so importing the boundary here keeps it
// on the lazy side with its callers (MEASURED, lane L-MAT: closure 239 -> 238).
import { birthConfig, loadGenerationLawPayloads } from '../domain/density/densityCreateBoundary.js';
import { activateFaithIfEntitled, resetSettlementIdentity, retiringDraftOf } from './settlementLifecycleHelpers.js';
// ⛔ THE DISCRIMINANT IS READ WHERE IT IS SPELLED, AND NOWHERE ELSE. EM-F1 put the
// phantom's `kind` in ONE place so the shelf's hiding, the registry's badge and the
// apply-time policy can never disagree; a promotion that re-typed the word here would be
// the second spelling that makes them drift. The leaf imports nothing at run time, so
// this lane — itself reached only through settlementSlice.js's dynamic import — gains one
// zero-dependency module and no transitive closure with it.
// ⚠ AND IT AGES A LANDED ROSTER, DECLARED RATHER THAN QUIETLY ABSORBED:
// tests/domain/phantoms.test.js A12 pins the leaf's importers EXACT at one row (the
// library shelf). This is the second, and the row that arm is owed is
// 'src/store/settlementGenerateAction.js imports src/domain/edit/phantoms.js'.
import { PHANTOM_RECORD_KEYS, isPhantomSave } from '../domain/edit/phantoms.js';
import { loadSettlementDoor } from '../lib/settlementDoor.js';

/**
 * THE ONE SIZE A SIGNED-OUT VISITOR FORGES (the owner, 2026-10-30): a Town, the top of the
 * anonymous set in config/tierFacts.js. components/HomeHero.jsx and
 * components/ConfigurationPanel.jsx show the same derivation; tests/ui/anonPreGenLocked
 * drives all three.
 */
const ANON_FORGE_SIZE = ANON_SIZES[ANON_SIZES.length - 1];

/**
 * WHETHER THIS FORGE ROLLS ITS FIVE PRIORITIES (the owner, 2026-12-21: Balanced is the default the form shows). Random
 * chosen by hand rolls on every road and a hand-set archetype or slider never does. With nothing pressed, the road says:
 * the form shows Balanced, so its forge (and the made town's forge again behind it) keeps the stored values; a road that
 * shows no archetype names no `form` and rolls, as every forge with nothing pressed did before.
 * @param {any} state @param {{ form?: boolean }} [options] @returns {boolean}
 */
const prioritiesRolled = (state, options) => state.randomSliderMode === true
  || (state.randomSliderMode == null && options?.form !== true);

/** Request correlation. A counter, never a clock and never a random draw. */
let _requestSeq = 0;

/**
 * THE WRITTEN HISTORY OF A PHANTOM IS WHAT THE MINT DID NOT WRITE AND THE FORGE CANNOT
 * ANSWER (design §2.8, "traits and written history carry over"; §13, "promotion does not
 * rewrite the past").
 *
 * ⛔ IT IS DERIVED, NEVER LISTED. A hand-typed carry list would age the first time the
 * estate records a new fact against a counterparty, and it is precisely the facts nobody
 * thought of that a DM would lose. So the rule is read off the two shapes themselves:
 *   (a) a key of `PHANTOM_RECORD_KEYS` IS the minimal record, and a promotion replaces it
 *       FULLY — the discriminant, the trait bag and the dm-namespaced id all go, which is
 *       what makes the promoted row stop reading as a phantom anywhere;
 *   (b) a key the FORGE writes is the seed's own world, and it always wins. THE PROMISE
 *       says a seed is a starting world forever, so a carried value may never overwrite
 *       one the pipeline produced — that is what keeps the promoted record at parity with
 *       a settlement forged from the same seed;
 *   (c) everything left was WRITTEN ONTO the phantom after the mint — the neighbour
 *       back-link's reciprocal edge, the decree registry's rows, whatever the estate
 *       records against a counterparty next — and it carries.
 *
 * ⭐ THE SAVE PATH'S OWN STAMPS FALL OUT OF (b) FOR FREE, MEASURED RATHER THAN DENIED. A
 * read stamps seven canonical containers onto every blob it sees (activeConditions,
 * aiOverlays, generatorVersion, schemaVersion, simulationTrace, simulationVersion,
 * userCanon) and a forged settlement carries all seven of its own, so not one of them can
 * reach the promoted record. A denylist would have had to name them, and would have aged.
 *
 * @param {Record<string, unknown>} record the phantom save's blob, as the library holds it
 * @param {Record<string, unknown>} forged the settlement the pipeline has just produced
 * @returns {Record<string, unknown>} the keys folded over the forge; empty for an unwritten phantom
 */
function carriedHistoryOf(record, forged) {
  /** @type {Record<string, unknown>} */
  const carried = {};
  for (const key of Object.keys(record)) {
    if (PHANTOM_RECORD_KEYS.includes(key)) continue;
    if (Object.hasOwn(forged, key)) continue;
    carried[key] = record[key];
  }
  return carried;
}


/**
 * The in-thread half of the ONE code path. Imported lazily so the happy worker
 * path never fetches the engine chunk on the main thread at all — through the local
 * engine's one seam (`lib/localEngine.js`), which a VITE_ENGINE_REMOTE build leaves out.
 * @param {any} request
 * @param {(step: any) => void} [onStep]
 */
async function inThreadGeneration(request, onStep) {
  const core = await loadGenerationCore();
  return core.runGenerationRequest(request, (event) => onStep?.(event.step));
}

/**
 * The generate action's body.
 *
 * @param {(fn: (draft: any) => void) => void} set
 * @param {() => any} get
 * @param {string} [seedOverride]
 * @param {{ intent?: string, at?: string, promote?: string|number, forkPriorities?: string, config?: Record<string, any>, form?: boolean, formName?: import('../lib/formName.js').FormName }} [options] `promote`
 *   names a SAVED ROW this forge lands on instead of a fresh draft — the phantom
 *   promotion of design §2.8, resolved and gated below. `intent` names WHO is asking
 *   (lib/generationIntent.js); only the anonymous daily cap reads it, and only to
 *   exempt a curated sample fork. `at` names WHERE they clicked (REFUSAL_SURFACES in
 *   lib/refusalReasons.js): it changes nothing about the generation and is stamped on
 *   any refusal this call records, so one page's two controls stop announcing one
 *   refusal twice. Omitting it leaves the record unkeyed and said by every surface,
 *   which is the behaviour every caller had before the field existed. `forkPriorities`
 *   is read only under the sample fork's intent: `FORK_PRIORITIES_ROLLED` says the fork's
 *   frozen birth rolled its priorities, so they are rolled again (lib/generationIntent.js).
 *   `config`, read only under the same intent, is the curated settlement's own facts: that
 *   one forge starts from an empty form with them and reads nothing the reader chose.
 *   `form` says the press came from the form that shows the archetypes (`prioritiesRolled` below), and
 *   `formName` is the name that form drew, taken where the config holds none the maker typed.
 * @returns {Promise<any>} the activated settlement, or null when a gate refused
 */
export async function generateSettlementAction(set, get, seedOverride, options) {
  // A refusal from a PREVIOUS attempt must not outlive this one: the reader clicked
  // again, and whatever they read before is now either cured or about to be re-raised.
  set(state => { state.lastRefusal = null; });
  // ⛔ A LONG-OPEN TAB AGREES WITH A FRESH BOOT (chair ruling, 2026-10-30). An unsaved
  // anonymous draft past its 24 hours is gone after a reload (persistMerge.js), so it is
  // dropped here too before anything reads it: this forge is then a FIRST forge, not a
  // reroll of a world the device no longer holds. Only a draft BORN anonymous with nobody
  // signed in is asked; a signed-in keeper's world of any age is left exactly as it is.
  // It leaves through `clearSettlement`, the chokepoint, so the device slot retires with it.
  {
    const before = get();
    if (before.draftOrigin === 'anon' && before.auth?.user == null && before.settlement
      && anonDraftExpired(before.generatedAt, Date.now())) {
      before.clearSettlement?.();
    }
  }
  // ⛔ SAMPLE FORKS ARE EXEMPT FROM THE ANONYMOUS DAILY CAP (owner ruling, ODQ
  // §934.24(b)) — and from nothing else. `intentOf` fails CLOSED: anything it does not
  // recognise reads as an ordinary generation, so the exemption must be asked for by
  // its exact name and an older or mistyped caller is still capped.
  const isSampleFork = intentOf(options) === GENERATION_INTENT_SAMPLE_FORK;
  // ⛔ WHERE THE READER CLICKED TRAVELS WITH THE REASON (REVIEW-P F12). `lastRefusal`
  // is ONE record and every surface renders it, so a page with two forging controls
  // announced one refusal twice — measured on /create, forking the Black Crag card.
  // A surface names itself here and renders only its own; an unkeyed call is left
  // exactly as it was, said by everyone, so nothing outside the keyed surfaces moves.
  // Compared, never rendered: it cannot reach a sentence, so no id can reach a reader.
  const at = typeof options?.at === 'string' ? options.at : null;
  // A CURATED FORGE'S FACTS ARE ITS ARGUMENT (MEND 2 (A), (B)). They used to be written into the
  // stored form, which is persisted: every later forge in that browser kept them, and the reader's
  // own bags, neighbour and content travelled into a forge that promised the exact settlement.
  const curated = isSampleFork && options?.config && typeof options.config === 'object' ? options.config : null;
  /** Every reason this lane records carries the click that earned it. */
  const refusedAt = (reason, vars = null) => refusalOf(reason, vars, at);
  const state = get();
  const {
    config: storedConfig,
    institutionToggles: storedInstitutionToggles,
    categoryToggles: storedCategoryToggles,
    goodsToggles: storedGoodsToggles,
    servicesToggles: storedServicesToggles,
  } = curated ? {
    config: { ...DEFAULT_CONFIG, ...curated },
    institutionToggles: {},
    categoryToggles: {},
    goodsToggles: {},
    servicesToggles: {},
  } : state;
  // ⛔ AN ANONYMOUS GENERATION IS EVERYTHING ON RANDOM (the owner, §934.34: "only hamlet,
  // village, and town can be accessed without signing in and only with everything on
  // random"). Every dial rolls, and the size is a Town (see `baseConfig` below).
  //
  // ⭐ THE FORCING IS HERE, NOT IN THE WIZARD, AND THAT IS THE WHOLE POINT. `config` is
  // PERSISTED (store/persistProjection.js), so a disabled control is a courtesy and never
  // a gate: a stored config from a session that once had an account, a hand-edited
  // localStorage blob, or the Library's "Apply Saved Configuration" can all put a
  // customized config in front of an anonymous forge. That is the 2026-09-16 production
  // bug's exact shape — a value that survived one lifecycle path and ghosted another — so
  // the rule is enforced at the ONE point every full generation funnels through, and the
  // stored config is left untouched (a reader who signs in gets their dials back).
  //
  // "Everything on random" is not invented here: DEFAULT_CONFIG already IS that shape —
  // settType random, random_trade, random_culture, random_threat, every priority at 50,
  // resources and stresses rolling, no custom name and no constraint bags. So the
  // anonymous config is the defaults with a Town on top, which also means
  // this can never drift from what the wizard calls "random".
  //
  // ⛔ A CURATED SAMPLE FORK IS NOT THE READER'S CONFIGURATION, AND FORCING RANDOM ON IT
  // WOULD HAVE DESTROYED IT. `forkConfigFor(sample)` replays the PRODUCT'S own config for
  // one of the three curated worlds — the owner ruled the fork a curated seed, not a free
  // generation (§934.24(b)) — so rolling its dials would have handed an anonymous reader
  // a random town under a curated town's name. The exemption is asked for by the same
  // fail-closed intent the cap uses, so an ordinary generation cannot borrow it. (None of
  // the three samples is a thorpe — town, city, village — so §934.34's floor changes
  // nothing about them; the TIER gate still applies to a fork, which is why the city
  // sample already refuses for an anonymous reader.)
  // ⛔ AND IT FAILS CLOSED. The `typeof` guard exists because a hand-built store (a test's,
  // an older persisted shape) may not carry the selector — but its fallback was `true`,
  // which is a CAPABILITY GATE answering "yes" to a store that could not be asked. Every
  // real store carries it (store/authSlice.js), so the fallback is never taken in
  // production and closing it costs nothing there; what it buys is that the ONE point
  // §934.34 is enforced at cannot be opened by an absence. The exemption above still
  // wins, because a curated sample fork is not the reader's configuration at all.
  const canCustomize = isSampleFork || (typeof state.canCustomizePreGeneration === 'function'
    ? state.canCustomizePreGeneration() === true
    : false);
  // ⭐ THE PROMOTION TARGET, RESOLVED ONCE AND FAIL-CLOSED (design §2.8; the charter's
  // EM-F2 row). `promote` names a SAVE ROW this forge lands on: the phantom the DM has
  // been playing with becomes the real settlement its own seed names, IN PLACE, on the
  // row every back-link already points at.
  //
  // ⛔ THE COSTLY ERROR IS THE OTHER ONE, so the resolve fails toward NOT WRITING. A row
  // that is absent, or whose blob is not a phantom record, is never promoted — forging a
  // world over a real settlement's blob would destroy a town a reader owns, and no
  // caller's slip may reach that. An unresolved promotion leaves the library untouched
  // and this call forges an ordinary draft, exactly as it does today.
  //
  // ⛔ AND IT ASKS THE CAPABILITY THE DIALS ALREADY ASKED. The trait overlay below AIMS a
  // forge, which is pre-generation customization by another door (§934.34); a reader who
  // may not customize may not promote, and the answer is the one `canCustomize` gave
  // rather than a second, differently-failing reading of the gate.
  const promoteId = canCustomize && options?.promote != null ? String(options.promote) : null;
  const promoting = promoteId
    ? (Array.isArray(state.savedSettlements) ? state.savedSettlements : [])
      .find(row => String(row?.id) === promoteId && isPhantomSave(row)) || null
    : null;
  const phantom = promoting ? promoting.settlement : null;
  // ⛔ AND THE SIZE IS A TOWN (the owner, 2026-10-30: "if you don't sign in the only
  // option, you have is a town"). Not the stored size, whatever it reads: a stale or
  // hand-edited config cannot forge a hamlet, a city or a typed population for a signed-out
  // visitor, because the clamp sits HERE, at the point every free-form forge funnels
  // through, and not in the pickers that merely stopped offering the choice. A curated
  // sample fork is exempt (chair ruling, 2026-10-30) through `isSampleFork` above, an
  // argument that dies with the call, never through the persisted `_forkedFromSample`.
  const baseConfig = canCustomize
    ? storedConfig
    : { ...DEFAULT_CONFIG, settType: ANON_FORGE_SIZE };
  // ⭐ A PROMOTION FORGES THE PHANTOM'S OWN FACTS, NOT THE READER'S DIALS (design §2.8:
  // "forging the phantom as a real settlement takes the phantom's seed, so traits and
  // written history carry over"). The three rolled traits ARE the generation's three
  // world dials — the tier, the culture, the terrain — and the DM's free name is the one
  // the pipeline writes its prose around, so what arrives is the settlement the registry
  // has been showing rather than a stranger wearing its name. The tier gate below then
  // judges the size actually being forged, because the overlay lands BEFORE it.
  const config = phantom
    ? {
      ...baseConfig,
      settType: phantom.traits.size,
      culture: phantom.traits.culture,
      terrainOverride: phantom.traits.terrain,
      customName: phantom.name,
    }
    : baseConfig;
  // The four constraint bags are the Deep-constraints grids — the same class of
  // pre-generation input as `config`, persisted beside it (store/toggleSlice.js's own
  // scope contract says so), and each one EMPTY means "force nothing, forbid nothing",
  // which is what random means for them. An anonymous forge therefore takes four empty
  // bags, not the reader's stored ones.
  const institutionToggles = canCustomize ? storedInstitutionToggles : {};
  const categoryToggles = canCustomize ? storedCategoryToggles : {};
  const goodsToggles = canCustomize ? storedGoodsToggles : {};
  const servicesToggles = canCustomize ? storedServicesToggles : {};
  // An IMPORTED NEIGHBOUR is a pre-generation input too — and it is already premium-only
  // (TIER_GATE.{tier}.neighbour is false for anon and free), so it is left exactly as it
  // was: a second gate here would be a second source for a rule that already has one.
  const neighbor = curated ? null : (state.importedNeighbour ? (await loadSettlementDoor()).foldSeat(state.importedNeighbour) : state.importedNeighbour);

  // Tier gate check
  const settType = config.settType;
  // ⛔ A CURATED FORK PASSES THE FLOOR, NEVER THE CEILING (chair ruling, 2026-10-30). The
  // anonymous range is Town alone, so the floor would refuse Cnocby, a curated village; a
  // fixed-seed showcase at or under the ceiling forges at its own tier, and Black Crag (a
  // city, over the ceiling) still meets the ceiling's refusal and its sign-in door. Asked
  // by the same fail-closed intent as the cap exemption, so a free-form forge cannot borrow it.
  const curatedUnderCeiling = isSampleFork && belowFloor(state, settType);
  if (settType && settType !== 'random' && settType !== 'custom' && !curatedUnderCeiling) {
    if (!state.isTierAllowed(settType)) {
      console.warn(`Tier "${settType}" not allowed for current user tier.`);
      // …and SAY so where the reader clicked. The sentence names the size asked for
      // and the ceiling this account reaches, both as display labels off the config
      // (never a raw tier token, never a hand-typed ceiling).
      //
      // ⛔ WHICH BOUND REFUSED DECIDES WHICH SENTENCE (§934.34). `isTierAllowed` is one
      // boolean over a RANGE, and raising the ceiling's reason for every refusal made the
      // product tell an anonymous visitor "A Thorpe is past what this account forges; it
      // reaches up to a Town" — the opposite of the truth, on the one rung the floor
      // exists for. The slice answers which bound it was; a floor refusal gets its own
      // reason and names the floor instead of a ceiling the reader never approached.
      //
      // ⛔ AND IT NAMES WHOSE FORGE IT IS TALKING ABOUT (REVIEW-P F13). The ceiling
      // sentence read "past what THIS ACCOUNT forges" for everybody, so an anonymous
      // visitor forking the Black Crag sample was told about an account they do not
      // have, one clause before being invited to make one. The tier is known HERE and
      // nowhere else the sentence passes through, so the phrase is measured here and
      // derived from the one home that holds both spellings.
      set(s => {
        s.lastRefusal = belowFloor(state, settType)
          ? refusedAt(REFUSAL_REASONS.TIER_TOO_SMALL, {
            size: sizeInSentence(settType),
            min: sizeLabelOf(state.minAllowedTier?.()),
          })
          : refusedAt(REFUSAL_REASONS.TIER, {
            size: sizeInSentence(settType),
            max: ceilingLabelOf(state.auth?.tier) || sizeLabelOf(state.maxAllowedTier?.()),
            holder: accountHolderPhrase(state.auth?.tier),
          });
      });
      endedAction('forge', 'refused', { reason: forgeReason(get().lastRefusal?.reason) }); return null;
    }
  }

  // ⛔ ONE ROLL IN SIX WAS BEING THROWN AWAY. Measured BEFORE the engine runs, because
  // that is the point: the post-resolution re-gate below discards a FINISHED settlement,
  // so the only cure that saves the work is one that decides the size before it.
  const allowedTiers = allowedTierPoolOf(state);

  // Anonymous daily generation cap (Tier 7.2). Every full-settlement
  // generation funnels through this action, so this is the single point
  // of enforcement. A *regeneration* (a settlement is already on screen)
  // now counts the same as a first generation — previously rerolls were
  // free, which let an anon mint unlimited towns past the 3/day cap.
  // Captured before the engine runs so we can both block at-cap and pick
  // the right bucket (reroll vs. full) after a successful run.
  const isAnon = state.auth?.tier === 'anon';
  const hadSettlement = !!state.settlement;
  // ⛔ THE SAMPLE FORK DOES NOT PASS THROUGH THIS GATE (ODQ §934.24(b)). It also never
  // reaches the two increments at the bottom, so the counter is not merely bypassed on
  // the way in — a fork leaves the day's allowance BYTE-IDENTICAL, which is the half
  // an exemption written only here would have got wrong.
  if (!isSampleFork && isAnon && anonAtCap()) {
    console.warn('[settlementSlice] anonymous daily generation cap reached.');
    set(s => { s.lastRefusal = refusedAt(REFUSAL_REASONS.DAILY_CAP); }); endedAction('forge', 'refused', { reason: 'daily_cap' });
    return null;
  }

  // LOCKS ENGINE Phase A — GEOGRAPHY is the one lock that is a generation INPUT
  // rather than a post-hoc carry: terrain and trade access are drawn early and
  // everything downstream is conditioned on them, so "keep the ground" can only
  // mean "roll the same ground again". Dormant (same config reference) when
  // geography is unlocked, so an unlocked generation is byte-identical to one
  // taken before locks existed. Under THE PROMISE this stays deterministic —
  // same seed + same config + same locks is the same world.
  // THE CREATE BOUNDARY (ODQ §822) — the `birthConfig` wrapper. This action is a
  // BIRTH on every call: it mints a brand-new town from the WIZARD FORM config,
  // so it can never re-stamp an existing world's law. Re-derivation of an
  // existing world goes through regenSection, which reads `settlement.config`
  // FIRST. ⚠ THIS USED TO END "Dormant today: birthConfig adds nothing while the
  // dial sits at the default", which stopped being true on 2026-09-08: the
  // living-content dial is lit, so every town this action mints carries
  // `_livingContentLawVersion: 2`. Nothing else about the world moves with it,
  // and a world already on disk is untouched because it never passes here again.
  //
  // ⛔ AND A SAVED WORLD'S CONFIG *CAN* REACH `state.config` — this comment used
  // to say otherwise ("never hydrated from a saved settlement"), and that was
  // false (§912, DEF-11). `hydrateFromSave` really does leave config alone, but
  // the Library's "Apply Saved Configuration & Regenerate" calls
  // `updateConfig(migrateConfig(settlement._config || config))` directly, and
  // `updateConfig` admits the underscore family by prefix. What makes a birth
  // from such a config safe is not an absence: it is the CLAMP inside
  // `birthConfig`, which destructures the living-content marker off before
  // spreading the mint, so a birth's law is the DIAL's law on every path.
  //
  // ⛔ A CONFIG-LEVEL `seed` IS DROPPED HERE (reported 2026-09-16 as "Generation
  // failed / The forge stalled before your settlement took shape"). A birth's seed
  // is this action's ARGUMENT (seedOverride, else generateSeed), never a config key:
  // the pipeline reads options.seed or a replayed config._seed, and since Lane PT2-1
  // (4dbef1d16, 2026-08-03) it THROWS on a config carrying `seed`, because a seed
  // there would be silently ignored. The two sample-fork surfaces (FoundingWorlds,
  // SettlementsPanel.forkSample) had stamped `seed` into the stored config since
  // 2026-07-21, and `config` is persisted (store/persistProjection.js), so a single
  // fork failed and then broke every later generation in that browser until its
  // storage was cleared. Dropping the key here, where the STORE config reaches the
  // pipeline, cures every stored state.config and any writer at once; the other
  // reader of saved configs, the campaign content-binding preview, drops it in
  // domain/content/contentSamplePreview.js; the fork writers no longer stamp it
  // (data/sampleSettlements.js forkConfigFor). `seed`
  // stays an ADMITTED key: pruning it would change saved-config loads, which
  // tests/generators/configPatchAllowlistWalker.test.js records as a product call.
  //
  // ⛔ A PROMOTION'S SEED IS THE PHANTOM'S OWN, NEVER THE ARGUMENT. The record carries the
  // seed precisely so this forge can reproduce the world it names (EM-F1's A1: "the seed
  // is carried so promotion can forge the same world from it"), and reading a caller's
  // `seedOverride` here would let one mistyped argument mint a DIFFERENT world onto the
  // row and still call it the same settlement.
  //
  // ⛔ AND A PHANTOM WITH NO SEED IS FORGED FROM A MINTED ONE (point 129, ruling 129-S9). A
  // phantom that came in from an account file, while there was such an import (until 2026-12-25), stands
  // without its seed, so no seed a file named reaches this forge; `String(undefined)` would have forged every such
  // phantom from one fixed literal, so the engine mints, and the caller's argument is still
  // never read for a promotion.
  const { seed: phantomSeed } = /** @type {{ seed?: unknown }} */ (phantom || {});
  const phantomHasSeed = (typeof phantomSeed === 'string' && phantomSeed !== '') || typeof phantomSeed === 'number';
  // One mint for both roads (the entropy census pins the call sites): a promotion offers its own
  // seed or nothing, an ordinary forge offers the caller's argument or nothing.
  // THE NAME ON THE PAGE (the owner, 2026-12-22): a name the form drew is the town's, letter for letter. Its seed is minted
  // for it (lib/formName.js :: seedFor), so a tradition left to chance rolls the one the name was drawn from.
  const drawnName = canCustomize && !phantom && !String(config.customName || '').trim() ? options?.formName : undefined;
  const offered = phantom ? (phantomHasSeed ? String(phantomSeed) : '')
    : seedOverride || drawnName?.seedFor({ ...config, ...(settType === 'random' && allowedTiers ? { settType: ANON_FORGE_SIZE } : {}),
      _randomizePriorities: prioritiesRolled(state, options) });
  const seed = offered || generateSeed();

  const birthInputs = { ...config, ...(drawnName ? { customName: drawnName.text } : {}) };
  delete birthInputs.seed;
  // ⛔ A STORED PATRON IS NOT GIVEN TO A NEW TOWN WHILE THE CUSTOM CONTENT PAGE IS CLOSED
  // (lib/customContentDraw.js). Every deity embed is custom content, and the stored config
  // can hold one (the Place in Region card's choice, or a saved world's config applied
  // through "Apply Saved Configuration"); the birth takes none, and the stored config is
  // left as it is.
  if (!customContentMayDraw()) {
    delete birthInputs.primaryDeityRef;
    delete birthInputs.primaryDeitySnapshot;
    delete birthInputs.cultDeitySnapshots;
  }
  // ⛔ A CAPPED ACCOUNT'S 'random' IS AIMED HERE, NOT IN THE GENERATOR (§934.34).
  //
  // The obvious cure was to thread the range into `resolveConfig` and let its own roll
  // draw from it. MEASURED, and REJECTED on the evidence: the generator would then read
  // a config key the GENERATION corpus never writes (the store writes it), which
  // tests/lint/observedShapeReaders.walker.test.js convicts as a reader with no writer
  // — `_allowedTiers on config — 3 read(s)`, a NEW identity, and clearing it needs an
  // explained-writer mint rather than a lane's edit. The roll is the generator's; the
  // RANGE is this gate's; so the size a capped account gets is decided on this side of
  // the boundary and the generator is left exactly as it was.
  //
  // DETERMINISTIC, and on its OWN stream. The draw is seeded from the generation's seed
  // under a distinct namespace, so the same seed always aims at the same rung and not
  // one draw of the world's own sequence is consumed. THE PROMISE holds: same seed,
  // same config, same world.
  //
  // The SENTINEL ITSELF IS NOT REWRITTEN in `settType` above — the post-resolution
  // re-gate still reads 'random' and stays armed as the backstop. Only what the pipeline
  // is handed changes, and only for an account whose range is narrower than the ladder.
  if (settType === 'random' && allowedTiers) {
    birthInputs.settType = createPRNG(`${seed}:size-gate`).pick(allowedTiers);
  }
  // (No geography-lock overlay since owner order 2026-09-17 retired the world locks: a
  // stored `geography: true` no longer re-rolls the previous town's ground.)
  const fullConfig = birthConfig({
    ...birthInputs,
    _institutionToggles: institutionToggles,
    _categoryToggles:    categoryToggles,
    _goodsToggles:       goodsToggles,
    _servicesToggles:    servicesToggles,
    // "Random" slider mode: resolveConfig rolls the priorities per
    // generation (fresh seed per regenerate) instead of silently using
    // flat 50s — and never writes the rolls back into the stored config.
    // ⛔ EXCEPT A SAMPLE FORK (FOUNDING-WORLDS, the chair's ruling N5b, under the owner's
    // word of 2026-11-10: "regeenrate mossgate, cnocby, and black crag vwith the updated
    // system"). A Founding World's card states its five priorities, and this flag, spread
    // after the config, threw them away on every fresh visitor's "Visit" (the store then
    // shipped randomSliderMode true). Scoped by the same fail-closed `isSampleFork` as the
    // allowance exemption and the curated tier floor; the visitor's mode is not written.
    // tests/store/sampleForkPriorities.test.js.
    // ⛔ N5b IS NARROWED BY NAME (the chair's ruling of 2026-12-14): it stands letter for letter
    // for every fork that states its priorities (the Founding Worlds, the Library's samples: they
    // pass nothing). A SAMPLE FORK ROLLS ONLY WHERE ITS CALLER SAYS ITS FROZEN BIRTH ROLLED
    // (`forkPrioritiesRolled`, an argument that fails closed): the exact replay of the landing's
    // fixture, born with its priorities rolled, so that it forges the town the page shows.
    // tests/ui/homeLanding.test.jsx.
    ...((isSampleFork ? forkPrioritiesRolled(options) : prioritiesRolled(state, options)) ? { _randomizePriorities: true } : {}),
    ...(neighbor ? { _importedNeighbor: neighbor } : {}),
  });

  // A curated forge reads its own config for the content switch and no content of the reader's.
  const contentRuntimeOptions = await loadSettlementContentRuntimeOptions(curated
    ? curatedForgeContentState(state, config, userContentTunableIntentForPatch(curated, {}))
    : state);
  // THE CREATE BOUNDARY'S OTHER HALF (see `loadGenerationLawPayloads`). The
  // config above has just been minted under this build's laws, and one of those
  // laws is obeyed by a module behind a lazy seam: a lit config reaching the
  // pipeline with that payload unloaded THROWS rather than degrading. Awaited
  // HERE, on the lane's own async edge, because the in-thread fallback shares
  // this module instance and is therefore armed by this call; the WORKER
  // transport evaluates its own copy of the graph and arms itself in
  // `generation.worker.js`. Idempotent and memoized on the seam's slot, so the
  // second generation onward pays nothing.
  await loadGenerationLawPayloads();

  const request = {
    kind: GENERATION_REQUEST_KIND,
    v: GENERATION_PROTOCOL_VERSION,
    op: 'settlement',
    requestId: `gen-${++_requestSeq}`,
    payload: {
      fullConfig,
      neighbour: neighbor ?? null,
      seed,
      // §14 P2 — only expose homebrew that passes its tier gate to this
      // settlement's tier. Fail-open for random/custom/unknown types, so it
      // can correctly gate but never silently drop eligible content.
      contentRuntime: contentRuntimeOptions,
      previousSettlement: state.settlement ?? null,
      locks: state.locks ?? null,
    },
  };

  // Receipt times for the reveal's rail, keyed by the step's INDEX so a
  // fallback's re-emitted run overwrites rather than appends. The clock is
  // stamped here on main because the worker may not read one.
  /** @type {number[]} */
  const stepReceiptTimes = [];
  let lastStepId = null;
  const onStep = (step) => {
    if (!step) return;
    lastStepId = step.id ?? lastStepId;
    stepReceiptTimes[step.index ?? stepReceiptTimes.length] = Date.now();
  };

  const genStart = (typeof performance !== 'undefined' ? performance.now() : Date.now());
  let bundle;
  try {
    ({ result: bundle } = await runGeneration(request, {
      flagOn: flag('generationWorker'),
      fallback: inThreadGeneration,
      onStep,
    }));
  } catch (genErr) {
    // Analytics — fire-and-forget GENERATION_FAILED, then re-throw so the
    // existing propagation behaviour is unchanged (additive only).
    import('../lib/analytics.js').then(({ track, EVENTS }) => {
      track(EVENTS.GENERATION_FAILED, {
        error_kind: 'exception',
        step_name: lastStepId ?? /** @type {any} */ (genErr)?.stepId ?? undefined,
      });
    }).catch(() => {});
    // The throw still PROPAGATES — that behaviour is unchanged, and callers that
    // already catch it keep catching it. What is added is the record, so a surface
    // that does NOT catch (three of them did not) still has something to render.
    //
    // ⚠ AND IT NAMES WHICH FAILURE. A tab that outlived a deploy fails on a chunk it
    // can no longer fetch, and "try once more" is FALSE advice there — only a reload
    // helps. `isChunkLoadError` is the same pure predicate lib/staleDeploy.js gives
    // HomeHero, so the two surfaces cannot disagree about what happened.
    //
    // ⚠ AND THE ENGINE SERVICE'S RETIRED VERSION IS ITS OWN SENTENCE (ENGINE-3 unit 3): the
    // remote transport rejects with the typed `engine_version_retired`
    // (lib/engineRemote.js :: ENGINE_VERSION_RETIRED_CODE, spelled here rather than imported so
    // the lane does not statically pull the remote leaf; tests/components/refusalNotice.test.jsx
    // raises it through that constant) when the server no longer serves the engine this page
    // pinned. As with a stale chunk, only a reload helps.
    // The service's limit (429) and its absence are their own sentences too (remote-path R3):
    // "try once more" is false advice for a limit. `engineRefusalOf` maps the named codes.
    // A request the service cannot make yet (a neighbour, homebrew, a campaign) names what was
    // asked for (FU-3): `engineRefusalOf` builds the record's `{what}` from the refusal's inputs.
    // A SESSION ANOTHER DEVICE HAS CLAIMED is the store's eviction to say (ENGINE-CURE 5, B1):
    // its banner says why, and the lane records nothing of its own (its words advise a retry).
    if (engineSessionSuperseded(genErr)) {
      get().evictSession?.(); endedAction('forge', 'stopped', { reason: 'session_moved' });
      throw genErr;
    }
    const engineSaid = engineRefusalOf(genErr);
    set(s => {
      s.lastRefusal = engineSaid
        ? refusedAt(engineSaid.reason, engineSaid.vars)
        : refusedAt(isChunkLoadError(genErr)
          ? REFUSAL_REASONS.STALE_BUILD
          : REFUSAL_REASONS.GENERATION_FAILED);
    });
    endedAction('forge', 'failed', { reason: forgeReason(get().lastRefusal?.reason) }); throw genErr;
  }
  const generationMs = Math.round((typeof performance !== 'undefined' ? performance.now() : Date.now()) - genStart);

  const { preservation: _preservation, resolvedConfig } = bundle;
  // GOVERNMENT ONE 3: a place forged under an earlier law comes in as a saved one does; one born under the grid is handed back as it is
  const withRoster = (await loadSettlementDoor()).foldSeat(bundle.settlement);
  const pipelineHistory = (bundle.pipelineHistory || []).map((row, index) => ({
    id: row.id,
    ts: stepReceiptTimes[index] ?? Date.now(),
    summary: row.summary,
  }));

  // Post-resolution tier RE-GATE (ported master fix): 'random'/'custom' pass
  // the pre-gate as sentinels, so the RESOLVED tier must be re-checked here —
  // otherwise an over-cap resolution commits a settlement the account tier
  // could never select directly. Generators/goldens untouched: this only
  // blocks the COMMIT of an over-cap result. The carry never rewrites `tier`,
  // so reading it off the carried settlement is the same read as before.
  //
  // ⛐ IT IS NO LONGER THE ROUTINE OUTCOME OF A 'random' FORGE, and that is the point of
  // the aim above: this branch used to fire on one anonymous roll in six, spending a whole
  // generation to produce a refusal. It stays as the fail-closed BACKSTOP for 'custom' (a
  // population the reader typed), for a range the gate could not supply, and for any
  // future path that reaches the pipeline around the aim.
  if ((settType === 'random' || settType === 'custom') && !get().isTierAllowed(withRoster?.tier)) {
    console.warn(`Resolved tier "${withRoster?.tier}" exceeds this account's cap — generation discarded.`);
    // A DIFFERENT sentence from the pre-flight refusal on purpose: the reader picked
    // nothing wrong here, the roll came out too big and the finished town was thrown
    // away. Telling them "you asked for too much" would be false.
    //
    // ⛔ AND THE ROLL CAN LAND UNDER THE FLOOR TOO, where "past what this account
    // forges" is false the other way round. Since a capped 'random' is aimed inside the
    // range before the engine runs, this branch should now be unreachable there — but it
    // is the LAST gate before a commit and it fails closed, so it states the right fact
    // rather than the convenient one: the pre-flight's fact, reached by another door.
    const rolled = get();
    set(s => {
      s.lastRefusal = belowFloor(rolled, withRoster?.tier)
        ? refusedAt(REFUSAL_REASONS.TIER_TOO_SMALL, {
          size: sizeInSentence(withRoster?.tier),
          min: sizeLabelOf(rolled.minAllowedTier?.()),
        })
        : refusedAt(REFUSAL_REASONS.RESOLVED_TIER, {
          size: sizeInSentence(withRoster?.tier),
          // The same measured phrase as the pre-flight above (F13): this is the other
          // door onto the same false sentence, and an anonymous 'random' roll is
          // exactly who arrives through it.
          holder: accountHolderPhrase(rolled.auth?.tier),
        });
    });
    endedAction('forge', 'refused', { reason: forgeReason(get().lastRefusal?.reason), ms: generationMs }); return null;
  }
  // Regeneration policy (domain/worldPulse/reconcile.js): world/party-
  // authored conditions survive a local regeneration — a reroll replaces
  // the town, not the campaign layer's crises. No-op on a first
  // generation (no prior settlement). EVENT-authored conditions are
  // deliberately NOT carried here: they ride config.eventConditions, so
  // they survive only when the generation input actually records them.
  // Identity guard: the carry is only for a reroll OF the on-screen
  // working draft. When a SAVED settlement is on screen (activeSaveId
  // set), this generation mints a brand-new town (activeSaveId resets
  // below; the save keeps its own settlement and crises) — carrying the
  // old save's world/party conditions onto the new identity would clone
  // the campaign layer onto an unrelated town.
  // LOCKS ENGINE — the POST-HOC half. Phase B (the locked CHARACTERS carried
  // bodily into the new town, each taking over a fresh slot and inheriting its
  // id) now runs INSIDE the generation core, because it lives in the pipeline
  // module and leaving it on main would make every first generate fetch the
  // engine chunk here. `_preservation` is the out-of-band report that lets the
  // lock map follow them; it crosses the boundary as plain data and never
  // enters the settlement blob. Phase A — history (the whole section the user froze)
  // is carried across, below. (The name carry was retired with the world locks by
  // owner order 2026-09-17.)
  // ⛔ Both halves are DORMANT since owner orders 2026-09-17 retired every lock
  // control: the honoured lock view reads nothing (domain/locksPreservation.js
  // normalizeLocks), so no character and no history is carried, and the map tail
  // only drops the stale `npcs` ids the new town cannot hold.
  // The carry ignores activeSaveId on purpose: a lock is the user's standing
  // instruction about what to keep, and Phase A's history carry has
  // always crossed that boundary. Only the campaign-layer condition carry
  // below is guarded, because those belong to a save, not to an intent.
  // ⛔ A PROMOTION TAKES THE GUARDED BRANCH FOR THE GUARD'S OWN REASON. The carry above is
  // for a reroll OF the on-screen draft; a promotion mints the world of ANOTHER identity —
  // the phantom's row — so cloning the on-screen town's world/party conditions onto it
  // would be the same defect the activeSaveId guard exists to prevent, reached through a
  // second door. (It is also what keeps the promoted record at parity with a fresh forge:
  // a carried crisis would be a fact the seed never produced.)
  const locked = carryLockedSections(state.locks, state.settlement, withRoster);
  // A curated forge is another identity too, so it takes the same branch.
  const reconciled = (state.activeSaveId || promoting || curated)
    ? locked
    : reconcileSettlementChange(locked, state.settlement, {
        source: 'regenerate', changeType: 'GENERATE_SETTLEMENT', changeLabel: locked?.name,
      });
  // W-F6 THE PREMIUM GATE — turn the key at generation-complete. A premium
  // account activates the seed's latent starting pantheon into live embeds
  // (day-one faith life); free/anon leave it latent + private. Idempotent,
  // rng-free, tier-gated — the golden (generator output) is untouched because
  // this fires in the STORE, after the pipeline.
  const withFaith = activateFaithIfEntitled(reconciled, get);
  // ⭐ THE PROMOTED RECORD IS THE FORGE PLUS THE PHANTOM'S WRITTEN HISTORY, AND IT IS ONE
  // OBJECT. The world installed on screen, the blob written onto the row, the payload
  // persisted and the value returned to the caller are the same reference, so no two of
  // them can ever disagree about what was promoted. On an ordinary generation it IS
  // `withFaith`, unchanged down to the reference.
  const promoted = phantom
    ? { ...withFaith, ...carriedHistoryOf(phantom, withFaith) }
    : withFaith;
  // Derive the SystemState immediately so the UI never sees a settlement
  // without its accompanying state snapshot. The domain function is
  // pure — no store, no React — and tolerant of partial inputs, so a
  // sparse settlement still produces a usable state.
  let systemState = null;
  try {
    systemState = deriveSystemState(promoted);
  } catch (e) {
    console.warn('[settlementSlice] deriveSystemState failed:', e);
  }
  const now = new Date().toISOString();
  set(state => {
      // state-lifecycle-3: a fresh generation is a new identity — clear ALL
      // session-only residue through the single chokepoint FIRST (pendingEditsQueue,
      // pendingSuccession, generationId, …), then set this
      // run's own lifecycle fields below. Without this, the prior settlement's
      // queued edits / successor prompt survived onto the new town.
      // The retiring identity is read HERE, before the swap below installs the new
      // world, so the device can retire a slot still holding the world this
      // generation replaces (store/persistProjection.js).
      resetSettlementIdentity(state, { retiring: retiringDraftOf(state) });
      // LOCKS ENGINE Phase B — rewrite the map to the world that now exists:
      // each locked NPC id becomes the id its subject inherited in the carry
      // above, an id nothing preserved is pruned, and every other key is kept
      // verbatim. Run inside the same set()
      // that folds the settlement in, so the map and the roster can never
      // disagree. See domain/locksPreservation.js for the identity split.
      remapLocksAfterGenerate(state, _preservation);
      state.settlement = promoted;
      // ⭐ THE RECORD IS REPLACED IN PLACE, ON THE ROW'S OWN PRIMARY KEY. Nothing is
      // inserted and nothing is deleted, so every edge that already points at this row —
      // the neighbour back-link's `relationshipTo`, a campaign's membership list — still
      // resolves, and the shelf simply stops hiding a row that is no longer a phantom.
      // The envelope's own columns already agree without a write: the name is the DM's,
      // the seed is the record's, and the tier is the trait this forge was aimed at. The
      // BLOB is therefore the one column a promotion writes.
      //
      // ⛔ AND THE ACTIVE SAVE FOLLOWS THE WORLD. A promotion is not a fresh draft: the
      // world on screen IS that saved row now, and leaving `activeSaveId` null would tell
      // the exit guard, the save affordances and the device's draft-retirement rule that
      // this world belongs to nobody.
      state.activeSaveId = promoting ? promoteId : null;
      if (promoting && Array.isArray(state.savedSettlements)) {
        const row = state.savedSettlements.find(entry => String(entry?.id) === promoteId);
        if (row) row.settlement = promoted;
      }
      state.lastSeed = seed;
      // ⭐ THE ORIGIN OF THE WORLD IN THE EDITOR (2026-09-18, ODQ §934.8). A birth is
      // the only moment the answer to "whose session made this?" is known for certain,
      // and the whole anonymous-draft persistence rule reads it
      // (store/persistProjection.js): the device keeps a world born anonymous while
      // nobody is signed in, and nothing else.
      //
      // ⛔ IT IS STORE-ROOT STATE AND IT IS NOT ON THE SETTLEMENT. An earlier cut
      // stamped it onto the world itself, which reads well and is wrong twice over: the
      // settlement is PERSISTED into saves and read by the observed-shape corpus, so a
      // session fact would ride into every row and every shape register — and the world
      // this action commits would no longer be byte-identical to the one the pipeline
      // produced. A root field says the same thing about the same instant and travels
      // nowhere it does not belong. `resetSettlementIdentity` nulls it on every swap,
      // so a door that installs a world without answering this question fails CLOSED.
      //
      // READ OFF THE DRAFT, not the snapshot at the top of this action: generation
      // awaits the engine, and a visitor who signs in while it runs has an account by
      // the time it commits — the world is theirs, and 'account' is the honest answer.
      state.draftOrigin = state.auth?.user ? 'account' : 'anon';
      // RETIRED-DARK (owner row WK-2): the full pipeline context is
      // function-bearing and cannot cross a worker boundary, so it is nulled on
      // BOTH transports rather than captured on one. Nulling it only off-thread
      // would make store state differ by transport, which is a fork. The field
      // itself is retained until the owner rules on removing the key; it has no
      // readers in src/ or tests/.
      state.lastCtx = null;
      state.systemState = systemState;
      // A freshly generated settlement carries NO AI overlay — clear the FULL
      // AI-identity slate, not just aiSettlement, so a prior settlement's
      // daily-life / verifier report / refund notice / stale-detection
      // fingerprints can't leak onto the new one (F17/F19 identity hygiene).
      state.aiSettlement = null;
      state.aiDailyLife = null;
      state.aiViolations = null;
      state.aiRefundNotice = null;
      state.aiDataVersion = null;
      state.aiSourceFingerprint = null;
      state.aiPartialFailure = null;
      state.showNarrative = false;
      // pendingPreview cleared by resetSettlementIdentity above.
      state.pipelineHistory = pipelineHistory;
      // P100 — arm the reveal overlay. PipelineReveal mounts when this
      // flips true, plays back through pipelineHistory, then calls
      // dismissPipelineReveal() to clear it. Gated by the flag at the
      // consumer site (GenerateWizard) so a flag-flip kills the
      // behavior without touching the slice.
      state.pipelineRevealActive = true;
      // Generation always returns the settlement to draft phase. Going to
      // canon is a deliberate user action (canonize()), not a side-effect
      // of regeneration — that would silently invalidate any campaign log.
      state.phase = 'draft';
      state.eventLog = [];
      state.generatedAt = now;
      state.editedAt = now;
      state.canonizedAt = null;
  });

  // ⛔ THE ROW IS PERSISTED, OR THE PROMOTION GHOSTS ON THE NEXT HYDRATION. The library
  // cache written above is SESSION state; the record the device (or the cloud) holds is
  // still the minimal one until this write lands, and the next `savesService.list()` →
  // `setSavedSettlements` would put the phantom straight back over the town the DM just
  // forged — a write that survives one lifecycle path and ghosts another.
  //
  // It goes through the estate's ONE save-update chokepoint, the durable outbox, so a
  // failed write is queued and retried rather than lost; `persistSaveUpdate` never throws
  // and `settlement` is a column the save path already carries (its `data`, and the
  // `neighbour_links` it derives from the carried edges), so no shape is widened here.
  // AWAITED, so a caller that reads the library back sees the promotion rather than a
  // race, and fetched AT THE SEAM — the idiom this lane already uses for its analytics —
  // so the generation chunk gains no static edge to the campaign machinery.
  if (promoting) {
    const { persistSaveUpdate } = await import('./campaignSliceShared.js');
    await persistSaveUpdate(promoteId, { settlement: promoted });
  }

  // Count this anonymous generation against the daily cap. A regeneration
  // (a settlement was already on screen) spends a reroll; the first
  // generation of the day spends the full allowance. Only on success.
  // ⛔ AND A SAMPLE FORK SPENDS NOTHING (ODQ §934.24(b)) — the write half of the
  // exemption. A fork that was let past the gate above but still incremented here
  // would burn the reader's real allowance for a curated seed, which is the exemption
  // failing on its second lifecycle path while passing on its first.
  if (!isSampleFork && isAnon && withRoster) {
    if (hadSettlement) incrementAnonReroll();
    else incrementAnonFull();
  }

  // Analytics — fire-and-forget, never affects the return. GENERATION_COMPLETED
  // carries the reduced (enum/count-only) fingerprint; fires alongside (not
  // replacing) the component-layer anonymous_generation_completed. When this
  // run replaced an on-screen draft it is also a re-roll, so REGENERATION_TRIGGERED
  // fires with regen_mode 'full' (this action does a fresh whole-pipeline roll).
  // ⚠ THE CONFIG READ IS THE ONE THE CORE RETURNED, never a reference this
  // thread still happens to hold: on the worker path the object the pipeline
  // saw lives in another thread, so reading `resolvedConfig` is what keeps the
  // two transports' telemetry identical instead of differing by accident.
  Promise.all([
    import('../lib/analytics.js'),
    import('../lib/structuralFingerprint.js'),
    import('../lib/regionalFingerprint.js'),
    import('../lib/constructionUsage.js'), import('../lib/forgedValues.js'),
  ]).then(async ([{ track, EVENTS }, fp, { extractNeighbourGenerated }, { configArchetype }, { withKnownValues, saidOfChoices }]) => {
    const { extractReducedFingerprint, computeFingerprintHash, computeConfigSignature, usedRandomSentinels, extractStressorGenesis, band5 } = fp;
    const reduced = withKnownValues(extractReducedFingerprint(reconciled) || {});
    const power = reconciled?.powerStructure || {};
    // The variance grouping key (config_signature) + an output identity hash
    // (content_hash) are async (SubtleCrypto); resolve them, but never let a
    // hashing hiccup drop the event.
    let config_signature; let content_hash;
    try { config_signature = await computeConfigSignature(resolvedConfig); } catch { /* omit */ }
    try { content_hash = await computeFingerprintHash(reduced); } catch { /* omit */ } const hooks = await import('../domain/dossier/plotHooks.js').then((m) => m.collectPlotHooks(reconciled).length).catch(() => undefined);
    // A2-deferral note (DESIGN_ANALYTICS_V2 §4 market floor): world_pulse_advanced +
    // world_canonized now stamp the campaign uuid as subject_id so the k=200-campaigns
    // floor can form cells. generation_completed is INTENTIONALLY left unstamped here:
    // this is the working-buffer generation (pre-save, pre-campaign) — no campaign uuid
    // exists in scope, and the settlement carries no persistent save uuid yet (the
    // generation-id spine below uses a pseudonymous, non-uuid id). "Stamp where
    // campaign-scoped" is thus a no-op at this emit; report_market_archetype_popularity's
    // campaign floor stays fail-closed until a campaign-scoped generation path exists.
    track(EVENTS.GENERATION_COMPLETED, {
      ...reduced,
      config_signature,
      content_hash,
      // §1.2 settlement-construction grouping: the priority-profile cluster the user
      // asked for, joined to the outcome fingerprint — the demand signal for what
      // players build (never ids/names; a coarse enum off the config sliders).
      config_archetype: configArchetype(resolvedConfig),
      used_random_sentinels: usedRandomSentinels(resolvedConfig),
      is_regeneration: hadSettlement,
      duration_ms: generationMs,
      conflict_count: Array.isArray(power.conflicts) ? power.conflicts.length : 0,
      relationship_count: Array.isArray(reconciled?.relationships) ? reconciled.relationships.length : 0,
      service_count: Array.isArray(reconciled?.services) ? reconciled.services.length : 0,
      hook_count: hooks,
      legitimacy_band: band5(power.publicLegitimacy?.score),
      defense_readiness: reconciled?.defenseProfile?.readiness?.label,
      neighbour_present: !!(neighbor || reconciled?.neighborRelationship),
      ...withKnownValues({ neighbour_relationship_type: reconciled?.neighborRelationship?.relationshipType || resolvedConfig?._neighbourRelType }),
      // A draw, not the switch: nothing is drawn while the custom content page is closed.
      custom_content_active: customContentMayDraw() && resolvedConfig?.useCustomContent !== false,
      // Both name kinds of the closed list alone; [] is none.
      stressor_genesis: Object.fromEntries(Object.entries(extractStressorGenesis(reconciled)).filter(([kind]) => CRISIS_KINDS.includes(kind))), crises: crisisOf(reconciled).kinds, ...saidOfChoices(reconciled, resolvedConfig, { size: settType, rolledSliders: state.randomSliderMode, free: canCustomize, sample: isSampleFork, traits: !!phantom }),
    });
    // Activate the dead neighbour_generated event: the generation-time
    // neighbour bias (which axes it shifted), only when a neighbour was bound.
    const neigh = extractNeighbourGenerated(reconciled);
    if (neigh) track(EVENTS.NEIGHBOUR_GENERATED, withKnownValues(neigh));
    if (hadSettlement) {
      track(EVENTS.REGENERATION_TRIGGERED, { regen_mode: 'full', config_signature });
    }
    if (!isSampleFork) (await import('../lib/balanceCodes.js')).measured('forged', reconciled);
  }).catch(() => {});

  endedAction('forge', 'done', { ms: generationMs }); tookTime('forge', generationMs); choicesForged(); // Wave E1 — the generation-id spine. Mint the pseudonymous id (stable across
  // reload via seed+stamp), stash it in the store field (NOT on the settlement),
  // and fire the 'generate' milestone. Lazy + fire-and-forget so it never touches
  // cold start or the return value.
  import('../lib/generationTelemetry.js').then(({ recordGenerationMilestone, deriveGenerationId }) => {
    const genId = deriveGenerationId(seed, now);
    set(s => { s.generationId = genId; });
    recordGenerationMilestone('generate', reconciled, { generationId: genId });
  }).catch(() => {});

  // Return the activated settlement so a caller that saves the return value
  // persists the SAME faith-active shape the store holds (state.settlement =
  // promoted). Generation telemetry above intentionally reads `reconciled`
  // (generator truth — activation is a post-pipeline store overlay). The draft's
  // ORIGIN is deliberately not here: it describes the session, not the world, so
  // it lives at the store root and never reaches a caller that saves this object.
  return promoted;
}
