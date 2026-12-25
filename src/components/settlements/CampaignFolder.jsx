import { t } from '../../copy/index.js'; import { endedAction } from '../../lib/usage.js';
import { useId, useState, useRef, Suspense } from 'react'; import { lazyAgain as lazy } from '../../lib/lazyAgain.js'; import { tellBroken } from '../../lib/brokenDossier.js';
import {Check, X, FolderOpen} from 'lucide-react';

// Campaign PDF export pulls in jsPDF (~200KB) plus the campaign layout.
// Lazy-load on user action so the Settlements first paint stays light —
// users only need this code when they click "Export Campaign PDF".
const generateCampaignPDF = (campaign, saves, ...rest) =>
  // SURVEY S-A-2: each save's record gated on this thread (domain/display/printRecord.js); the book prints what it is handed
  Promise.all([import('../../utils/generateCampaignPDF.js'), import('../../domain/display/printRecord.js'), import('../../domain/editKit/ownWords.js')])
    .then(([m, g, o]) => m.generateCampaignPDF(campaign, (saves || []).map((v) => (v && v.settlement ? { ...v, settlement: o.withOwnWords(g.printRecordOf(v.settlement, { audience: 'owner' }), v.dossier_edits) } : v)), ...rest));
// R-4 THE WORLD BOOK — the bound-book export (chronicle + dossiers + map + realm +
// receipts). Same lazy jsPDF path, its own module; loaded only on user action.
const generateWorldBook = (campaign, saves, ...rest) =>
  // SURVEY S-A-2: each save's record gated on this thread, as the campaign book's
  Promise.all([import('../../utils/generateWorldBook.js'), import('../../domain/display/printRecord.js'), import('../../domain/editKit/ownWords.js')])
    .then(([m, g, o]) => m.generateWorldBook(campaign, (saves || []).map((v) => (v && v.settlement ? { ...v, settlement: o.withOwnWords(g.printRecordOf(v.settlement, { audience: 'owner' }), v.dossier_edits) } : v)), ...rest));
// V-17 THE CAMPAIGN IMPORT — the paste/upload → review → commit surface. Lazy so
// its schema wall + review UI stay off the Settlements first paint.
const CampaignImportPanel = lazy(() => import('./CampaignImportPanel.jsx'));
import { GOLD, MUTED, BODY, SECOND, BORDER, RED, sans, serif_, FS } from '../theme.js';
import { isCampaignActive } from '../../lib/campaigns.js';
import { useStore } from '../../store/index.js';
import { resolveFaithUnlocked } from '../settlementDetail/resolveExportSeam.js';
import Button from '../primitives/Button.jsx';
import LaunchGatedExport from '../primitives/LaunchGatedExport.jsx';
import { exportsOpenFor, selectExportStaff } from '../primitives/exportLaunchGate.js';
import { launchControlsShown } from '../../lib/launchGate.js';
import IconButton from '../primitives/IconButton.jsx';
import DeleteConfirmation from '../DeleteConfirmation';
import DeletePress from './DeletePress.jsx';
import useIsMobile from '../../hooks/useIsMobile.js';
import useUnfold from '../../hooks/useUnfold.js';
import RegionalGraphSummary from '../region/RegionalGraphSummary.jsx';
import { SettlementCard } from './SettlementCard.jsx';
import LedgerHeads, { SR_ONLY } from './LedgerHeads.jsx';
import RealmStrip from './RealmStrip.jsx';
import { regionalCountsForSave } from './helpers.js';
import { track, EVENTS } from '../../lib/analytics.js';
import { chromeFontSize } from '../../design/proseScale.js';
import { realmNameOf } from '../../domain/display/realmName.js';
import { DOOR, doorClosed } from '../../lib/underDevelopment.js';
import { frozenUntil } from './frozenDate.js';

/** One export of the "Books and export" row: the press, and the line under it that says what it makes. Before launch the press is
 *  the launch teaser for every non-staff account (X-53). */
function Book({ label, line, ...press }) {
  const lineId = useId();
  return (
    <div className="lib-unfold__item">
      <LaunchGatedExport><Button variant="secondary" size="sm" aria-describedby={lineId} {...press}>{label}</Button></LaunchGatedExport>
      <span id={lineId} className="lib-unfold__line">{line}</span>
    </div>
  );
}

