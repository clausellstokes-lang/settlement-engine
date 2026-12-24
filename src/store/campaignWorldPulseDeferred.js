/**
 * campaignWorldPulseDeferred — low-frequency World Pulse mutation bodies.
 *
 * campaignWorldPulseSlice owns the eager public actions. It performs every
 * cheap synchronous guard before the first await, captures the account/session
 * fence, and loads this module only after an action has real work to do. This
 * module owns the post-load orchestration: revalidate the captured session,
 * resolve any heavier domain or telemetry dependency, mutate the shared Immer
 * store, and persist the snapshot produced by that exact mutation.
 *
 * That split is architectural, not cosmetic. None of the simulation profile,
 * proposal, party-impact, regional, or spatial graphs below may enter the
 * anonymous first-paint closure. Conversely, a lazy import is an async boundary:
 * every body must recheck `isSessionCurrent` before it reads or writes owner data.
 * Workflows that also conflict with a running/paused advance repeat those guards
 * after loading, because the campaign can enter either state while the chunk is
 * in flight.
 *
 * Return shapes remain the public slice contract. Session changes therefore map
 * to each action's established no-op shape (`null`, `false`, or a typed result)
 * instead of introducing a shared normalized result envelope.
 */
import {
  appendWizardNewsEntries,
  ensureRegionalGraph,
  ensureWizardNewsFeed,
} from '../domain/region/index.js';
import {
  canonizeWorldState,
  ensureWorldState,
} from '../domain/worldPulse/worldState.js';
import { normalizeSimulationRules } from '../domain/worldPulse/simulationRules.js';
// EM-E1 — the rewind's registry half (design §12.1; ARCH §6). `revertTick` is EM-C1's
// re-append and `retractDecreesOfTick` is the tick hook's inverse of `markApplied`;
// neither reaches a writer, and neither is a symbol
// tests/lint/editMutationPath.walker.test.js watches (that roster is `makeOp`,
// `validateOp`, `OP_TYPES` and `applyEdit`). This module is NOT in the eager first-paint
// graph — measured against `EAGER_FIRST_PAINT_MODULES` — so the two leaves it pulls in
// ride the deferred pulse chunk they already belong to.
import { DECREE_STATUSES, revertTick } from '../domain/edit/registry.js';
import { retractDecreesOfTick } from '../domain/worldPulse/decreeHook.js';
import {
  contentRuntimeFromCampaignBinding,
} from '../domain/content/contentEnvironment.js';
import {
  cloneJson,
  cacheCampaignState,
  syncCampaignSnapshot,
  flushWorldPulsePersist,
  findActiveCampaign,
  campaignSettlements,
  captureCampaignSession,
  isCurrentCampaignSession,
  parkedIntervalUndoSnapshot,
} from './campaignSliceShared.js';
import {
  applyWorldPulseResultToState,
  capturePulseSnapshot,
} from './campaignPulseHelpers.js';
import { track, EVENTS } from '../lib/analytics.js';
import { extractRegionalGraphSnapshot } from '../lib/regionalFingerprint.js';
import { carryChangeLog } from '../domain/changeLog/carryChangeLog.js'; import { foldNow } from '../lib/settlementDoor.js'; // GOVERNMENT ONE 3: a stored settlement comes in folded

const AUTH_SESSION_CHANGED_RESULT = Object.freeze({
  ok: false,
  reason: 'auth_session_changed',
});

// ── Read-only preview + delegated canon/ripple sessions ────────────────────

/**
 * Build a read-only pulse preview from the campaign snapshot captured by the
 * eager wrapper. The wrapper handles not-found/frozen checks synchronously; this
 * body fences the captured snapshot after the heavy preview module has loaded.
 *
 * @param {{
 *   state: any,
 *   campaign: any,
 *   campaignId: string,
 *   interval: string,
 *   options: { simulationRules?: any, now?: string|number },
 *   isSessionCurrent: () => boolean,
 * }} args
 * @returns {Promise<any|null>} The domain preview, or null when ownership changed.
 */
export async function runPreviewCampaignWorldPulse({
  state,
  campaign,
  campaignId,
  interval,
  options,
  isSessionCurrent,
}) {
  const { previewCampaignWorldPulse } = await import(
    '../domain/worldPulse/advanceCampaignWorld.js'
  );
  // `state` and `campaign` were captured before the import. Never consume that
  // owner-scoped snapshot after auth has replaced the store beneath the action.
  if (!isSessionCurrent()) return null;
  const previewCampaign = cloneJson(campaign);
  if (options.simulationRules) {
    previewCampaign.worldState = {
      ...(previewCampaign.worldState || {}),
      simulationRules: normalizeSimulationRules(options.simulationRules),
    };
  }
  const settlements = campaignSettlements(state, campaignId);
  const contentRuntime = contentRuntimeFromCampaignBinding(
    previewCampaign.contentBinding,
  );
  const preview = previewCampaignWorldPulse({
    campaign: previewCampaign,
    saves: cloneJson(settlements),
    interval,
    now: typeof options.now === 'number'
      ? new Date(options.now).toISOString()
      : options.now,
    customContent: contentRuntime.customContent,
    // ADVANCE-EPOCH: INHERIT, NEVER MINT (docs/DESIGN_FP_ARCH_EP.md §3c consumer table).
    // Predicting the actual future is this surface's entire job, so it must be handed the
    // SAME epoch the committed advance would use — the campaign's PENDING epoch, parked on
    // the paused-advance cursor, or none. A preview that minted its own would show the DM a
    // future the Advance button then refuses to produce. ⚠ The preview does NOT travel
    // through advanceInterval's tickArgs, so the epoch is added to THIS literal.
    advanceEpoch: previewCampaign.worldState?.pausedAdvance?.advanceEpoch || null,
  });
  track(EVENTS.WORLD_PULSE_PREVIEWED, {
    interval,
    settlement_count: settlements.length,
    proposal_count: Array.isArray(preview?.proposals) ? preview.proposals.length : 0,
  });
  return preview;
}

/**
 * Cross the deferred-mutation boundary into the spatial canon session.
 *
 * Entitlement, generated-map, and initial advance/pause guards stay synchronous
 * in the eager wrapper. The advance/pause checks repeat after this import because
 * the campaign may have entered an interval while the chunk was loading.
 *
 * @param {{
 *   set: Function,
 *   get: Function,
 *   campaignId: string,
 *   options: {
 *     captureSpatialPack?: (ctx:{campaignId:string, get:Function}) =>
 *       Promise<{pack:any, placements:Array<{id:any,cellId:any}>}|null>,
 *   },
 *   sessionFence: any,
 *   isSessionCurrent: () => boolean,
 * }} args
 * @returns {Promise<{
 *   ok: boolean,
 *   reason?: string,
 *   spatialCanonVersion?: number,
 *   digestBytes?: number,
 * }>}
 */
