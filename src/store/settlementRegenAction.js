/**
 * settlementRegenAction.js — SECTION REGENERATION (NPCs, history), lifted out of the slice.
 *
 * The store keeps the action KEY (`regenSection`) on its literal and delegates the body here
 * through a dynamic import, the established idiom (`settlementGenerateAction.js`'s header:
 * "the store keeps the action KEY on its literal and delegates the body here through a dynamic
 * import … so the eager first-paint closure no longer carries the lane"), so the
 * operation-registry walker still sees the action and the eager closure carries neither this
 * body nor the engine service's await (ENGINE-5 unit 1, the chair's ruling).
 *
 * ⭐ WHAT MOVED AND WHAT DID NOT. The body is the slice's old `regenSection` verbatim except for
 * ONE seam: the two regeneration passes (`regenNPCsPipeline`, `regenHistoryPipeline`) are
 * reached through the local engine seam's pipeline door (`lib/localPipeline.js`) with the build
 * flag off, and through engine-generate's `regenSection` op with it on
 * (`engineRemote.js :: runRemoteRegenSection`), where the service runs those same two functions
 * from the engine bundle and answers their return value verbatim. No local engine runs in a
 * flagged build, and nothing remote runs in an unflagged one (the flag is read as the generation
 * client reads it, so a flag-off regeneration fetches no service chunk).
 *
 * ⭐ THE RE-DERIVATION HALF OF THE CREATE BOUNDARY LIVES HERE NOW. A section regeneration reads
 * the world's OWN config first, in either stored shape (`settlement.config || settlement._config ||
 * config`), and mints no law (`tests/lint/densityCreateBoundary.walker.test.js` holds this module
 * to both facts).
 * Widened by KINDS-1 K2 (the chair's ruling of 2026-11-20 22:23 UTC): a legacy save with a `_config`
 * echo but no `config` used to regenerate under the FORM's config, so a lit form re-rolled a law-1
 * place's history under the trouble law's law 2 (`troubleLawSavedTown.test.js` arm 5, shape 1).
 */

import { makeActionResult } from './actionResult.js';
import { refusalOf, REFUSAL_REASONS } from '../lib/refusalReasons.js';
import { sectionRerollRefusalOf, SECTION_REROLL_REFUSAL_REASONS, engineSessionSuperseded } from '../lib/engineRefusal.js';
import { DOOR, doorClosed } from '../lib/underDevelopment.js';

/** The reasons this lane may record (engineRefusal.js), as a set. */
const ENGINE_REASONS = new Set(SECTION_REROLL_REFUSAL_REASONS);
import {
  cloneJson, persistSaveUpdate, pickleCampaignState, sectionLocked, foldRegeneratedRoster, foldRegeneratedHistory,
} from './settlementSliceHelpers.js';
import { loadOnce } from '../lib/loadOnce.js';
import { tellBroken } from '../lib/brokenDossier.js';
import { forgeFault } from '../lib/forgeFailure.js';

/**
 * The slice state this body reads and writes: a structural view (the store holds more).
 * @typedef {Record<string, unknown> & { config?: Record<string, unknown>, _config?: Record<string, unknown>, history?: unknown, _regenSeed?: unknown }} RegenSettlement
 * @typedef {{
 *   settlement: RegenSettlement | null,
 *   config: Record<string, unknown>,
 *   locks: Record<string, unknown> | null | undefined,
 *   phase?: string,
 *   sessionRegenCount?: number,
 *   auth?: { tier?: string } | null,
 *   activeSaveId?: string | number | null,
 *   editedAt?: string,
 *   lastRegenerationDelta?: unknown,
 *   lastRefusal?: unknown,
 *   setActivePricingMoment: (content: unknown) => void,
 *   updateSavedSettlement?: (id: string | number, partial: Record<string, unknown>) => void,
 * }} RegenState
 * @typedef {(recipe: (draft: RegenState) => void) => void} RegenSet
 * @typedef {() => RegenState} RegenGet
 * @typedef {typeof import('../generators/generateSettlementPipeline.js')} PipelineModule
 * @typedef {{ preserved?: Array<{ id?: string, fromId?: string, name?: string }> } | null | undefined} PreservationReport
 */

/**
 * The regeneration-time module bag: the two passes, through the local engine seam's pipeline door
 * (ENGINE-3 unit 2), which a VITE_ENGINE_REMOTE build resolves to its refusing twin; that build never
 * reaches this loader (the remote branch below takes the regeneration first).
 */
