/**
 * settlementRenameHelpers.js — the identity-edit + canon-lifecycle-by-id action
 * bodies adopted into settlementSlice (Wave 4a store composition, WS4 split).
 *
 * These are the always-allowed settlement-name edit + the Settlements-list
 * canonize affordance + the change-queue flavor/neighbour companions:
 *   • renameSettlementImpl         — the town rename (+ a canon flavor entry when
 *                                    the save is already canon).
 *   • canonizeSavedSettlementImpl  — canonize a saved settlement BY ID (list row).
 *   • recordCanonFlavorEntryImpl   — append a canon-only flavor timeline line.
 *   • syncActiveNeighbourFieldsImpl — flush-only neighbour-field reconcile.
 *   • renameFactionImpl            — the CONVERGED faction rename (queue #14).
 *   • renameNpcImpl                — the CONVERGED NPC rename.
 *                                    Both are ASYNC: each fetches the shared
 *                                    cascade module at the call seam to keep it
 *                                    off first paint.
 *
 * BOTH ENTITY RENAMES LIVE HERE FOR THE SAME REASON: each gained a CASCADE, and
 * a cascade is an action body rather than a two-line write, while settlementSlice
 * sits at its frozen max-lines ceiling. Each walks the surface list its own
 * denominator declares — FACTION_RENAME_SURFACES and NPC_RENAME_SURFACES in
 * domain/factionRename.js, both pinned against real pipeline data by
 * tests/domain/factionRename.test.js and tests/domain/npcRename.test.js.
 *
 * NEITHER COUNT IS RESTATED HERE. This header used to say the faction rename
 * "walks eleven name-keyed surfaces", which was stale by fifteen the moment the
 * denominator grew (the list is 26 entries and its floor is pinned), and it used
 * to say the NPC rename "writes one field on one entity and needs no cascade",
 * which was false even then: the library lane already cascaded the relationship
 * joins, and NOBODY cascaded `factions[].members[].name`. A number copied into
 * prose beside the list that owns it can only go stale, so this header names the
 * lists instead.
 *
 * Wave 4a composition note: recordCanonFlavorEntry and syncActiveNeighbourFields
 * consult `get().flushSuppressPersist`, and renameSettlement defers its cloud
 * write while that flag is set. OUR store does not yet mount the change-queue flush
 * (proposeChange/applyChange + changeQueueSlice land in a follow-up), so
 * flushSuppressPersist reads `undefined` (falsy) and these actions behave as
 * correct, un-suppressed direct writes — exactly the standalone semantics. When the
 * change-queue lands, the same reads pick up the suppression with no change here.
 *
 * They hold no store state: each takes the slice's `get`/`set` pair. The module
 * never imports settlementSlice, so there is no cycle.
 */
import { cloneJson, persistSaveUpdate } from './settlementSliceHelpers.js'; import { renameTownInRecord, renameTownInCampaign, campaignOtherNames, renameTownInEventLog, townNameRewrite } from '../domain/townRename.js'; // point 124 K2; 124c K2-12, (A)
import { saves as savesService } from '../lib/saves.js';
import { landedOrWaits, persistCampaignState } from './campaignSliceShared.js'; // point 124c K2-12: the campaign row, saved in the same act

// NO STATIC IMPORT OF ../domain/factionRename.js — see the FIRST-PAINT note on
// renameFactionImpl. This module is reached from the EAGER settlementSlice, so a
// static edge here drags the whole cascade (~8.6 kB minified) into the entry's
// first-paint closure. It is fetched at the action seam instead.

// RETIRED (R-5b, owner queue #21): `syncActiveNeighbourFieldsImpl` and its store
// wrapper `syncActiveNeighbourFields`. DEAD IN BOTH HALVES — neither the Impl nor
// the registered action had a caller anywhere in src. It was also unreachable by
// construction: its first line returned unless `get().flushSuppressPersist` was
// truthy, and the change-queue flush that would set that flag was never mounted
// (see the composition note above). A permanent no-op behind an unmounted flag,
// registered as a real operation. If the change-queue flush lands and needs this
// reconcile, it is six lines written against a live caller instead of ahead of one.