export async function runCanonizeCampaignWorldSpatial({
  set,
  get,
  campaignId,
  options,
  sessionFence,
  isSessionCurrent,
}) {
  const { runSpatialCanonize } = await import('./campaignSpatialCanonize.js');
  // The lazy load yielded. Revalidate both owner and mutation exclusivity at the
  // last boundary this bridge owns before the spatial session captures the map.
  if (!isSessionCurrent()) return AUTH_SESSION_CHANGED_RESULT;
  if (get().isAdvanceInFlight(campaignId)) {
    return { ok: false, reason: 'advance_in_flight' };
  }
  if (get().getPausedAdvance(campaignId)) {
    return { ok: false, reason: 'advance_paused' };
  }
  return runSpatialCanonize({
    set,
    get,
    campaignId,
    options,
    sessionFence,
    isSessionCurrent,
  });
}

/**
 * Delegate a non-party canon relationship event to its heavier lazy session.
 * The relationship session owns its orphan guard, atomic graph/world mutation,
 * and snapshot persist; this bridge owns the surrounding auth-session fence.
 *
 * @param {{
 *   set: Function,
 *   campaignId: string,
 *   event: any,
 *   homeId: string|number,
 *   now?: string|null,
 *   isSessionCurrent: () => boolean,
 * }} args
 * @returns {Promise<any|{ok:false, reason:string}>}
 */
export async function runRecordCanonRelationshipRipple({
  set,
  campaignId,
  event,
  homeId,
  now,
  isSessionCurrent,
}) {
  const { runRecordCanonRelationshipRipple: record } = await import(
    './campaignCanonRelationshipSession.js'
  );
  // Do not hand owner A's event to the relationship session after the store has
  // moved to owner B. Recheck again after its persistence await before returning.
  if (!isSessionCurrent()) return AUTH_SESSION_CHANGED_RESULT;
  const result = await record({ set, campaignId, event, homeId, now });
  return isSessionCurrent() ? result : AUTH_SESSION_CHANGED_RESULT;
}

/**
 * Restore a canon relationship edge from its undo snapshot through the same
 * lazy session as the forward ripple. The eager wrapper validates the snapshot
 * and blocks an in-flight advance; this bridge preserves the owner fence across
 * the delegated mutation and persistence await.
 *
 * @param {{
 *   set: Function,
 *   campaignId: string,
 *   snapshot: any,
 *   now?: string|null,
 *   isSessionCurrent: () => boolean,
 * }} args
 * @returns {Promise<any|{ok:false, reason:string}>}
 */
export async function runReverseCanonRelationshipRipple({
  set,
  campaignId,
  snapshot,
  now,
  isSessionCurrent,
}) {
  const { runReverseCanonRelationshipRipple: reverse } = await import(
    './campaignCanonRelationshipSession.js'
  );
  // The nested lazy import is another owner boundary; the caller's synchronous
  // guard alone cannot authorize work after it resolves.
  if (!isSessionCurrent()) return AUTH_SESSION_CHANGED_RESULT;
  const result = await reverse({ set, campaignId, snapshot, now });
  return isSessionCurrent() ? result : AUTH_SESSION_CHANGED_RESULT;
}

// ── Canon state + simulation control profile ───────────────────────────────

/**
 * Canonize the campaign world, optionally projecting the active settlement
 * layouts into the spatial substrate sidecar when that control is enabled.
 *
 * Realm-shape analytics and spatial derivation are best-effort enrichments:
 * neither may block the authoritative canon write. The owner/session fence and
 * advance/pause guards, by contrast, are authoritative and fail closed.
 *
 * @param {{
 *   set: Function,
 *   get: Function,
 *   campaignId: string,
 *   isSessionCurrent: () => boolean,
 * }} args
 * @returns {Promise<any|null>} The persisted world state, or null on a no-op.
 */
export async function runCanonizeCampaignWorld({
  set,
  get,
  campaignId,
  isSessionCurrent,
}) {
  if (!isSessionCurrent()) return null;
  let realmShape = null;
  // Resolve optional telemetry before entering the Immer producer so it can
  // flatten the live draft into plain values without joining the eager bundle.
  try {
    ({ realmShape } = await import('../lib/constructionUsage.js'));
  } catch {
    // Optional telemetry must never block canonization.
  }
  if (!isSessionCurrent()) return null;

  let spatialSubstrate = /** @type {any} */ (null);
  const campaignAtLoad = findActiveCampaign(get().campaigns, campaignId);
  const rules = /** @type {any} */ (campaignAtLoad?.worldState)?.simulationRules;
  if (rules?.spatialConsequenceEnabled === true) {
    // Spatial consequence is a projection of the active layouts at canon time.
    // A dark world neither loads the derivation graph nor materializes the key.
    try {
      const { deriveCampaignSubstrates } = await import('../lib/spatialSubstrateDerive.js');
      if (!isSessionCurrent()) return null;
      const prior = /** @type {any} */ (campaignAtLoad?.worldState)
        ?.spatialLedgers?.spatialSubstrate ?? null;
      spatialSubstrate = deriveCampaignSubstrates(
        campaignSettlements(get(), campaignId),
        prior,
      );
    } catch {
      // Spatial substrate is optional; the ordinary canonization still lands.
    }
  }

  // Optional imports above yielded. Recheck owner and interval exclusivity at
  // the actual write boundary so a late advance cannot overwrite this canon.
  if (!isSessionCurrent()) return null;
  if (get().isAdvanceInFlight(campaignId) || get().getPausedAdvance(campaignId)) {
    return null;
  }

  let campaignPersist = /** @type {any} */ (null);
  let settlementCount = 0;
  let regionalSnapshot = /** @type {any} */ (null);
  let realmShapeSummary = /** @type {any} */ (null);
  const now = new Date().toISOString();
  // Canon state and the cached persistence snapshot are minted in one producer;
  // the async persist below must send this exact post-mutation snapshot.
  set(state => {
    const campaign = findActiveCampaign(state.campaigns, campaignId);
    if (!campaign) return;
    const saves = campaignSettlements(state, campaignId);
    settlementCount = saves.length;
    campaign.worldState = canonizeWorldState(campaign.worldState, now, campaign);
    // No derived substrate means no spatialLedgers write: the disabled path
    // remains byte-identical to ordinary canonization.
    if (spatialSubstrate) {
      campaign.worldState = /** @type {any} */ ({
        ...(/** @type {any} */ (campaign.worldState)),
        spatialLedgers: {
          ...(/** @type {any} */ (campaign.worldState).spatialLedgers || {}),
          spatialSubstrate,
        },
      });
    }
    // Flatten draft-backed topology values before Immer revokes the producer.
    regionalSnapshot = extractRegionalGraphSnapshot(campaign.regionalGraph);
    if (realmShape) realmShapeSummary = realmShape(campaign.regionalGraph, saves);
    campaign.updatedAt = now;
    campaignPersist = cacheCampaignState(state);
  });

  if (campaignPersist) {
    // Analytics describes the committed snapshot. Persistence remains the
    // authoritative awaited effect and carries the same session fence.
    track(
      EVENTS.WORLD_CANONIZED,
      { settlement_count: settlementCount, ...(realmShapeSummary || {}) },
      { subjectId: campaignId },
    );
    if (regionalSnapshot) track(EVENTS.REGIONAL_GRAPH_SNAPSHOT, regionalSnapshot);
    await syncCampaignSnapshot(
      campaignPersist.snapshot,
      campaignId,
      campaignPersist,
      isSessionCurrent,
    );
    if (!isSessionCurrent()) return null;
  }
  return campaignPersist?.snapshot
    ?.find(campaign => campaign.id === campaignId)
    ?.worldState || null;
}

