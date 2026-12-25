/**
 * AccountDataPrivacySection.jsx — "Data & Privacy" section of the Account page.
 *
 * Completes the data-rights gaps alongside the existing PrivacySettings consent
 * toggles (which it embeds):
 *   • Import my data — validate + import an export file's settlements, campaigns,
 *     and private custom content
 *     (hostile-input pipeline in lib/accountImport + the importAccountData store
 *     action; this block is the three-state UI shell).
 *   • Export my data — downloads the user's settlements, campaigns, and custom
 *     content as JSON
 *     (lib/accountData.downloadAccountExport over a live store snapshot).
 *   • Shared maps and campaigns — each of the person's maps and campaigns that is
 *     listed in the gallery or has a party link, by its title, kind and state, with
 *     one control per share: remove it from the gallery, or end the link, each
 *     behind a confirm step (AccountShareTakeDown.jsx).
 *   • Delete settlements / campaigns (bulk) — confirmation-gated wipe of saved
 *     content, routed through the handlers AccountPage passes (which persist).
 *   • Delete my account — a guarded, confirmation-gated SOFT-DELETE *request*
 *     (lib/accountData.requestAccountDeletion). Never a client hard-delete: the
 *     button files a request a server job processes after a grace window.
 *   • Privacy & analytics consent — the existing PrivacySettings, embedded here
 *     so all data controls live in one section.
 *
 * NOTE: THEIRS also carries "sharing & visibility defaults" here, backed by a
 * durable productPrefs store bag (setProductPref). OURS has no productPrefs
 * store slice, so that block is intentionally omitted (reported as an absent
 * back-end, not stubbed).
 */
import { useCallback, useEffect, useRef, useState } from 'react'; import { endedAction, usedTool } from '../../lib/usage.js';
import { downloadAccountExport, exportFailureLine } from '../../lib/accountData.js';
import { holdsAnyDossierEntitlement } from '../../lib/dossierEntitlements.js';
import { getMyOperatorServiceExport } from '../../lib/operatorMessageExport.js';
import { saves as savesService } from '../../lib/saves.js';
import { t } from '../../copy/index.js'; import { purchasesOpen } from '../../lib/launchGate.js';
import { MAX_IMPORT_BYTES } from '../../lib/accountTransferContract.js';
import { activeSaveCount } from '../../lib/saveAccess.js';
import { useStore } from '../../store/index.js';
import PrivacySettings from '../PrivacySettings.jsx';
import Button from '../primitives/Button.jsx';
import AccountModelPreferenceField from './AccountModelPreferenceField.jsx';
import { captureSavedSettlementsHydration } from '../../store/savedSettlementsHydration.js';
import {
  INK, BODY, SP, swatch,
} from '../theme.js';
import { FS, GHOST_LINE } from './accountTheme.js';
import Section from './AccountSection.jsx';
import AccountDeleteAccount from './AccountDeleteAccount.jsx';
import AccountShareTakeDown from './AccountShareTakeDown.jsx';
import { DOOR, doorClosed } from '../../lib/underDevelopment.js';
import { orderByName } from '../../design/organic/lookOrder.js';

/** Why an export stopped, by a code its line is chosen by (lib/accountData.js :: exportFailureLine). */
const stopped = (code, cause) => Object.assign(new Error(`The export stopped: ${code}.`, { cause }), { code });

/** "2 settlements", its figure in bold; and a list of such, its last joined by "and" (NEW WORDS 13, row 938). */
const counted = (n, noun) => <span key={noun}><strong>{n}</strong> {noun}{n === 1 ? '' : 's'}</span>;
const listOf = (parts) => parts.flatMap((part, i) => {
  if (i === 0) return [part];
  return [i < parts.length - 1 ? ', ' : ' and ', part];
});

// THE IMPORT'S INTRODUCTION (the doors' cures, DOORS 24): custom content is behind its door
// (src/lib/underDevelopment.js), and while it is closed the import writes none
// (src/store/accountImportBody.js). So while the door is closed the sentence names only what
// the import takes; opened, it is the base's sentence to the character.
const IMPORT_INTRO = 'Add settlements, campaigns, and private custom content from an export file.';
const IMPORT_INTRO_CUSTOM_CONTENT_CLOSED = 'Add settlements and campaigns from an export file.';
// The export's line does the same by the same switch (NEW WORDS 13, row 984).
const EXPORT_LINE = 'Download your saved settlements with their Chronicles, your campaigns, messages, and consent history as JSON.'
  + ' Versions are not included. A very long history comes in a file of its own, which cannot be imported.'; // VERSIONS: a file holds what stands today
