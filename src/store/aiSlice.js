/**
 * aiSlice — AI narrative layer and daily-life generation state.
 *
 * The narrative layer REFINES the settlement's prose in place rather than
 * adding a separate commentary layer. The server returns an `aiSettlement`
 * that mirrors the shape of `settlement` — same fields, better prose.
 * A `thesis` field is added at the top as the authorial voice.
 *
 * The UI flips between raw and narrative views by swapping which object
 * it reads from. Fields the AI never touched (or fell back on after a
 * failed refinement pass) still display correctly because `aiSettlement`
 * started as a deep clone of the source.
 *
 * Regenerate UX: clicking "Regenerate" during an existing narrative
 * stages the new one into `_aiStaging` while the old `aiSettlement`
 * keeps rendering (dimmed by the UI layer). On success, the staging
 * object atomically swaps into `aiSettlement`. On failure, the old
 * narrative is untouched.
 *
 * AI features are gated by credits (creditsSlice), not account tier.
 */

// THE ONE ai_data LANE. Every narrative write below goes through the durable
// outbox (campaignSliceShared.persistSaveUpdate), never savesService.update
// directly: the outbox keys its op on the DB COLUMN SET, so two racing ai_data
// writes for one save supersede rather than race, an in-flight stale write can
// never land over a fresher one, and an offline write parks + retries + survives
// a tab close instead of vanishing into a local catch. persistSaveUpdate never
// throws and never rejects — it resolves the FIRST attempt's outcome as a
// boolean, so each site below reports `false` the way its old catch reported an
// error, and the retry keeps running underneath.
import { persistSaveUpdate } from './campaignSliceShared.js'; import { layNarration } from './narrationLine.js'; import { narrationFollowing } from './narrationFollows.js'; import { narrationReason } from '../lib/usageReasons.js'; import { endedAction } from '../lib/usage.js';
import { settlementFingerprint } from '../lib/settlementFingerprint.js';
import { getAiCostForModel, isFastModelPreference } from '../config/pricing.js';
import { freeNarrationModel, readFreeNarrationUnused } from '../lib/freeNarration.js';
import { CREDITS_UNREAD } from './creditsSlice.js';
import { track, EVENTS } from '../lib/analytics.js';
// researchCapture.js is reached through import() only (captureAiPolished below), the house
// idiom saveMoments.js / settlementRenameHelpers.js / canonLifecycleTelemetry.js already use.
// A static edge here was the ONE eager path into structuralFingerprint.js -> plotHooks.js ->
// coherence/hookTruth.js + dossier/hookLines.js, and the first paint paid for all of it
// (FIRSTPAINT, 2026-11-03: +19,922 B at the HOOKS compose; tests/build/vendorPdfLazy.test.js).
// The chronicle limits / entry constructors and the canon gate moved with
// _appendChronicleEntry's body into ./aiChronicleAppend.js.
import {
  canonPhaseOf,
  durationBand,
  errorKindFromError,
  loadOverlayVerifier,
  logHardViolations,
  reportVerifier,
  runOverlayVerifier,
} from './aiOverlayLifecycle.js';
import { buildAiDataBlob } from './aiPersistenceEnvelope.js';
import {
  updateDossierNotesAction,
} from './aiDossierPinActions.js';
import { appendChronicleEntryAction } from './aiChronicleAppend.js';
import {
  aiRequestDisposition,
  creditsShortWords,
  FIRST_AI_PROGRESS,
  NARRATIVE_FIELD_LABELS,
  rereadCreditBalance,
  resyncCreditBalanceAfterFailure,
} from './aiRequestLifecycle.js';
import { loadOnce } from '../lib/loadOnce.js';
// FP-2a first-paint reclaim (−2,448 B closure): lib/ai.js (the AI transport) and
// narrativeMutations.js are SOLE-imported by this slice and only reached from
// inside async actions, AFTER each action's synchronous prefix (the guards, credit
// check, set(aiLoading), and the F18/F19 abort-controller stamp ALL still run
// synchronously). Dynamic-importing them at the call site — memoized like
// settlementSlice's loadEngine() — keeps them off the first-paint entry closure.
// The one observable shift: the transport (generateNarrative) is invoked one
// microtask LATER than before (the loadEngine ordering). The F18 abort CONTRACT is
// unchanged — the controller + its signal are stamped synchronously and a late
// result is still discarded — but two F18 tests that introspected the mock's
// SYNCHRONOUS capture now yield one tick first (see aiSlice.orchestration.test.js).
// @enforced-by tests/build/vendorPdfLazy.test.js (first-paint byte budget).
const loadAiLib = loadOnce(() => import('../lib/ai.js'));
const loadAiChronicleContext = loadOnce(() => import('./aiChronicleContext.js'));

/**
 * The OWNING campaign's raw worldState plus the saves roster, for the AI grounding
 * Chronicle's world lane (CR-S6-6, 2026-08-11). Read HERE rather than inside the
 * lazy module so that module stays a pure function of its arguments and the store
 * shape has exactly one reader. Mirrors the dossier Chronicle's seam in
 * components/OutputContainer.jsx: the world events live on the owning campaign's
 * worldState.pulseHistory, never on the per-save campaignState.
 */
function chronicleWorldFor(state, saveId) {
  const campaign = state.getCampaignForSettlement?.(saveId);
  return {
    campaignWorldState: campaign?.worldState || null,
    savedSettlements: state.savedSettlements || [],
  };
}

/**
 * Structural snapshot at the ai-polish lifecycle moment (consent-gated, best-effort). The
 * save is read by the caller at the moment itself; only the capture module loads lazily.
 * @param {Object} result   the polished settlement
 * @param {string} saveId    the saved-settlement uuid
 * @param {Object | null} save  the save envelope, read at the moment
 */
function captureAiPolished(result, saveId, save) {
  import('../lib/researchCapture.js').then(({ captureFingerprint }) => {
    captureFingerprint('ai_polished', result, { settlementUuid: saveId, save: save || undefined });
  }).catch(() => { /* research capture is best-effort */ });
}