/**
 * Merge and canonicalize a simulation-rules patch, append any ruleset receipt
 * and Wizard News entry produced by the control layer, then persist atomically.
 *
 * @param {{
 *   set: Function,
 *   get: Function,
 *   campaignId: string,
 *   patch: Record<string, any>,
 *   isSessionCurrent: () => boolean,
 * }} args
 * @returns {Promise<any|null>} The persisted canonical rules, or null on a no-op.
 */
export async function runUpdateCampaignSimulationRules({
  set,
  get,
  campaignId,
  patch,
  isSessionCurrent,
}) {
  if (!isSessionCurrent()) return null;
  const [{ prepareRulesUpdate }, { extractSimulationRules }] = await Promise.all([
    import('../domain/worldPulse/simulationProfile.js'),
    import('../lib/pulseFingerprint.js'),
  ]);
  // Rules/profile imports yield. Repeat every guard that protects the wholesale
  // worldState commit before preparing or writing from the now-current campaign.
  if (!isSessionCurrent()) return null;
  if (get().isAdvanceInFlight(campaignId) || get().getPausedAdvance(campaignId)) {
    return null;
  }

  let campaignPersist = /** @type {any} */ (null);
  let normalizedRules = /** @type {any} */ (null);
  const now = new Date().toISOString();
  // `prepareRulesUpdate` is the single normalization/receipt choke point. Keep
  // its plain result and the persistence snapshot inside one atomic store write.
  set(state => {
    const campaign = findActiveCampaign(state.campaigns, campaignId);
    if (!campaign) return;
    const worldState = ensureWorldState(campaign.worldState, campaign);
    const prepared = prepareRulesUpdate(
      worldState,
      patch || {},
      campaign.wizardNews,
      now,
    );
    normalizedRules = prepared.canonical;
    campaign.worldState = prepared.nextWorldState;
    if (prepared.nextWizardNews) campaign.wizardNews = prepared.nextWizardNews;
    campaign.updatedAt = now;
    campaignPersist = cacheCampaignState(state);
  });

  if (campaignPersist) {
    // Emit canonical values (not only changed keys), then persist the same cached
    // snapshot. The session callback prevents a stale owner write after the await.
    track(
      EVENTS.SIMULATION_RULES_UPDATED,
      extractSimulationRules(normalizedRules, Object.keys(patch || {})),
    );
    await syncCampaignSnapshot(
      campaignPersist.snapshot,
      campaignId,
      campaignPersist,
      isSessionCurrent,
    );
    if (!isSessionCurrent()) return null;
  }
  return campaignPersist?.snapshot
    ?.find(campaign => campaign.id === campaignId)
    ?.worldState?.simulationRules || null;
}

// ── Session-scoped pulse undo ──────────────────────────────────────────────

// R-1 proposal-undo ring (carried from R-0, queue #5): the per-campaign cap on
// retained pre-APPLY snapshots. Deliberately its own small constant, NOT the
// advance stack's PULSE_UNDO_CAP: proposal snapshots live in the SEPARATE
// `proposalUndoStack` array, so proposal traffic is structurally incapable of
// evicting a pre-advance snapshot (the R-0 cap-flood finding). 5 because the
// ring covers the adjudication desk's "wrong click" window — applies land in
// bursts (up to 80 pending proposals), each snapshot deep-clones the campaign
// world + every member save, and deeper time travel is the advance ring's job.
export const PROPOSAL_UNDO_CAP = 5;

/** Per-campaign LOGICAL advance depth — the clock-independent happens-before
 *  between the two undo rings. A proposal entry stamps this at push; it is
 *  restorable only while the campaign's advance depth still EQUALS its stamp
 *  (an advance landing after the apply raises the depth; undoing the advance
 *  either restores the stamp's depth or prunes the entry as a stale future).
 *
 *  R-1 MUST-FIX (ring-guard saturation): this MUST read the session counter
 *  `advanceSeqByCampaign`, never a count of RETAINED pulseUndoStack entries.
 *  The advance body caps retention at PULSE_UNDO_CAP with oldest-eviction, so a
 *  retained-entry count saturates at the cap: after the cap-th advance every
 *  further advance left the "depth" unchanged and the coherence guard below
 *  passed STALE proposal snapshots (a pre-apply world restored over newer
 *  advances). The counter is incremented by the advance push site itself and is
 *  untouched by eviction; runUndoLastPulse decrements it as it pops, so the
 *  legitimate newest-act-first walk (undo the advance, then the apply) keeps
 *  working. Pre-saturation the two definitions agree exactly. */
function advanceDepthOf(state, campaignId) {
  return Number(state.advanceSeqByCampaign?.[String(campaignId)]) || 0;
}

/** The one spelling of the applied status, taken from EM-C1 rather than re-typed. */
const DECREE_APPLIED = DECREE_STATUSES[0];

/**
 * ⭐ EM-E1 — THE REWIND'S REGISTRY HALF (design §2.5a and §12.1; ARCH §6), for ONE save.
 *
 * A whole-state restore alone is not the rewind the design describes. The snapshot's
 * registry already holds the rewound tick's decrees as PENDING in their own order, which
 * is most of it — but a restore also throws away every entry the DM staged AFTER the
 * snapshot, and "a rewind never loses a decree and never reorders one". So EM-C1's
 * `revertTick` re-appends the later-staged entries from the PRE-UNDO registry, each
 * keeping its `orderIndex` verbatim, and an id in both takes the RESTORED row because the
 * snapshot is the authority for anything the tick touched.
 *
 * ⛔ WHY THE STALE STAMPS ARE EXACT AND NEED NO TICK ARITHMETIC. A later-staged entry is
 * one the snapshot does not hold, so it came into being AFTER the state being restored
 * to; if it is nonetheless APPLIED, it was applied by a tick this restore is undoing —
 * always, by construction. Those are precisely the `tickRef`s handed to the tick hook's
 * `retractDecreesOfTick`, which returns them to the waiting sequence with their chronicle
 * lines retracted. Reading the refs off the rows rather than computing a tick RANGE is
 * what makes this correct for both callers of the chokepoint at once: the advance undo
 * rewinds a whole interval (one snapshot, N ticks), while the proposal undo rewinds no
 * tick at all, and on that path an entry the snapshot already holds as applied is history
 * and is left exactly as it is (THE PROMISE).
 *
 * ⛔ DORMANT BY CONSTRUCTION: a save with no live registry returns `undefined` and its
 * restored settlement is written back untouched, so no save grows a `decrees` key it did
 * not have and nothing changes for any world without decrees.
 *
 * @param {any} restoredDecrees the snapshot's registry for this save
 * @param {any} liveDecrees the PRE-UNDO registry for the same save
 * @returns {any} the merged registry, or undefined when there is nothing to merge
 */
