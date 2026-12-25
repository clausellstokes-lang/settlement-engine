import { SettlementCard } from './SettlementCard.jsx';
import LedgerHeads, { SR_ONLY } from './LedgerHeads.jsx';

/**
 * UnassignedLedger — the library's flat settlement ledger (the unassigned pile).
 *
 * A real <table> whose rows are re-vehicled SettlementCards (each a <tr>). Its
 * column heads (LedgerHeads) are drawn where the row shows its columns; the feint
 * per-row rules and the row's whole form are the sheet's (librarySheet.css).
 * Extracted from SettlementsPanel (a hot file at the max-lines ceiling) as a
 * presentational leaf — every value/handler arrives via props, no store reads.
 */
export default function UnassignedLedger({
  saves, campaignsExist, total = saves.length, showStatus = true, word = '',
  allModifiers, onView, deleteId, setDeleteId, deleteConfirmed,
  onReactivate, canReactivate, reactivatingId,
  onCanonize, onNavigate,
  selectMode, selectedIds, onToggleSelect,
}) {
  return (
    <section>
      {/* Unassigned settlements — a real <h2>, 'Unassigned (n)', printed only when
          campaigns exist (RULED-7 N6): with none, the toolbar above already gives the
          count, and the table keeps its caption for a screen reader. */}
      {/* `word`: the one quiet word over a search's related settlements, in the look of the page's small labels (SEARCH IDEAS) */}
      {word && <h2 className="sg-label lib-related">{word}</h2>}
      {campaignsExist && !word && (
        <h2 className="lib-group lib-group--alone">
          Unassigned ({saves.length !== total ? `${saves.length} of ` : ''}{total})
        </h2>
      )}
      {/* THE LIBRARY'S SHEET (LIBRARY SHEET 1, L3): the register, a real table (a genuinely tabular comparison), stands on the
          paper with no frame and no ground, as wide as the search above it: the pictures at the sheet's left edge, the presses
          at its right one, a hairline between two lines. Nothing in a line holds it wider than the sheet, so it scrolls
          sideways at no width. `relative` (CURES LOOK 1, unit (11)): the words for a screen reader alone are placed absolutely. */}
      <div style={{ position:'relative' }}>
        <table className="lib-table">
          <caption style={SR_ONLY}>Saved settlements</caption>
          <LedgerHeads showStatus={showStatus} selectMode={selectMode} />
          <tbody>
            {saves.map(s => (
              <SettlementCard key={s.id} s={s} allModifiers={allModifiers}
                onView={onView} deleteId={deleteId} setDeleteId={setDeleteId}
                deleteConfirmed={deleteConfirmed}
                currentCampaignId={null}
                onReactivate={onReactivate}
                canReactivate={canReactivate}
                reactivatingId={reactivatingId}
                onCanonize={onCanonize}
                onNavigate={onNavigate}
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
