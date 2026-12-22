/**
 * The two states that stand where the Library's list would: the wait, and a list that a search or a filter has emptied.
 * Moved out of SettlementsPanel.jsx word for word, so the panel stays under its line ceiling.
 */
import { BODY, FS, INK, PROSE_MAX, SP, sans, serif_ } from '../theme.js';
import Button from '../primitives/Button.jsx';

/** The wait is printed in the list's place and announced (second pass, row 784). */
export function LibraryOpening() {
  return (
    <div role="status" aria-live="polite" aria-busy="true" aria-label="Opening the Library…" style={{ marginTop:SP.xl, fontFamily:sans, fontSize:FS['14'], color:BODY }}>
      Opening the Library…
    </div>
  );
}

/**
 * The library has saves, but none survive the active search or filters.
 * @param {{ count: number, query: string, filters: Record<string, unknown>, onClear: () => void }} props
 */
export function LibraryNoMatch({ count, query, filters, onClear }) {
  return (
    <div style={{ padding:'28px 0', display:'flex', flexDirection:'column', alignItems:'flex-start', gap:SP.sm }}>
      <h2 style={{ margin:0, fontFamily:serif_, fontSize:FS.lg, fontWeight:600, color:INK }}>No settlements match</h2>
      <div style={{ maxWidth:PROSE_MAX, fontFamily:sans, fontSize:FS['14'], color:BODY }}>{count} saved settlement{count === 1 ? ' is' : 's are'} hidden.</div>
      {/* Row 774: the button says what it clears. */}
      <Button variant="secondary" size="sm" onClick={onClear}>
        {!Object.values(filters).some(Boolean) ? 'Clear search' : !query.trim() ? 'Clear filters' : 'Clear search and filters'}
      </Button>
    </div>
  );
}