function rewoundDecrees(restoredDecrees, liveDecrees) {
  if (!Array.isArray(liveDecrees) || liveDecrees.length === 0) return undefined;
  const restored = Array.isArray(restoredDecrees) ? restoredDecrees : [];
  const held = new Set(restored.map(row => String(row?.id ?? '')));
  const staleRefs = new Set();
  for (const row of liveDecrees) {
    if (row?.status !== DECREE_APPLIED || !row?.tickRef) continue;
    if (!held.has(String(row?.id ?? ''))) staleRefs.add(String(row.tickRef));
  }
  let later = liveDecrees;
  // The narrowing is the type floor's, not a defence: the verb returns what it was handed
  // when no entry carried the ref, and a registry is an array on both branches. This file
  // is baselined at ZERO full-config type errors and a cast would be the wrong cure.
  for (const tickRef of staleRefs) {
    const retracted = retractDecreesOfTick(later, tickRef);
    if (Array.isArray(retracted)) later = retracted;
  }
  return cloneJson(revertTick(restored, later));
}

/**
 * ⭐ EM-C1c — THE REWIND'S CHRONICLE HALF (U98; judgment 306; design §12.1, §2.6), for ONE
 * save: the ADDRESSES of the chronicle lines the undone tick wrote.
 *
 * EM-C1b gave an applied decree a line in the campaign's own `chronicles[]` and measured
 * what the rewind then did with it: `[undo=true, chroniclesBefore=1, chroniclesAfter=1,
 * decreeStatus='pending', chronicleRef=undefined]`. The registry half above was already
 * right — the decree went back to the waiting sequence and `retractDecreesOfTick` took its
 * reference off — and that is exactly what made the surviving line an ORPHAN: a sentence
 * in the realm's scrollback about an act the realm no longer remembers ordering, with
 * nothing left pointing at it.
 *
 * ⛔ BY ADDRESS, NEVER BY LENGTH, AND THE ORDER IS THE MEASUREMENT THAT SAYS SO.
 * `appendCampaignChronicle` PREPENDS, so a line the wizard's paid AI prose writes AFTER
 * the advance sits AHEAD of the tick's own line. A retraction that trusted a count, a
 * length or an index would delete the table's newest paid sentence and keep the one it
 * meant to remove (case C1c-2 drives exactly that order through the real writer). So the
 * lines are removed by the addresses the tick minted, and no other hand can collide with
 * one: the hook writes `decree:<id>` at the instant of application, `decreeChronicleLine`
 * records the line under that same reference, and every other entry takes the store's own
 * `chronicle_<campaign>_<tick>_<stamp>` id.
 *
 * ⛔ WHY THE SNAPSHOT NEED CARRY NOTHING NEW. The addresses are read off the LIVE rows this
 * restore is about to replace, by the same reasoning `rewoundDecrees` gives for reading
 * refs rather than computing a tick RANGE: a decree the snapshot already holds as APPLIED
 * was applied before the state being restored to, so its line is HISTORY and stays (THE
 * PROMISE) — which is what keeps the one chokepoint correct for both of its callers at
 * once, the advance undo rewinding a whole interval and the proposal undo rewinding no
 * tick at all. Nothing is added to `capturePulseSnapshot`, so the session snapshot's shape
 * is untouched and the promotion census's `reads:` sentence still describes it exactly.
 *
 * ⛔ DORMANT BY CONSTRUCTION, like its sibling: a save with no live registry contributes
 * nothing, and an empty set leaves the campaign's chronicle untouched — no realm grows a
 * `chronicles` key it did not have.
 *
 * @param {any} restoredDecrees the snapshot's registry for this save
 * @param {any} liveDecrees the PRE-UNDO registry for the same save
 * @param {Set<string>} into the campaign-wide address set this save contributes to
 * @returns {void}
 */
function collectRetractedChronicleRefs(restoredDecrees, liveDecrees, into) {
  if (!Array.isArray(liveDecrees) || liveDecrees.length === 0) return;
  const restored = Array.isArray(restoredDecrees) ? restoredDecrees : [];
  const appliedBefore = new Set(restored
    .filter(row => row?.status === DECREE_APPLIED)
    .map(row => String(row?.id ?? '')));
  for (const row of liveDecrees) {
    if (row?.status !== DECREE_APPLIED) continue;
    if (typeof row?.chronicleRef !== 'string' || row.chronicleRef === '') continue;
    if (appliedBefore.has(String(row?.id ?? ''))) continue;
    into.add(row.chronicleRef);
  }
}

/**
 * Restore one full pre-pulse/pre-apply snapshot onto the Immer draft: the
 * campaign world unit (worldState + regionalGraph + wizardNews), every member
 * save the snapshot carries, and the live active view when it belongs to this
 * campaign. Shared chokepoint for BOTH undo verbs (advance + proposal) so their
 * restore semantics can never drift. Mutates `state`/`campaign`, appends the
 * save writes to `persistUpdates`, returns nothing.
 */
