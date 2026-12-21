/**
 * StaleDeployNotice.jsx - the "a new version is live" strip (lib/staleDeploy.js).
 *
 * Raised when a lazy chunk failed, the live index.html names a different entry
 * chunk than this tab is running, and an automatic reload was withheld because
 * work is on screen (an unsaved settlement or an open campaign) or a reload
 * already failed to cure it. It informs and offers the reload; it never reloads
 * on its own, so the user can save first.
 *
 * EAGER BY NECESSITY: a stale tab cannot load a lazy chunk, and this notice exists for
 * exactly that tab. Its imports are all already in the first-paint closure (theme and
 * the Button primitive). It sits at the BOTTOM so it never covers the eviction strip at
 * the top.
 *
 * A STRIP OF PAPER (NOT FOUND 1, unit (n5); the owner's word of 2026-12-16): in the same
 * place, the paper's tone and the body's ink, its top edge torn by the site's own seeded
 * mask (styles/staleDeployNotice.css, asked for at start and never blocking the paint, so
 * a stale tab already holds it). "Reload" is a sepia blot: the page under it keeps its
 * one gold. Every press, its event and its flag are as they were.
 *
 * ⛔ ITS WORDS ARE LITERALS HERE, NOT COPY-REGISTER KEYS, AND THAT IS MEASURED. The
 * register (src/copy) is a lazy chunk; importing `t` from this eager component
 * dragged the whole register into the entry chunk (+58,594 B raw, over all three
 * first-paint budgets in tests/build/vendorPdfLazy.test.js). SessionEvictedBanner
 * keeps its words as literals for the same reason.
 */
import { useCallback, useState, useSyncExternalStore } from 'react';
import Button from './primitives/Button.jsx';
import { sans, FS, SP } from './theme.js';
import { STALE_DEPLOY_EVENT, isStaleDeployNoticeShown } from '../lib/staleDeploy.js';

// The strip's torn top (see the header): asked for at start, as primitives/Button.jsx asks for blot.css.
if (typeof document !== 'undefined') import('../styles/staleDeployNotice.css').catch(() => {});

/** The notice's words (literals: see the header). No em dash. */
export const STALE_DEPLOY_COPY = Object.freeze({
  message: 'SettlementForge was updated. Save what you want to keep, then reload.',
  reload: 'Reload',
  dismiss: 'Dismiss',
});

/**
 * @param {{ reload?: () => void, isShown?: () => boolean }} [props]
 *   Test seams; production passes nothing.
 */
export default function StaleDeployNotice({ reload, isShown = isStaleDeployNoticeShown } = {}) {
  // The recovery owns the truth (raised once, never lowered); the event is only the
  // change signal. Reading it as an external store means a notice raised before this
  // component mounted still shows, with no effect-time state juggling.
  const subscribe = useCallback((onChange) => {
    if (typeof window === 'undefined') return () => {};
    window.addEventListener(STALE_DEPLOY_EVENT, onChange);
    return () => window.removeEventListener(STALE_DEPLOY_EVENT, onChange);
  }, []);
  const raised = useSyncExternalStore(subscribe, isShown, () => false);
  const [dismissed, setDismissed] = useState(false);

  if (!raised || dismissed) return null;

  const doReload = reload || (() => window.location.reload());

  return (
    <div
      role="alert"
      className="sf-stale-strip"
      style={{
        position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 1000,
        display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: SP.md,
        padding: `${SP.sm}px ${SP.md}px`, minHeight: 44,
        background: 'var(--sem-page-bg, #FBF5E6)', color: 'var(--oc-ink-body, #4A3B22)',
        fontFamily: sans, fontSize: FS.sm, lineHeight: 1.4, textAlign: 'center',
      }}
    >
      <span>{STALE_DEPLOY_COPY.message}</span>
      <span style={{ display: 'flex', alignItems: 'center', gap: SP.sm, flexShrink: 0 }}>
        {/* `secondary` is the sepia blot (primitives/Button.jsx BLOTS): the page under the notice keeps its one gold. */}
        <Button variant="secondary" size="lg" onClick={doReload} style={{ minHeight: 44 }}>
          {STALE_DEPLOY_COPY.reload}
        </Button>
        {/* A text control, not an icon: icons are off outside the Realm map, and a new file
            may not import lucide (tests/lint/lucideTotality.test.js). */}
        <Button variant="ghost" size="lg" onClick={() => setDismissed(true)} style={{ minHeight: 44, color: 'var(--oc-ink-strong, #2C2210)' }}>
          {STALE_DEPLOY_COPY.dismiss}
        </Button>
      </span>
    </div>
  );
}
