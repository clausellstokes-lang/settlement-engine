/**
 * The two states that stand where the Library's list would: the wait, and a list that a search or a filter has emptied.
 * Moved out of SettlementsPanel.jsx word for word, so the panel stays under its line ceiling.
 */
import { useEffect } from 'react';
import { useStore } from '../../store/index.js';
import { BODY, FS, INK, SP, sans, serif_ } from '../theme.js';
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
      <div style={{ fontFamily:sans, fontSize:FS['14'], color:BODY }}>{count} saved settlement{count === 1 ? ' is' : 's are'} hidden.</div>
      {/* Row 774: the button says what it clears. */}
      <Button variant="secondary" size="sm" onClick={onClear}>
        {!Object.values(filters).some(Boolean) ? 'Clear search' : !query.trim() ? 'Clear filters' : 'Clear search and filters'}
      </Button>
    </div>
  );
}

/** ROW 464: what the Library says at the address of a settlement it does not hold. */
const ADDRESS_NOT_HELD = 'This settlement is not in your Library. If someone sent you this address, ask them for its private link.';
const ADDRESS_SIGNED_OUT = 'Sign in to open this settlement. If someone sent you this address, ask them for its private link.';

/**
 * ROW 464: an address the Library's own list does not hold. Said once the sign-in is known and the list has come (a list that
 * failed says so itself), from the list alone and in the same words for every address: it tells no one whether a settlement
 * stands there. A frozen settlement is in the list.
 */
export function AddressNotHeld({ routeId, signedIn, saves, loading }) {
  const authLoading = useStore(s => !!s.auth.loading);
  const listCame = useStore(s => s.savedSettlementsLoaded === true);
  // the torn edge of the paper the list has at a settlement's address (styles/librarySheet.css, `.lib-sheet__paper`)
  useEffect(() => { if (routeId) import('../../styles/wash/wash-dossier.css').catch(() => { /* the paper stands without its edge */ }); }, [routeId]);
  if (!routeId || authLoading || loading || !listCame || saves.some(s => String(s.id) === String(routeId))) return null;
  return <p role="status" style={{ margin:0, fontFamily:sans, fontSize:FS['14'], lineHeight:1.5, color:INK }}>{signedIn ? ADDRESS_NOT_HELD : ADDRESS_SIGNED_OUT}</p>;
}