const loadEngine = loadOnce(() => import('../lib/localPipeline.js')
  .then((seam) => seam.loadLocalPipeline())
  .then((pipe) => ({
    regenNPCsPipeline: pipe.regenNPCsPipeline,
    regenHistoryPipeline: pipe.regenHistoryPipeline,
  })));

/**
 * The engine service's build flag, `engineRemote.js :: engineRemoteOpen`'s rule (closed unless
 * VITE_ENGINE_REMOTE is exactly 'true'), spelled as `generationClient.js :: remoteFlagOpen`
 * spells it, so a flag-off regeneration fetches no engine-service chunk at all.
 * @returns {boolean}
 */
function remoteFlagOpen() {
  const env = /** @type {{ VITE_ENGINE_REMOTE?: unknown } | undefined} */ (import.meta.env);
  return Boolean(env) && env?.VITE_ENGINE_REMOTE === 'true';
}

/**
 * One section's regeneration parts from the engine service: the pass's own return value, which
 * engine-generate's `regenSection` op runs from the engine bundle and answers verbatim.
 *
 * @param {'npcs'|'history'} section
 * @param {RegenSettlement} settlement
 * @param {Record<string, unknown>} cfg
 * @param {unknown} locks
 * @param {import('../lib/engineRemote.js').RemoteOptions} [remoteOptions] the transport's seams (tests)
 * @returns {Promise<Record<string, unknown>>}
 */
async function remoteRegenParts(section, settlement, cfg, locks, remoteOptions) {
  const { runRemoteRegenSection } = await import('../lib/engineRemote.js');
  return runRemoteRegenSection(
    { section, settlement, config: cfg, ...(section === 'npcs' ? { locks } : {}) }, remoteOptions,
  );
}

/**
 * The service's remote pass, with EVERY failure said (remote-path R3 for the named ones;
 * ENGINE-CURE 3, the chair's T-3, for the rest). This is the one place every failure of the
 * re-roll through the service passes, both sections: the transport's typed rejections, a thrown
 * fetch, a reply that cannot be read, and a failure with no code. Each is put on the store as a
 * refusal (unkeyed, so the dossier's notice says it; `engineRefusal.js ::
 * sectionRerollRefusalOf` picks the sentence: its own, the size refusal's, or the general one)
 * and the failure ENDS HERE: it answers `{ refused }`, a refusal envelope, and the caller writes
 * nothing and returns it. Before this the named four were said and every failure went on as a
 * rejection past the two re-roll buttons (they do not catch) to the page's global handler.
 * @param {(fn: (s: any) => void) => void} set
 * @param {() => any} get the store's get (its `evictSession`)
 * @param {'npcs'|'history'} section
 * @param {RegenSettlement} settlement
 * @param {Record<string, unknown>} cfg
 * @param {unknown} locks
 * @param {import('../lib/engineRemote.js').RemoteOptions} [remoteOptions]
 * @returns {Promise<{ parts: Record<string, unknown> } | { refused: ReturnType<typeof makeActionResult> }>}
 */
async function remoteRegenPartsSaid(set, get, section, settlement, cfg, locks, remoteOptions) {
  try {
    const parts = await remoteRegenParts(section, settlement, cfg, locks, remoteOptions);
    // A SUCCESS CLEARS THE FAILURE THIS LANE RECORDED (remote-path FU-2, the review's F2): the
    // record is unkeyed, so every surface says it, and it must not outlive the reroll that
    // cured it. Only this lane's own kind of record is cleared (an unkeyed engine reason); a
    // refusal another lane raised, or one keyed to a surface, is left exactly as it was.
    clearSaidReroll(set);
    return { parts };
  } catch (error) {
    // A SESSION ANOTHER DEVICE HAS CLAIMED is the store's eviction to say (ENGINE-CURE 5, B1):
    // its banner says why; this lane records nothing, writes nothing, and ends the failure here.
    if (engineSessionSuperseded(error)) {
      get().evictSession?.();
      return {
        refused: makeActionResult('regenSection', {
          ok: false, before: { reason: 'session_superseded', section, code: 'engine_refused' },
        }),
      };
    }
    const said = sectionRerollRefusalOf(error);
    const fault = forgeFault(error, 'run');
    if (fault) tellBroken('edit.reroll', error, settlement?._seed, [section, `forge_${fault}`]);
    set((s) => { s.lastRefusal = refusalOf(said.reason, said.vars); });
    const err = /** @type {{ code?: unknown }|null|undefined} */ (error);
    return {
      refused: makeActionResult('regenSection', {
        ok: false,
        before: { reason: said.reason, section, code: typeof err?.code === 'string' ? err.code : null },
      }),
    };
  }
}