/**
 * Rename a saved settlement (town). Unlike NPC/faction names, a settlement's own
 * name is NEVER canon-locked. Before canon it is a plain name edit; after canon
 * the rename is ALSO appended to the timeline as a RENAME_SETTLEMENT flavor entry
 * (flavor only — no systemState delta, no entity mutation, no PRNG draw).
 * undoLastEvent leaves that chronicle row in place and reaches past it to the
 * newest mechanical event.
 * Honours the flush-suppression invariant: a change-queue flush owns the single
 * atomic commit, so the row's cloud write is deferred while suppressed.
 *
 * @param {Function} get  the slice's get()
 * @param {Function} set  the slice's set() (Immer producer)
 * @param {string|number} id
 * @param {string} newName
 * @param {(landing: Promise<boolean>, waits: () => boolean) => void} [told] handed the row's write as it is sent: whether it landed (UNDO 1)
 * @returns {boolean} true when a canon flavor entry was recorded.
 */
export function renameSettlementImpl(get, set, id, newName, told) {
  const trimmed = String(newName || '').trim();
  if (!trimmed) return false;
  const now = new Date().toISOString();
  let recorded = false;
  let persist = null; let renamed = /** @type {{ saveId: string, oldName: string } | null} */ (null); // K2 (K2-1): the AI narrative follows, as the person's and the power's renames do
  /** @type {unknown[]} */ const renamedCampaignIds = []; // K2-12: the campaign rows the rename wrote
  // K2-12 (d): where the campaigns are not in memory yet, the campaign half waits for the loader (below)
  const campaignsInMemory = get().campaignsLoaded === true; let deferredCampaignRename = /** @type {{ saveId: unknown, oldName: string } | null} */ (null);
  set(state => {
    const idx = state.savedSettlements.findIndex(s => String(s.id) === String(id));
    const isActive = String(state.activeSaveId || '') === String(id);
    const save = idx !== -1 ? state.savedSettlements[idx] : null;
    const oldName = save?.settlement?.name || save?.name
      || (isActive ? state.settlement?.name : '') || '';
    if (trimmed === oldName) return; if (save) renamed = { saveId: save.id, oldName };
    const currentCampaignState = save?.campaignState
      || (isActive ? { phase: state.phase, eventLog: state.eventLog } : {});
    const isCanon = (currentCampaignState.phase || (isActive ? state.phase : 'draft')) === 'canon';

    // POINT 124c (A): THE TOWN's EVENT LOG FOLLOWS, IN THE SAME ACT, by the record's own rule; every rename record
    // (RENAME_SETTLEMENT, this one pushed below among them) keeps its words (`townRename.js :: renameTownInEventLog`).
    const said = oldName ? townNameRewrite(save?.settlement || (isActive ? state.settlement : null) || {}, oldName, trimmed) : null;
    const heldLog = Array.isArray(currentCampaignState.eventLog) ? currentCampaignState.eventLog : [];
    const toldLog = renameTownInEventLog(heldLog, said, oldName, trimmed);
    const logTold = toldLog !== heldLog;
    const eventLog = [...toldLog];
    // Keep the per-settlement before/after stamp for save-shape compatibility.
    // The explicit flavor marker below now owns undo eligibility: the shared
    // planner leaves this row in history and searches beneath it.
    const rowSystemState = (isActive ? state.systemState : currentCampaignState.systemState) || null;
    if (isCanon) {
      eventLog.push({
        id: `rename.${id}.${Date.now()}`,
        type: 'RENAME_SETTLEMENT',
        targetId: oldName || null,
        timestamp: now,
        // Flavor only: a recorded line of in-world history, no afterState delta.
        narrativeSummary: oldName
          ? `${oldName} is now known as ${trimmed}.`
          : `The settlement is now known as ${trimmed}.`,
        // Shared with recordCanonFlavorEntryImpl so every flavor row is skipped
        // through one predicate.
        flavor: true,
        ...(rowSystemState ? { beforeState: rowSystemState, afterState: rowSystemState } : {}),
      });
      recorded = true;
    }

    if (save) {
      const nextSettlement = renameTownInRecord(save.settlement || {}, save.settlement?.name || oldName, trimmed); // K2: the stored sentences follow
      const campaignState = isCanon
        ? { ...currentCampaignState, phase: currentCampaignState.phase || 'canon', eventLog, editedAt: now }
        : (logTold ? { ...save.campaignState, eventLog, editedAt: now } : save.campaignState); // (A): a draft's log that named the town
      // K2-11 AMENDED (point 124c; the twelfth chair, 04:30 UTC on 2026-11-29): THE ROW's `config` COLUMN IS LEFT AS IT IS. It is
      // the caller's value at create (the record's `_config`, a map import's resolved config, or null), so the rename neither
      // reads nor writes it; the record's two config homes take the new name (`townRename.js`), and the one reader of the
      // column, `editSlice.js :: storedConfigFor`, carries the record's name over the column's.
      state.savedSettlements[idx] = {
        ...save,
        name: trimmed,
        settlement: nextSettlement,
        ...(isCanon ? { campaignState, timestamp: now } : logTold ? { campaignState } : {}),
      };
      persist = {
        // The row `name` COLUMN — the in-memory entry sets name:trimmed above, but
        // the persist partial omitted it, so the cloud row kept the OLD name forever
        // and the library list / campaign folders / blob-less meta list all showed
        // the pre-rename name after reload (store-hooks-state-5 / state-lifecycle-1).
        // supabaseUpdate maps partial.name -> updates.name only when present.
        name: trimmed,
        settlement: cloneJson(nextSettlement),
        ...(isCanon ? { campaignState: cloneJson(campaignState), timestamp: now } : logTold ? { campaignState: cloneJson(campaignState) } : {}),
      };
    }

    // POINT 124c (K2-12): THE CAMPAIGN's STORES FOLLOW IN THE SAME ACT (`renameTownInMemberCampaigns`, below).
    if (save && oldName && campaignsInMemory) renamedCampaignIds.push(...renameTownInMemberCampaigns(state, save.id, oldName, trimmed));
    else if (save && oldName) deferredCampaignRename = { saveId: save.id, oldName };

    if (isActive && state.settlement) {
      state.settlement = renameTownInRecord(state.settlement, state.settlement.name || oldName, trimmed);
      if (isCanon) {
        state.eventLog = eventLog;
        state.editedAt = now;
      } else if (Array.isArray(state.eventLog)) {
        state.eventLog = renameTownInEventLog(state.eventLog, said, oldName, trimmed); // (A): the open draft's live log
      }
    }
  });
  // R2: a change-queue flush replays renameSettlement and owns the single
  // atomic commit, so defer this row's cloud write while suppressed.
  if (renamedCampaignIds.length) persistCampaignState(get(), renamedCampaignIds.length === 1 ? renamedCampaignIds[0] : renamedCampaignIds); // K2-12
  // K2-12 (d), the twelfth chair's ruling of 02:52 UTC: THE CAMPAIGN HALF WAITS FOR THE LOADER. The record's rename stays
  // synchronous; the campaigns' rewrite is chained on `loadCampaigns()`'s own promise (the store's entry shares the load in flight,
  // `campaignEntryDelegates.js`), so renames made before it resolves reach the campaign in their order. A FAILED load writes
  // nothing (a named limit: with the campaigns loaded, renaming the town back and forward once rewrites the old name).
  const pending = /** @type {{ saveId: unknown, oldName: string } | null} */ (deferredCampaignRename);
  if (pending) campaignsFollowWhenLoaded(get, set, pending.saveId, pending.oldName, trimmed);
  if (persist && !get().flushSuppressPersist) { const landing = persistSaveUpdate(id, persist); told?.(landing, () => landedOrWaits(false, id, persist)); } if (renamed?.oldName) get().applyCosmeticRename?.({ saveId: renamed.saveId, oldName: renamed.oldName, newName: trimmed, kind: 'town' });
  return recorded;
}

