/**
 * accountImportBody.js — the lazy WRITE half of the "Import my data" pipeline.
 *
 * Batches the hardened, ownership-remapped entries produced by
 * lib/accountImport into the user's library through the SAME server-authoritative
 * add-save seam the gallery importer uses (savesService.save → the 014 BEFORE
 * INSERT trigger stamps the owner + enforces the per-tier slot cap). Campaigns
 * are the genuinely new surface and stay premium-gated.
 *
 * Security posture (see lib/accountImport.js for the per-record scrub):
 *   • Ownership is NEVER read from the file. savesService.save lets the server
 *     stamp user_id from auth.getUser(); the caller binds the whole batch to
 *     the authenticated owner/session that started it.
 *   • Every record gets a FRESH server id, so import is purely additive and can
 *     never clobber an existing save.
 *   • The tier / save-limit gate is respected two ways: a friendly client
 *     pre-flight (maxSaves vs activeSaveCount) for partial-with-notice, and the
 *     server 014 trigger as the authoritative gate — never bypassed. Anon
 *     (maxSaves:0 / !canSave) is blocked outright.
 *   • A same-owner mid-batch failure attempts cleanup by fresh id and reports
 *     any row it cannot remove. An account switch preserves the new owner's
 *     integrity and explicitly reports rows left in the previous account.
 *
 * RESTORE, NOT RESET, ON THIS SURFACE (§359.10). The file this path reads is
 * the user's OWN exporter-produced estate, so `campaignState.phase`,
 * `campaignState.eventLog`, `versionHistory` and `aiData` are carried through
 * the per-field admission wall in lib/accountImport.js, and the cross-settlement
 * wiring is re-addressed INTRA-ENVELOPE in the same second pass that re-addresses
 * the founding receipt — after every fresh id is known, so only ids this batch
 * minted can appear in an edge. Field-level fallbacks surface as
 * `settlementRestoreNotices`; the gallery importer keeps the distrust reset and
 * is not touched by any of this.
 */

import { saves as savesService } from '../lib/saves.js';
import { saveDossierPart } from '../lib/dossierEdits.js';
import { readEdits } from '../domain/editKit/editEntry.js';
import { DOOR, doorClosed } from '../lib/underDevelopment.js';
import { activeSaveCount } from '../lib/saveAccess.js';
import {
  ensureNormalizeLoaded,
  prepareSettlementEntry,
  UNREADABLE_RECORD,
  restoreIntraEnvelopeWiring,
  validateAccountImport,
} from '../lib/accountImport.js';
import {
  parseContentPack,
  prepareImport as prepareContentPackImport,
} from '../lib/contentPacks.js';
import {
  accountContentImportNamespace,
  buildImportedAccountArchiveIdentityMap,
  buildImportedAccountContentIdentityMap,
  remapAccountCampaignContentBinding,
  remapAccountCampaignContentBindingHistory,
} from '../lib/accountContentPortability.js';
import {
  accountCampaignBindingDestinations,
  remapAccountSettlementContentProvenance,
  remapAccountSettlementLivingContentRoster,
} from '../lib/accountSettlementContentPortability.js';
import { remapSettlementParentRefForImport } from '../domain/settlementParentRef.js';
import {
  archiveImportWasConfirmed,
} from '../lib/customContentCutover.js';
import { track, EVENTS } from '../lib/analytics.js';
import {
  campaignSessionChangedError,
  captureCampaignSession,
  isCurrentCampaignSession,
} from './campaignSliceShared.js';
import { staffUnlocksPaidFeatures } from '../lib/staffEntitlements.js';
import { realmNameOf } from '../domain/display/realmName.js';
import { createdAfter, lineAfter } from './lineAfter.js';

/**
 * THE DOOR (lib/underDevelopment.js; the owner's order of 2026-12-06): while custom content
 * is closed, an import writes no custom content and says so in this one sentence, in place
 * of the tier's line, for an archive and an older pack alike: the settlements and campaigns
 * come in (MEND 2 (K): an archive had refused the whole file), and a campaign's own content
 * is left out with the rest. The line stands without a name, so the page prints it in its
 * own sentence. Opened, the import is what it was.
 */
const CUSTOM_CONTENT_CLOSED = 'Custom content was left out: it is under development.';

/** The same line where the plan does not hold custom content (second pass, sheet 8, row 818). */
const CUSTOM_CONTENT_NEEDS_PLAN = 'Custom content was left out: it comes with Cartographer.';

/** Row 812: the file's custom content could not be written, so the import stopped before anything came in. */
const CUSTOM_CONTENT_FAILED = 'This file’s custom content could not be imported, so nothing was. Try again.';

/** The program's own words go to the log, never to the reader (second pass, rows 812 to 827). */
function logImportError(what, detail) {
  console.warn(`[accountImport] ${what}:`, detail);
}