function restorePulseSnapshotOnDraft(
  state,
  campaign,
  snapshot,
  stamp,
  persistUpdates,
  deleteSaveIds,
) {
  // Campaign world, topology, and news are one undo unit.
  campaign.worldState = ensureWorldState(snapshot.worldState, campaign);
  campaign.regionalGraph = ensureRegionalGraph(snapshot.regionalGraph, { now: stamp });
  campaign.wizardNews = ensureWizardNewsFeed(snapshot.wizardNews, { now: stamp });
  campaign.updatedAt = stamp;

  // WR-3 birth inverse: remove only a still-attached save carrying the exact
  // birth token this snapshot says the advance created.  A child detached or
  // rehomed since then is user-owned current state and is deliberately left
  // alone, matching the existing "detached saves are not rewound" doctrine.
  let removedActiveBirth = false;
  const attached = new Set((campaign.settlementIds || []).map(String));
  const removable = new Set();
  for (const born of Array.isArray(snapshot.memberBirths) ? snapshot.memberBirths : []) {
    const saveId = String(born?.saveId || '');
    const birthId = String(born?.birthId || '');
    if (!saveId || !birthId || !attached.has(saveId)) continue;
    const save = state.savedSettlements.find(item => String(item.id) === saveId);
    if (String(save?.settlement?.parentRef?.birthId || '') !== birthId) continue;
    removable.add(saveId);
    deleteSaveIds.push(saveId);
    if (state.activeSaveId != null && String(state.activeSaveId) === saveId) {
      removedActiveBirth = true;
    }
  }
  if (removable.size) {
    campaign.settlementIds = (campaign.settlementIds || [])
      .filter(id => !removable.has(String(id)));
    state.savedSettlements = state.savedSettlements
      .filter(save => !removable.has(String(save.id)));
  }

  const memberIds = new Set((campaign.settlementIds || []).map(String));
  // EM-E1: the merged registry per save, kept so the LIVE ACTIVE VIEW below is rewound to
  // the same rows as its library entry. The layer is applied on write (design §12's
  // finding 5 — every reader sees one record), so a view and a row that disagreed about
  // the registry would be exactly the split this estate refuses.
  const rewoundBySave = new Map();
  // EM-C1c: the addresses of the chronicle lines the undone tick wrote, gathered across
  // the saves this restore actually rewinds. A DETACHED member is deliberately absent —
  // its registry is not rewound either, so its lines are not the tick's to retract.
  /** @type {Set<string>} */
  const retractedChronicleRefs = new Set();
  // Membership is read at undo time. A save detached since the snapshot must
  // not be silently rewound by an older campaign snapshot.
  for (const saved of snapshot.saves || []) {
    if (!memberIds.has(String(saved.id))) continue;
    const savedIndex = state.savedSettlements
      .findIndex(item => String(item.id) === String(saved.id));
    if (savedIndex === -1) continue;
    const restoredSettlement = cloneJson(foldNow(saved.settlement));
    // Read the PRE-UNDO registry BEFORE the row below is replaced, and lift it out of the
    // draft: the proxy is revoked when this producer returns, and the merged rows ride
    // into persistUpdates.
    const liveDecrees = cloneJson(state.savedSettlements[savedIndex]?.settlement?.decrees);
    // EM-C1c reads the SAME lifted rows the registry merge reads, before the row below
    // replaces them: one clone, two halves of one rewind.
    collectRetractedChronicleRefs(restoredSettlement?.decrees, liveDecrees, retractedChronicleRefs);
    const rewound = rewoundDecrees(restoredSettlement?.decrees, liveDecrees);
    if (rewound !== undefined && restoredSettlement) { restoredSettlement.decrees = rewound; rewoundBySave.set(String(saved.id), rewound); }
    const restoredCampaignState = { ...cloneJson(saved.campaignState), ...cloneJson(carryChangeLog(state.savedSettlements[savedIndex]?.campaignState)) }; // the maker's change log is never laid back (CHRONICLE 1)
    state.savedSettlements[savedIndex] = {
      ...state.savedSettlements[savedIndex],
      settlement: restoredSettlement,
      campaignState: restoredCampaignState,
      timestamp: stamp,
    };
    persistUpdates.push({
      saveId: saved.id,
      settlement: cloneJson(restoredSettlement),
      campaignState: cloneJson(restoredCampaignState),
    });
  }

  // ⭐ EM-C1c — AND THE RECORD OF THE UNDONE ACT GOES WITH IT (U98; judgment 306). The
  // campaign world, its topology, its news and now its scrollback are ONE undo unit: the
  // campaign's own `chronicles[]` loses exactly the lines the undone tick filed, by the
  // addresses gathered above, and keeps every line any other hand wrote. Guarded on a live
  // list so a realm that never had a chronicle does not grow one at a rewind, and on a
  // non-empty set so a rewind that retracted no decree does not rewrite the array at all.
  if (retractedChronicleRefs.size > 0 && Array.isArray(campaign.chronicles)) {
    campaign.chronicles = campaign.chronicles
      .filter((/** @type {any} */ line) => !retractedChronicleRefs.has(String(line?.id ?? '')));
  }

  if (removedActiveBirth) {
    const fallbackId = snapshot.active?.saveId != null
      ? String(snapshot.active.saveId)
      : null;
    state.activeSaveId = fallbackId && memberIds.has(fallbackId)
      ? fallbackId
      : null;
    if (state.activeSaveId == null) {
      // The active view pointed at the child we just deleted and there is no
      // still-attached pre-advance member to restore.  Clear the projection as
      // one unit; leaving the deleted settlement behind under a null id makes
      // later draft edits operate on a ghost library row.
      state.settlement = null;
      state.systemState = null;
      state.eventLog = [];
      state.phase = 'draft';
      state.locks = {};
      state.canonizedAt = null;
      state.lastExportAt = null;
    }
  }

  if (state.activeSaveId != null) {
    // Rehydrate only a live view that belongs to this campaign, including a
    // different member opened after the snapshot was taken.
    if (snapshot.active && String(state.activeSaveId) === snapshot.active.saveId) {
      state.settlement = cloneJson(foldNow(snapshot.active.settlement));
      // EM-E1: the active view is a SECOND clone of the same save, so it takes the same
      // merged registry its library row just took.
      if (state.settlement && rewoundBySave.has(String(state.activeSaveId))) state.settlement.decrees = cloneJson(rewoundBySave.get(String(state.activeSaveId)));
      state.systemState = cloneJson(snapshot.active.systemState);
      state.eventLog = cloneJson(snapshot.active.eventLog);
      state.phase = snapshot.active.phase;
      state.editedAt = stamp;
    } else {
      const activeSnapshot = (snapshot.saves || [])
        .find(saved => String(saved.id) === String(state.activeSaveId));
      if (activeSnapshot && memberIds.has(String(activeSnapshot.id))) {
        const campaignState = activeSnapshot.campaignState || {};
        state.settlement = cloneJson(foldNow(activeSnapshot.settlement));
        // EM-E1: the same merge, on the other branch of the same rehydration.
        if (state.settlement && rewoundBySave.has(String(state.activeSaveId))) state.settlement.decrees = cloneJson(rewoundBySave.get(String(state.activeSaveId)));
        state.systemState = campaignState.systemState != null
          ? cloneJson(campaignState.systemState)
          : null;
        state.eventLog = Array.isArray(campaignState.eventLog)
          ? cloneJson(campaignState.eventLog)
          : [];
        state.phase = campaignState.phase || state.phase;
        state.editedAt = stamp;
      }
    }
  }
}