/**
 * K2-10 (point 124c): EACH STORE's CHAIN OF COSMETIC RENAMES, per save, so the next one waits on the last
 * (`applyCosmeticRename`). Kept at module scope and KEYED BY THE STORE's OWN `get` (the twelfth chair's ruling of 01:18 UTC on
 * 2026-11-30, recorded at chair 3afc2e48f): one Map per store, nothing shared between two stores, and nothing kept alive past its
 * store (a WeakMap). The slice itself stays in the `(set, get) => ({` form the operation-registry walker reads.
 * @type {WeakMap<Function, Map<unknown, Promise<unknown>>>}
 */
const COSMETIC_RENAME_TAILS = new WeakMap();
/** @param {Function} get the store's own `get` @returns {Map<unknown, Promise<unknown>>} that store's chain, by save */
function cosmeticRenameTailOf(get) {
  let tail = COSMETIC_RENAME_TAILS.get(get);
  if (!tail) { tail = new Map(); COSMETIC_RENAME_TAILS.set(get, tail); }
  return tail;
}

export const createAiSlice = (set, get) => ({
  // ── State ──────────────────────────────────────────────────────────────────
  aiSettlement:     null,   // AI-refined version of settlement (display only)
  aiDailyLife:      null,   // AI-generated daily life prose ({dawn, morning, ..., night})
  aiLoading:        false,  // true while an AI request is in-flight
  aiRegenerating:   false,  // true when regenerating — UI keeps showing old content dimmed
  aiError:          null,   // error message from last failed request
  aiProgress:       '',     // human-readable progress text shown in UI
  aiPartialFailure: null,   // { failedFields: [] } when some passes fell back to raw
  showNarrative:    false,  // toggle: true = show AI narrative, false = show raw data
  aiDataVersion:    null,   // timestamp of settlement data the narrative was built from
  aiSourceFingerprint: null, // stable settlement content hash for stale detection
  aiViolations:     null,   // Tier 6.5 verifier report (null when no overlay committed)
  aiAbortController: null,  // F18: AbortController for the in-flight generation (cancel / stall teardown)
  aiRequestId:      0,      // F18/F19: monotonic token; a superseded or aborted request must not commit
  aiRefundNotice:   null,   // F1: { status, spendId, reason, supportNote } when a failed paid run's auto-refund ALSO failed

  // ── Actions ────────────────────────────────────────────────────────────────
  setAiSettlement: (aiData) => {
    set(state => {
      state.aiSettlement = aiData;
      state.aiDataVersion = Date.now();
      state.aiSourceFingerprint = aiData ? settlementFingerprint(state.settlement) : null;
      state.aiViolations = null;
    });
    if (!aiData) return;
    // Tier 6.5: the canon-preservation verifier reads the overlay against the
    // raw settlement it was committed over. The overlay commits regardless
    // (display-only guard); the verification report follows as soon as the
    // checker has loaded, for this overlay alone, so UI/PDF can show warnings.
    const { settlement } = get();
    loadOverlayVerifier().then((checker) => {
      if (get().aiSettlement !== aiData) return;
      const verification = runOverlayVerifier(checker, settlement, aiData);
      logHardViolations(verification, 'setAiSettlement');
      set(state => { state.aiViolations = verification; });
      reportVerifier('narrative', verification);
    }).catch((error) => { console.error('[ai-overlay-verifier] not loaded', error); });
  },

  clearAiSettlement: () =>
    set(state => {
      // F18/F19: this runs on detail-view unmount (i.e. a settlement switch).
      // Abort any in-flight generation and bump the request token so a late or
      // stalled completion for the OLD settlement can never commit its prose /
      // violations onto the NEW view, and the loading lock is released.
      if (state.aiAbortController) {
        try { state.aiAbortController.abort(); } catch (_) { /* already aborted */ }
      }
      state.aiAbortController = null;
      state.aiRequestId = (state.aiRequestId || 0) + 1;
      state.aiSettlement = null;
      state.aiDailyLife = null;
      state.aiDataVersion = null;
      state.aiSourceFingerprint = null;
      state.aiPartialFailure = null;
      state.aiViolations = null;
      state.aiRefundNotice = null;
      state.aiLoading = false;
      state.aiRegenerating = false;
      state.aiProgress = '';
      state.aiError = null;
    }),

  /**
   * F18 — explicitly cancel the in-flight AI generation. Aborts the stream,
   * supersedes the request token so the aborted request's late completion can
   * never commit, and releases the loading lock so the user can retry
   * immediately (the retry guard `if (aiLoading) return` no longer wedges).
   */
  cancelAiGeneration: () =>
    set(state => {
      if (state.aiAbortController) {
        try { state.aiAbortController.abort(); } catch (_) { /* already aborted */ }
      }
      state.aiAbortController = null;
      state.aiRequestId = (state.aiRequestId || 0) + 1;
      state.aiLoading = false;
      state.aiRegenerating = false;
      state.aiProgress = '';
    }),

  /**
   * F1 — dismiss the refund-failure notice (the support-reference card shown
   * when a paid generation failed AND its automatic refund also failed).
   */
  clearAiRefundNotice: () =>
    set(state => { state.aiRefundNotice = null; }),

  /** Dismiss the violations notice without clearing the AI settlement
   *  itself. Used by the AiOverlayViolations card's close button.
   *  Violations resurface if a subsequent generation flags drift. */
  clearAiViolations: () =>
    set(state => { state.aiViolations = null; }),

  // RETIRED (R-5b, owner queue #21): `setAiDailyLife`. A redundant setter with no
  // caller — `state.aiDailyLife` is written by the save hydration and the cosmetic rename below, and the
  // identity-hygiene clears null it. A second public writer onto a field that
  // already has one is how a single-writer invariant rots.
  // RETIRED (DAILY-3 U4b, the chair's cure B of 2026-11-22): `requestDailyLife`, the paid
  // daily-life request, with no consumer in src since the Daily Life button went; a saved
  // account still prints read-only from `aiDailyLife`.

  setAiLoading: (loading) =>
    set(state => { state.aiLoading = loading; }),

  setAiError: (error) =>
    set(state => { state.aiError = error; }),

  setAiProgress: (msg) =>
    set(state => { state.aiProgress = msg; }),

  toggleNarrativeView: () =>
    set(state => {
      state.showNarrative = !state.showNarrative;
      track(EVENTS.NARRATIVE_VIEW_TOGGLED, {
        to_mode: state.showNarrative ? 'ai' : 'raw',
        has_daily_life: !!state.aiDailyLife,
      });
    }),

  setShowNarrative: (show) =>
    set(state => {
      const next = !!show;
      // Only emit when the mode actually changes — programmatic no-op sets
      // shouldn't look like user toggles. Additive; never affects the set.
      if (next !== state.showNarrative) {
        track(EVENTS.NARRATIVE_VIEW_TOGGLED, {
          to_mode: next ? 'ai' : 'raw',
          has_daily_life: !!state.aiDailyLife,
        });
      }
      state.showNarrative = show;
    }),

  /**
   * Check if the current narrative is stale (settlement changed since generation).
   */
  isNarrativeStale: () => {
    const { aiSettlement, aiDataVersion, aiSourceFingerprint, settlement } = get();
    if (!aiSettlement || !aiDataVersion || !settlement) return true;
    if (!aiSourceFingerprint) return true;
    return aiSourceFingerprint !== settlementFingerprint(settlement);
  },

  // ── AI generation actions ─────────────────────────────────────────────────

  /**
   * Generate an AI narrative synthesis for the current settlement.
   *
   * Streams refinement-pass snapshots field-by-field. During first-time
   * generation, the UI progressively fills in. During regeneration, we
   * stage into a local variable so the old narrative remains visible
   * until the new one completes atomically.
   *
   * Asked for by the order of the Enhancement page alone (store/enhanceDesk.js :: pressEnhance), which hands what the reader chose and the
   * price they were shown, and hears when the server has begun. Answers with the text and its kept row, or with the price that rose.
   * @param {any} saveId @param {{ choice?: string, quotedCredits?: number, free?: boolean, onBegun?: () => void }} [order]
   */
  requestNarrative: async (saveId, { choice, quotedCredits, free: isFree = false, onBegun } = {}) => {
    const { settlement, aiLoading, creditBalance, aiSettlement } = get();
    if (!settlement || aiLoading) return;

    // AI narrative is gated behind saved settlements so ai_data has a durable home.
    if (!saveId) {
      set(state => { state.aiError = 'Save this settlement, then enhance it.'; });
      return;
    }

    const saveEntry = get().savedSettlements.find(s => s.id === saveId);
    const dossierNotes = saveEntry?.aiData?.dossierNotes || {};
    const aiGuidance = typeof dossierNotes.aiGuidance === 'string' ? dossierNotes.aiGuidance.trim() : '';
    const modelPreference = get().auth?.modelPreference;
    const isRegenerate = !!aiSettlement;
    // Captured at run entry, when the live view still belongs to THIS save: the
    // run's own daily-life bundle for the chronicle snapshot below. A mid-run
    // settlement switch must not let the chronicle read another save's live view.
    const runDailyLife = get().aiDailyLife;
    const cost = quotedCredits ?? getAiCostForModel('narrative', modelPreference);
    const elevated = get().isElevated();
    if (!elevated && !isFree && (creditBalance == null || creditBalance < cost)) {
      // THE FREE FIRST NARRATION (MEND 2 (D)): the refusal gives way while the server's own mark says the account's free
      // one is unused and its model is a standard one. The server stays the judge: it claims it, or refuses by its price.
      const free = freeNarrationModel(modelPreference) && await readFreeNarrationUnused(get().auth?.user?.id);
      // The settlement changed, or another run began, while the mark was read: this press is over.
      if (get().aiLoading || get().settlement !== settlement) return;
      if (!free) {
        set(state => { state.aiError = creditBalance == null ? CREDITS_UNREAD : creditsShortWords(cost, state.creditBalance); });
        track(EVENTS.AI_GENERATION_FAILED, { type: 'narrative', error_kind: 'credits' }); endedAction('narration', 'refused', { reason: 'credits' });
        return;
      }
    }

    track(EVENTS.AI_GENERATION_STARTED, {
      type: 'narrative',
      fast_variant: isFastModelPreference(modelPreference),
      credits_cost: cost,
      is_regeneration: isRegenerate,
      canon_phase: canonPhaseOf(saveEntry),
    });
    const startedAt = Date.now();

    // F18/F19 — stamp this request with an abort controller + a monotonic
    // token bound to the settlement it was launched for. `isCurrentRequest()`
    // gates every commit: a request is stale if its token was superseded (a
    // newer run, an explicit cancel, or a settlement switch bumped it) OR the
    // active view has moved to a different save. A stale request must not
    // commit prose/violations onto the wrong settlement, nor touch the loading
    // lock the superseding action now owns.
    const capturedSaveId = saveId;
    const controller = new AbortController();
    const myRequestId = (get().aiRequestId || 0) + 1;
    const isCurrentRequest = () =>
      get().aiRequestId === myRequestId &&
      String(get().activeSaveId) === String(capturedSaveId);

    set(state => {
      state.aiRequestId = myRequestId;
      state.aiAbortController = controller;
      state.aiRefundNotice = null; // clear a stale notice from a prior run
      state.aiLoading = true;
      state.aiRegenerating = isRegenerate;
      state.aiError = null;
      state.aiProgress = FIRST_AI_PROGRESS;
      state.aiPartialFailure = null;
      // First-time: clear old (so UI shows progressive fill-in)
      // Regenerate:   keep old aiSettlement in place (UI will dim it)
      if (!isRegenerate) state.aiSettlement = null;
    });

    // The server says how many parts this settlement asks for; until it does, every part there is.
    let totalFields = Object.keys(NARRATIVE_FIELD_LABELS).length;
    let fieldsDone = 0;

    /** @type {any} the server's word that this run's credits could not be given back */
    let refundNotice = null;
    /** @type {any} */
    let said = null;
    /** @type {any} what checks a text against the settlement; here before the server is asked */
    let checker = null;
    const savedBlob = (result, fingerprint, aiDailyLife = undefined) => buildAiDataBlob(get().savedSettlements.find(s => s.id === saveId)?.aiData, {
      aiSettlement:         result,
      aiDailyLife,
      narrativeMode:        'narrated',
      narrativeGeneratedAt: new Date().toISOString(),
      narrativeSourceFingerprint: fingerprint,
    });

    // The narration this save held when the run began, by its time: a later one is never written over.
    const earlierMade = saveEntry?.aiData?.narrativeGeneratedAt ?? null;

    /**
     * THE READER HAS LEFT THIS SETTLEMENT'S PAGE (MEND 2 (Q)): the text is kept with its own save, and no view is touched. A
     * save that holds no narration takes it; one that holds the earlier one gives way only to a second that was `written`
     * (half of its parts or more).
     */
    const keepInRow = async (text, { written = false } = {}) => {
      rereadCreditBalance(get);
      const row = get().savedSettlements.find(s => s.id === saveId);
      if (!row) return;
      const stands = !!row.aiData?.aiSettlement;
      if (stands && !(isRegenerate && written && (row.aiData.narrativeGeneratedAt ?? null) === earlierMade)) return;
      const aiData = savedBlob(text, settlementFingerprint(settlement));
      layNarration(get, saveId, aiData);
      await persistSaveUpdate(saveId, { aiData });
    };

    /**
     * THE ONE ROAD A NARRATION'S TEXT IS KEPT AND SAVED ON, whole, partial, or broken off (MEND 2 (Q)).
     * `words`: what the page says of a run that stopped early; `brokeOff`: it did not reach its end, so nothing counts it
     * as a finished one.
     */
    const land = async (result, { creditsRemaining = null, partialFailure = false, failedFields = [], words = null, brokeOff = false }) => {
      const sourceFingerprint = settlementFingerprint(settlement);

      // Tier 6.5: verify the final atomic result against the source
      // settlement so UI surfaces (and the upcoming PDF appendix) can
      // show violation warnings.
      const verificationN = runOverlayVerifier(checker, settlement, result);
      logHardViolations(verificationN, 'requestNarrative');

      set(state => {
        state.aiSettlement = result;
        state.aiDataVersion = Date.now();
        state.aiSourceFingerprint = sourceFingerprint;
        state.aiLoading = false; state.aiRegenerating = false;
        state.aiProgress = '';
        state.showNarrative = true;
        if (words) state.aiError = words;
        state.aiPartialFailure = partialFailure ? { failedFields: failedFields || [] } : null;
        state.aiViolations = verificationN;
        state.aiAbortController = null; // this run is done; release the controller
        if (typeof creditsRemaining === 'number') state.creditBalance = creditsRemaining;
      });
      if (!brokeOff) {
        // P104 / F34 — this paid generation actually completed and committed.
        // Keep the reader-audience signal behind the same disposition gate so an
        // abandoned or switched-away run never counts as engagement.
        get().bumpLifetimeNarrate?.();

        endedAction('narration', words ? 'failed' : 'done', { reason: words ? 'incomplete' : undefined, ms: Date.now() - startedAt }); track(EVENTS.AI_GENERATION_COMPLETED, {
          type: 'narrative',
          duration_band: durationBand(Date.now() - startedAt),
          partial_failure: !!partialFailure,
          failed_field_count: Array.isArray(failedFields) ? failedFields.length : 0,
        });
      }
      reportVerifier('narrative', verificationN);
      if (!brokeOff) {
        // Structural snapshot at the ai-polish lifecycle moment (consent-gated,
        // best-effort). saveId is a saved-settlement uuid here (gated above).
        captureAiPolished(result, saveId, get().savedSettlements.find(s => s.id === saveId) || null);
        // Wave E1 — 'narrate' milestone on the generation-id spine (fire-and-forget).
        import('../lib/generationTelemetry.js').then(({ recordGenerationMilestone }) => {
          recordGenerationMilestone('narrate', settlement, {
            generationId: get().generationId, seed: get().lastSeed, stampIso: get().generatedAt,
          });
        }).catch(() => {});
      }

      // Persist the refined narrative + mode flip to the saved settlement. The
      // local mirror commits FIRST and the outbox catches up, so what the user
      // just paid for is on screen in one frame and durable underneath.
      const aiData = savedBlob(result, sourceFingerprint, get().aiDailyLife);
      layNarration(get, saveId, aiData);
      if (!(await persistSaveUpdate(saveId, { aiData }))) {
        set(state => { state.aiError = `${words ? `${words} ` : ''}The narrative is written, but it is not in your account yet. This browser keeps it and tries again.`; });
      }

      // Chronicle: after a successful generation, append an entry logging this
      // run. Tier-based rotation handled inside _appendChronicleEntry.
      // Non-fatal on failure — the narrative itself is already persisted above.
      try {
        await get()._appendChronicleEntry(saveId, {
          reason: isRegenerate ? 'regenerate' : 'initial',
          // Thread THIS run's prose so a mid-generation settlement switch can't
          // snapshot the now-active settlement's narrative under this save.
          aiSettlement: result,
          aiDailyLife:  runDailyLife ?? null,
        });
      } catch (chronErr) {
        console.error('Chronicle append failed:', chronErr);
      }
    };

    // Write dotted paths ("powerStructure.factions") into nested objects.
    const setNestedPath = (root, path, value) => {
      const keys = path.split('.');
      // Prototype-pollution guard (ported master fix): a streamed beat key like
      // "__proto__.polluted" must never write through Object.prototype.
      if (keys.some(k => k === '__proto__' || k === 'constructor' || k === 'prototype')) return;
      let ref = root;
      for (let i = 0; i < keys.length - 1; i++) {
        if (typeof ref[keys[i]] !== 'object' || ref[keys[i]] === null) ref[keys[i]] = {};
        ref = ref[keys[i]];
      }
      ref[keys[keys.length - 1]] = value;
    };

    // No pins travel with the request (the owner's words of 22:31 UTC on 2026-12-21, "Please remove the pins."): a
    // person pinned earlier is refined like every other.

    try {
      const [
        { generateNarrative },
        { buildChronicleContextFromSave },
        narrationWords,
        overlayChecker,
      ] = await Promise.all([
        loadAiLib(),
        loadAiChronicleContext(),
        import('../lib/narrationWords.js'),
        loadOverlayVerifier(), // before anything is asked or paid: a text that lands is checked in the same breath
      ]);
      checker = overlayChecker;
      said = narrationWords;
      const { result, creditsRemaining, partialFailure, failedFields, refunded, mostMissing, enhancement, kept } =
        await generateNarrative('narrative', settlement, saveId, {
          aiGuidance,
          modelPreference, choice, quotedCredits,
          signal: controller.signal,
          chronicleContext: buildChronicleContextFromSave(
            saveEntry, settlement, chronicleWorldFor(get(), saveId),
          ),
          onRefundFailure(notice) {
            // F1 \u2014 surface UNCONDITIONALLY. This is about the user's money (a
            // failed paid run whose auto-refund also failed), not about which
            // settlement is on screen; the support reference must survive even
            // if the user has navigated away.
            refundNotice = notice;
            set(state => { state.aiRefundNotice = notice; });
          },
          onStatus(msg) {
            onBegun?.(); if (msg.status === 'started' && Number.isInteger(msg.totalFields) && msg.totalFields > 0) totalFields = msg.totalFields;
          },
          onField(fieldName, value, error) {
            onBegun?.(); // F19 \u2014 a superseded/aborted request must stop writing progress or
            // partial prose into the store (it would clobber the new view).
            if (!isCurrentRequest()) return;
            // Per-pass error: not fatal. Progress counter still advances so
            // the percentage reflects passes *attempted*, not successful.
            if (error) {
              fieldsDone += 1;
              set(state => {
                state.aiProgress = `One part keeps its simulated text (${fieldsDone}/${totalFields})`;
              });
              return;
            }

            fieldsDone += 1;
            const label = NARRATIVE_FIELD_LABELS[fieldName] || `Writing ${fieldName}`;
            set(state => {
              // During regenerate, don't overwrite the old aiSettlement — the
              // final result will swap in atomically on success.
              if (!isRegenerate) {
                if (!state.aiSettlement) state.aiSettlement = {};
                setNestedPath(state.aiSettlement, fieldName, value);
              }
              state.aiProgress = `${label}\u2026 (${fieldsDone}/${totalFields})`;
            });
          },
        });

      // F19 — gate the commit. A superseded run ('abandon') touches no view:
      // no prose/violations onto the now-active one, no chronicle. A view-moved
      // run ('release') frees the loading lock. Either way its text, already
      // written and paid for, is kept with its own save (keepInRow).
      const disposition = aiRequestDisposition(get, myRequestId, capturedSaveId);
      if (disposition === 'abandon') {
        endedAction('narration', 'stopped', { reason: 'moved_on', ms: Date.now() - startedAt }); await keepInRow(result, { written: !mostMissing });
        return { result, enhancement, kept };
      }
      if (disposition === 'release') {
        set(state => {
          state.aiLoading = false; state.aiRegenerating = false;
          state.aiProgress = '';
          state.aiAbortController = null;
        });
        endedAction('narration', 'stopped', { reason: 'moved_on', ms: Date.now() - startedAt }); await keepInRow(result, { written: !mostMissing });
        return { result, enhancement, kept };
      }

      // An ending with most of its parts missing: the server says so, and whether the credits went back.
      const words = mostMissing
        ? said.narrationEndingWords({ broke: false, earlier: isRegenerate, refunded, code: refundNotice?.spendId }) : null;
      // Nobody loses a whole narration to a broken one: a second one ending so leaves the earlier, on the page and in the row.
      if (mostMissing && isRegenerate) {
        set(state => {
          state.aiLoading = false; state.aiRegenerating = false;
          state.aiProgress = '';
          state.aiAbortController = null;
          state.aiError = words;
          if (!refunded && typeof creditsRemaining === 'number') state.creditBalance = creditsRemaining;
        });
        track(EVENTS.AI_GENERATION_FAILED, { type: 'narrative', error_kind: 'server' }); endedAction('narration', 'failed', { reason: 'incomplete', ms: Date.now() - startedAt });
      } else {
        await land(result, { creditsRemaining: refunded ? null : creditsRemaining, partialFailure, failedFields, words });
      }
      if (refunded) resyncCreditBalanceAfterFailure(get, myRequestId, capturedSaveId);
      return { result: mostMissing ? null : result, enhancement, kept };
    } catch (e) {
      // F19 — 'abandon' (superseded) leaves cleanup to the owner. Otherwise
      // this request owns loading cleanup and releases the lock (so a stalled
      // stream that aborted here can't wedge future AI actions — F18).
      const disposition = aiRequestDisposition(get, myRequestId, capturedSaveId);
      const text = e?.result && typeof e.result === 'object' ? e.result : null;
      if (disposition !== 'abandon') {
        const code = refundNotice?.spendId;
        // THE TEXT THAT ARRIVED IS KEPT (MEND 2 (Q)); where nothing arrived, the failure's own words stand.
        const words = text
          ? said.narrationEndingWords({ broke: true, earlier: isRegenerate, refunded: e.refunded === true, code })
          : `${said ? said.failureWords(e) : 'The settlement was not narrated. Try again.'}${code && said ? ` ${said.creditsNotReturnedWords(code)}` : ''}`;
        set(state => {
          state.aiLoading = false;
          state.aiRegenerating = false;
          state.aiProgress = '';
          state.aiAbortController = null;
          if (disposition === 'commit') {
            state.aiError = e?.code === 'price_changed' ? null : words; // the order itself says the price that rose
            // F20 — a FIRST-TIME failure progressively wrote partial fields
            // into aiSettlement: a fragment is never left there as it stands. The
            // text that arrived, laid over the whole settlement, lands below. A
            // regenerate never touched the live object, and its earlier one stays.
            if (!isRegenerate) state.aiSettlement = null;
          }
        });
        if (e?.code === 'price_changed') return { priceNow: e.credits };
        if (disposition === 'commit') {
          track(EVENTS.AI_GENERATION_FAILED, { type: 'narrative', error_kind: errorKindFromError(e?.cause ?? e) }); endedAction('narration', 'failed', { reason: narrationReason(errorKindFromError(e?.cause ?? e)), ms: Date.now() - startedAt });
          resyncCreditBalanceAfterFailure(get, myRequestId, capturedSaveId);
          if (text && !isRegenerate) await land(text, { words, brokeOff: true });
        }
      }
      // The reader has left this settlement's page: a first narration's text is kept with its save; an earlier one stays.
      if (disposition !== 'commit') endedAction('narration', 'stopped', { reason: 'moved_on', ms: Date.now() - startedAt }); if (text && disposition !== 'commit') await keepInRow(text);
    }
  },

  /**
   * Progress the AI narrative against a specific structural edit (AI-4b).
   *
   * Unlike `requestNarrative` (which rewrites from raw), progression evolves
   * the existing refined prose against a `changeType` + `changeLabel` pair
   * (from classifyChange). The server:
   *   • re-runs the Opus thesis with the prior thesis + the change as context
   *   • runs only the refinement passes PROGRESSION_AFFECTED_FIELDS marks
   *     affected for this changeType
   *   • preserves prior refined prose for every other pass
   *
   * Always behaves like a regenerate from the UI's perspective — old narrative
   * stays visible (dimmed) until the new one lands atomically. Chronicle gets
   * a `progression` entry tagged with `triggeredBy: changeLabel` so the DM
   * can see what prompted each evolution.
   *
   * Preconditions: settlement loaded, saveId present, an aiSettlement already
   * exists (can't progress nothing). The drift modal gates seismic changes
   * out on the client; if one sneaks through the server rejects it.
   */
  requestProgression: async (saveId, { changeType, changeLabel }) => {
    const { settlement, aiLoading, creditBalance, aiSettlement, aiDailyLife } = get();
    if (!settlement || aiLoading) return;

    if (!saveId) {
      set(state => { state.aiError = 'Save this settlement first to progress the AI narrative.'; });
      return;
    }
    if (!aiSettlement) {
      set(state => { state.aiError = 'Progress requires an existing narrative. Generate one first.'; });
      return;
    }
    if (!changeType || typeof changeType !== 'string') {
      set(state => { state.aiError = 'Progress requires a change type.'; });
      return;
    }

    const saveEntry = get().savedSettlements.find(s => s.id === saveId);
    const dossierNotes = saveEntry?.aiData?.dossierNotes || {};
    const aiGuidance = typeof dossierNotes.aiGuidance === 'string' ? dossierNotes.aiGuidance.trim() : '';
    const modelPreference = get().auth?.modelPreference;
    const cost = getAiCostForModel('progression', modelPreference);
    const elevated = get().isElevated();
    if (!elevated && (creditBalance == null || creditBalance < cost)) {
      set(state => { state.aiError = creditBalance == null ? CREDITS_UNREAD : creditsShortWords(cost, state.creditBalance); });
      track(EVENTS.AI_GENERATION_FAILED, { type: 'progression', error_kind: 'credits' }); endedAction('narration', 'refused', { reason: 'credits' });
      return;
    }

    track(EVENTS.AI_GENERATION_STARTED, {
      type: 'progression',
      fast_variant: isFastModelPreference(modelPreference),
      credits_cost: cost,
      is_regeneration: true, // progression is always regenerate-shaped
      canon_phase: canonPhaseOf(saveEntry),
    });
    const startedAt = Date.now();

    // F18/F19 — abort controller + monotonic token bound to this save.
    const capturedSaveId = saveId;
    const controller = new AbortController();
    const myRequestId = (get().aiRequestId || 0) + 1;
    const isCurrentRequest = () =>
      get().aiRequestId === myRequestId &&
      String(get().activeSaveId) === String(capturedSaveId);

    // Progression is always "regenerate-shaped": keep old aiSettlement
    // rendering (dimmed) until the new one is ready to swap in.
    set(state => {
      state.aiRequestId = myRequestId;
      state.aiAbortController = controller;
      state.aiRefundNotice = null;
      state.aiLoading = true;
      state.aiRegenerating = true;
      state.aiError = null;
      state.aiProgress = FIRST_AI_PROGRESS;
      state.aiPartialFailure = null;
    });

    // One line until the first part arrives (FIRST_AI_PROGRESS): nothing takes turns with it.

    // No pins travel with the request (the owner's words of 22:31 UTC on 2026-12-21).

    let fieldsDone = 0;

    try {
      const [{ generateNarrative }, checker] = await Promise.all([loadAiLib(), loadOverlayVerifier()]);
      const { result, creditsRemaining, partialFailure, failedFields } =
        await generateNarrative('progression', settlement, saveId, {
          changeType,
          changeLabel,
          aiGuidance,
          modelPreference,
          signal: controller.signal,
          priorNarrative: aiSettlement,
          priorDailyLife: aiDailyLife,
          onRefundFailure(notice) {
            set(state => { state.aiRefundNotice = notice; });
          },
          onField(fieldName, value, error) {
            if (!isCurrentRequest()) return;
            if (error) {
              fieldsDone += 1;
              set(state => {
                state.aiProgress = `\u26a0 ${fieldName} fell back to prior (${fieldsDone})`;
              });
              return;
            }
            fieldsDone += 1;
            const label = NARRATIVE_FIELD_LABELS[fieldName] || `Evolving ${fieldName}`;
            set(state => { state.aiProgress = `${label}\u2026 (${fieldsDone})`; });
          },
        });

      // F19 \u2014 progression is regenerate-shaped (old narrative still on screen);
      // a superseded run must not swap its evolved prose onto the new view.
      const disposition = aiRequestDisposition(get, myRequestId, capturedSaveId);
      if (disposition === 'abandon') return;
      if (disposition === 'release') {
        set(state => {
          state.aiLoading = false;
          state.aiRegenerating = false;
          state.aiProgress = '';
          state.aiAbortController = null;
        });
        return;
      }

      const sourceFingerprint = settlementFingerprint(settlement);

      // Tier 6.5: verify the evolved narrative against the source
      // settlement (progression v1 only refines existing prose).
      const verificationP = runOverlayVerifier(checker, settlement, result);
      logHardViolations(verificationP, 'requestProgression');

      set(state => {
        state.aiSettlement = result;
        state.aiDataVersion = Date.now();
        state.aiSourceFingerprint = sourceFingerprint;
        state.aiLoading = false;
        state.aiRegenerating = false;
        state.aiProgress = '';
        state.showNarrative = true;
        state.aiPartialFailure = partialFailure ? { failedFields: failedFields || [] } : null;
        state.aiViolations = verificationP;
        state.aiAbortController = null;
        if (typeof creditsRemaining === 'number') state.creditBalance = creditsRemaining;
      });
      get().bumpLifetimeNarrate?.();

      endedAction('narration', 'done', { ms: Date.now() - startedAt }); track(EVENTS.AI_GENERATION_COMPLETED, {
        type: 'progression',
        duration_band: durationBand(Date.now() - startedAt),
        partial_failure: !!partialFailure,
        failed_field_count: Array.isArray(failedFields) ? failedFields.length : 0,
      });
      reportVerifier('progression', verificationP);
      captureAiPolished(result, saveId, get().savedSettlements.find(s => s.id === saveId) || null);

      // Persist the evolved narrative. Daily life is carried through
      // unchanged — progression v1 doesn't touch it.
      const existingEntry = get().savedSettlements.find(s => s.id === saveId);
      const aiData = buildAiDataBlob(existingEntry?.aiData, {
        aiSettlement:         result,
        aiDailyLife:          get().aiDailyLife,
        narrativeMode:        'narrated',
        narrativeGeneratedAt: new Date().toISOString(),
        narrativeSourceFingerprint: sourceFingerprint,
      });
      layNarration(get, saveId, aiData);
      if (!(await persistSaveUpdate(saveId, { aiData }))) {
        set(state => { state.aiError = 'Progression generated but save failed. It may not persist across sessions.'; });
      }

      // Chronicle: record the progression with its human-readable trigger so
      // the DM can trace which edit drove which evolution.
      try {
        await get()._appendChronicleEntry(saveId, {
          reason: 'progression',
          triggeredBy: typeof changeLabel === 'string' && changeLabel ? changeLabel : null,
          // Thread THIS run's prose; progression carries the daily life captured
          // at run entry, never the live view, which a mid-call settlement
          // switch may have replaced.
          aiSettlement: result,
          aiDailyLife:  aiDailyLife ?? null,
        });
      } catch (chronErr) {
        console.error('Chronicle append (progression) failed:', chronErr);
      }
    } catch (e) {
      // F19 — 'abandon' leaves cleanup to the owner; otherwise release the lock.
      const disposition = aiRequestDisposition(get, myRequestId, capturedSaveId);
      if (disposition !== 'abandon') {
        set(state => {
          state.aiLoading = false;
          state.aiRegenerating = false;
          state.aiProgress = '';
          state.aiAbortController = null;
          // Old aiSettlement stays intact — progression never wrote partials
          // into the live object, so the user didn't lose anything.
          if (disposition === 'commit') state.aiError = e.message || 'Progression failed';
        });
        if (disposition === 'commit') {
          track(EVENTS.AI_GENERATION_FAILED, { type: 'progression', error_kind: errorKindFromError(e) }); endedAction('narration', 'failed', { reason: narrationReason(errorKindFromError(e)), ms: Date.now() - startedAt });
          resyncCreditBalanceAfterFailure(get, myRequestId, capturedSaveId);
        }
      }
    }
  },

  /**
   * Internal: append a chronicle entry to the saved settlement's ai_data.
   *
   * Called on narrative generation success (initial/regenerate) and on
   * revert-to-raw. Snapshots the CURRENT `aiSettlement` / `aiDailyLife`
   * from store state — so callers should invoke this BEFORE clearing those
   * fields (e.g. before the revert nulls them).
   *
   * Chronicle cap: ONE limit for every tier, CHRONICLE_LIMIT (unlimited full entries;
   *   the owner's tier law, 2026-11-09 — no tier read).
   *
   * Persist failure is logged but non-fatal: the generation/revert itself
   * succeeded from the user's perspective; only cross-session history is
   * at risk.
   *
   * Pre-canon regenerations are NOT recorded (owner decision, 2026-06-11):
   * before canonization a regenerate is exploratory churn, not history.
   * Owner scoped this to regenerations only — 'initial', 'progression',
   * and 'revert' keep recording regardless of phase.
   *
   * @param {string} saveId
   * @param {object} opts
   * @param {'initial'|'regenerate'|'progression'|'revert'} opts.reason
   * @param {string|null} [opts.triggeredBy]
   * @param {'full'|'summary'} [opts.mode='full']
   * @param {object|null} [opts.aiSettlement] - this run's own aiSettlement prose; preferred over the live store view so a mid-generation settlement switch can't bleed another save's prose into this entry
   * @param {object|null} [opts.aiDailyLife] - this run's own aiDailyLife prose; same mid-switch guard as aiSettlement
   */
  // The chronicle append + tier rotation lane lives in ./aiChronicleAppend.js;
  // the key stays here because three call sites reach it as get()._appendChronicleEntry.
  _appendChronicleEntry: async (saveId, opts) => appendChronicleEntryAction(get, saveId, opts),

  // The dossier-notes lane (the pins left 2026-12-21) lives in ./aiDossierPinActions.js; the
  // keys stay here so the slice literal remains the census surface.
  updateDossierNotes: async (saveId, notes = {}) => updateDossierNotesAction(get, saveId, notes),

  /**
   * Hydrate the AI session state from a saved entry's ai_data blob.
   * Called when a saved settlement is opened for viewing/editing so the
   * persisted narrative shows up immediately.
   */
  hydrateAiFromSave: (saveEntry) => {
    const blob = saveEntry?.aiData || {};
    set(state => {
      state.aiSettlement     = blob.aiSettlement || null;
      state.aiDailyLife      = blob.aiDailyLife  || null;
      state.aiDataVersion    = blob.narrativeGeneratedAt ? new Date(blob.narrativeGeneratedAt).getTime() : null;
      state.aiSourceFingerprint = blob.narrativeSourceFingerprint || null;
      state.showNarrative    = blob.narrativeMode === 'narrated' && !!blob.aiSettlement;
      state.aiError          = null;
      state.aiProgress       = '';
      state.aiPartialFailure = null;
      // Identity hygiene: opening a save establishes a NEW settlement identity,
      // so every ai-identity field must be (re)set together — otherwise the
      // previous view's verifier report or refund notice bleeds onto this one.
      // The persisted blob carries neither (they're session-derived), so both
      // reset to null; a fresh commit repopulates aiViolations.
      state.aiViolations     = null;
      state.aiRefundNotice   = null;
    });
  },

  /**
   * Apply a cosmetic rename (NPC, faction, or settlement name) through every
   * string leaf of the save's ai_data blob. Safe no-op when the save has no
   * narrative yet. Persists through to Supabase and mirrors the change into
   * both the savedSettlements entry and (if it's the currently viewed save)
   * the in-session aiSettlement/aiDailyLife state.
   *
   * This is the cosmetic tier of the AI-2 change classifier — mechanical
   * substitution is semantically safe, no credit spend, no user confirm.
   */
  applyCosmeticRename: ({ saveId, oldName, newName, kind, power, selfId }) => {
    if (!saveId || !oldName || oldName === newName) return Promise.resolve();
    // POINT 124c (K2-10): THE RENAMES OF ONE SAVE REACH THE AI COPY IN THE ORDER THEY ARE CALLED, EACH READING WHAT THE ONE
    // BEFORE WROTE. This read the saved row, awaited its lazy modules, then wrote what it computed from the row it had read, so
    // two renames of one commit read the same row and the later write erased the earlier. Each call now waits on the save's
    // last one and reads the row only after its own modules are in hand: the order is the code's, not the network's.
    const cosmeticRenameTail = cosmeticRenameTailOf(get);
    const prior = cosmeticRenameTail.get(saveId) || Promise.resolve();
    /** @type {Promise<unknown>} */ let persisted = Promise.resolve();
    const step = prior.then(async () => {
      const { applyRenameToAiData, applyTownRenameToAiData, applyPersonRenameToAiData, applyPowerRenameToAiData } = await import('../lib/narrativeMutations.js');
      // POINT 124's cure (K2-3 (B)): a TOWN's rename takes the record's cascade rule (its shields, its do-nothing rule) by the
      // one helper, over the saved record's other names; K2-10: a PERSON's takes the same rule; 124e (rulings 124e-2, 124e-7):
      // a POWER's copy is a second target of the record's own cascade (`factionRename.js :: powerRenameOfAiCopy`; `power.host`
      // names the renamed power's settlement on a NEIGHBOUR save, whose copy takes only its keyed links).
      const rules = kind === 'town' ? await import('../domain/townRename.js') : null;
      const personRules = kind === 'person' ? await import('../domain/factionRename.js') : null; // K12-S13: the record's own cascade (lazy)
      const powerRules = kind === 'power' ? await import('../domain/factionRename.js') : null;
      const state = get();
      const entry = state.savedSettlements.find(s => s.id === saveId);
      if (!entry) return;
      const nextAiData = kind === 'town' && rules
        ? applyTownRenameToAiData(entry.aiData, oldName, newName, rules.townNameRewrite(entry.settlement, oldName, newName))
        : kind === 'person' && personRules
          ? applyPersonRenameToAiData(entry.aiData, oldName, newName, personRules.personAiCopyPass(entry.settlement, entry.aiData?.aiSettlement, oldName, newName, selfId))
          : kind === 'power' && powerRules
            ? applyPowerRenameToAiData(entry.aiData, powerRules.powerRenameOfAiCopy(entry.settlement, oldName, newName, power || {}))
            : applyRenameToAiData(entry.aiData, oldName, newName);
      // If nothing changed (no narrative, or the name didn't appear anywhere),
      // skip the network round-trip.
      if (nextAiData === entry.aiData) return;

      // Update the session view first if this is the active save — keeps the
      // UI responsive even if the persist round-trip takes a moment. The guard
      // must check the save IS active (ported master fix): renaming a non-active
      // save must never overwrite the on-screen save's prose.
      if (state.activeSaveId === saveId && (state.aiSettlement || state.aiDailyLife)) {
        set(s => {
          if (nextAiData.aiSettlement) s.aiSettlement = nextAiData.aiSettlement;
          if (nextAiData.aiDailyLife)  s.aiDailyLife  = nextAiData.aiDailyLife;
        });
      }
      get().updateSavedSettlement(saveId, { aiData: nextAiData });
      // Non-fatal: in-memory state is correct and the outbox owns the retry, so no
      // aiError is surfaced — the rename DID succeed from the user's perspective.
      // Issued in order inside the step; the NEXT rename need not wait for the network, only for this write.
      persisted = persistSaveUpdate(saveId, { aiData: nextAiData });
    });
    cosmeticRenameTail.set(saveId, step.catch(() => {}));
    narrationFollowing(saveId, step); return step.then(() => persisted).then(() => undefined);
  },

  /**
   * Revert the current settlement to its raw (pre-AI) view AND persist.
   * Clears aiSettlement + aiDailyLife on the save, flips mode to 'raw',
   * but preserves chronicle + pinnedNpcs so prior progression history is
   * not lost (they're additive DM-facing metadata, not display state).
   */
  revertCurrentToRaw: async (saveId) => {
    if (!saveId) {
      set(state => { state.aiError = 'No save to revert.'; });
      return;
    }
    // Captured at entry (ported master fix): the on-screen session view is only
    // nulled below when the reverted save IS the active one — reverting a
    // non-active save must not blank the save the user is currently reading.
    const stillActive = get().activeSaveId === saveId;

    // Chronicle FIRST: snapshot the narrative we're about to discard as a
    // summary-mode entry. We call this BEFORE nulling state so the snapshot
    // reads the still-live aiSettlement/aiDailyLife. Summary-at-birth matches
    // user intent — they explicitly asked to drop the narrative, so retaining
    // the full payload would contradict that. Thesis + summaryText survive
    // so the chronicle still shows WHAT was reverted.
    try {
      if (get().aiSettlement || get().aiDailyLife) {
        await get()._appendChronicleEntry(saveId, { reason: 'revert', mode: 'summary' });
      }
    } catch (chronErr) {
      console.error('Chronicle append (revert) failed:', chronErr);
    }

    // Re-read the entry AFTER the chronicle update so buildAiDataBlob picks
    // up the freshly-appended entry and preserves it through the revert write.
    const existingEntry = get().savedSettlements.find(s => s.id === saveId);
    const aiData = buildAiDataBlob(existingEntry?.aiData, {
      aiSettlement:         null,
      aiDailyLife:          null,
      narrativeMode:        'raw',
      narrativeGeneratedAt: null,
      narrativeSourceFingerprint: null,
    });
    // Session-view null only when the reverted save is the one on screen; the
    // persisted raw write below happens for the TARGET save regardless.
    if (stillActive) {
      set(state => {
        state.aiSettlement     = null;
        state.aiDailyLife      = null;
        state.aiDataVersion    = null;
        state.aiSourceFingerprint = null;
        state.showNarrative    = false;
        state.aiPartialFailure = null;
        state.aiError          = null;
      });
    }
    // Local mirror first (it used to sit INSIDE the try, after the await, so a
    // failed cloud write left the cached row still carrying the reverted-away
    // prose while the durable write was queued to remove it — the two disagreed).
    layNarration(get, saveId, aiData);
    if (!(await persistSaveUpdate(saveId, { aiData }))) {
      set(state => { state.aiError = 'The narrative is removed here, but not from your account yet. This browser tries again.'; });
    }
  },
});