/** Whether an admitted archive's ledger holds any custom content (a definition, revision, pack or environment). */
function archiveHoldsCustomContent(archive) {
  const ledger = archive && typeof archive === 'object' ? archive.ledger : null;
  if (!ledger || typeof ledger !== 'object') return false;
  return ['definitions', 'revisions', 'packs', 'packVersions', 'packEntryDefinitions', 'packVersionEntries', 'environments']
    .some((key) => Array.isArray(ledger[key]) && ledger[key].length > 0);
}

/** Whether the importing user may create campaigns (premium / elevated only). */
function canImportCampaigns(auth) {
  return auth?.tier === 'premium' || staffUnlocksPaidFeatures(auth?.role);
}

function accountChangedImportResult(previousAccountSaveCount = 0) {
  const count = Math.max(0, Number(previousAccountSaveCount) || 0);
  const settlementNoun = `settlement${count === 1 ? '' : 's'}`;
  const remainVerb = `remain${count === 1 ? 's' : ''}`;
  const objectPronoun = count === 1 ? 'it' : 'them';
  return {
    ok: false,
    error: count > 0
      ? [
        `Your account changed while the import was running. ${count} imported ${settlementNoun}`,
        `${remainVerb} in the previous account; sign back into that account to review or delete ${objectPronoun}.`,
      ].join(' ')
      : 'Your account changed while the import was running. No settlements were imported.',
    ...(count > 0 ? { previousAccountSaveCount: count } : {}),
  };
}

function importedProfileName(text) {
  // Display-only provenance; never trusted for identity or tier decisions.
  try {
    return JSON.parse(text)?.profile?.displayName || null;
  } catch {
    return null;
  }
}

async function cleanupImportedSettlements(saveIds, ownerId) {
  let incompleteCount = 0;
  for (const saveId of saveIds) {
    try {
      await savesService.delete(saveId, ownerId);
    } catch {
      incompleteCount += 1;
    }
  }
  return incompleteCount;
}