// ── Campaign Folder ──────────────────────────────────────────────────────────
export function CampaignFolder({
  campaign,
  settlements,
  // Every settlement the campaign holds, whatever the search and filters leave in `settlements` (the list's rows).
  allSettlements = settlements,
  noSettlementSaved = false,
  showStatus = true,
  allModifiers,
  onViewSettlement,
  deleteId,
  setDeleteId,
  deleteConfirmed,
  removeFromCampaign,
  onDeleteCampaign,
  onRenameCampaign,
  toggleCollapsed,
  onDiscoverRegional,
  onConfirmRegionalChannel,
  onApplyRegionalImpact,
  onIgnoreRegionalImpact,
  onResolveRegionalImpact,
  onApplyAllRegionalImpacts,
  onIgnoreAllRegionalImpacts,
  onReactivate,
  canReactivate,
  reactivatingId,
  canManageCampaigns,
  onCanonize,
  onNavigate,
  selectMode = false,
  selectedIds,
  onToggleSelect,
}) {
  const mobile = useIsMobile();
  const worldState = campaign?.worldState || null;
  const regionalGraph = campaign?.regionalGraph || campaign?.worldState?.regionalGraph || null;
  const nameFor = (id) => {
    const match = (settlements || []).find(sv => String(sv?.id) === String(id));
    return match?.name || match?.settlement?.name || String(id);
  };
  const isMobile = useIsMobile();
  const phone = useIsMobile(601); // PHONE VIEW 1: at a phone's width (`max-width: 600px`) a campaign is listed and opened, not changed
  // The faith premium seam at realm scope. The SAME predicate resolveExportSeam
  // threads into the settlement exports (tier premium, or elevated), passed to both
  // realm exporters so a lapsed or downgraded session binds a book with no pantheon
  // and no deity-named arc. Both exporters default it to false, so this read is the
  // unlock, never the gate.
  const faithUnlocked = useStore(resolveFaithUnlocked);
  // THE OWNER (2026-12-18): while the launch controls are hidden (lib/launchGate.js :: launchControlsShown) the three exports
  // of "Books and export" are not drawn for a viewer whose exports are closed; a row left with one press is not drawn, and
  // that press ("Import notes") stands in its place (the chair's ruling of 00:08 UTC on 2026-12-19, row 4).
  const exportStaff = useStore(selectExportStaff);
  const rowOfOne = !launchControlsShown() && !exportsOpenFor({ staff: exportStaff });
  // While the Realm's page is closed, what only it shows is not offered here (MEND 1 (F8)): the links between settlements and
  // their changes (RegionalGraphSummary), and "Import notes", whose events show on no open page. Nothing of theirs is deleted.
  const realmShut = doorClosed(DOOR.REALM);
  const importShut = phone || realmShut;
  const [editing, setEditing] = useState(false);
  const [editDraft, setEditDraft] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const questionId = useId();
  const deleteRef = useRef(null);
  // Campaign PDF export is async (lazy-loaded jsPDF). Without a handler that
  // awaits + catches, a throw (malformed save, jsPDF fault) became a silent
  // unhandled rejection — the user clicked "PDF" and nothing happened. Track
  // busy + error so the click always has visible feedback.
  const [pdfBusy, setPdfBusy] = useState(false);
  const [pdfError, setPdfError] = useState(null);
  // V-17 THE CAMPAIGN IMPORT — the import surface opens on demand (lazy-mounted): a row that unfolds under the head, in the
  // page's flow (POP-UPS 4, N6); the control that opened it folds it, and takes the writing mark back when it is folded.
  const [importOpen, setImportOpen] = useState(false);
  const importOpenerRef = useRef(null);
  // R-4 THE WORLD BOOK — busy/error for the bound-book export (both faces).
  const [wbBusy, setWbBusy] = useState(false);
  const [wbError, setWbError] = useState(null);
  const handleWorldBook = (mode) => async (e) => {
    e.stopPropagation();
    if (wbBusy) return;
    setWbError(null);
    setWbBusy(true);
    try {
      // Campaign-scope intent. ⚠ RECORDED: unlike the campaign PDF and the dossier,
      // generateWorldBook emits NO PDF_EXPORT_COMPLETED, so this scope currently has
      // an intent count with no completion count. Adding that counterpart is an
      // analytics-surface change, not this repair.
      track(EVENTS.PDF_EXPORT_CLICKED, { scope: 'campaign' });
      await generateWorldBook(campaign, allSettlements, { mode, faithUnlocked }); endedAction('export', 'done', { reason: 'campaign_book' });
    } catch (err) {
      setWbError(t('errors.worldBookFail')); tellBroken('export.campaign', err, null); endedAction('export', 'failed', { reason: 'campaign_book' });
    } finally {
      setWbBusy(false);
    }
  };
  const handleExportPdf = async (e) => {
    e.stopPropagation();
    if (pdfBusy) return;
    setPdfError(null);
    setPdfBusy(true);
    try {
      // THE FUNNEL'S DENOMINATOR. `PDF_EXPORT_COMPLETED` fires from inside the
      // exporter; this is its intent counterpart, and it was defined, documented
      // and mirrored to the edge bundle while being emitted NOWHERE. It fires
      // HERE, before the exporter's dynamic import, so a chunk that never loads
      // still counts as an export the user asked for.
      track(EVENTS.PDF_EXPORT_CLICKED, { scope: 'campaign' });
      await generateCampaignPDF(campaign, allSettlements, { faithUnlocked }); endedAction('export', 'done', { reason: 'campaign_pdf' });
    } catch (err) {
      setPdfError(t('errors.libraryPdfFail')); tellBroken('export.campaign', err, null); endedAction('export', 'failed', { reason: 'campaign_pdf' });
    } finally {
      setPdfBusy(false);
    }
  };
  // "BOOKS AND EXPORT" unfolds its presses as a row right under the head, in the page's flow (hooks/useUnfold.js): the three
  // exports A to Z, then "Import notes", which is none (LISTS 145). It stays unfolded while a book is made.
  const books = useUnfold();
  const importPress = (
    <Button ref={importOpenerRef} variant="secondary" size="sm" aria-expanded={importOpen} onClick={() => setImportOpen(o => !o)}>
      Import notes
    </Button>
  );

  const collapsed = campaign.collapsed;
  const retainedInactive = !isCampaignActive(campaign);
  const active = !retainedInactive && canManageCampaigns;

  if (!active) {
    const retainedUntil = frozenUntil(campaign.retentionExpiresAt);
    return (
      <div style={{
        display:'flex', alignItems:'center', gap:8, padding:'12px 0',
        borderTop:`1px solid ${BORDER}`,
        opacity: retainedInactive ? undefined : 0.72, color:MUTED, fontFamily:sans,
      }}>
        <FolderOpen size={14}/>
        {/* Second pass, rows 768 and 803: a frozen campaign says under its name, in the body's ink and unfaded, when it
            is deleted and what keeps it. */}
        <span style={{ flex:1, minWidth:0 }}>
          <span style={{ display:'block', fontFamily:serif_, fontWeight:700, color:SECOND }}>{realmNameOf(campaign)}</span>
          {retainedInactive && (
            <span style={{ display:'block', fontSize:FS['14'], color:BODY }}>
              Frozen.{retainedUntil && <> Subscribe to Cartographer again before <strong>{retainedUntil}</strong>, or it is deleted.</>}
            </span>
          )}
        </span>
        {!retainedInactive && (
          <span style={{ fontSize:chromeFontSize(FS.xxs, mobile), fontWeight:700 }}>Available again with Cartographer</span>
        )}
      </div>
    );
  }

  return (
    // THE LIBRARY'S SHEET (LIBRARY SHEET 1, L9): the folder stands on the paper, no frame and no ground; its head is a
    // line of the register between two hairlines, and it folds by the site's mark at the head's right end.
    <div>
      {/* Campaign header. On mobile the row wraps (flexWrap) so the campaign name
          isn't crushed by the trailing controls (Books and export / Rename /
          Delete): the folder's mark, the name and the count stand on the first
          line (the name wraps within its own column, never inside a word), the
          control cluster reflows below it, and the fold's control stands at the
          head's right end (LOOK PANELS 8's phone purpose; LIBRARY SHEET 1's row).
          Desktop keeps the single non-wrapping row. */}
      <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap: isMobile ? 'wrap' : undefined, padding:'10px 0', borderTop:`1px solid ${BORDER}`, borderBottom:`1px solid ${BORDER}` }}>
        <FolderOpen size={14} color={GOLD}/>
        {editing ? (
          <div style={{ flex:1, display:'flex', alignItems:'center', gap:4 }}>
            <input value={editDraft} onChange={e => setEditDraft(e.target.value)} aria-label="Campaign name"
              onKeyDown={e => { if (e.key === 'Enter') { onRenameCampaign(campaign.id, editDraft); setEditing(false); } if (e.key === 'Escape') setEditing(false); }}
              // eslint-disable-next-line jsx-a11y/no-autofocus -- inline rename field appears on user action; focus lets them type the new name immediately
              style={{ flex:1, padding:'2px 2px', border:'none', borderBottom:`1px solid ${GOLD}`, background:'transparent', fontSize:FS.sm, fontFamily:sans, outline:'none' }} autoFocus/>
            <IconButton Icon={Check} label="Save name" onClick={() => { onRenameCampaign(campaign.id, editDraft); setEditing(false); }} tone="ghost" size="sm"/>
            <IconButton Icon={X} label="Cancel rename" onClick={() => setEditing(false)} tone="ghost" size="sm"/>
          </div>
        ) : (
          <span className="lib-group" style={{ flex:1, minWidth:0 }}>{realmNameOf(campaign)}</span>
        )}
        <span className="lib-count">{settlements.length !== allSettlements.length ? `${settlements.length} of ` : ''}{allSettlements.length} settlement{allSettlements.length !== 1 ? 's' : ''}{campaign.mapState ? ', map saved' : ''}</span>
        {!editing && (
          // On a phone the row wraps and the actions stand alone on the second line, after the fold, which keeps the first
          // line's right end beside the count (LOOK PANELS 8's pin: at 360 the actions and the fold together outran the
          // row and the fold fell to a third line).
          <div className="lib-acts__row" style={{ order: isMobile ? 1 : undefined }}>
            {/* The press stays enabled on an empty campaign (Import works there); folded while a book is made, it says so. */}
            {rowOfOne ? !importShut && importPress : (
              <Button variant="secondary" size="sm" {...books.press}>
                {!books.open && wbBusy ? 'Making the book…' : !books.open && pdfBusy ? 'Making the PDF…' : 'Books and export'} <span aria-hidden="true">{books.open ? '▾' : '▴'}</span>
              </Button>
            )}
            {/* One form for both lines (second pass, row 807): the settlement row's own, two presses of one size. */}
            {!phone && <Button variant="secondary" size="sm" aria-label={`Rename ${realmNameOf(campaign)}`} onClick={() => { setEditing(true); setEditDraft(realmNameOf(campaign)); }}>Rename</Button>}
            {!phone && <DeletePress ref={deleteRef} name={realmNameOf(campaign)} asked={confirmDelete} question={questionId} onClick={() => setConfirmDelete(!confirmDelete)} />}
          </div>
        )}
        {/* THE FOLD (L9): the same control, its word and its spoken name as before, at the head's right end with the
            site's mark after its word (open: the down-pointing triangle; folded: the up-pointing one). */}
        <span className="lib-flush--end" style={{ marginLeft:'auto', display:'inline-flex' }}>
          <Button variant="ghost" size="sm" aria-label={`${collapsed ? 'Expand' : 'Collapse'} ${realmNameOf(campaign)}`} aria-expanded={!collapsed}
            onClick={() => toggleCollapsed(campaign.id)}>
            {collapsed ? 'Expand ▴' : 'Collapse ▾'}
          </Button>
        </span>
      </div>

      {!rowOfOne && books.open && (
        <div {...books.row} role="group" aria-label="Books and export" className="lib-unfold">
          <Book label={pdfBusy ? 'Making the PDF…' : 'Campaign PDF'} line="a short overview, for the DM"
            disabled={allSettlements.length === 0 || pdfBusy} onClick={handleExportPdf} />
          <Book label="Player book" line="for the players"
            disabled={allSettlements.length === 0 || wbBusy} onClick={handleWorldBook('player')} />
          <Book label={wbBusy ? 'Making the book…' : 'World book'} line="a page for each settlement, for the DM"
            disabled={allSettlements.length === 0 || wbBusy} onClick={handleWorldBook('dm')} />
          {!importShut && importPress}
        </div>
      )}

      {/* V-17 THE CAMPAIGN IMPORT: a row that unfolds right under the head, in the page's flow (POP-UPS 4, N6); lazy, nothing
          loads until opened. Folded from inside (Close, Done, Escape), the writing mark goes back to the control that opened it. */}
      {importOpen && (
        <Suspense fallback={null}>
          <CampaignImportPanel
            campaign={campaign}
            settlements={settlements}
            onClose={() => { setImportOpen(false); importOpenerRef.current?.focus?.(); }}
          />
        </Suspense>
      )}

      {/* Export error — inline alert so a failed export is never silent. One alert
          serves both the campaign PDF and the R-4 World Book (they never run at once). */}
      {(pdfError || wbError) && (
        <div
          role="alert"
          style={{ padding:'6px 0', fontSize:FS['14'], color:RED, fontFamily:sans }}
        >
          {pdfError || wbError}
        </div>
      )}

      {/* State-of-the-realm strip — self-hides when the world is dormant (not
          canonized), so it's byte-identical for a non-simulated campaign. It
          renders BEFORE the delete-confirm block so the realm summary stays
          anchored under the header and a confirm dialog slides in below it. */}
      {!collapsed && <RealmStrip campaign={campaign} settlements={settlements} />}

      {/* Campaign delete confirmation */}
      {confirmDelete && (
        <div id={questionId}><DeleteConfirmation
          entityName={realmNameOf(campaign)}
          details={[
            allSettlements.length > 0 && `Its ${allSettlements.length} ${allSettlements.length === 1 ? 'settlement stays' : 'settlements stay'} in your Library.`,
            (campaign.mapState || campaign.worldState || campaign.wizardNews) && 'Its map and its events are deleted with it.',
            'This cannot be undone.',
          ].filter(Boolean).join(' ')}
          onConfirm={() => { onDeleteCampaign(campaign.id); setConfirmDelete(false); }}
          onCancel={() => { setConfirmDelete(false); deleteRef.current?.focus(); }}
          confirmLabel="Delete" cancelLabel="Keep"
        /></div>
      )}

      {!collapsed && !realmShut && (
        <RegionalGraphSummary
          campaign={campaign}
          settlementCount={settlements.length}
          onDiscover={onDiscoverRegional}
          onConfirmChannel={onConfirmRegionalChannel}
          onApplyImpact={onApplyRegionalImpact}
          onIgnoreImpact={onIgnoreRegionalImpact}
          onResolveImpact={onResolveRegionalImpact}
          onApplyAllImpacts={onApplyAllRegionalImpacts}
          onIgnoreAllImpacts={onIgnoreAllRegionalImpacts}
        />
      )}

      {/* Nested settlements — the campaign's own ledger table. Its rows share the
          same ledger idiom as the unassigned pile; the folder header already
          states the campaign, so the table carries a hidden caption rather than
          repeating the column heads. */}
      {!collapsed && (
        <div style={{ paddingBottom:8 }}>
          {settlements.length === 0 ? (
            <div style={{ padding:'10px 0', fontSize:FS['14'], color:BODY }}>
              {allSettlements.length > 0 ? 'No settlements in this campaign match.'
                : phone ? 'No settlements in this campaign.'
                  : noSettlementSaved ? 'No saved settlements. Save one, then press “Select” to add it to a campaign.'
                    : 'No settlements in this campaign. Press “Select” to add some.'}
            </div>
          ) : (
          // L3: the folder's register spans the sheet as the unassigned one does, the same table and the same lines.
          // `relative` (CURES LOOK 1, unit (11)): the heads' and the caption's screen-reader-only words are placed absolutely
          <div style={{ position:'relative' }}>
            <table className="lib-table lib-table--infolder">
              <caption style={SR_ONLY}>Settlements in {realmNameOf(campaign)}</caption>
              {/* Column heads are stated for screen readers but drawn for no eye: the folder's own head already names the
                  campaign. The same heads as the visible register's, so both announce identical column semantics. */}
              <LedgerHeads shown={false} showStatus={showStatus} selectMode={selectMode} />
              <tbody>
          {settlements.map(settlement => (
            <SettlementCard
              key={settlement.id}
              s={settlement}
              allModifiers={allModifiers}
              onView={onViewSettlement}
              deleteId={deleteId}
              setDeleteId={setDeleteId}
              deleteConfirmed={deleteConfirmed}
              removeFromCampaign={removeFromCampaign}
              currentCampaignId={campaign.id}
              regionalCounts={regionalCountsForSave(campaign, settlement.id)}
              onReactivate={onReactivate}
              canReactivate={canReactivate}
              reactivatingId={reactivatingId}
              onCanonize={onCanonize}
              onNavigate={onNavigate}
              worldState={worldState}
              regionalGraph={regionalGraph}
              nameFor={nameFor}
              selectMode={selectMode}
              selected={!!selectedIds?.has?.(String(settlement.id))}
              onToggleSelect={onToggleSelect}
              showStatus={showStatus}
            />
          ))}
              </tbody>
            </table>
          </div>
          )}
        </div>
      )}

    </div>
  );
}