/**
 * Restore the newest pre-pulse snapshot for one campaign, including its world,
 * member saves, and whichever member is currently projected into the live view.
 * Detached saves and an active view from another campaign remain untouched.
 *
 * TWO SNAPSHOT SOURCES (R-5b), in precedence order:
 *   1. the session `pulseUndoStack` — the normal path, unchanged: pop the newest
 *      entry for this campaign so repeated calls walk back tick by tick.
 *   2. the pre-INTERVAL snapshot parked on a PAUSED advance's cursor
 *      (`worldState.pausedAdvance.preIntervalUndo`), used ONLY when the stack
 *      holds nothing for this campaign — i.e. after a reload into a paused
 *      interval, where the session stack is gone but the campaign record (and so
 *      the cursor) rehydrated. Restoring it is the documented ABANDON path: the
 *      parked snapshot predates the interval, and an advance cannot start while a
 *      pause is parked, so its worldState carries no pausedAdvance — writing it
 *      back is exactly what clears the pause. Nothing is popped on this path
 *      (there is no stack entry) and the session advance-depth counter is left
 *      alone (a reloaded session starts it at 0).
 * An old-shape cursor with no parked snapshot yields null and this returns false,
 * which is the pre-change behaviour, typed honestly rather than half-restored.
 *
 * @param {{
 *   set: Function,
 *   get: Function,
 *   campaignId: string,
 *   isSessionCurrent: () => boolean,
 * }} args
 * @returns {Promise<boolean>} True only when a snapshot was restored and persisted.
 */
export async function runUndoLastPulse({
  set,
  get,
  campaignId,
  isSessionCurrent,
}) {
  if (!isSessionCurrent() || get().isAdvanceInFlight(campaignId)) return false;
  const persistUpdates = [];
  const deleteSaveIds = [];
  let campaignPersist = null;
  let didUndo = false;
  // Restore every coupled store projection and capture its persistence work in
  // one producer; partial in-memory rollback would leave broken joins.
  set(state => {
    const stack = state.pulseUndoStack || [];
    let index = -1;
    for (let i = stack.length - 1; i >= 0; i -= 1) {
      if (stack[i].campaignId === campaignId) {
        index = i;
        break;
      }
    }
    const campaign = findActiveCampaign(state.campaigns, campaignId);
    if (!campaign) return;
    // Source 2 (R-5b) only when the session stack has nothing for this campaign.
    // cloneJson FIRST: the parked snapshot is an Immer draft proxy of a sub-tree of
    // campaign.worldState, and restorePulseSnapshotOnDraft REPLACES that worldState
    // — reading the source through the proxy afterwards would be reading the tree it
    // just overwrote (and the proxy is revoked when this producer returns).
    const parked = index === -1 ? parkedIntervalUndoSnapshot(campaign) : null;
    const snapshot = index === -1 ? (parked ? cloneJson(parked) : null) : stack[index];
    if (!snapshot) return;
    const stamp = new Date().toISOString();
    restorePulseSnapshotOnDraft(
      state,
      campaign,
      snapshot,
      stamp,
      persistUpdates,
      deleteSaveIds,
    );

    if (index !== -1) {
      // Pop exactly the restored entry; older snapshots remain for stepwise undo.
      state.pulseUndoStack = stack.filter((_, i) => i !== index);
      // R-1 MUST-FIX: the pop lowers the campaign's LOGICAL advance depth by one
      // (the push site raised it by one). Floor at 0 defensively; production
      // pairing is exact because only retained entries are poppable and every
      // retained entry incremented the counter when it was pushed.
      if (!state.advanceSeqByCampaign) state.advanceSeqByCampaign = {};
      state.advanceSeqByCampaign[String(campaignId)] = Math.max(
        0,
        (Number(state.advanceSeqByCampaign[String(campaignId)]) || 0) - 1,
      );
    }
    // R-1 ring coherence: proposal snapshots captured AFTER this restore point
    // (their stamped advance depth exceeds the depth left by the pop) describe
    // futures that no longer exist — restoring one later would fast-forward the
    // world. Drop them; entries captured before the popped advance stay valid.
    // This same-producer prune is also what makes the depth counter ABA-safe:
    // nothing stamped deeper than the restored depth survives to see a later
    // re-advance land on the same number.
    if (state.proposalUndoStack?.length) {
      const depth = advanceDepthOf(state, campaignId);
      state.proposalUndoStack = state.proposalUndoStack.filter(entry =>
        String(entry.campaignId) !== String(campaignId)
        || (entry.advanceDepth ?? 0) <= depth);
    }
    campaignPersist = cacheCampaignState(state);
    didUndo = true;
  });

  // Campaign and settlement writes are flushed as one persistence operation.
  // The shared helper checks the owner fence around its awaited work.
  await flushWorldPulsePersist({
    result: didUndo,
    campaignPersist,
    persistUpdates,
    deleteSaveIds,
    campaignId,
    isSessionCurrent,
  });
  return isSessionCurrent() ? didUndo : false;
}

/**
 * R-1 (queue #5): reverse the most recent APPLIED world-pulse proposal for this
 * campaign, restoring the campaign world + member saves + the live view from
 * the pre-apply snapshot on the session proposal-undo ring. The restored world
 * carries the proposal back in `pending`, so it returns to the adjudication
 * desk. The advance stack is never read for restore and never written here.
 *
 * @param {{
 *   set: Function,
 *   get: Function,
 *   campaignId: string,
 *   isSessionCurrent: () => boolean,
 * }} args
 * @returns {Promise<boolean>} True only when a snapshot was restored and persisted.
 */
export async function runUndoLastProposalApply({
  set,
  get,
  campaignId,
  isSessionCurrent,
}) {
  if (!isSessionCurrent() || get().isAdvanceInFlight(campaignId)) return false;
  // A parked interval recommits worldState wholesale on resume, so a proposal
  // restore written into the parked window would be silently replaced.
  // (undoLastPulse stays the documented abandon path for a pause; this is not.)
  if (get().getPausedAdvance(campaignId)) return false;
  const persistUpdates = [];
  const deleteSaveIds = [];
  let campaignPersist = null;
  let didUndo = false;
  // Same one-producer discipline as runUndoLastPulse: every coupled projection
  // restores atomically or not at all.
  set(state => {
    const ring = state.proposalUndoStack || [];
    let index = -1;
    for (let i = ring.length - 1; i >= 0; i -= 1) {
      if (String(ring[i].campaignId) === String(campaignId)) {
        index = i;
        break;
      }
    }
    if (index === -1) return;
    const snapshot = ring[index];
    // Owner fence, stamped at push time: an entry minted under another
    // account/session (same-UUID campaigns exist across accounts) must never
    // restore here. The advance stack gets this from clearTransientCampaignWork
    // at the auth boundary; the ring carries its own stamp so the defense is
    // structural rather than dependent on an out-of-slice cleanup.
    if (!isCurrentCampaignSession(state, snapshot.session)) return;
    // Ring coherence: this snapshot is restorable only while the campaign's
    // advance depth still equals its stamp. A deeper stack means an advance
    // landed after the apply — restoring the pre-apply world under it would
    // silently rewind that advance while leaving its own undo entry behind.
    // Undo the advance first (which restores the stamp's depth) and this
    // entry becomes poppable again; newest-act-first is the only coherent walk.
    if (advanceDepthOf(state, campaignId) !== (snapshot.advanceDepth ?? 0)) return;
    const campaign = findActiveCampaign(state.campaigns, campaignId);
    if (!campaign) return;
    const stamp = new Date().toISOString();
    restorePulseSnapshotOnDraft(
      state,
      campaign,
      snapshot,
      stamp,
      persistUpdates,
      deleteSaveIds,
    );

    // Pop exactly the restored entry; older proposal snapshots remain for a
    // stepwise walk-back. pulseUndoStack is untouched by construction.
    state.proposalUndoStack = ring.filter((_, i) => i !== index);
    campaignPersist = cacheCampaignState(state);
    didUndo = true;
  });

  // Campaign and settlement writes are flushed as one persistence operation.
  await flushWorldPulsePersist({
    result: didUndo,
    campaignPersist,
    persistUpdates,
    deleteSaveIds,
    campaignId,
    isSessionCurrent,
  });
  return isSessionCurrent() ? didUndo : false;
}