/** A re-roll that landed takes back the failure this lane said (FU-2, above). @param {(fn: (s: any) => void) => void} set */
function clearSaidReroll(set) {
  set((s) => {
    const said = s.lastRefusal;
    if (said && !said.at && ENGINE_REASONS.has(said.reason)) s.lastRefusal = null;
  });
}

/** H1: the share's hides could not be written first, so nothing landed; this lane's own failure line. @param {(fn: (s: any) => void) => void} set @param {string} section */
function hidesNotWritten(set, section) {
  set((s) => { s.lastRefusal = refusalOf(REFUSAL_REASONS.REROLL_FAILED); });
  return makeActionResult('regenSection', { ok: false, before: { reason: REFUSAL_REASONS.REROLL_FAILED, section, code: 'hides_not_written' } });
}

/** The active save's row in the library, or null. @param {() => any} get */
function savedRowOf(get) {
  const saveId = get().activeSaveId;
  if (!saveId) return null;
  return (get().savedSettlements || []).find((/** @type {any} */ e) => String(e.id) === String(saveId)) || null;
}

/**
 * THE SECTION REGENERATION, the slice's `regenSection` body.
 *
 * Async — same reason as generateSettlement (lazy engine load).
 * Tier 5.1: every regenerate computes a structured delta against the prior settlement so the
 * UI's RegenerationDeltaCard can show what changed. The delta is lazy-imported to keep its
 * transitive domain modules out of the cold-start chunk.
 *
 * @param {RegenSet} set the slice's immer `set`
 * @param {RegenGet} get the slice's `get`
 * @param {string} section 'npcs' | 'history' (any other value regenerates nothing)
 * @param {{ remote?: boolean, remoteOptions?: import('../lib/engineRemote.js').RemoteOptions }} [opts]
 *   `remote` defaults to the build flag; `remoteOptions` are the transport's seams (both for tests)
 * @returns {Promise<unknown>}
 */
export async function regenSectionAction(set, get, section, opts = {}) {
  // H4 (LIFT 3): the share's last write waits for the record's own save, which this body sends at its end; a body that ends
  // without sending one answers false, so that write is never left waiting
  /** @type {(answer: unknown) => void} */
  let landed = () => {};
  const record = new Promise((resolve) => { landed = resolve; });
  /** The part as it stood: one that is another when something throws has landed. */
  const partNow = () => /** @type {any} */ (get().settlement)?.[section];
  const stood = partNow();
  try {
    return await regenSectionBody(set, get, section, opts, { record, landed });
  } catch (error) {
    // A THROW HERE IS SAID AS THE SERVICE'S FAILURES ARE (above), by the line that stands for them; it used to go past the two
    // buttons, which do not catch, to nobody
    const stands = partNow() !== stood;
    tellBroken('edit.reroll', error, get().settlement?._seed, stands ? [section, 'after'] : [section]);
    if (stands) { clearSaidReroll(set); return undefined; } // the new part is on the page: what failed came after it, and the line would be false
    set((s) => { s.lastRefusal = refusalOf(REFUSAL_REASONS.REROLL_FAILED); });
    return makeActionResult('regenSection', { ok: false, before: { reason: REFUSAL_REASONS.REROLL_FAILED, section, code: null } });
  } finally { landed(false); }
}

/**
 * The body (above). @param {RegenSet} set @param {RegenGet} get @param {string} section
 * @param {{ remote?: boolean, remoteOptions?: import('../lib/engineRemote.js').RemoteOptions }} opts
 * @param {{ record: Promise<unknown>, landed: (answer: unknown) => void }} save the record's save: its answer, and its teller
 */
