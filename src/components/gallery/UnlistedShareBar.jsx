/**
 * UnlistedShareBar.jsx: the private link's own controls (Vision V-20; SHARE MODEL, S2 (b)), drawn under
 * "Private link" once it is shared that way. Presentational leaf extracted from ShareToGallery (hot-file
 * ceiling): copy the link, make a new one (every old copy stops working), and update open pages live.
 * Stopping is the share settings' own choice "Stop sharing". State and handlers live in the parent.
 */
import Button from '../primitives/Button.jsx';
import { SHARE_SETTINGS as W } from '../../copy/shareSettings.js';
import { BODY, INK, MUTED, RED, sans, SP, FS } from '../theme.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';

/**
 * @param {{
 *   copied?: boolean, busy?: boolean, error?: (string|null),
 *   onCopy: () => void, onRotate: () => void,
 *   live?: boolean, liveBusy?: boolean, liveError?: (string|null), onLive?: ((next: boolean) => void)|null,
 * }} props
 * `onLive` (LIVE, migration 215): the "Update open pages live" switch; absent, no switch renders.
 */
export default function UnlistedShareBar({
  copied = false, busy = false, error = null, onCopy, onRotate,
  live = false, liveBusy = false, liveError = null, onLive = null,
}) {
  const mobile = useIsMobile();
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: SP.sm,
      flexWrap: 'wrap', fontFamily: sans, width: '100%',
    }}>
      <Button
        variant="gold"
        size="sm"
        onClick={onCopy}
      >
        {copied ? W.copied : W.copyLink}
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={onRotate}
        busy={busy}
      >
        {W.newLink}
      </Button>
      {error && (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: chromeFontSize(FS.xs, mobile), color: RED }}>
          {error}
        </span>
      )}
      <span style={{ flexBasis: '100%', fontSize: chromeFontSize(FS.xs, mobile), color: MUTED, fontStyle: 'italic' }}>
        It stays the same until you make a new link, and it shows the settlement as of your last update.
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
