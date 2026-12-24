import { t } from '../../copy/index.js'; import { endedAction } from '../../lib/usage.js';
import { useState, useRef, useEffect, lazy, Suspense } from 'react';
import {Check, X, FileText, FolderOpen, ScrollText, BookOpen} from 'lucide-react';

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
import { GOLD, INK, MUTED, BODY, SECOND, BORDER, CARD, RED, RED_BG, sans, serif_, FS, swatch } from '../theme.js';
import { isCampaignActive } from '../../lib/campaigns.js';
import { useStore } from '../../store/index.js';
import { resolveFaithUnlocked } from '../settlementDetail/resolveExportSeam.js';
import Button from '../primitives/Button.jsx';
import LaunchGatedExport from '../primitives/LaunchGatedExport.jsx';
import { exportsOpenFor, selectExportStaff } from '../primitives/exportLaunchGate.js';
import { launchControlsShown } from '../../lib/launchGate.js';
import IconButton from '../primitives/IconButton.jsx';
import DeleteConfirmation from '../DeleteConfirmation';
import useIsMobile from '../../hooks/useIsMobile.js';
import RegionalGraphSummary from '../region/RegionalGraphSummary.jsx';
import { SettlementCard } from './SettlementCard.jsx';
import RealmStrip from './RealmStrip.jsx';
import { regionalCountsForSave } from './helpers.js';
import { track, EVENTS } from '../../lib/analytics.js';
import { chromeFontSize } from '../../design/proseScale.js';
import { realmNameOf } from '../../domain/display/realmName.js';
import { DOOR, doorClosed } from '../../lib/underDevelopment.js';
import { frozenUntil } from './frozenDate.js';

// Screen-reader-only clip (the hidden caption + column heads) and a zero-box
// <th> style so the folder table carries accessible column semantics without
// painting a visible header row.
const SR_ONLY = { position:'absolute', width:1, height:1, padding:0, margin:-1, overflow:'hidden', clip:'rect(0 0 0 0)', whiteSpace:'nowrap', border:0 };
const HIDDEN_TH = { padding:0, border:0, height:0, lineHeight:0 };

/** One row in the "Books and export" disclosure — a label over a one-line
 *  description where the row has one (Import has none: its label is its word), so
 *  each export door's purpose reads on the surface instead of in a code comment. A
 *  ghost menuitem Button (native focus + keyboard). */