export const createAccountImportSlice = (set, get) => ({
  /**
   * Validate + import an export file's parsed text into the current user's
   * library. The settlement path is fully hardened (fresh id, ownership remap,
   * scrub, slot gate); the campaign path is premium-gated and remaps
   * settlementIds through the oldId→newId map built while importing settlements.
   *
   * @param {string} text raw file contents (caller has already size-capped it)
   * @returns {Promise<{
   *   ok: boolean,
   *   error?: string,
   *   settlementsImported?: number,
   *   settlementsSkipped?: Array<{ name: string, reason: string }>,
 *   campaignsImported?: number,
 *   campaignsSkipped?: Array<{ name: string, reason: string }>,
 *   customContentImported?: number,
 *   customContentImportCounts?: Record<string, number>|null,
 *   customContentSkipped?: Array<{ name: string, reason: string }>,
 *   settlementContentWarnings?: Array<{ name: string, reason: string }>,
 *   settlementRestoreNotices?: Array<{ name: string, reason: string }>,
 *   campaignContentWarnings?: Array<{ name: string, reason: string }>,
   *   overLimit?: boolean,
   *   previousAccountSaveCount?: number,
   *   cleanupIncompleteCount?: number,
   * }>}
   */
  importAccountData: async (text) => {
    const stateAtStart = get();

    // Gate: anon / no-save tiers are blocked outright (defense in depth—the
    // server trigger would reject anyway, but fail fast with a clear message).
    const canSave = typeof stateAtStart.canSave === 'function'
      ? stateAtStart.canSave()
      : false;
    if (!stateAtStart.auth?.user || !canSave) {
      return { ok: false, error: 'Sign in to import settlements.' };
    }
    const session = captureCampaignSession(stateAtStart, stateAtStart.auth.user.id);
    if (!session) {
      return { ok: false, error: 'Your account changed before the import could start. Import the file again.' };
    }
    const isSessionCurrent = () => isCurrentCampaignSession(get(), session);
    const assertSessionCurrent = () => {
      if (!isSessionCurrent()) throw campaignSessionChangedError();
    };
    const saveOptions = { expectedOwnerId: session.ownerId, isSessionCurrent };

    // Phase 1 — validate the export envelope, fail closed.
    const validated = validateAccountImport(text);
    if (validated.ok !== true) return { ok: false, error: validated.error };
    const {
      settlements: rawSettlements,
      campaigns: rawCampaigns,
      customContentArchive: admittedArchive,
      customContentPack,
    } = validated.value;
    const contentImportNamespace = accountContentImportNamespace(
      admittedArchive || customContentPack,
      rawCampaigns,
    );
    // THE DOOR: every account export carries an archive, most with an empty ledger. While
    // custom content is closed, an archive that holds none is no custom content at all.
    const customContentArchive = doorClosed(DOOR.CUSTOM_CONTENT) && !archiveHoldsCustomContent(admittedArchive)
      ? null
      : admittedArchive;
    // Even an export without an editable pack may carry portable, embedded
    // campaign snapshots. Start with an empty receipt map so those identities
    // are deterministically re-namespaced rather than copied from the source
    // account unchanged.
    const emptyIdentityJoin = buildImportedAccountContentIdentityMap({
      namespace: contentImportNamespace,
      pack: null,
      prepared: { items: [] },
      receipt: { perEntry: [] },
    });
    if (!('identityMap' in emptyIdentityJoin)) {
      logImportError('content identity', emptyIdentityJoin.error);
      return { ok: false, error: CUSTOM_CONTENT_FAILED };
    }
    let contentIdentityMap = emptyIdentityJoin.identityMap;
    let contentIdentityJoinWarning = null;

    const sourceName = importedProfileName(text);
    const importedAt = new Date().toISOString();

    // Phase 2 — v3 carries one already-admitted full ledger archive. Older
    // envelopes may carry a content pack and retain their exact Compendium
    // parser/atomic-preview compatibility path. The two authorities are never
    // mixed, and a v3 archive never degrades into per-head inserts.
    const customContentSkipped = [];
    let contentArchivePlan = null;
    let contentPackPlan = null;
    if (customContentArchive) {
      const canUseCustomContent =
        typeof stateAtStart.canUseCustomContent === 'function'
          ? stateAtStart.canUseCustomContent()
          : canImportCampaigns(stateAtStart.auth);
      if (doorClosed(DOOR.CUSTOM_CONTENT)) {
        customContentSkipped.push({ name: '', reason: CUSTOM_CONTENT_CLOSED });
      } else if (!canUseCustomContent) {
        customContentSkipped.push({ name: '', reason: CUSTOM_CONTENT_NEEDS_PLAN });
      } else if (typeof stateAtStart.importCustomContentArchive !== 'function') {
        logImportError('custom content', 'the archive service is unavailable');
        customContentSkipped.push({ name: 'Full custom-content archive', reason: CUSTOM_CONTENT_FAILED });
      } else {
        // validateAccountImport already admitted the entire immutable graph.
        // Do not degrade a v3 archive into per-head pack inserts: one archive
        // command is the only lane that can preserve history and constitution.
        contentArchivePlan = customContentArchive;
      }
    } else if (customContentPack) {
      const canUseCustomContent = typeof stateAtStart.canUseCustomContent === 'function'
        ? stateAtStart.canUseCustomContent()
        : canImportCampaigns(stateAtStart.auth);
      if (doorClosed(DOOR.CUSTOM_CONTENT)) {
        customContentSkipped.push({ name: '', reason: CUSTOM_CONTENT_CLOSED });
      } else if (!canUseCustomContent) {
        customContentSkipped.push({ name: '', reason: CUSTOM_CONTENT_NEEDS_PLAN });
      } else {
        const parsedPack = parseContentPack(customContentPack);
        if (!parsedPack.ok) {
          customContentSkipped.push({
            name: customContentPack.name || 'Custom content pack',
            reason: 'It could not be read, so it was left out.',
          });
          logImportError('content pack', parsedPack.error);
        } else {
          const installedState = typeof get().getInstalledContentPackState === 'function'
            ? await get().getInstalledContentPackState(parsedPack.pack.packId)
            : {
                activePackVersion: null,
                activeManifestHash: null,
                entries: {},
              };
          if (!isSessionCurrent()) {
            return accountChangedImportResult();
          }
          // ⭐ CS-9: an account export is the user's OWN library coming home.
          // This is a RESTORE, never an authoring act, so no charset wall is
          // built for it and none can be consulted downstream. THE PROMISE: a
          // saved world stays restorable, whatever law arrived after it.
          const preparedPack = prepareContentPackImport(parsedPack.pack, {
            existingByPackEntry: installedState.entries,
            authoring: false,
          });
          if (
            preparedPack.rejected.length > 0
            || preparedPack.diagnostics.atomic === false
          ) {
            customContentSkipped.push({
              name: parsedPack.pack.name || 'Custom content pack',
              reason: `${preparedPack.rejected.length} of its items cannot be used here, so none of it was imported.`,
            });
          } else if (preparedPack.items.length > 0) {
            contentPackPlan = {
              pack: parsedPack.pack,
              prepared: preparedPack,
              installedState,
            };
          }
        }
      }
    }
    const contentLeftOut = customContentSkipped.some(entry => entry.reason === CUSTOM_CONTENT_CLOSED || entry.reason === CUSTOM_CONTENT_NEEDS_PLAN);
    if (customContentArchive && !contentArchivePlan && !contentLeftOut) {
      return {
        ok: false,
        error: CUSTOM_CONTENT_FAILED,
        customContentImported: 0,
        customContentImportCounts: null,
        customContentSkipped,
      };
    }

    // Phase 3 — land a v3 constitutional archive before materializing saves.
    // Settlements carry exact content-provenance receipts, so their source ids
    // cannot be rewritten truthfully until the atomic archive command returns
    // its destination ids and post-remap hashes.
    let customContentImported = 0;
    let customContentImportCounts = null;
    if (contentArchivePlan) {
      if (!isSessionCurrent()) return accountChangedImportResult();
      try {
        const receipt = await get().importCustomContentArchive(
          contentArchivePlan,
          { purpose: 'account-import' },
        );
        if (!isSessionCurrent()) return accountChangedImportResult();
        if (archiveImportWasConfirmed(receipt)) {
          customContentImported = Number(
            receipt.counts?.definitions
            ?? receipt.importedCounts?.definitions
            ?? receipt.result?.counts?.definitions
            ?? contentArchivePlan.ledger?.definitions?.length
            ?? 0,
          );
          const receiptCounts =
            receipt.counts
            || receipt.importedCounts
            || receipt.result?.counts
            || {};
          customContentImportCounts = {
            definitions: customContentImported,
            revisions: Number(
              receiptCounts.revisions
              ?? contentArchivePlan.ledger?.revisions?.length
              ?? 0,
            ),
            archivedDefinitions: Number(
              receiptCounts.archivedDefinitions
              ?? contentArchivePlan.ledger?.definitions?.filter(
                definition => definition.archivedAt != null,
              ).length
              ?? 0,
            ),
            packs: Number(
              receiptCounts.packs
              ?? contentArchivePlan.ledger?.packs?.length
              ?? 0,
            ),
            packVersions: Number(
              receiptCounts.packVersions
              ?? contentArchivePlan.ledger?.packVersions?.length
              ?? 0,
            ),
            environments: Number(
              receiptCounts.environments
              ?? contentArchivePlan.ledger?.environments?.length
              ?? 0,
            ),
          };
          const identityJoin = buildImportedAccountArchiveIdentityMap({
            namespace: contentImportNamespace,
            identityMap: receipt.identityMap || receipt.result?.identityMap,
          });
          if ('identityMap' in identityJoin) {
            contentIdentityMap = identityJoin.identityMap;
          } else {
            logImportError('archive identity receipt', identityJoin.error);
            return {
              ok: false,
              error: 'The file’s custom content was imported, but its settlements and campaigns were not. Import the file again.',
              customContentImported,
              customContentImportCounts,
              customContentSkipped,
            };
          }
        } else {
          logImportError('custom content archive not confirmed', receipt?.reason);
          customContentSkipped.push({ name: 'Full custom-content archive', reason: CUSTOM_CONTENT_FAILED });
          return {
            ok: false,
            error: CUSTOM_CONTENT_FAILED,
            customContentImported: 0,
            customContentImportCounts: null,
            customContentSkipped,
          };
        }
      } catch (error) {
        logImportError('custom content archive', error);
        customContentSkipped.push({ name: 'Full custom-content archive', reason: CUSTOM_CONTENT_FAILED });
        return {
          ok: false,
          error: CUSTOM_CONTENT_FAILED,
          customContentImported: 0,
          customContentImportCounts: null,
          customContentSkipped,
        };
      }
    }

    let bindingDestinations = accountCampaignBindingDestinations(
      rawCampaigns,
      contentIdentityMap,
    );
    const settlementContentWarnings = [];

    // Phase 4 — validate, migrate, scrub, and re-address each settlement.
    // prepareSettlementEntry normalizes each record synchronously via a lazily-
    // imported normalizeSettlement (kept off the first-paint static closure), so
    // warm that ref once before the loop.
    await ensureNormalizeLoaded();
    if (!isSessionCurrent()) {
      return accountChangedImportResult();
    }
    const prepared = [];
    const settlementsSkipped = [];
    const settlementRestoreNotices = [];
    for (const rawSettlement of rawSettlements) {
      // THIS surface is the user's own estate (§359.10) — restore their lived
      // history, admission-walled per field. Every field that fails its wall
      // falls back to the reset value for THAT field and says so here.
      const preparedResult = prepareSettlementEntry(
        rawSettlement,
        { sourceName, importedAt, restoreLifecycle: true },
      );
      if (preparedResult.ok === true) {
        for (const notice of preparedResult.restoreNotices || []) {
          settlementRestoreNotices.push({
            name: preparedResult.entry.name,
            reason: notice.reason,
          });
        }
        let contentRecordDropped = false;
        const sourceProvenance =
          preparedResult.entry.settlement.customContentProvenance;
        if (sourceProvenance != null) {
          const remappedProvenance =
            remapAccountSettlementContentProvenance(
              sourceProvenance,
              contentIdentityMap,
              bindingDestinations,
            );
          if (remappedProvenance.ok) {
            preparedResult.entry.settlement.customContentProvenance =
              remappedProvenance.provenance;
          } else {
            // The settlement remains a valid dormant imported artifact, but an
            // unconfirmed source-account foreign key is not exact provenance.
            delete preparedResult.entry.settlement.customContentProvenance;
            logImportError('settlement content record', remappedProvenance.error);
            contentRecordDropped = true;
          }
        }
        // ── O-11 PATH 2 — THE LIVING-CONTENT ROSTER, TREATED LIKE THE RECEIPT ──
        // The roster and the receipt are minted side by side in the pipeline's
        // last three lines, and they are both EXACTNESS RECORDS about authored
        // content, so they obey one law here: resolve every identity through the
        // archive-backed map, or drop the whole record and say so. A
        // half-resolved scope record is a false one, and source-account ids in a
        // destination record are worse than an honest absence.
        //
        // ⚠ ORDERING: on a legacy content-PACK envelope `contentIdentityMap` is
        // still the EMPTY archiveBacked:false default at this point — it is only
        // replaced in Phase 8 — so the remap resolves nothing and degrades to
        // exactly this drop-with-warning. On a v3 ARCHIVE envelope the map is
        // already populated (Phase 3), and the true record survives the move.
        // That asymmetry is the estate's, not this block's, and both paths are
        // proved in tests/store/accountImportSlice.test.js.
        //
        // ⛔ AND A REGEN DOES NOT REBUILD IT. Only the full pipeline mints a
        // roster; `regenNPCsPipeline` / `regenHistoryPipeline` never do. So the
        // roster an import writes is the roster the world keeps — nothing
        // downstream will quietly correct a foreign one.
        const sourceRoster = preparedResult.entry.settlement.customContentRoster;
        if (sourceRoster != null) {
          const remappedRoster = remapAccountSettlementLivingContentRoster(
            sourceRoster,
            contentIdentityMap,
          );
          if (remappedRoster.ok === true) {
            preparedResult.entry.settlement.customContentRoster =
              remappedRoster.roster;
          } else {
            delete preparedResult.entry.settlement.customContentRoster;
            logImportError('settlement content roster', remappedRoster.error);
            contentRecordDropped = true;
          }
        }
        // One note says it for the settlement, however many of its records were left out (row 820).
        if (contentRecordDropped) {
          settlementContentWarnings.push({ name: preparedResult.entry.name, reason: 'The record of which custom content appears in it was left out.' });
        }
        // ── AND THE SAME LAW OVER EVERY SNAPSHOT IN THE TIMELINE ──────────────
        // ⛔ UNDO IS A WRITE PATH, AND IT WAS THE HOLE. `admitRestoredLifecycle`
        // restores `versionHistory` verbatim, a snapshot is a WHOLE settlement
        // (`snapshotSettlement` is a deep clone minus the timeline itself), and
        // `revertToSnapshotAction` assigns `savedSettlements[idx].settlement =
        // cloneJson(target.settlement)` and persists it. So the two blocks above,
        // which rewrite only the LIVE settlement, left every snapshot carrying
        // the source account's records — and one revert after a correctly
        // remapped import re-persisted them. Executed before this loop existed: a
        // snapshot kept the source roster's definition id intact.
        //
        // The same remap, the same miss policy, the same records — anything else
        // would make "the roster an import writes is the roster the world keeps"
        // true of the world and false of its own history. One warning per record
        // per settlement, not one per snapshot: the reason is identical for every
        // snapshot in a timeline and repeating it is noise, not information.
        const restoredHistory = Array.isArray(preparedResult.entry.versionHistory)
          ? preparedResult.entry.versionHistory
          : [];
        let historyProvenanceDropped = 0;
        let historyRosterDropped = 0;
        for (const snapshot of restoredHistory) {
          const snapshotSettlement = (
            snapshot
            && typeof snapshot === 'object'
            && snapshot.settlement
            && typeof snapshot.settlement === 'object'
          ) ? snapshot.settlement : null;
          if (!snapshotSettlement) continue;
          if (snapshotSettlement.customContentProvenance != null) {
            const remapped = remapAccountSettlementContentProvenance(
              snapshotSettlement.customContentProvenance,
              contentIdentityMap,
              bindingDestinations,
            );
            if (remapped.ok) {
              snapshotSettlement.customContentProvenance = remapped.provenance;
            } else {
              delete snapshotSettlement.customContentProvenance;
              historyProvenanceDropped += 1;
            }
          }
          if (snapshotSettlement.customContentRoster != null) {
            const remapped = remapAccountSettlementLivingContentRoster(
              snapshotSettlement.customContentRoster,
              contentIdentityMap,
            );
            if (remapped.ok === true) {
              snapshotSettlement.customContentRoster = remapped.roster;
            } else {
              delete snapshotSettlement.customContentRoster;
              historyRosterDropped += 1;
            }
          }
        }
        if (historyProvenanceDropped > 0 || historyRosterDropped > 0) {
          logImportError('saved snapshots\' content records', { historyProvenanceDropped, historyRosterDropped });
          settlementContentWarnings.push({ name: preparedResult.entry.name, reason: 'The record of which custom content appears in its earlier versions was left out.' });
        }
        prepared.push({
          entry: preparedResult.entry,
          oldId: rawSettlement?.id != null ? String(rawSettlement.id) : null,
          // The PRE-scrub source blob, kept for the intra-envelope wiring
          // re-address below. It never reaches the store: only ids this batch
          // itself minted survive that pass.
          sourceSettlement: rawSettlement?.settlement,
          // The maker's own words for its parts, restored after the row stands (row 1223).
          sourceEdits: rawSettlement?.dossier_edits,
        });
      } else {
        const name = (
          rawSettlement
          && typeof rawSettlement.name === 'string'
          && rawSettlement.name
        ) || 'Untitled settlement';
        settlementsSkipped.push({ name, reason: preparedResult.reason });
      }
    }

    // Phase 5 — respect the save cap. Import the first `remaining`;
    // the rest are reported as skipped (over limit) — partial-with-notice.
    const max = typeof stateAtStart.maxSaves === 'function'
      ? stateAtStart.maxSaves()
      : Infinity;
    const used = activeSaveCount(stateAtStart.savedSettlements || []);
    const remaining = Number.isFinite(max) ? Math.max(0, max - used) : Infinity;
    let overLimit = false;
    let toImport = prepared;
    if (Number.isFinite(remaining) && prepared.length > remaining) {
      overLimit = true;
      toImport = prepared.slice(0, remaining);
      for (const overLimitEntry of prepared.slice(remaining)) {
        settlementsSkipped.push({
          name: overLimitEntry.entry.name,
          reason: 'The Library was full, so it was left out.',
        });
      }
    }

    // Phase 6 — write fresh ids through the server-authoritative add-save seam.
    // Build oldId→newId so imported campaigns can remap their members. A
    // same-owner failure attempts cleanup; an auth switch cannot safely delete
    // the prior owner's rows and is reported explicitly below.
    const idMap = Object.create(null);
    const inserted = [];
    const landed = [];
    try {
      for (const { entry, oldId } of toImport) {
        assertSessionCurrent();
        // savesService.save mints the id + stamps the owner; expectedOwnerId is
        // an operation fence, never an owner value trusted from the import.
        const newId = await savesService.save(entry, saveOptions);
        inserted.push(newId);
        if (oldId) idMap[oldId] = newId;
        landed.push({ ...entry, id: newId, savedAt: Date.now() });
        assertSessionCurrent();
      }

      // A parent's fresh save id is unknowable until every create returns. Re-address
      // the immutable founding receipt in a second, still-owner-fenced pass. The helper
      // is intentionally dormant when the source parent did not land (including a parent
      // dropped by the slot cap): its source id remains historical provenance, and this
      // import path creates no live regional lineage edge from the receipt alone.
      //
      // The restored cross-settlement wiring re-addresses in this SAME pass and
      // for the same reason: an edge is stated in save ids, and only ids this
      // batch minted may appear. Every row lands DORMANT first and gains its
      // wiring only once both endpoints are proven present — so no foreign id
      // reaches the store even transiently, and a dangling endpoint stays empty.
      for (let i = 0; i < landed.length; i += 1) {
        const current = landed[i];
        const wiring = restoreIntraEnvelopeWiring(toImport[i].sourceSettlement, {
          idMap,
          ownSaveId: current.id,
        });
        const rewired = (
          wiring.neighbourNetwork.length > 0
          || wiring.interSettlementRelationships.length > 0
        )
          ? {
              ...current.settlement,
              neighbourNetwork: wiring.neighbourNetwork,
              interSettlementRelationships: wiring.interSettlementRelationships,
            }
          : current.settlement;
        const settlement = remapSettlementParentRefForImport(rewired, idMap);
        if (settlement === current.settlement) continue;
        assertSessionCurrent();
        await savesService.update(current.id, { settlement }, saveOptions);
        landed[i] = { ...current, settlement };
        assertSessionCurrent();
      }

      // The maker's words (row 1223) come home by the one way in, the save of a part, each part judged by the server as the
      // editing page's own save is. A part it does not take is said, and every other part and the settlement stand.
      for (let i = 0; i < landed.length; i += 1) {
        const parts = new Map();
        for (const edit of readEdits(toImport[i].sourceEdits)) {
          const { part, ...entry } = edit;
          parts.set(part, [...(parts.get(part) || []), Object.fromEntries(Object.entries(entry).filter(([, v]) => v != null))]);
        }
        for (const [part, entries] of parts) {
          assertSessionCurrent();
          try {
            landed[i] = { ...landed[i], dossier_edits: await saveDossierPart(landed[i].id, part, entries) };
          } catch {
            settlementRestoreNotices.push({ name: landed[i].name, reason: 'Your words for one part could not be restored.' });
          }
        }
      }
      assertSessionCurrent();
    } catch (err) {
      if (err?.code === 'auth_session_changed') {
        return accountChangedImportResult(inserted.length);
      }
      // The 014 trigger (or any save error) stops the batch. Cleanup is possible
      // only while the importing owner remains current, and failures are visible.
      const cleanupIncompleteCount = await cleanupImportedSettlements(
        inserted,
        session.ownerId,
      );
      logImportError('saving the settlements', err);
      return {
        ok: false,
        // Disclose any cleanup failure rather than claiming every landed row was rolled back (row 813).
        error: cleanupIncompleteCount > 0
          ? `The import stopped before it finished. ${cleanupIncompleteCount} of its settlements may still be in your Library. Delete ${cleanupIncompleteCount === 1 ? 'it' : 'them'}, then import the file again.`
          // Custom content that had already come in is not "nothing": the line says which part did.
          : customContentImported > 0
            ? 'The file’s custom content was imported, but its settlements and campaigns were not. Import the file again.'
            : 'The import stopped before it finished, so nothing was imported. Try again.',
        ...(cleanupIncompleteCount > 0 ? { cleanupIncompleteCount } : {}),
      };
    }

    // Phase 7 — commit landed saves to the live cache, still under the session fence.
    if (!isSessionCurrent()) {
      return accountChangedImportResult(inserted.length);
    }
    if (landed.length) {
      set(state => {
        for (const entry of landed) {
          state.savedSettlements.push(entry);
        }
      });
      for (const entry of landed) createdAfter(get, entry.id, 'file');
    }

    // Phase 8 — legacy v1/v2 packs keep their reviewed command lane. V3 has
    // already imported its full archive above because save provenance depended
    // on the returned destination identity map.
    if (contentPackPlan) {
      if (!isSessionCurrent()) {
        return accountChangedImportResult(inserted.length);
      }
      const applyCommand = get().applyCustomContentCommand;
      if (typeof applyCommand !== 'function') {
        logImportError('content pack', 'the command service is unavailable');
        customContentSkipped.push({ name: contentPackPlan.pack.name, reason: 'It could not be imported.' });
      } else {
        const {
          pack,
          prepared: preparedPack,
          installedState,
        } = contentPackPlan;
        const receipt = await applyCommand({
          kind: 'content.pack.import',
          entries: preparedPack.items.map(entry => ({
            category: entry.bucket,
            item: entry.item,
            definitionId: entry.definitionId,
            expectedHeadRevisionId: entry.expectedHeadRevisionId,
            packEntryId: entry.packEntryId,
          })),
          source: {
            type: 'account-export',
            ref: `${pack.packId}@${pack.packVersion}`,
            pack: {
              packId: pack.packId,
              packVersion: pack.packVersion,
              manifestHash: pack.manifestHash,
              name: pack.name,
              expectedActivePackVersion:
                installedState.activePackVersion || null,
              expectedActiveManifestHash:
                installedState.activeManifestHash || null,
            },
          },
        });
        if (!isSessionCurrent()) {
          return accountChangedImportResult(inserted.length);
        }
        if (archiveImportWasConfirmed(receipt)) {
          customContentImported = Array.isArray(receipt.perEntry)
            ? receipt.perEntry.length
            : preparedPack.items.length;
          customContentImportCounts = {
            definitions: customContentImported,
          };
          const identityJoin = buildImportedAccountContentIdentityMap({
            namespace: contentImportNamespace,
            pack,
            prepared: preparedPack,
            receipt,
          });
          if ('identityMap' in identityJoin) {
            contentIdentityMap = identityJoin.identityMap;
          } else {
            // The definitions did land, but an incomplete receipt cannot safely
            // be guessed into campaign foreign identities. Campaign bindings
            // remain executable through deterministic embedded identities and
            // the discrepancy is visible in the import receipt.
            contentIdentityJoinWarning = identityJoin.error;
          }
        } else {
          logImportError('content pack not confirmed', receipt?.reason);
          customContentSkipped.push({ name: pack.name, reason: 'It could not be imported.' });
        }
      }
    }

    // Phase 9 — import premium-gated campaigns with remapped settlement ids.
    // Each imported campaign becomes a FRESH campaign
    // whose settlementIds are remapped through idMap; members that weren't
    // imported are dropped.
    let campaignsImported = 0;
    const campaignsSkipped = [];
    const campaignContentWarnings = [];
    if (rawCampaigns.length) {
      if (!canImportCampaigns(stateAtStart.auth)) {
        for (const rawCampaign of rawCampaigns) {
          campaignsSkipped.push({
            name: realmNameOf(rawCampaign, 'Untitled campaign'),
            reason: 'Campaigns come with Cartographer.',
          });
        }
      } else {
        for (const rawCampaign of rawCampaigns) {
          if (!isSessionCurrent()) {
            return accountChangedImportResult(inserted.length);
          }
          if (!rawCampaign || typeof rawCampaign !== 'object') {
            campaignsSkipped.push({ name: 'Untitled campaign', reason: UNREADABLE_RECORD });
            continue;
          }
          // A stored default realm name, read against the file's own record, is written plain
          // before the suffix (ruling 129-S4); every other name is kept as given.
          const campaignName = realmNameOf(rawCampaign, 'Untitled campaign');
          const remappedIds = (
            Array.isArray(rawCampaign.settlementIds)
              ? rawCampaign.settlementIds
              : []
          )
            .map(oldId => idMap[String(oldId)])
            .filter(Boolean);
          const remappedBinding = rawCampaign.contentBinding && !contentLeftOut
            ? remapAccountCampaignContentBinding(
                rawCampaign.contentBinding,
                contentIdentityMap,
              )
            : null;
          const remappedBindingHistory =
            rawCampaign.contentBindingHistory != null && !contentLeftOut
              ? remapAccountCampaignContentBindingHistory(
                  rawCampaign.contentBindingHistory,
                  contentIdentityMap,
                )
              : null;
          if (rawCampaign.contentBinding && !contentLeftOut && remappedBinding?.ok !== true) {
            logImportError('campaign content set', remappedBinding?.error);
            campaignContentWarnings.push({ name: campaignName, reason: 'Its own set of custom content could not be kept, so it uses your account’s.' });
          }
          if (
            rawCampaign.contentBindingHistory != null
            && !contentLeftOut
            && remappedBindingHistory?.ok !== true
          ) {
            logImportError('campaign content history', remappedBindingHistory?.error);
            campaignContentWarnings.push({ name: campaignName, reason: 'Its earlier sets of custom content could not be kept.' });
          }
          if (contentIdentityJoinWarning && rawCampaign.contentBinding) {
            logImportError('campaign content receipt', contentIdentityJoinWarning);
            campaignContentWarnings.push({ name: campaignName, reason: 'It keeps its own copy of the custom content it used.' });
          }
          const createImportedCampaign = get().createImportedCampaign;
          if (typeof createImportedCampaign !== 'function') {
            campaignsSkipped.push({
              name: campaignName,
              reason: 'It could not be imported.',
            });
            continue;
          }
          const campaignReceipt = await createImportedCampaign(
            `${campaignName} (imported)`,
            {
              settlementIds: remappedIds,
              contentBinding: remappedBinding?.ok
                ? remappedBinding.binding
                : null,
              contentBindingHistory: remappedBindingHistory?.ok
                ? remappedBindingHistory.history
                : [],
            },
          );
          if (!isSessionCurrent()) {
            return accountChangedImportResult(inserted.length);
          }
          if (
            campaignReceipt?.ok !== true
            || campaignReceipt.status !== 'applied'
            || campaignReceipt.persistence?.state !== 'confirmed'
          ) {
            logImportError('campaign save not confirmed', campaignReceipt?.reason);
            campaignsSkipped.push({ name: campaignName, reason: 'It may not have been saved. Look for it in your Library.' });
            continue;
          }
          campaignsImported += 1;
          for (const id of remappedIds) lineAfter(true, get, id, { act: 'add', of: 'campaign', name: `${campaignName} (imported)` });
          // The file holds the whole campaign; only its name and members come in (row 816).
          if (rawCampaign.mapState || rawCampaign.wizardNews) {
            campaignContentWarnings.push({ name: campaignName, reason: 'Only its name and its settlements were imported. Its map and its events were left out.' });
          }
        }
      }
    }

    // Phase 10 — telemetry is explicitly non-authoritative. The import result
    // must survive analytics failure because all durable writes already committed.
    // Reuse the gallery-import event with a distinct kind (the catalog already
    // distinguishes kinds via this event; no new contract entry needed).
    try {
      track(EVENTS.GALLERY_IMPORTED, {
        kind: 'account_export',
        settlement_count: landed.length,
        campaign_count: campaignsImported,
        custom_content_count: customContentImported,
      });
    } catch {
      // Analytics never changes import success.
    }

    return {
      ok: true,
      settlementsImported: landed.length,
      settlementsSkipped,
      campaignsImported,
      campaignsSkipped,
      customContentImported,
      customContentImportCounts,
      customContentSkipped,
      settlementContentWarnings,
      settlementRestoreNotices,
      campaignContentWarnings,
      overLimit,
    };
  },
});