/** The campaign half of a rename where the campaigns are not in memory yet. @param {Function} get @param {Function} set @param {unknown} saveId @param {string} oldName @param {string} newName */
function campaignsFollowWhenLoaded(get, set, saveId, oldName, newName) {
  const loadCampaigns = get().loadCampaigns;
  if (get().auth?.tier === 'anon' || typeof loadCampaigns !== 'function') return;
  Promise.resolve(loadCampaigns()).then(() => { if (get().campaignsLoaded === true) campaignsTakeName(get, set, saveId, oldName, newName); }).catch(() => {});
}
/** @param {Function} get @param {Function} set @param {unknown} saveId @param {string} oldName @param {string} newName */
function campaignsTakeName(get, set, saveId, oldName, newName) {
  /** @type {unknown[]} */ let ids = [];
  set((/** @type {any} */ state) => { ids = renameTownInMemberCampaigns(state, saveId, oldName, newName); });
  if (ids.length) persistCampaignState(get(), ids.length === 1 ? ids[0] : ids);
}
/**
 * THE CAMPAIGNS TAKE A SETTLEMENT'S NAME where its row has it already (VERSIONS: a restored state brings its own name): the half of `renameSettlementImpl`
 * above that is the campaigns', by the same rule and the same wait, and nothing of the row.
 * @param {Function} get @param {Function} set @param {unknown} saveId @param {string} oldName @param {string} newName
 */
