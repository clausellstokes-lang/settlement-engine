import { SECOND, BORDER, sans, FS, SP } from '../theme.js';
import { SettlementCard } from './SettlementCard.jsx';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';

// ── The ledger's column heads (C3 — THE LEDGER) ───────────────────────────────
// Stated ONCE over the unassigned pile (MANIFEST 05 "head treatment"): a small-
// caps rubric on a feint baseline rule, left-aligned to the row cells below.
const ledgerTh = (mobile) => ({ textAlign:'left', fontFamily:sans, fontSize:chromeFontSize(FS.xs, mobile), fontWeight:700, textTransform:'uppercase', letterSpacing:'0.06em', color:SECOND, padding:`0 ${SP.md}px 6px`, borderBottom:`1px solid ${BORDER}`, verticalAlign:'bottom', whiteSpace:'nowrap' });
const SR_ONLY = { position:'absolute', width:1, height:1, padding:0, margin:-1, overflow:'hidden', clip:'rect(0 0 0 0)', whiteSpace:'nowrap', border:0 };

/**
 * UnassignedLedger — the library's flat settlement ledger (the unassigned pile).
 *
 * A real <table> whose rows are re-vehicled SettlementCards (each a <tr>). The
 * column heads are stated once here; the feint per-row rules live on the cells.
 * Extracted from SettlementsPanel (a hot file at the max-lines ceiling) as a
 * presentational leaf — every value/handler arrives via props, no store reads.
 */
export default function UnassignedLedger({
  saves, campaignsExist, total = saves.length, showStatus = true,
  allModifiers, onView, deleteId, setDeleteId, deleteConfirmed,
  campaigns, addToCampaign, removeFromCampaign,
  onReactivate, canReactivate, reactivatingId,
  onCanonize, onCreateCampaign, onNavigate,
  canManageCampaigns, selectMode, selectedIds, onToggleSelect,
}) {
  const mobile = useIsMobile();
  return (
    <section>
      {/* Unassigned settlements — a real <h2>, 'Unassigned (n)', printed only when
          campaigns exist (RULED-7 N6): with none, the toolbar above already gives the
          count, and the table keeps its caption for a screen reader. */}
      {campaignsExist && (
        <h2 style={{ margin:`0 0 ${SP.md}px`, paddingLeft:SP.md + 3, fontSize:chromeFontSize(FS.xs, mobile), fontWeight:700, color:SECOND, textTransform:'uppercase', letterSpacing:'0.06em', fontFamily:sans }}>
          Unassigned ({saves.length !== total ? `${saves.length} of ` : ''}{total})
        </h2>
      )}
      {/* The ledger — a real table (a genuinely tabular comparison surface) on a
          proper card ground. Owner order (2026-07-22): the unassigned rows had no
          background and stopped short of the search/sort/filter toolbar above.
          The wrapper now (a) carries the same PARCH card surface as that toolbar
          (the named reference surface) so the rows read as a card, and (b) drops
          the old PROSE_MAX cap so it fills the same PAGE_MAX content column as the
          toolbar and aligns flush to its right edge. Headers stated once; feint row
          rules live on the cells (SettlementCard). overflow-x-in-container is the
          sanctioned narrow behaviour for a table. Flat rule-framed card (no radius,
          no shadow) per the deep-craft ledger idiom. */}
      {/* THE LIBRARY'S SHEET (LIBRARY SHEET 1, L3): the register stands on the paper, no frame and no ground; a
          hairline between rows (the cells' own rule) and under the heads. */}
      {/* `relative` (CURES LOOK 1, unit (11)): the "Actions" head's screen-reader-only word is placed absolutely and stood past this
          scroll wrapper, widening a phone's page */}
      <div style={{ overflowX:'auto', position:'relative' }}>
        <table style={{ width:'100%', borderCollapse:'collapse' }}>
          <caption style={SR_ONLY}>Saved settlements</caption>
          <thead>
            <tr>
              {selectMode && <th scope="col" style={{ ...ledgerTh(mobile), width:1 }}><span style={SR_ONLY}>Select</span></th>}
              <th scope="col" style={ledgerTh(mobile)}>Settlement</th>
              {/* Size and Status fold into the Settlement cell at phone width (SettlementCard)
                  — the heads follow the row, or the table announces columns it does not have. */}
              {!mobile && <th scope="col" style={ledgerTh(mobile)}>Size</th>}
              {!mobile && showStatus && <th scope="col" style={ledgerTh(mobile)}>Status</th>}
              <th scope="col" style={ledgerTh(mobile)}>Health</th>
              <th scope="col" style={{ ...ledgerTh(mobile), textAlign:'right' }}><span style={SR_ONLY}>Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {saves.map(s => (
              <SettlementCard key={s.id} s={s} allModifiers={allModifiers}
                onView={onView} deleteId={deleteId} setDeleteId={setDeleteId}
                deleteConfirmed={deleteConfirmed} campaigns={campaigns}
                addToCampaign={addToCampaign} removeFromCampaign={removeFromCampaign}
                currentCampaignId={null}
                onReactivate={onReactivate}
                canReactivate={canReactivate}
                reactivatingId={reactivatingId}
                onCanonize={onCanonize}
                onCreateCampaign={onCreateCampaign}
                onNavigate={onNavigate}
                canManageCampaigns={canManageCampaigns}
                selectMode={selectMode}
                selected={selectedIds.has(String(s.id))}
                onToggleSelect={onToggleSelect} showStatus={showStatus}/>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