// ── Proposals + authoritative actor inputs ─────────────────────────────────

/**
 * Apply one pending World Pulse proposal, commit its campaign/save effects, and
 * record the DM's decision telemetry from a plain value captured in the producer.
 *
 * @param {{
 *   set: Function,
 *   get: Function,
 *   campaignId: string,
 *   proposalId: string,
 *   isSessionCurrent: () => boolean,
 * }} args
 * @returns {Promise<any|null>} The applied pulse result, or null on a no-op.
 */
export async function runApplyWorldPulseProposal({
  set,
  get,
  campaignId,
  proposalId,
  isSessionCurrent,
}) {
  const [
    { applyWorldPulseProposal },
    { extractProposalDecision },
  ] = await Promise.all([
    import('../domain/worldPulse/applyWorldPulse.js'),
    import('../lib/pulseFingerprint.js'),
  ]);
  // Both imports yield. An advance, pause, or auth replacement may have started
  // after the eager wrapper's guards, so authorize again before mutation.
  if (!isSessionCurrent()) return null;
  if (get().isAdvanceInFlight(campaignId) || get().getPausedAdvance(campaignId)) {
    return null;
  }

  let result = /** @type {any} */ (null);
  let persistUpdates = [];
  let campaignPersist = /** @type {any} */ (null);
  let appliedDecision = /** @type {any} */ (null);
  const now = new Date().toISOString();
  // Compute the domain result from clones, then land all campaign/save effects
  // and capture the exact persistence snapshot in one producer.
  set(state => {
    const campaign = findActiveCampaign(state.campaigns, campaignId);
    if (!campaign) return;
    const proposal = (campaign.worldState?.proposals || [])
      .find(item => item.id === proposalId) || null;
    // Flatten proposal telemetry while its Immer draft is still valid.
    appliedDecision = extractProposalDecision(proposal, 'applied');
    result = applyWorldPulseProposal({
      campaign: cloneJson(campaign),
      saves: cloneJson(campaignSettlements(state, campaignId)),
      proposalId,
      now,
    });
    if (!result) return;
    // Upgrade tombstones are a persisted status transition, not an applied
    // world change: land the row without minting an undo snapshot or "applied"
    // telemetry for mechanics that deliberately did not run.
    if (result.proposalDisposition === 'superseded') {
      campaign.worldState = ensureWorldState(result.worldState, campaign);
      campaign.wizardNews = result.wizardNews;
      campaign.updatedAt = now;
      campaignPersist = cacheCampaignState(state);
      return;
    }
    // R-1 REAL ARMING (queue #5): capture the pre-APPLY world before the
    // effects land on the draft, for the SEPARATE session proposal-undo ring.
    // The entry stamps the campaign's current advance depth (the cross-ring
    // happens-before) and the owner/session fence (a snapshot minted under one
    // account must never restore into a same-UUID campaign of another).
    // A refused apply returned above, so a no-op never mints a phantom entry.
    const undoEntry = {
      ...capturePulseSnapshot(state, campaign, now),
      kind: 'proposal',
      proposalId,
      headline: proposal?.headline || null,
      advanceDepth: advanceDepthOf(state, campaignId),
      session: captureCampaignSession(state),
    };
    persistUpdates = applyWorldPulseResultToState(state, campaign, result, now);
    // Push onto the ring, capped PER campaign: drop only this campaign's
    // oldest PROPOSAL snapshot. The advance stack is a different array and is
    // never written here — separation by construction, not by discipline.
    const ring = [...(state.proposalUndoStack || []), undoEntry];
    const mine = ring.reduce(
      (n, s) => n + (String(s.campaignId) === String(campaignId) ? 1 : 0), 0);
    if (mine > PROPOSAL_UNDO_CAP) {
      const oldest = ring.findIndex(s => String(s.campaignId) === String(campaignId));
      if (oldest !== -1) ring.splice(oldest, 1);
    }
    state.proposalUndoStack = ring;
    campaignPersist = cacheCampaignState(state);
  });

  if (result && campaignPersist && result.proposalDisposition !== 'superseded') {
    track(
      EVENTS.WORLD_PULSE_PROPOSAL_APPLIED,
      appliedDecision,
      { subjectId: campaignId },
    );
  }
  // Flush both campaign and member-save effects before exposing success.
  await flushWorldPulsePersist({
    result,
    campaignPersist,
    persistUpdates,
    campaignId,
    isSessionCurrent,
  });
  return isSessionCurrent() ? result : null;
}

/**
 * Mint a DM realm verb as a pending proposal, then land the returned pulse
 * result through the same campaign/save persistence path as organic proposals.
 *
 * @param {{
 *   set: Function,
 *   get: Function,
 *   campaignId: string,
 *   verb: string,
 *   args: any,
 *   isSessionCurrent: () => boolean,
 * }} args
 * @returns {Promise<any|{ok:false, code:string}>}
 */