export function campaignsFollowTownName(get, set, saveId, oldName, newName) {
  if (!oldName || !newName || oldName === newName) return;
  if (get().campaignsLoaded === true) campaignsTakeName(get, set, saveId, oldName, newName);
  else campaignsFollowWhenLoaded(get, set, saveId, oldName, newName);
}

/**
 * POINT 124c (K2-12): THE CAMPAIGN's STORES FOLLOW A TOWN's RENAME. A DM's rename corrects the name; it is not an event in the
 * world, so no campaign page may keep the old one (the news printed "Quillmarsh: In Spitzmark, …"), and the news's metronome
 * matches a repeat by its stored headline. Every campaign the town is a MEMBER of (active or archived; one it left is not
 * written) takes the record's own rule over all its towns' names (`townRename.js :: renameTownInCampaign`). Run inside a store
 * producer (an Immer draft); hands back the ids of the campaigns it rewrote, for the campaign store's own writer.
 * @param {any} state the store's draft @param {unknown} saveId the renamed town's save @param {string} oldName @param {string} newName
 * @returns {unknown[]}
 */
function renameTownInMemberCampaigns(state, saveId, oldName, newName) {
  const sid = String(saveId);
  /** @type {unknown[]} */ const ids = [];
  const campaigns = Array.isArray(state.campaigns) ? state.campaigns : [];
  for (let ci = 0; ci < campaigns.length; ci += 1) {
    const c = campaigns[ci];
    const memberIds = Array.isArray(c?.settlementIds) ? c.settlementIds.map(String) : [];
    if (!memberIds.includes(sid)) continue;
    // the renamed town's record speaks under its OLD name here (its other names are the same), so it shields nothing of its own
    const members = (state.savedSettlements || []).filter((sv) => memberIds.includes(String(sv?.id)))
      .map((sv) => (String(sv.id) === sid ? { ...sv.settlement, name: oldName } : sv.settlement));
    const next = renameTownInCampaign(c, oldName, newName, campaignOtherNames(members, oldName));
    if (next !== c) { campaigns[ci] = next; ids.push(c.id); }
  }
  return ids;
}

/**
 * Record a CANON-only flavor entry on the active settlement's timeline,
 * generalizing the RENAME_SETTLEMENT precedent so every committed change-queue
 * order leaves a chronicle line. Flavor-only (no systemState delta, no entity
 * mutation, no PRNG draw); stamps the current systemState as beforeState/
 * afterState for save-shape compatibility, while undoLastEvent uses the flavor
 * marker to leave it in history and target a real event beneath it. No-op unless
 * the active settlement is in canon phase. Does NOT persist on its own — the
 * caller (flush) owns the single atomic commit; the mutated eventLog rides along
 * in that save's campaignState.
 *
 * @param {Function} get  the slice's get()
 * @param {Function} set  the slice's set() (Immer producer)
 * @param {{ type: string, narrativeSummary: string, targetId?: string|null,
 *   source?: string|null, sourceIntentId?: string|null }} entry
 * @returns {boolean} true when an entry was appended.
 */
export function recordCanonFlavorEntryImpl(get, set, {
  type,
  narrativeSummary,
  targetId = null,
  source = null,
  sourceIntentId = null,
}) {
  if (get().phase !== 'canon') return false;
  const now = new Date().toISOString();
  let recorded = false;
  set(state => {
    if (state.phase !== 'canon' || !Array.isArray(state.eventLog)) return;
    state.eventLog.push({
      id: `flavor.${type}.${Date.now()}.${state.eventLog.length}`,
      type,
      targetId,
      timestamp: now,
      // R-1 provenance: table-authored chronicle lines carry source:'table' so
      // receipts distinguish table- from world-authored history (the soak
      // excludes 'table'). Additive — omitted when null, so every existing
      // caller's entry is byte-identical.
      ...(source ? { source } : {}),
      // Optional queue correlation. Existing non-queue flavor entries retain
      // their byte-for-byte shape.
      ...(sourceIntentId ? { sourceIntentId } : {}),
      // Flavor only — a recorded line of in-world history, no afterState delta.
      narrativeSummary,
      // A flavor entry carries no real state transition. Keep the legacy state
      // stamps, but mark it so undo skips the row without deleting it.
      flavor: true,
      beforeState: state.systemState,
      afterState: state.systemState,
    });
    state.editedAt = now;
    recorded = true;
  });
  return recorded;
}