function ExportItem({ Icon, label, desc, disabled, onClick, launch = false, ...rest }) {
  const mobile = useIsMobile();
  // `launch` (LaunchGatedExport, X-53): the row wears the launch skin, so its words take the
  // button's gold letters (no colour of their own) and the icon its launch ink.
  return (
    <Button
      variant={launch ? 'launch' : 'ghost'}
      fullWidth
      role="menuitem"
      disabled={disabled}
      icon={<Icon size={13} color={launch ? undefined : GOLD} />}
      onClick={onClick}
      style={{ justifyContent:'flex-start', textAlign:'left', padding:'6px 8px', gap:6 }}
      {...rest}
    >
      <span style={{ display:'flex', flexDirection:'column', minWidth:0 }}>
        <span style={{ fontSize:FS.sm, color:launch ? undefined : INK, fontWeight:600 }}>{label}</span>
        {desc && <span style={{ fontSize:chromeFontSize(FS.xxs, mobile), color:launch ? undefined : MUTED, fontWeight:400 }}>{desc}</span>}
      </span>
    </Button>
  );
}
// The row draws the launch skin when its teaser hands it `launch`, so the teaser does not draw it while the launch controls are
// hidden (primitives/LaunchGatedExport.jsx; the owner's word of 2026-12-18).
ExportItem.launchSkinned = true;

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
  campaigns,
  addToCampaign,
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
  onCreateCampaign,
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
  // THE OWNER (2026-12-18): while the launch controls are hidden (lib/launchGate.js :: launchControlsShown) the three export
  // rows of "Books and export" are not drawn for a viewer whose exports are closed; a menu left with one row is not drawn, and
  // its one row ("Import notes") stands in its place (the chair's ruling of 00:08 UTC on 2026-12-19, row 4).
  const exportStaff = useStore(selectExportStaff);
  const menuOfOne = !launchControlsShown() && !exportsOpenFor({ staff: exportStaff });
  // While the Realm's page is closed, what only it shows is not offered here (MEND 1 (F8)): the links between settlements and
  // their changes (RegionalGraphSummary), and "Import notes", whose events show on no open page. Nothing of theirs is deleted.
  const realmShut = doorClosed(DOOR.REALM);
  const importShut = phone || realmShut;
  const [editing, setEditing] = useState(false);
  const [editDraft, setEditDraft] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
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
      setWbError(t('errors.worldBookFail')); endedAction('export', 'failed', { reason: 'campaign_book' });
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
      setPdfError(t('errors.libraryPdfFail')); endedAction('export', 'failed', { reason: 'campaign_pdf' });
    } finally {
      setPdfBusy(false);
    }
  };
  // "Books and export" disclosure — the four export/import doors (World Book /
  // Player Book / Campaign PDF / Import) fold into one menu (legibility wave,
  // 2026-07-22). Closes on Escape / outside click, mirroring the SettlementCard
  // kebab menu grammar (tabbable items, no focus trap). zIndex sits in the local
  // band (<=20), so no Z_LAYERS manifest entry is needed.
  const [exportOpen, setExportOpen] = useState(false);
  const exportMenuRef = useRef(null);
  useEffect(() => {
    if (!exportOpen) return;
    // A press or Escape inside the launch dialog (portalled to <body>, X-53) belongs to the
    // dialog, which closes itself; the menu stays open beneath it.
    const inLaunchDialog = (e) => typeof e.target?.closest === 'function' && e.target.closest('[data-launch-dialog]') != null;
    const onDoc = (e) => { if (exportMenuRef.current && !exportMenuRef.current.contains(e.target) && !inLaunchDialog(e)) setExportOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape' && !inLaunchDialog(e)) setExportOpen(false); };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onKey); };
  }, [exportOpen]);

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

  // No overflow:hidden on the wrapper — would clip the "move to campaign"
  // popover on cards inside this section. The header's top corners are
  // rounded explicitly to match the parent so the cream background doesn't
  // poke outside the rounded outer border.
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
          <span style={{ flex:1, fontSize:FS.md, fontWeight:700, color:INK, fontFamily:serif_ }}>{realmNameOf(campaign)}</span>
        )}
        <span style={{ fontSize:chromeFontSize(FS.xxs, mobile), color:BODY, fontFamily:sans }}>{settlements.length !== allSettlements.length ? `${settlements.length} of ` : ''}{allSettlements.length} settlement{allSettlements.length !== 1 ? 's' : ''}{campaign.mapState ? ', map saved' : ''}</span>
        {!editing && (
          // On a phone the row wraps and the actions stand alone on the second line, after the fold, which keeps the first
          // line's right end beside the count (LOOK PANELS 8's pin: at 360 the actions and the fold together outran the
          // row and the fold fell to a third line).
          <div style={{ display:'flex', gap:2, alignItems:'center', order: isMobile ? 1 : undefined }}>
            {/* Books and export — one disclosure folds the four sibling export/
                import doors (World Book / Player Book / Campaign PDF / Import).
                Each row carries a one-line description so the differences read on
                the surface, not in code comments. The trigger stays enabled (Import
                works on an empty campaign); the busy label mirrors an in-flight
                export. The old red variant=danger on PDF is gone with it, so red
                means destructive-only again on this header (Delete keeps it). */}
            {menuOfOne && importShut ? null : menuOfOne ? (
              <Button
                ref={importOpenerRef}
                variant="secondary"
                size="sm"
                icon={<ScrollText size={10}/>}
                aria-expanded={importOpen}
                onClick={(e) => { e.stopPropagation(); setImportOpen(o => !o); }}>
                Import notes
              </Button>
            ) : (
              <div ref={exportMenuRef} style={{ position:'relative' }}>
                <Button
                  ref={importOpenerRef}
                  variant="secondary"
                  size="sm"
                  icon={<BookOpen size={10}/>}
                  aria-haspopup="menu"
                  aria-expanded={exportOpen}
                  onClick={(e) => { e.stopPropagation(); setExportOpen(o => !o); }}>
                  {wbBusy ? 'Making the book…' : pdfBusy ? 'Making the PDF…' : 'Books and export'} <span aria-hidden="true">{exportOpen ? '▾' : '▴'}</span>
                </Button>
                {exportOpen && (
                  <div role="menu" style={{ position:'absolute', right:0, top:'100%', marginTop:4, zIndex:20, background:CARD, border:`1px solid ${BORDER}`, minWidth:240, padding:4, display:'flex', flexDirection:'column', gap:1, textAlign:'left' }}>
                    {/* The three exports are the launch teaser for every non-staff account
                        before launch (X-53); Import stays live. The exports A to Z, then Import notes, which is none
                        (LISTS 145). */}
                    <LaunchGatedExport block>
                      <ExportItem
                        Icon={FileText}
                        label={pdfBusy ? 'Making the PDF…' : 'Campaign PDF'}
                        desc="a short overview, for the DM"
                        disabled={allSettlements.length === 0 || pdfBusy}
                        onClick={(e) => { setExportOpen(false); handleExportPdf(e); }} />
                    </LaunchGatedExport>
                    <LaunchGatedExport block>
                      <ExportItem
                        Icon={BookOpen}
                        label="Player book"
                        desc="for the players"
                        disabled={allSettlements.length === 0 || wbBusy}
                        onClick={(e) => { setExportOpen(false); handleWorldBook('player')(e); }} />
                    </LaunchGatedExport>
                    <LaunchGatedExport block>
                      <ExportItem
                        Icon={BookOpen}
                        label={wbBusy ? 'Making the book…' : 'World book'}
                        desc="a page for each settlement, for the DM"
                        disabled={allSettlements.length === 0 || wbBusy}
                        onClick={(e) => { setExportOpen(false); handleWorldBook('dm')(e); }} />
                    </LaunchGatedExport>
                    {!importShut && <ExportItem
                      Icon={ScrollText}
                      label="Import notes"
                      disabled={false}
                      onClick={(e) => { e.stopPropagation(); setExportOpen(false); setImportOpen(o => !o); }} />}
                  </div>
                )}
              </div>
            )}
            {/* One form for both lines (second pass, row 807): the settlement row's own. */}
            {!phone && <Button variant="ghost" size="sm" aria-label={`Rename ${realmNameOf(campaign)}`} onClick={() => { setEditing(true); setEditDraft(realmNameOf(campaign)); }}>Rename</Button>}
            {!phone && <Button variant="ghost" size="sm" aria-label={`Delete ${realmNameOf(campaign)}`} aria-pressed={confirmDelete} onClick={() => setConfirmDelete(!confirmDelete)} style={{ color:swatch.danger }}>Delete</Button>}
          </div>
        )}
        {/* THE FOLD (L9): the same control, its word and its spoken name as before, at the head's right end with the
            site's mark after its word (open: the down-pointing triangle; folded: the up-pointing one). */}
        <span style={{ marginLeft:'auto', display:'inline-flex' }}>
          <Button variant="ghost" size="sm" aria-label={`${collapsed ? 'Expand' : 'Collapse'} ${realmNameOf(campaign)}`} aria-expanded={!collapsed}
            onClick={() => toggleCollapsed(campaign.id)}>
            {collapsed ? 'Expand ▴' : 'Collapse ▾'}
          </Button>
        </span>
      </div>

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
          style={{ padding:'6px 12px', fontSize:chromeFontSize(FS.xs, mobile), color:RED, background:RED_BG, fontFamily:sans }}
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
        <DeleteConfirmation
          entityName={realmNameOf(campaign)}
          details={[
            allSettlements.length > 0 && `Its ${allSettlements.length} ${allSettlements.length === 1 ? 'settlement stays' : 'settlements stay'} in your Library.`,
            (campaign.mapState || campaign.worldState || campaign.wizardNews) && 'Its map and its events are deleted with it.',
            'This cannot be undone.',
          ].filter(Boolean).join(' ')}
          onConfirm={() => { onDeleteCampaign(campaign.id); setConfirmDelete(false); }}
          onCancel={() => setConfirmDelete(false)}
          confirmLabel="Delete" cancelLabel="Keep"
        />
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
          repeating the column heads. The scroll wrapper is capped at PROSE_MAX
          (the UnassignedLedger idiom) so the member NAME always shows in full
          on a wide viewport (R3-h's restored member-name cap carried into the
          C3 ledger structure). */}
      {!collapsed && (
        <div style={{ padding:'6px 8px 8px' }}>
          {settlements.length === 0 ? (
            <div style={{ padding:'10px 15px', fontSize:FS['14'], color:BODY }}>
              {allSettlements.length > 0 ? 'No settlements in this campaign match.'
                : noSettlementSaved && !phone ? 'No saved settlements. Save one, then add it from its Actions.'
                  : phone ? 'No settlements in this campaign.' : 'No settlements in this campaign. Add one from a settlement’s Actions.'}
            </div>
          ) : (
          // L3: the folder's register spans the sheet as the unassigned one does, so its hairlines meet the same edge.
          // `relative` (CURES LOOK 1, unit (11)): the heads' and the caption's screen-reader-only words are placed absolutely, and
          // without a placed box inside this scroll wrapper they stood past it and widened a phone's page (455 px at 390)
          <div style={{ overflowX:'auto', position:'relative' }}>
            <table style={{ width:'100%', borderCollapse:'collapse' }}>
              <caption style={SR_ONLY}>Settlements in {realmNameOf(campaign)}</caption>
              {/* Column heads are stated for screen readers but kept visually
                  hidden — the folder header already names the campaign, so the
                  design does not repeat the heads on screen. Mirrors the visible
                  UnassignedLedger head (same SettlementCard columns) so both
                  ledgers announce identical column semantics. */}
              <thead>
                <tr>
                  {selectMode && <th scope="col" style={HIDDEN_TH}><span style={SR_ONLY}>Select</span></th>}
                  <th scope="col" style={HIDDEN_TH}><span style={SR_ONLY}>Settlement</span></th>
                  {/* Folded at phone width, exactly as the visible ledger's heads are. */}
                  {!mobile && <th scope="col" style={HIDDEN_TH}><span style={SR_ONLY}>Size</span></th>}
                  {!mobile && showStatus && <th scope="col" style={HIDDEN_TH}><span style={SR_ONLY}>Status</span></th>}
                  <th scope="col" style={HIDDEN_TH}><span style={SR_ONLY}>Health</span></th>
                  <th scope="col" style={HIDDEN_TH}><span style={SR_ONLY}>Actions</span></th>
                </tr>
              </thead>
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
              campaigns={campaigns}
              addToCampaign={addToCampaign}
              removeFromCampaign={removeFromCampaign}
              currentCampaignId={campaign.id}
              regionalCounts={regionalCountsForSave(campaign, settlement.id)}
              onReactivate={onReactivate}
              canReactivate={canReactivate}
              reactivatingId={reactivatingId}
              onCanonize={onCanonize}
              onCreateCampaign={onCreateCampaign}
              onNavigate={onNavigate}
              canManageCampaigns={canManageCampaigns}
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
