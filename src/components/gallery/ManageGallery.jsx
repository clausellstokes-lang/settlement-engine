/**
 * ManageGallery.jsx: two parts of the share settings (RULINGS-CROSS X-24 (c); SHARE MODEL, S2 (b)), presentational,
 * ShareToGallery owning the share state and the writes. `GalleryModeRow`: Snapshot or Live, its line and "Refresh
 * snapshot now" (Public only). The default, `HiddenFromReaders`: the hidden-items list with its counter and the door
 * into CurateMode ("Choose what's hidden"), under either way of sharing. "Manage gallery" and "Remove from gallery"
 * are gone: the chosen way is the state, and "Stop sharing" ends a share without clearing a choice (G8, G9).
 */

import Button from '../primitives/Button.jsx';
import Segmented from '../primitives/Segmented.jsx';
import CurateMode from './CurateMode.jsx';
import { VEIL_MODES } from '../../domain/display/galleryVeil.js';
import { INK, BODY, sans, SP, FS } from '../theme.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';

/** The two modes as the toggle names them (X-24), snapshot first (the default). */
const MODE_OPTIONS = Object.freeze([
  { id: VEIL_MODES[0], label: 'Snapshot' },
  { id: VEIL_MODES[1], label: 'Live' },
]);

/** The snapshot-or-live toggle, shared by the export row and the Manage panel. */
export function GalleryModeToggle({ mode, onChange }) {
  return <Segmented options={MODE_OPTIONS} value={mode} onChange={onChange} size="sm" ariaLabel="Snapshot or live" />;
}

/** Snapshot or Live, its line, and (snapshot, once Public) "Refresh snapshot now". */
export function GalleryModeRow({ mode, onMode, share, onRefresh, busy, exported }) {
  const mobile = useIsMobile();
  const lineStyle = { fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), color: INK };
  const snapshotWhen = share?.at ? new Date(share.at).toLocaleString('en-US') : '';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: SP.sm, flexWrap: 'wrap' }}>
      <GalleryModeToggle mode={mode} onChange={onMode} />
      <span style={lineStyle}>
        {mode === 'live'
          ? 'Live: the Gallery page follows every save.'
          : (exported && share?.snapshot && snapshotWhen ? `Snapshot taken ${snapshotWhen}.` : 'Snapshot: the Gallery page shows the last copy taken.')}
      </span>
      {exported && mode !== 'live' && (
        <Button variant="secondary" size="sm" onClick={onRefresh} busy={busy}>Refresh snapshot now</Button>
      )}
    </div>
  );
}

/** What is hidden from readers, and the door into choosing it. */
export default function HiddenFromReaders({ veil, veilModel, visitorCopy, curating, setCurating, onCurateDone, rumors = [], at }) {
  const mobile = useIsMobile();
  const lineStyle = { fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), color: INK };
  return (
    <div style={{ display: 'grid', gap: 4, width: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: SP.sm, flexWrap: 'wrap' }}>
        <strong style={lineStyle}>
          {veilModel ? `Hidden from readers (${veilModel.count})` : 'Hidden from readers'}
        </strong>
        <Button variant="secondary" size="sm" aria-expanded={curating} onClick={() => setCurating(v => !v)}>
          Choose what’s hidden
        </Button>
      </div>
      {veil.marked
        ? (veilModel && veilModel.lines.length > 0 && (
          <ul style={{ margin: 0, paddingLeft: 18, color: BODY, fontFamily: sans, fontSize: proseFontSize(FS.xxs, mobile), lineHeight: 1.45 }}>
            {veilModel.lines.map(l => <li key={l.address}>{l.text}{l.byDefault ? ' (by default)' : ''}</li>)}
          </ul>
        ))
        : <span style={{ ...lineStyle, color: BODY }}>Exported before the visitor veil: every public fact shows until you curate.</span>}
      {curating && visitorCopy && (
        <CurateMode payload={visitorCopy} deltas={veil.deltas} onDone={onCurateDone} onCancel={() => setCurating(false)} rumors={rumors} at={at} />
      )}
    </div>
  );
}