/**
 * Canonize a saved settlement BY ID — the Settlements-list affordance. Mirrors
 * canonize()'s semantics exactly: phase→canon, the draft event log resets to an
 * empty timeline, and canonizedAt is stamped. If the save is the one currently
 * loaded, the live slice is kept in sync. No-ops on a missing or already-canon
 * save. Returns whether anything changed.
 *
 * @param {Function} get  the slice's get()
 * @param {Function} set  the slice's set() (Immer producer)
 * @param {string|number} id
 * @returns {boolean}
 */
export function canonizeSavedSettlementImpl(get, set, id) {
  const now = new Date().toISOString();
  let changed = false;
  let fromPhase = 'draft';
  let campaignStateOut = null;
  let settlementSnapshot = null;
  set(state => {
    const idx = state.savedSettlements.findIndex(s => String(s.id) === String(id));
    if (idx === -1) return;
    const save = state.savedSettlements[idx];
    const current = save.campaignState || {};
    fromPhase = typeof current.phase === 'string' ? current.phase : 'draft';
    if (fromPhase === 'canon') return; // already canon — nothing to do
    const campaignState = { ...current, phase: 'canon', eventLog: [], canonizedAt: now, editedAt: now };
    state.savedSettlements[idx] = { ...save, campaignState, timestamp: now };
    if (String(state.activeSaveId || '') === String(id)) {
      state.phase = 'canon';
      state.eventLog = [];
      state.canonizedAt = now;
    }
    changed = true;
    campaignStateOut = cloneJson(campaignState);
    settlementSnapshot = save.settlement ? cloneJson(save.settlement) : null;
  });
  if (!changed) return false;
  // Single persist path — the campaign_state column carries canon; the panel's
  // savedSettlements subscription refreshes the row, so no optimistic re-read.
  persistSaveUpdate(id, { campaignState: campaignStateOut, timestamp: now });
  // Analytics — fire-and-forget, identical to canonize().
  import('../lib/analytics.js').then(({ track, EVENTS }) => {
    track(EVENTS.CANON_PHASE_CHANGED, { from_phase: fromPhase, to_phase: 'canon' });
  }).catch(() => {});
  if (settlementSnapshot) {
    import('../lib/researchCapture.js').then(({ captureFingerprint }) => {
      captureFingerprint('canonized', settlementSnapshot, { settlementUuid: String(id) });
    }).catch(() => {});
  }
  return true;
}

