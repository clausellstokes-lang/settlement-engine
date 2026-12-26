/**
 * AutoSaveChip.jsx — P136 / M-5 visible save-state indicator.
 *
 * A pill that tells the user "Saved 2 min ago" so they don't keep
 * pressing Ctrl-S out of anxiety. Lives in the WorldMap top toolbar
 * alongside the existing save button. Three visual states:
 *
 *   • idle    — gold dot · "Saved 2 min ago"   (default — the campaign
 *               map has been persisted; nothing pending)
 *   • dirty   — amber dot · "Unsaved changes"  (placements/labels/etc
 *               changed since the last save)
 *   • saving  — purple dot · "Saving…"         (a save is in flight;
 *               state is observable via WorldMap's local saving flag)
 *
 * The "dirty" state derives from comparing the live mapState to the
 * campaign's persisted mapState via a CONTENT-AWARE fingerprint. An earlier
 * count-only key (placement ids + layer counts) left the chip reading "Saved"
 * while the map was actually dirty: a drag-move (placement x/y changes, id set
 * unchanged) and a rename (label/marker text changes, count unchanged) both
 * slipped past it. The fingerprint now folds in placement coordinates and
 * annotation content, so any editable mutation flips the chip to "dirty".
 *
 * Self-gated on activeCampaignId. When there is no active campaign, the
 * chip renders nothing — the save target is undefined, so a save-status
 * indicator would be misleading.
 */

import { useEffect, useMemo, useState } from 'react';
import { FS, swatch, seenThrough } from '../theme.js';
import { useStore } from '../../store';
import { mapDirtyFingerprint } from './mapDirtyFingerprint.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';

const GOLD = swatch['#C9A24C'];
const AMBER = swatch['#D08020'];
const SLATE = swatch['#5A6E82'];
const MUTED = swatch['#9C8068'];
const sans = '"Nunito", system-ui, sans-serif';

function formatRelative(savedAt) {
  if (!savedAt) return null;
  const ts = typeof savedAt === 'string' ? Date.parse(savedAt) : savedAt;
  if (!Number.isFinite(ts)) return null;
  const delta = Math.max(0, Date.now() - ts);
  if (delta < 60_000) return 'just now';
  const m = Math.floor(delta / 60_000);
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

// The content-aware dirty fingerprint now lives in the shared mapDirtyFingerprint
// module (components-map-1) so this chip and the autosave hook read the SAME
// source of truth and can never disagree again.
const fingerprint = mapDirtyFingerprint;

export default function AutoSaveChip({ saving = false }) {
  const mobile = useIsMobile();
  const activeCampaignId = useStore(s => s.activeCampaignId);
  const campaign = useStore(s =>
    activeCampaignId != null
      ? (s.campaigns || []).find(c => String(c.id) === String(activeCampaignId))
      : null,
  );
  const liveMapState = useStore(s => s.mapState);

  // Tick once a minute so the relative timestamp stays current.
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!campaign?.mapState?.savedAt) return undefined;
    const id = setInterval(() => setTick(n => n + 1), 30_000);
    return () => clearInterval(id);
  }, [campaign?.mapState?.savedAt]);

  const dirty = useMemo(() => {
    if (!campaign?.mapState) return false;
    return fingerprint(liveMapState) !== fingerprint(campaign.mapState);
  }, [liveMapState, campaign?.mapState]);

  if (activeCampaignId == null || !campaign) return null;

  let dotColor = GOLD;
  let label = 'Saved';
  const saved = campaign.mapState?.savedAt;
  const relative = formatRelative(saved);

  if (saving) {
    dotColor = SLATE;
    label = 'Saving…';
  } else if (dirty) {
    dotColor = AMBER;
    label = 'Unsaved changes';
  } else if (relative) {
    label = `Saved ${relative}`;
  } else if (!saved) {
    dotColor = AMBER;
    label = 'Unsaved changes';
  }

  return (
    <span
      role="status"
      aria-live="polite"
      title={saved ? `Last saved on ${new Date(saved).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}` : 'Not yet saved'}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        padding: '3px 9px',
        background: seenThrough(dotColor, '10'),
        border: `1px solid ${seenThrough(dotColor, '45')}`,
        fontSize: chromeFontSize(FS.xs, mobile), color: dirty || saving ? '#3A2F18' : MUTED,
        fontFamily: sans, fontWeight: 600,
        userSelect: 'none',
      }}
    >
      <span style={{
        width: 6, height: 6,
        background: dotColor,
        boxShadow: saving ? `0 0 0 2px ${seenThrough(dotColor, '30')}` : 'none',
        animation: saving ? 'sf-asc-pulse 1.2s ease-in-out infinite' : 'none',
      }} />
      {label}
      <style>{`
        @keyframes sf-asc-pulse {
          0%, 100% { opacity: 1; }
          50%      { opacity: 0.4; }
        }
      `}</style>
    </span>
  );
}
