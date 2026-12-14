/**
 * UnlistedShareBar.jsx — the active party-link controls for an UNLISTED share
 * (Vision V-20). Presentational leaf extracted from ShareToGallery (hot-file
 * ceiling): copy the party link, rotate it (revoking every old copy), or stop
 * sharing. House voice + a11y (button titles); state + handlers live in the
 * parent.
 */
import Button from '../primitives/Button.jsx';
import { BODY, BORDER2, INK, MUTED, RED, sans, SP, FS } from '../theme.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';

/**
 * @param {{
 *   copied?: boolean, busy?: boolean, error?: (string|null),
 *   onCopy: () => void, onRotate: () => void, onStop: () => void,
 *   live?: boolean, liveBusy?: boolean, liveError?: (string|null), onLive?: ((next: boolean) => void)|null,
 * }} props
 * `onLive` (LIVE, migration 215): the "Update open pages live" switch; absent, no switch renders.
 */
export default function UnlistedShareBar({
  copied = false, busy = false, error = null, onCopy, onRotate, onStop,
  live = false, liveBusy = false, liveError = null, onLive = null,
}) {
  const mobile = useIsMobile();
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: SP.sm,
      flexWrap: 'wrap', fontFamily: sans, width: '100%',
    }}>
      <span style={{
        display: 'inline-flex', alignItems: 'center', gap: 5,
        padding: '4px 9px',
        background: 'transparent', color: BODY,
        border: `1px solid ${BORDER2}`,
        fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700,
        textTransform: 'uppercase', letterSpacing: '0.05em',
      }}>
        Unlisted
      </span>
      <Button
        variant="gold"
        size="sm"
        onClick={onCopy}
      >
        {copied ? 'Copied' : 'Copy party link'}
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={onRotate}
        busy={busy}
      >
        Rotate link
      </Button>
      <Button variant="ghost" size="sm" onClick={onStop} busy={busy}>
        {busy ? 'Working…' : 'Stop sharing'}
      </Button>
      {error && (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: chromeFontSize(FS.xs, mobile), color: RED }}>
          {error}
        </span>
      )}
      <span style={{ flexBasis: '100%', fontSize: chromeFontSize(FS.xs, mobile), color: MUTED, fontStyle: 'italic' }}>
        Only people with this exact link can open it. It stays the same for as long as this
        settlement exists and shows the settlement as it changes. Listing it in the gallery
        neither ends nor changes it. Rotate it for a new link; Stop sharing ends it.
        Players who open this link do not see what the settlement hides by default, such as criminal institutions.
      </span>
      {onLive && (
        <label htmlFor="party-link-live" style={{ flexBasis: '100%', display: 'flex', alignItems: 'flex-start', gap: 8, cursor: 'pointer' }}>
          <input
            id="party-link-live"
            type="checkbox"
            aria-label="Update open pages live"
            checked={live}
            disabled={liveBusy}
            onChange={event => onLive(event.target.checked)}
            style={{ marginTop: 2, flexShrink: 0 }}
          />
          <span style={{ fontSize: proseFontSize(FS.xs, mobile), color: BODY, lineHeight: 1.45 }}>
            <strong style={{ color: INK }}>Update open pages live</strong>. Players with the link open see your changes within a few seconds.
          </span>
        </label>
      )}
      {onLive && liveError && (
        <span role="alert" style={{ flexBasis: '100%', fontSize: chromeFontSize(FS.xs, mobile), color: RED }}>
          {liveError}
        </span>
      )}
    </div>
  );
}