/**
 * THE CONVERGED FACTION RENAME (atlas presentation-scene gaps 1 / 1b / 2, owner
 * queue #14). One call now does what the two divergent lanes each did half of:
 *
 *   1. resolve on the CANONICAL `powerStructure.factions` list (legacy
 *      `settlement.factions` only as the pre-pipeline fallback) — the store
 *      lane's contribution, and the reason the gallery rename used to no-op on
 *      every generated settlement;
 *   2. cascade the new name through every in-settlement surface enumerated in
 *      domain/factionRename.js FACTION_RENAME_SURFACES, dual-writing `.faction`
 *      and `.name` so no reader sees a half-renamed record;
 *   3. cascade into every NEIGHBOUR save whose links point back at this
 *      settlement — the library lane's contribution;
 *   4. persist the active save and each touched neighbour row, then hand the
 *      ai_data narrative to its own registered writer (applyCosmeticRename).
 *
 * Canon-locked: faction names freeze at canonization, matching renameNPC. The
 * caller sees a typed-ish result rather than a bare boolean because the queue
 * writer needs the OLD name for its receipt.
 *
 * DELIBERATELY DEFERRED — documented, not a bug to re-find. UNDO IS
 * SINGLE-SAVE. When this rename is committed through the pending-edits queue,
 * the Change Dock's snapshot undo (revertToSnapshot, settlementSlice) reads ONE
 * save's versionHistory and restores ONE settlement. The neighbour rows this
 * function rewrote keep the NEW name after that undo, and the compensating
 * action is to rename back. Widening undo to span saves means a cross-save
 * snapshot, which is a persistence-shape change and owner-gated. This is not a
 * regression: the library lane cascaded to neighbours with no undo at all, so
 * the host settlement gaining one is strictly more recovery than existed.
 *
 * FIRST-PAINT: ASYNC BY CONSTRUCTION (2026-07-28). domain/factionRename.js is a
 * ~8.6 kB minified cascade whose only eager path into the bundle was the static
 * import this module used to carry, so the whole surface census rode the entry
 * chunk for every visitor who never renames anything. It is now fetched at the
 * call seam — the same idiom settlementSlice uses for loadEngine and
 * setPrimaryDeity — which makes this function return a PROMISE. That is sound
 * here and nowhere near a hot path: a faction rename is an explicit, one-at-a-
 * time user action, already routed through the staged-change queue. The await
 * happens AFTER the two cheap refusals (so a refused call fetches nothing) and
 * BEFORE any work begins, so every cascade call below is byte-identical and
 * still fully synchronous inside the Immer producer. The producer's own
 * re-resolve guard (`target.currentName !== oldName`) was already the defense
 * against the roster moving under this call, and it now also covers the await
 * window: a concurrent write can only make this rename REFUSE, never misfire.
 *
 * @param {Function} get  the slice's get()
 * @param {Function} set  the slice's set() (Immer producer)
 * @param {number} factionIndex  position in the resolved faction list
 * @param {string} newName
 * @returns {Promise<{ changed: boolean, oldName: string|null, newName: string|null,
 *   touched: string[], modifiedSaveIds: string[] }>}
 */
/**
 * K4 (point 124b, the chair's ruling K4): carry the share veil's stored hides across a rename. A power's card id is minted
 * from its name, so the rename re-keyed it and a hide made before it stopped hiding (K4-MEASURE). The carried overrides
 * (`domain/display/veilRename.js`: the new key added, the old kept) are written after the record by the app's own two writes:
 * the store's row, then the owner's row in the cloud, not awaited (`shareVeilFirst.js :: writeCarried`). H1 (LIFT 3): with a
 * cloud the hides went first, under both names, and `first` holds what was written and what is carried.
 * @param {Function} get @param {any} saveId @param {unknown} overrides @param {unknown} before
 * @param {{ closed: unknown, carried: unknown } | null} [first] @param {unknown} [record] the answer of the renamed record's save
 */
export async function carryShareVeil(get, saveId, overrides, before, first = null, record = undefined) {
  const { carryVeilAcrossRename } = await import('../domain/display/veilRename.js');
  const next = first ? first.carried : carryVeilAcrossRename(overrides, before, get().settlement);
  if (next === overrides) return;
  const { writeCarried } = await import('./shareVeilFirst.js');
  writeCarried(/** @type {() => any} */ (get), saveId, first ? first.closed : overrides, next, { cloud: savesService.isConfigured, tag: 'rename', record });
}