async function regenSectionBody(set, get, section, { remote = remoteFlagOpen(), remoteOptions }, { record, landed: tellRecord }) {
  const state = get();
  const { settlement, config, locks } = state;
  if (!settlement) return;
  // LOCKS ENGINE Phase A — a whole-section lock was the user's standing "do not
  // reroll this", and this was the typed refusal behind the disabled button.
  // ⛔ DORMANT since owner order 2026-09-17 ("remove the other padlocks"): the
  // controls and the store's `setLock` writer are retired, and `sectionLocked`
  // reads the honoured view (domain/locksPreservation.js normalizeLocks), which
  // reads no lock, so a `section_locked` refusal cannot fire. The call stays as the
  // one seat a veto re-arms. Refusal-only envelope, the updateSavedSettlement shape.
  if (sectionLocked(locks, section)) return makeActionResult('regenSection', { ok: false, before: { reason: 'section_locked', section } });
  // state-lifecycle-4: CANON identity lock — canon freezes the roster's identity
  // (renameNPC/renameFaction already guard on this). A reroll of the whole NPC set
  // or history on a canon settlement would silently invalidate campaign canon with
  // no event-log entry, so block it here (matching the rename locks); canon changes
  // must route through the event system. Draft rerolls proceed.
  if (get().phase === 'canon') return;

  // P103 / X-2 — Track session regen-burst. When the user crosses 5
  // regens in a single session, fire regen_burst (worldbuilder hint
  // for locks/drift/chronicle). Counter lives in-memory only since
  // it's a session-scoped behavior signal. The moment sells the Realm's worldbuilder
  // controls, so it does not fire while the realm door is closed (lib/underDevelopment.js,
  // the owner's order of 2026-12-06); the counter counts as before.
  set((s) => { s.sessionRegenCount = (s.sessionRegenCount || 0) + 1; });
  if ((state.sessionRegenCount || 0) + 1 === 5 && !doorClosed(DOOR.REALM)) {
    import('../lib/pricingMoments.js').then(({ triggerPricingMoment }) => {
      triggerPricingMoment('regen_burst', (/** @type {unknown} */ content) => {
        get().setActivePricingMoment(content);
      }, { tier: state.auth?.tier });
    }).catch(() => { /* never block a regen */ });
  }
  // The world's OWN config in either stored shape before the form's: `_config` is the raw
  // pre-resolution config the generator spreads into the place, and
  // `generators/factionRoles.js` already reads the pair in this order
  // (`settlement.config || settlement._config`). A place with neither follows the form's config.
  const cfg = settlement.config || settlement._config || config;
  // The local bag is loaded where the slice loaded it (before the analytics fire) and its
  // passes are called synchronously as they were, so a flag-off regeneration keeps its order of
  // effects; a flagged build loads no local bag and awaits the service instead.
  const eng = remote ? null : await loadEngine();

  // Analytics — fire-and-forget. A section regen re-rolls one subsystem
  // under the existing config (so config is, by construction, unchanged).
  import('../lib/analytics.js').then(({ track, EVENTS }) => {
    track(EVENTS.REGENERATION_TRIGGERED, { regen_mode: section, config_changed: false });
  }).catch(() => {});

  // Capture the pre-regen snapshot before mutation so the delta
  // composer has a clean `before` reference.
  const before = cloneJson(settlement);
  // K6.1 point 3 (EDIT KIT 3): the maker's hides as they stood, for the report of what they stand on after
  const rowBefore = savedRowOf(get);
  const overridesBefore = rowBefore?.gallery_member_overrides;
  /** @type {unknown} */
  let preservation = null;

  if (section === 'npcs') {
    // `_preservation` is the pipeline's report, carried OUT OF BAND of the parts
    // (it must never land in the settlement blob) and destructured off here. A
    // locked keeper INHERITS the id of the slot it took over, so EVERY npc-id-keyed
    // map has to be rewritten in the same step that folds the roster in —
    // otherwise each one silently follows the stranger who got the old id on the
    // next reroll. foldRegeneratedRoster owns all the writes (roster, `locks`, the
    // save row's `aiData.pinnedNpcs`, and the owning campaign's
    // `worldState.npcStates` + npcLedger originRefs) so they can never disagree.
    const served = eng ? null : await remoteRegenPartsSaid(set, get, 'npcs', settlement, cfg, locks, remoteOptions);
    // A failure through the service was said where it was caught; nothing is written.
    if (served && 'refused' in served) return served.refused;
    /** @type {Record<string, unknown>} */
    const result = eng ? eng.regenNPCsPipeline(settlement, cfg, { locks }) : /** @type {{ parts: Record<string, unknown> }} */ (served).parts;
    const { _preservation, ...parts } = result;
    preservation = _preservation;
    // the lines their maker typed go with whoever was kept, under the id they have now
    const { typedAfterForging } = await import('../domain/editKit/typedByMaker.js');
    Object.assign(parts, typedAfterForging(settlement, /** @type {PreservationReport} */ (_preservation)));
    const landed = await foldRegeneratedRoster(get, set, parts, /** @type {PreservationReport} */ (_preservation), record);
    // H1 (LIFT 3): the share's hides could not be written first, so nothing landed: this lane's own failure line, nothing written
    if (landed && typeof landed === 'object') return hidesNotWritten(set, section);
    clearSaidReroll(set);
  } else if (section === 'history') {
    // This branch still assigns the whole history object, but the pipeline now
    // carries the parts a reroll has no business discarding, so the assignment
    // is no longer lossy in the ways recorded here before:
    //   • the campaignEra entries worldPulse appended are carried by
    //     campaignEventId (domain/historyPreservation.js),
    //   • the coherence tail assembly runs now runs here too, so
    //     siegeNarrative / legacyAnnotations are minted and
    //     historicalCharacter is real prose rather than the generator's stub
    //     (generators/narrative/historyCoherence.js), and
    //   • authored settlement-root `history.*` paths are re-applied, so the
    //     "Edited" badge no longer sits over regenerated text.
    // All three live in the pipeline rather than here: the pipeline already holds
    // the settlement it needs to read the previous history from.
    //
    // DELIBERATELY DEFERRED — documented, not a bug to re-find. Authored
    // ENTRIES inside historicalEvents[] / currentTensions[] still reroll away.
    // The NPC fix does not transfer to them: they carry no id and no
    // provenance marker, so there is nothing to preserve them BY
    // (regenerationMode's `history_beat` rule covers the seven DERIVED
    // summaries in explanation.js, not these arrays, and lookupTagForEntity
    // has no branch for them, so it tags every one 'generated'/'draft' and
    // both canon-aware modes preserve nothing). Curing that needs an identity
    // scheme minted for the purpose — an owner decision, not oversight.
    //
    // THE SEED FOLD [generators-pipeline-5, closed 2026-07-30]. The pipeline now
    // returns settlement-ROOT parts, exactly like the npcs branch above, so the
    // seed it minted lands at the settlement root and a persisted history reroll
    // is replayable (`regenHistoryPipeline(settlement, cfg, { seed: _regenSeed })`).
    // Root, never `history._regenSeed`: the DM-share gallery strip is a top-level
    // KEY list (migration 121 + publicSafe.js), so only the root spelling is
    // covered, and the history blob stays shape-identical to a generated one.
    const served = eng ? null : await remoteRegenPartsSaid(set, get, 'history', settlement, cfg, locks, remoteOptions);
    // A failure through the service was said where it was caught; nothing is written.
    if (served && 'refused' in served) return served.refused;
    /** @type {Record<string, unknown>} */
    const result = eng ? eng.regenHistoryPipeline(settlement, cfg) : /** @type {{ parts: Record<string, unknown> }} */ (served).parts;
    const { history, _regenSeed } = result;
    // F6 (LIFT 3): the share's showings of events and tensions follow by the same order, the hides first
    const landed = await foldRegeneratedHistory(get, set, { history, _regenSeed }, record);
    if (landed && typeof landed === 'object') return hidesNotWritten(set, section);
    clearSaidReroll(set);
  }

  // Compute the delta against the post-regen settlement.
  try {
    const { deriveRegenerationDelta } = await import('../domain/regenerationDelta.js');
    const after = get().settlement;
    const delta = deriveRegenerationDelta(before, after);
    // K6.1 point 3 (EDIT KIT 3): what the maker's hand stands on now, on the maker's own saved town alone; read by the card,
    // which prints nothing of it until the owner has read its lines
    const row = savedRowOf(get);
    if (row && (section === 'npcs' || section === 'history')) {
      const { regenerationHandReport } = await import('../domain/editKit/regenerationReport.js');
      delta.hand = regenerationHandReport({ section, before, after, overridesBefore, overridesAfter: row.gallery_member_overrides,
        edits: row.dossier_edits, report: /** @type {any} */ (preservation) });
    }
    set((s) => { s.lastRegenerationDelta = delta; });
  } catch (e) {
    // Delta is a defensive surface — never block the regenerate
    // on a delta-derivation failure.
    console.warn('[settlementSlice] regenerationDelta failed', e);
    tellBroken('edit.reroll', e, before?._seed, [section, 'what_changed']);
  }

  // state-lifecycle-4: when a SAVE is hydrated into the live editor (activeSaveId
  // set — SettlementDetail hydrates on open, then the Create page offers reroll),
  // a section reroll mutated only memory and GHOSTED on reload. Persist it via the
  // applyEvent pattern: stamp editedAt, update the in-memory save entry, and durably
  // write the settlement + a re-derived campaignState. (Draft-only: the canon guard
  // above already returned, so this never persists a canon reroll.)
  const activeSaveId = get().activeSaveId;
  if (activeSaveId) {
    const now = new Date().toISOString();
    set((s) => { s.editedAt = now; });
    const afterState = get();
    const savePartial = {
      settlement: cloneJson(afterState.settlement),
      campaignState: pickleCampaignState(afterState),
      timestamp: now,
    };
    if (typeof afterState.updateSavedSettlement === 'function') {
      afterState.updateSavedSettlement(activeSaveId, savePartial);
    }
    tellRecord(persistSaveUpdate(activeSaveId, {
      settlement: savePartial.settlement,
      campaignState: savePartial.campaignState,
    }));
  }
}