export async function runStageRealmVerb({
  set,
  get,
  campaignId,
  verb,
  args,
  isSessionCurrent,
}) {
  const { mintRealmVerbProposal } = await import('../domain/worldPulse/applyWorldPulse.js');
  // Recheck the synchronous wrapper guards after loading the proposal machinery.
  if (!isSessionCurrent()) return { ok: false, code: 'auth_session_changed' };
  if (get().isAdvanceInFlight(campaignId)) {
    return { ok: false, code: 'advance_in_flight' };
  }
  if (get().getPausedAdvance(campaignId)) {
    return { ok: false, code: 'advance_paused' };
  }

  let result = /** @type {any} */ (null);
  let persistUpdates = [];
  let campaignPersist = /** @type {any} */ (null);
  const now = new Date().toISOString();
  // A successful mint is applied atomically to every affected store projection.
  set(state => {
    const campaign = findActiveCampaign(state.campaigns, campaignId);
    if (!campaign) return;
    result = mintRealmVerbProposal({
      campaign: cloneJson(campaign),
      saves: cloneJson(campaignSettlements(state, campaignId)),
      verb,
      args,
      now,
    });
    if (!result?.ok) return;
    persistUpdates = applyWorldPulseResultToState(
      state,
      campaign,
      result.result,
      now,
    );
    campaignPersist = cacheCampaignState(state);
  });
  // Persistence owns the final session check; return the action's established
  // code-shaped auth failure if ownership changes while it is awaited.
  await flushWorldPulsePersist({
    result: result?.ok ? result.result : null,
    campaignPersist,
    persistUpdates,
    campaignId,
    isSessionCurrent,
  });
  return isSessionCurrent()
    ? result
    : { ok: false, code: 'auth_session_changed' };
}

/**
 * Apply an authoritative party action to the campaign simulation and persist
 * every resulting campaign/save projection. Internal advance replay may call
 * this while the campaign is marked in flight; the eager wrapper distinguishes
 * that path from a user action attempted during a parked pause.
 *
 * @param {{
 *   set: Function,
 *   campaignId: string,
 *   action: any,
 *   isSessionCurrent: () => boolean,
 * }} args
 * @returns {Promise<any|{ok:false, reason:string}>}
 */
export async function runRecordPartyImpact({
  set,
  campaignId,
  action,
  isSessionCurrent,
}) {
  const [
    { applyPartyImpact },
    { extractPartyImpact },
  ] = await Promise.all([
    import('../domain/worldPulse/partyImpact.js'),
    import('../lib/pulseFingerprint.js'),
  ]);
  // The domain and telemetry imports yield; do not let a stale owner reach set().
  if (!isSessionCurrent()) return AUTH_SESSION_CHANGED_RESULT;

  let result = /** @type {any} */ (null);
  let persistUpdates = [];
  let campaignPersist = /** @type {any} */ (null);
  const now = new Date().toISOString();
  // Compute from clones and commit the world plus all affected saves together.
  set(state => {
    const campaign = findActiveCampaign(state.campaigns, campaignId);
    if (!campaign) return;
    result = applyPartyImpact({
      campaign: cloneJson(campaign),
      saves: cloneJson(campaignSettlements(state, campaignId)),
      action,
      now,
    });
    if (!result) return;
    persistUpdates = applyWorldPulseResultToState(state, campaign, result, now);
    campaignPersist = cacheCampaignState(state);
  });

  if (result && campaignPersist) {
    track(EVENTS.PARTY_IMPACT_RECORDED, {
      action_type: action?.kind || 'unknown',
      ...extractPartyImpact(action, result),
    });
  }
  // Await the full campaign/save flush before returning the authoritative result.
  await flushWorldPulsePersist({
    result,
    campaignPersist,
    persistUpdates,
    campaignId,
    isSessionCurrent,
  });
  return isSessionCurrent() ? result : AUTH_SESSION_CHANGED_RESULT;
}

/**
 * Mark one proposal dismissed, capture plain decision telemetry before Immer
 * revokes the draft, and persist the resulting campaign snapshot.
 *
 * @param {{
 *   set: Function,
 *   get: Function,
 *   campaignId: string,
 *   proposalId: string,
 *   isSessionCurrent: () => boolean,
 * }} args
 * @returns {Promise<any|null>} The dismissed proposal, or null on a no-op.
 */
export async function runDismissWorldPulseProposal({
  set,
  get,
  campaignId,
  proposalId,
  isSessionCurrent,
}) {
  // The reaffirmed voice rides a DYNAMIC edge, mirroring the apply road: the store's eager
  // first-paint chunk must not gain the pact-grammar corpus.
  const [
    { extractProposalDecision },
    { dismissSuccessionQuestionWithVoice },
  ] = await Promise.all([
    import('../lib/pulseFingerprint.js'),
    import('../domain/worldPulse/treatySuccessionReaffirmedVoice.js'),
  ]);
  // Both imports yield. Repeat owner and interval guards before writing.
  if (!isSessionCurrent()) return null;
  if (get().isAdvanceInFlight(campaignId) || get().getPausedAdvance(campaignId)) {
    return null;
  }

  let proposal = /** @type {any} */ (null);
  let dismissDecision = /** @type {any} */ (null);
  let campaignPersist = /** @type {any} */ (null);
  // Proposal status, timestamp, telemetry projection, and cached snapshot are one
  // producer so no consumer observes a half-dismissed proposal.
  set(state => {
    const campaign = findActiveCampaign(state.campaigns, campaignId);
    if (!campaign) return;
    const currentProposal = (campaign.worldState?.proposals || [])
      .find(item => item.id === proposalId) || null;
    // Dismiss is a compare-and-set over the pending state. A delayed click, a
    // second concurrent invocation, or an already-applied proposal is a no-op;
    // none may rewrite the authoritative terminal decision or its timestamp.
    if (!currentProposal || currentProposal.status !== 'pending') return;
    const now = new Date().toISOString();
    // The leaf performs this exact transition through the SAME status writer and returns
    // the zero-or-one beat it earns. `tick` comes off the normalized world, never a clock.
    const world = ensureWorldState(campaign.worldState, campaign);
    const voiced = dismissSuccessionQuestionWithVoice(world, proposalId, world.tick, now);
    campaign.worldState = voiced.worldState;
    // Presentation never vetoes mechanics, and an unaddressable dismissal leaves the feed
    // untouched BY REFERENCE — an ordinary actor-major dismissal stays byte-identical.
    if (voiced.newsEntries.length) {
      campaign.wizardNews = appendWizardNewsEntries(
        campaign.wizardNews, voiced.newsEntries, { now },
      );
    }
    proposal = campaign.worldState.proposals
      .find(item => item.id === proposalId) || null;
    // The proposal is a draft proxy here; flatten it before set() returns.
    dismissDecision = proposal
      ? extractProposalDecision(proposal, 'dismissed')
      : null;
    campaign.updatedAt = now;
    campaignPersist = cacheCampaignState(state);
  });
  if (dismissDecision && campaignPersist) {
    // Dismissal is the block half of the DM permission flow; persist the same
    // snapshot after emitting its plain decision telemetry.
    track(
      EVENTS.WORLD_PULSE_PROPOSAL_DISMISSED,
      dismissDecision,
      { subjectId: campaignId },
    );
    await syncCampaignSnapshot(
      campaignPersist.snapshot,
      campaignId,
      campaignPersist,
      isSessionCurrent,
    );
    if (!isSessionCurrent()) return null;
  }
  return proposal;
}