export async function renameFactionImpl(get, set, factionIndex, newName) {
  const idle = { changed: false, oldName: null, newName: null, touched: [], modifiedSaveIds: [] };
  const trimmed = String(newName || '').trim();
  const before = get();
  // Campaign-clock identity lock: faction names freeze at canonization.
  if (!trimmed || before.phase === 'canon') return idle;
  const {
    applyFactionRenameToPartner,
    applyFactionRenameToSettlement,
    resolveFactionForRename,
  } = await import('../domain/factionRename.js');
  // 124e-10 (3): the rename door's guard, a lazy leaf (the cascade module is in the generators' closure, so it may not carry it)
  const { powerNameHeldInState } = await import('../domain/powerNameHeld.js');
  // Re-read after the await: `before` is a pre-fetch snapshot, and resolving
  // against the CURRENT settlement is what keeps the oldName this call commits
  // to honest.
  const resolved = resolveFactionForRename(get().settlement, factionIndex);
  if (!resolved || resolved.currentName === trimmed) return idle;
  const oldName = resolved.currentName;
  // POINT 124e (the fourteenth chair's ruling 124e-10 (3)): a name another power or a person already goes by is REFUSED, the
  // record untouched; the caller says why (`powerNameHeld.js :: powerNameHeldSentence`)
  // 124e-19 (1): the store's state: the record, and the active save's AI copy, the town's text too
  const held = powerNameHeldInState(get(), oldName, trimmed);
  if (held) return { ...idle, refused: held };

  // K4 (point 124b): a share's stored hides are keyed on the power's name; the record before the rename is kept, only where
  // the active save holds share overrides, so they can be carried to the new key below
  const veilSave = (get().savedSettlements || []).find(s => s && s.id != null && String(s.id) === String(get().activeSaveId ?? '') && s.gallery_member_overrides);
  const veilBefore = veilSave ? cloneJson(get().settlement) : null;
  // H1 (LIFT 3): THE HIDE GOES FIRST, UNDER BOTH NAMES. The rename is worked on a copy, its carried hides written to the row and
  // awaited; refused, the whole rename is refused and nothing has moved. No overrides, or no cloud: no read and no wait.
  /** @type {{ closed: unknown, carried: unknown } | null} */
  let veilFirst = null;
  if (veilSave && veilBefore && savesService.isConfigured) {
    const [{ closeShareFirst }, { carryVeilAcrossRename }] = await Promise.all([import('./shareVeilFirst.js'), import('../domain/display/veilRename.js')]);
    const asked = get().settlement;
    const renamed = cloneJson(asked);
    applyFactionRenameToSettlement(renamed, oldName, trimmed, { storeKind: true, keepFormer: true });
    const first = await closeShareFirst(veilSave.id, veilSave.gallery_member_overrides, (o) => carryVeilAcrossRename(o, veilBefore, renamed));
    // the town may have moved while the row was written (another town opened, an edit, a canonization): the rename is refused
    const now = get();
    if (!first.ok || now.settlement !== asked || String(now.activeSaveId ?? '') !== String(veilSave.id) || now.phase === 'canon') return idle;
    veilFirst = first;
  }
  /** @type {string[]} */
  let touched = [];
  // RAW save ids, not stringified: applyCosmeticRename matches with `===`, so a
  // stringified numeric id would silently skip the narrative cascade.
  /** @type {any[]} */
  const modifiedSaves = [];
  let hostName = '';
  set(state => {
    // Re-resolve inside the producer: the index is only a stable target for as
    // long as the roster has not moved under a concurrent write.
    const target = resolveFactionForRename(state.settlement, factionIndex);
    if (!target || target.currentName !== oldName) return;
    if (powerNameHeldInState(state, oldName, trimmed)) return; // 124e-10 (3), 124e-19 (1), re-read inside the producer
    // POINT 124b K3 (A2): the DM's rename, and only it, writes down the power's kind beside the new name (`storeKind`)
    // SERVER-VEIL 18 (FORMER): the DM's rename keeps the power's earlier name in its own write (`keepFormer`)
    const result = applyFactionRenameToSettlement(state.settlement, oldName, trimmed, { storeKind: true, keepFormer: true });
    if (!result.changed) return;
    touched = result.touched;
    hostName = String(state.settlement?.name || '');
    const activeId = String(state.activeSaveId || '');
    const saves = Array.isArray(state.savedSettlements) ? state.savedSettlements : [];
    for (let i = 0; i < saves.length; i += 1) {
      const save = saves[i];
      if (!save || String(save.id) === activeId) continue;
      const next = applyFactionRenameToPartner(save.settlement, hostName, oldName, trimmed);
      if (!next.changed) continue;
      saves[i] = { ...save, settlement: next.settlement };
      modifiedSaves.push(save.id);
    }
  });
  if (!touched.length) return idle;

  const record = get().persistActiveSaveEdit?.();
  if (veilSave && veilBefore) await carryShareVeil(get, veilSave.id, veilSave.gallery_member_overrides, veilBefore, veilFirst, record);
  // Read the finalized rows back out of the store rather than closing over the
  // Immer drafts: a draft is revoked the moment its producer returns, so
  // cloning one here would throw.
  const after = get();
  for (const saveId of modifiedSaves) {
    const row = (after.savedSettlements || []).find(s => String(s?.id) === String(saveId));
    if (row?.settlement) persistSaveUpdate(row.id, { settlement: cloneJson(row.settlement) });
  }
  // AI-2 cosmetic tier: the narrative blob is renamed by its own registered
  // operation, which no-ops on a save with no narrative. The active save is
  // included because its ai_data is a sibling column, not part of the
  // settlement blob persistActiveSaveEdit just wrote.
  const activeSaveId = after.activeSaveId;
  const cosmeticTargets = activeSaveId != null
    ? [activeSaveId, ...modifiedSaves]
    : modifiedSaves;
  for (const saveId of cosmeticTargets) {
    // 124e-7: the copy is a second target of the record's cascade; a NEIGHBOUR's copy (`host`) takes only its keyed links
    const power = saveId === activeSaveId ? { storeKind: true } : { host: hostName };
    get().applyCosmeticRename?.({ saveId, oldName, newName: trimmed, kind: 'power', power });
  }
  return {
    changed: true,
    oldName,
    newName: trimmed,
    touched,
    modifiedSaveIds: modifiedSaves.map(String),
  };
}