const EXPORT_LINE_CUSTOM_CONTENT_OPEN = EXPORT_LINE.replace('campaigns, ', 'campaigns, private custom content, ');

export default function AccountDataPrivacySection({
  auth,
  settlementCount = 0,
  campaignCount = 0,
  onDeleteAllSettlements,
  onDeleteAllCampaigns,
  onSignOut,
  onImport,
  canSave = false,
  maxSaves = 0,
  modelPreference, setModelPreference,
  profileError, profileSaving, profileSaved,
  handleSaveProfilePreferences,
}) {
  const customContentOpen = !doorClosed(DOOR.CUSTOM_CONTENT);
  const [exported, setExported] = useState(false);
  const [exportBusy, setExportBusy] = useState(false);
  const [exportError, setExportError] = useState(null);

  // Import (file → validate → preview/confirm → result). Hostile-input pipeline
  // lives in lib/accountImport + the importAccountData store action; this block
  // is the three-state UI shell (idle → preview → result/error).
  const savedSettlements = useStore(s => s.savedSettlements);
  const savedSettlementsLoaded = useStore(s => s.savedSettlementsLoaded);
  const importInputRef = useRef(null);
  const exportLoadRef = useRef(null);
  const exportAccountStateLoadRef = useRef(null);
  const [importStage, setImportStage] = useState('idle'); // idle | preview | result
  const [importPreview, setImportPreview] = useState(null);
  const [importBusy, setImportBusy] = useState(false);
  const [importError, setImportError] = useState(null);
  const [importResult, setImportResult] = useState(null);
  // Custom content left out by its closed door stands in the result's own sentence; a skip with a name stays a notice.
  const leftOut = (importResult?.customContentSkipped || []).filter((entry) => !entry.name);
  const namedSkips = (importResult?.customContentSkipped || []).filter((entry) => entry.name);

  // Bulk content deletion (confirmation-gated, one step of disclosure).
  const [confirmWipe, setConfirmWipe] = useState(null); // 'settlements' | 'campaigns' | null
  const [wipeBusy, setWipeBusy] = useState(false);
  const [wipeError, setWipeError] = useState(null);
  // WHAT ELSE GOES (NEW WORDS 13, row 997), each said only where it is true: the pages in the Gallery, a bought PDF's right
  // (asked of the server when the question opens), a campaign's map and events.
  const campaigns = useStore(s => s.campaigns);
  const listed = (savedSettlements || []).filter(save => save?.is_public === true).length;
  const mapsOrEvents = (campaigns || []).some(c => c?.mapState || c?.worldState?.pulseHistory?.length || c?.worldState?.pendingEvents?.length);
  // undefined while it is asked, null when it did not load: "Delete all" waits for the answer.
  const [boughtPdf, setBoughtPdf] = useState(/** @type {boolean|null|undefined} */ (undefined));
  useEffect(() => {
    if (confirmWipe !== 'settlements') return undefined;
    let alive = true;
    holdsAnyDossierEntitlement().then((held) => { if (alive) setBoughtPdf(held); });
    return () => { alive = false; };
  }, [confirmWipe]);

  const authUserId = auth?.user?.id || null;
  const ensureCloudSavesLoaded = useCallback(async () => {
    const state = useStore.getState();
    const hydration = captureSavedSettlementsHydration(state, authUserId);
    if (!hydration) {
      throw stopped('account_changed');
    }
    if (!authUserId || state.savedSettlementsLoaded) {
      return Array.isArray(state.savedSettlements) ? state.savedSettlements : [];
    }
    if (exportLoadRef.current?.ownerId === authUserId) {
      return exportLoadRef.current.promise;
    }

    const promise = Promise.resolve()
      .then(() => savesService.list())
      .then((loaded) => {
        const latest = useStore.getState();
        if (String(latest.auth?.user?.id || '') !== String(authUserId)) {
          throw stopped('account_changed');
        }
        const saves = Array.isArray(loaded) ? loaded : [];
        if (latest.setSavedSettlements?.(saves, hydration) === false) {
          throw stopped('account_changed');
        }
        return saves;
      })
      .finally(() => {
        if (exportLoadRef.current?.promise === promise) exportLoadRef.current = null;
      });
    exportLoadRef.current = { ownerId: authUserId, promise };
    return promise;
  }, [authUserId]);

  const ensureExportAccountStateLoaded = useCallback(async () => {
    const current = useStore.getState();
    if (String(current.auth?.user?.id || '') !== String(authUserId || '')) {
      throw stopped('account_changed');
    }
    if (exportAccountStateLoadRef.current?.ownerId === authUserId) {
      return exportAccountStateLoadRef.current.promise;
    }

    const promise = Promise.resolve()
      .then(async () => {
        let state = useStore.getState();
        const canLoadCustomContent =
          typeof state.loadCustomContentFromCloud === 'function'
          && typeof state.canUseCustomContent === 'function'
          && state.canUseCustomContent();
        if (canLoadCustomContent && state.customContentSyncedAt == null) {
          await Promise.resolve(state.loadCustomContentFromCloud())
            .catch((cause) => { throw stopped('custom_content', cause); });
        }

        state = useStore.getState();
        if (
          typeof state.loadCampaigns === 'function'
          && state.campaignsLoaded !== true
        ) {
          // Campaign migration may infer one legacy content cutoff, so custom
          // content must settle before this read.
          await state.loadCampaigns();
        }

        state = useStore.getState();
        if (typeof state.exportCustomContentArchive !== 'function') {
          throw stopped('custom_content');
        }
        // This is an ownership/data-rights read, never an entitlement-gated
        // content-pack export. It includes archived definitions, every
        // immutable revision, pack lineage, environments, and audit receipts.
        const [archiveResult, serviceRecords] = await Promise.all([
          state.exportCustomContentArchive({
            purpose: 'account-export',
          }).catch((cause) => { throw stopped('custom_content', cause); }),
          getMyOperatorServiceExport(),
        ]);
        const customContentArchive =
          archiveResult?.archive || archiveResult || null;

        const loaded = useStore.getState();
        if (String(loaded.auth?.user?.id || '') !== String(authUserId || '')) {
          throw stopped('account_changed');
        }
        return { state: loaded, customContentArchive, serviceRecords };
      })
      .finally(() => {
        if (exportAccountStateLoadRef.current?.promise === promise) {
          exportAccountStateLoadRef.current = null;
        }
      });
    exportAccountStateLoadRef.current = { ownerId: authUserId, promise };
    return promise;
  }, [authUserId]);

  // Direct navigation can mount Account before any library surface has hydrated
  // cloud saves. Start that read immediately; handleExport awaits the same promise
  // so an early click cannot download a silently-empty archive.
  useEffect(() => {
    if (!authUserId || savedSettlementsLoaded) return;
    void ensureCloudSavesLoaded().catch(() => {
      // The button retries and surfaces a user-facing error if this preload fails.
    });
  }, [authUserId, savedSettlementsLoaded, ensureCloudSavesLoaded]);

  useEffect(() => {
    if (!authUserId) return;
    void ensureExportAccountStateLoaded().catch(() => {
      // The button retries and reports the same failure in its alert surface.
    });
  }, [authUserId, ensureExportAccountStateLoaded]);

  const handleExport = async () => {
    setExportBusy(true);
    setExportError(null);
    try {
      const [loadedSaves, loadedAccountExport] = await Promise.all([
        ensureCloudSavesLoaded(),
        ensureExportAccountStateLoaded(),
      ]);
      // Snapshot only after hydration settles. `loadedSaves` is also used as the
      // fallback for narrow test/store adapters without setSavedSettlements.
      const state = useStore.getState();
      const loadedAccountState = loadedAccountExport.state;
      const savedSettlements = state.savedSettlementsLoaded ? state.savedSettlements : loadedSaves;
      const chronicles = savedSettlements?.length ? await import('../changeLog/chronicleText.js').then((m) => m.chroniclesAsText(useStore.getState, savedSettlements))
        .catch((cause) => { throw stopped('account_export_chronicles', cause); }) : undefined;
      if (String(useStore.getState().auth?.user?.id || '') !== String(authUserId || '')) throw stopped('account_changed');
      downloadAccountExport({
        auth: state.auth,
        savedSettlements,
        chronicles,
        campaigns: loadedAccountState.campaigns || state.campaigns,
        customContent: loadedAccountState.customContent || state.customContent,
        customContentArchive: loadedAccountExport.customContentArchive,
        serviceRecords: loadedAccountExport.serviceRecords,
      });
      setExported(true); endedAction('export', 'done', { reason: 'account_file' });
      setTimeout(() => setExported(false), 2000);
    } catch (error) {
      console.error('Nothing was exported:', error); endedAction('export', 'failed', { reason: 'account_file' });
      setExportError(exportFailureLine(error));
    } finally {
      setExportBusy(false);
    }
  };

  const resetImport = () => {
    setImportStage('idle');
    setImportPreview(null);
    setImportError(null);
    setImportResult(null);
    setImportBusy(false);
  };

  // Stage 0: read the chosen file (hard size cap) then envelope-validate it for
  // a preview. No write happens here — the user confirms counts first.
  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    // Allow re-picking the same file later by clearing the input value.
    e.target.value = '';
    if (!file) return;
    setImportError(null);
    setImportResult(null);

    if (file.size > MAX_IMPORT_BYTES) {
      setImportStage('result');
      setImportError(t('errors.importTooLarge'));
      return;
    }

    let text;
    try {
      text = await file.text();
    } catch {
      setImportStage('result');
      setImportError(t('errors.importUnreadable'));
      return;
    }

    // Lazily validate the envelope for the preview (the store action re-validates
    // before any write, so this is purely to show trustworthy counts).
    const { validateAccountImport } = await import('../../lib/accountImport.js');
    const res = validateAccountImport(text);
    if (!res.ok) {
      setImportStage('result');
      setImportError(res.error);
      return;
    }
    const archiveLedger = res.value.customContentArchive?.ledger || null;
    const archiveDefinitions = archiveLedger?.definitions;
    const packContent = res.value.customContentPack?.content || {};
    const customContentDefinitions = Array.isArray(archiveDefinitions)
      ? archiveDefinitions.length
      : Object.values(packContent).reduce(
          (total, items) => total + (Array.isArray(items) ? items.length : 0),
          0,
        );
    setImportPreview({
      text,
      settlements: res.value.settlements.length,
      campaigns: res.value.campaigns.length,
      customContentDefinitions,
    });
    setImportStage('preview');
  };

  const handleImportConfirm = async () => {
    if (!importPreview || typeof onImport !== 'function') return;
    setImportBusy(true);
    setImportError(null);
    try {
      const result = await onImport(importPreview.text);
      if (!result?.ok) {
        endedAction('import', 'refused', { reason: 'account_file' }); setImportError(result?.error || 'The import did not finish. Check your Library before you try again.');
        setImportStage('result');
        return;
      }
      setImportResult(result); endedAction('import', 'done', { reason: 'account_file' });
      setImportStage('result');
    } catch (err) {
      endedAction('import', 'failed', { reason: 'account_file' }); console.error('[account] the import broke off:', err); // the program's own message is the log's, never the page's (row 1054)
      setImportError(t('errors.importCommandFail'));
      setImportStage('result');
    } finally {
      setImportBusy(false);
    }
  };

  // One settlement, or one campaign, is asked about in the Library's own words for one.
  const wipeOne = (confirmWipe === 'settlements' ? settlementCount : campaignCount) === 1;

  // Remaining free slots, for the over-limit preview notice.
  const remainingSlots = Number.isFinite(maxSaves)
    ? Math.max(0, maxSaves - activeSaveCount(savedSettlements || []))
    : Infinity;
  const importOverLimit = !!importPreview
    && Number.isFinite(remainingSlots)
    && importPreview.settlements > remainingSlots;

  const runWipe = async () => {
    setWipeBusy(true);
    setWipeError(null);
    try {
      if (confirmWipe === 'settlements' && typeof onDeleteAllSettlements === 'function') {
        await onDeleteAllSettlements(); usedTool('account', 'all_settlements_deleted');
      } else if (confirmWipe === 'campaigns' && typeof onDeleteAllCampaigns === 'function') {
        await onDeleteAllCampaigns();
      }
      setConfirmWipe(null);
    } catch (e) {
      // The handler throws when a server-side delete fails (a partial wipe must
      // not report a clean success on a privacy surface). Surface the message and
      // keep the confirm panel open so the user can retry.
      if (confirmWipe === 'settlements') usedTool('account', 'failed'); setWipeError(e?.message || 'Not everything was deleted. Try again.');
    } finally {
      setWipeBusy(false);
    }
  };

  return (
    <Section title="Data and privacy">
      <div style={{ display: 'flex', flexDirection: 'column', gap: SP.xl }}>

        {/* The AI model preference (CURES LOOK 2, unit (31)): its own file, AccountModelPreferenceField.jsx. */}
        {setModelPreference && (
          <AccountModelPreferenceField modelPreference={modelPreference} setModelPreference={setModelPreference}
            profileError={profileError} profileSaving={profileSaving} profileSaved={profileSaved}
            handleSaveProfilePreferences={handleSaveProfilePreferences} />
        )}

        {/* ── Import ────────────────────────────────────────────────────────
            Bring an export file back in. The file is treated as hostile: the
            store action re-validates the envelope, migrates each record forward,
            remaps ownership to this account, mints fresh ids (additive, never
            overwriting), and respects the save-limit gate. This block is the
            three-state shell — idle (file picker) → preview (counts + confirm) →
            result/error. Nothing is written until Import is clicked. */}
        <div>
          <div style={{ fontSize: FS['14'], fontWeight: 700, color: INK }}>
            Import data
          </div>
          <p style={{ fontSize: FS['14'], color: BODY, margin: `${SP.xs}px 0 ${SP.sm}px`, lineHeight: 1.5 }}>
            {customContentOpen ? IMPORT_INTRO : IMPORT_INTRO_CUSTOM_CONTENT_CLOSED}{' '}
            Nothing you have is overwritten. Chronicles are not imported.
          </p>

          {importStage === 'idle' && (
            <>
              {/* The press is the shared Button, drawn as "Download JSON" is; it opens the file input beside it, as the profile
                  image's press does (NEW WORDS 13, row 1008). */}
              <Button variant="secondary" size="md" disabled={!canSave} onClick={() => importInputRef.current?.click()}>
                Choose export file
              </Button>
              <input
                ref={importInputRef}
                id="account-import-file"
                type="file"
                accept="application/json,.json"
                aria-label="Choose export file"
                disabled={!canSave}
                onChange={handleImportFile}
                style={{ display: 'none' }}
              />
              {!canSave && (
                <p style={{ fontSize: FS['14'], color: BODY, margin: `${SP.xs}px 0 0` }}>
                  This account cannot import settlements.
                </p>
              )}
            </>
          )}

          {importStage === 'preview' && importPreview && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: SP.sm, paddingLeft: SP.md + 3 }}>
              <div style={{ fontSize: FS['14'], color: INK }}>
                This file holds {listOf([
                  counted(importPreview.settlements, 'settlement'),
                  counted(importPreview.campaigns, 'campaign'),
                  ...(importPreview.customContentDefinitions ? [counted(importPreview.customContentDefinitions, 'custom-content item')] : []),
                ])}.
              </div>
              {importPreview.customContentDefinitions > 0 && !customContentOpen && (
                <div style={{ fontSize: FS['14'], color: BODY, lineHeight: 1.5 }}>
                  Custom content is under development, so this file’s is left out.
                </div>
              )}
              {importOverLimit && (
                <div style={{ fontSize: FS['14'], color: swatch.info, lineHeight: 1.5 }}>
                  {remainingSlots === 0
                    ? 'Your Library is full, so no settlement is imported.'
                    : remainingSlots === 1
                      ? 'Your Library has room for 1 more, so only the first is imported.'
                      : `Your Library has room for ${remainingSlots} more, so only the first ${remainingSlots} are imported.`}{' '}
                  {purchasesOpen() ? 'Cartographer has unlimited saved settlements.' : 'Delete a saved settlement to make room for more.'}
                </div>
              )}
              {importPreview.campaigns > 0 && auth?.tier !== 'premium' && (
                <div style={{ fontSize: FS['14'], color: swatch.info, lineHeight: 1.5 }}>
                  Campaigns need Cartographer, so this file’s campaigns are skipped.
                </div>
              )}
              <div style={{ display: 'flex', gap: SP.sm }}>
                <Button variant="primary" size="md" busy={importBusy} onClick={handleImportConfirm}>
                  Import
                </Button>
                <Button variant="ghost" size="md" disabled={importBusy} onClick={resetImport}>
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {importStage === 'result' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: SP.sm }}>
              {importError ? (
                <div role="alert" style={{ fontSize: FS['14'], color: swatch.danger, lineHeight: 1.5 }}>
                  {importError}
                </div>
              ) : (
                <div role="status" style={{ fontSize: FS['14'], color: BODY, lineHeight: 1.5 }}>
                  Imported {importResult?.settlementsImported ?? 0} settlement{(importResult?.settlementsImported ?? 0) === 1 ? '' : 's'}
                  {importResult?.campaignsImported ? `, ${importResult.campaignsImported} campaign${importResult.campaignsImported === 1 ? '' : 's'}` : ''}
                  {importResult?.customContentImported ? ` and ${importResult.customContentImported} custom-content item${importResult.customContentImported === 1 ? '' : 's'}` : ''}.
                  {leftOut.map((entry) => ` ${entry.reason}`)}
                  {(importResult?.settlementsSkipped?.length
                    || importResult?.campaignsSkipped?.length
                    || namedSkips.length
                    || importResult?.settlementContentWarnings?.length
                    || importResult?.settlementRestoreNotices?.length
                    || importResult?.campaignContentWarnings?.length) ? (
                    <details style={{ marginTop: SP.xs }}>
                      <summary style={{ cursor: 'pointer', fontWeight: 700 }}>
                        What was left out ({(
                          (importResult.settlementsSkipped?.length || 0)
                          + (importResult.campaignsSkipped?.length || 0)
                          + namedSkips.length
                          + (importResult.settlementContentWarnings?.length || 0)
                          + (importResult.settlementRestoreNotices?.length || 0)
                          + (importResult.campaignContentWarnings?.length || 0)
                        )})
                      </summary>
                      <ul style={{ margin: `${SP.xs}px 0 0`, paddingLeft: SP.lg, fontSize: FS['14'], color: BODY }}>
                        {/* ONE LIST, A TO Z BY THE LINE PRINTED (LISTS 150). Per-field restore fallbacks (§359.10) stand
                            among them: this file is the user's own estate, so its lived history is restored —
                            a field that fails its validator falls back to the
                            reset value FOR THAT FIELD and says so here, rather
                            than the whole file being refused. */}
                        {orderByName([
                          ...(importResult.settlementsSkipped || []),
                          ...(importResult.campaignsSkipped || []),
                          ...namedSkips,
                          ...(importResult.settlementContentWarnings || []),
                          ...(importResult.settlementRestoreNotices || []),
                          ...(importResult.campaignContentWarnings || []),
                        ], (entry) => `${entry.name}: ${entry.reason}`).map((entry, i) => (
                          <li key={i}>{entry.name}: {entry.reason}</li>
                        ))}
                      </ul>
                    </details>
                  ) : null}
                </div>
              )}
              <div>
                {/* After an error the press opens the choice of a file at once, as the first step's does (row 828). */}
                {importError ? (
                  <>
                    <Button variant="secondary" size="md" disabled={!canSave} onClick={() => importInputRef.current?.click()}>
                      Choose export file
                    </Button>
                    <input ref={importInputRef} id="account-import-again" type="file" accept="application/json,.json" aria-label="Choose export file"
                      disabled={!canSave} onChange={handleImportFile} style={{ display: 'none' }} />
                  </>
                ) : (
                  <Button variant="ghost" size="md" style={GHOST_LINE.md} onClick={resetImport}>Done</Button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ── Export ────────────────────────────────────────────────────── */}
        <div>
          <div style={{ fontSize: FS['14'], fontWeight: 700, color: INK }}>
            Export data
          </div>
          <p style={{ fontSize: FS['14'], color: BODY, margin: `${SP.xs}px 0 ${SP.sm}px`, lineHeight: 1.5 }}>
            {customContentOpen ? EXPORT_LINE_CUSTOM_CONTENT_OPEN : EXPORT_LINE}
          </p>
          {exportError && (
            <div role="alert" style={{ fontSize: FS['14'], color: swatch.danger, marginBottom: SP.sm }}>
              {exportError}
            </div>
          )}
          <Button variant="secondary" size="md" busy={exportBusy} onClick={handleExport}>
            {exported ? 'Downloaded' : 'Download JSON'}
          </Button>
        </div>

        {/* ── Privacy & analytics consent (existing component) ──────────────
            Embedded `bare` so it flattens to a borderless sub-group: the
            parent Section border is the only boundary, and PrivacySettings'
            inline title sits level with the sibling sub-group headers instead
            of drawing a second concentric card (P5). */}
        <div>
          <PrivacySettings bare />
        </div>

        {/* ── Shared maps and campaigns (the owner's word of 2026-12-06: a share is
            taken down here; a listing is removed from the gallery, a party link is
            ended). Renders nothing when the person has nothing shared. */}
        <AccountShareTakeDown userId={authUserId} />

        {/* ── Bulk content deletion ─────────────────────────────────────── */}
        <div>
          <div style={{ fontSize: FS['14'], fontWeight: 700, color: INK }}>
            Delete content
          </div>
          <p style={{ fontSize: FS['14'], color: BODY, margin: `${SP.xs}px 0 ${SP.sm}px`, lineHeight: 1.5 }}>
            Delete every saved settlement or every campaign. This cannot be undone.
          </p>
          {confirmWipe ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: SP.sm, paddingLeft: SP.md + 3 }}>
              {wipeError && <div role="alert" style={{ fontSize: FS['14'], color: swatch.danger, fontWeight: 700 }}>{wipeError}</div>}
              <div style={{ fontSize: FS['14'], color: swatch.danger, fontWeight: 700 }}>
                {wipeOne ? (confirmWipe === 'settlements' ? 'Delete 1 settlement?' : 'Delete 1 campaign?') : <>
                Delete all
                {confirmWipe === 'settlements' ? ` ${settlementCount} settlements` : ` ${campaignCount} campaigns`}?
                </>}
                {wipeOne && confirmWipe === 'settlements' && listed > 0 && ' Its page in the Gallery is deleted too, with its likes and comments.'}
                {!wipeOne && confirmWipe === 'settlements' && listed > 0 && (listed === 1
                  ? ' 1 of them is in the Gallery: its page, likes and comments are deleted too.'
                  : ` ${listed} of them are in the Gallery: their pages, likes and comments are deleted too.`)}
                {confirmWipe === 'settlements' && boughtPdf && (wipeOne ? ' Your right to download its PDF goes with it.' : ' Your right to download a PDF you bought goes with them.')}
                {confirmWipe === 'settlements' && boughtPdf === null && (wipeOne ? ' If you bought its PDF, your right to download it goes too.' : ' If you bought a PDF, your right to download it goes with them.')}
                {confirmWipe === 'campaigns' && (wipeOne ? ' The settlements in it stay in your Library.' : ' The settlements in them stay in your Library.')}
                {confirmWipe === 'campaigns' && mapsOrEvents && (wipeOne ? ' Its map and events are deleted with it.' : ' Their maps and events are deleted with them.')}
              </div>
              <div style={{ display: 'flex', gap: SP.sm }}>
                <Button variant="danger" size="md" busy={wipeBusy} disabled={confirmWipe === 'settlements' && boughtPdf === undefined} onClick={runWipe}>{wipeOne ? 'Delete' : 'Delete all'}</Button>
                <Button variant="ghost" size="md" disabled={wipeBusy} onClick={() => { setConfirmWipe(null); setWipeError(null); }}>Cancel</Button>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: SP.sm, flexWrap: 'wrap', ...GHOST_LINE.md }}>
              <Button variant="ghost" size="md" disabled={settlementCount === 0} onClick={() => { setBoughtPdf(undefined); setConfirmWipe('settlements'); }}>
                Delete all settlements ({settlementCount})
              </Button>
              <Button variant="ghost" size="md" disabled={campaignCount === 0} onClick={() => setConfirmWipe('campaigns')}>
                Delete all campaigns ({campaignCount})
              </Button>
            </div>
          )}
        </div>

        <AccountDeleteAccount auth={auth} onSignOut={onSignOut} />

      </div>
    </Section>
  );
}