/**
 * THE CONVERGED NPC RENAME. Until this landed the two lanes each moved a
 * different subset and neither knew about the other's:
 *
 *   • the STORE lane wrote exactly `settlement.npcs[index].name` — one field,
 *     no cascade, while operationRegistry advertised that it "carries the new
 *     name through its references";
 *   • the LIBRARY lane rewrote `npcs[].name`, the relationship join keys and
 *     the neighbour contacts — but not `factions[].members[].name`.
 *
 * That last one is the second home a character is stored in (domain/
 * factionRename.js NPC_HOMES): at generation it is the SAME OBJECT as the
 * `npcs[]` record, so an in-memory rename appears to move both, and JSON splits
 * the alias on save. Every RELOADED save therefore kept the dead name on the
 * member chips the dossier renders. Both lanes now call
 * applyNpcRenameToSettlement, so the rename means the same thing everywhere.
 *
 * Canon-locked, exactly as the faction rename is: identity freezes at
 * canonization.
 *
 * ASYNC BY CONSTRUCTION, for the first-paint reason spelled out on
 * renameFactionImpl: the cascade module is fetched at the call seam, so this
 * returns a PROMISE and every caller must await it before reading the result
 * (settlementPendingEdits' rename-npc dispatcher does).
 *
 * @param {Function} get  the slice's get()
 * @param {Function} set  the slice's set() (Immer producer)
 * @param {number} npcIndex  position in `settlement.npcs`
 * @param {string} newName
 * @returns {Promise<boolean | { refused: object }>} whether anything moved; a rename the guard refuses returns why (CUT-3).
 */
export async function renameNpcImpl(get, set, npcIndex, newName) {
  const trimmed = String(newName || '').trim();
  const before = get();
  // Campaign-clock identity lock: NPC names freeze at canonization. The UI hides
  // the affordance post-canon; this is the guard on the mutation itself.
  if (!trimmed || before.phase === 'canon') return false;
  const oldName = String(before.settlement?.npcs?.[npcIndex]?.name || '');
  const selfId = before.settlement?.npcs?.[npcIndex]?.id;
  if (!oldName || oldName === trimmed) return false;
  const { applyPersonRename } = await import('../domain/factionRename.js');
  let changed = false;
  let refused;
  set(state => {
    // Re-read inside the producer: the index is a stable target only for as long
    // as the roster has not moved under a concurrent write, and the await above
    // widens that window. A concurrent write can only make this rename REFUSE.
    if (state.phase === 'canon') return;
    if (state.settlement?.npcs?.[npcIndex]?.name !== oldName) return;
    // CUT-3 (K12-S21): the domain's guarded rename: a name another entity of the town goes by is refused, nothing touched
    ({ changed, refused } = applyPersonRename(state.settlement, oldName, trimmed, state, selfId)); // FINAL 6 (8): the card by id (twins renamed apart)
  });
  if (refused) return { refused };
  // Persist so the rename survives reload instead of ghosting until some later
  // action happens to write the blob (§10.4). No-op without a hydrated save.
  if (changed) get().persistActiveSaveEdit?.();
  // POINT 124c (K2-10): the AI narrative follows, as the town's and the power's do, by the one registered writer (in order
  // with the other renames of the commit), with the town's shields (`townRename.js :: personNameRewrite`).
  const activeSaveId = get().activeSaveId;
  if (changed && activeSaveId != null) get().applyCosmeticRename?.({ saveId: activeSaveId, oldName, newName: trimmed, kind: 'person', selfId });
  return changed;
}
