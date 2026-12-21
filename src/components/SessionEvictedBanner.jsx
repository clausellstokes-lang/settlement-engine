/**
 * SessionEvictedBanner.jsx — the single-session eviction notice (§7.3, M-9d).
 *
 * Rendered when the store's `sessionEvicted` flag is up (this device's session was
 * superseded by a sign-in elsewhere). A LINE IN THE PAGE'S FLOW at the top of the main column
 * (POP-UPS 6, unit (7), S4; the ruling of 19:43 UTC on 2026-12-20; it was a strip fixed at the
 * window's top), NOT a modal: the user's unsaved work is intact beside it (THE LIFECYCLE PIN
 * guarantees the persist survives eviction), so it informs rather than blocks. Auto-clears on
 * the next sign-in.
 *
 * ONE SENTENCE IN EVERY STATE, AND THE EVICTION FLAG IS ITS ONLY READ (ENGINE-CURE 8, B3-1):
 * once the eviction's sign-out has run, the store cannot tell a made, unsaved world from a
 * saved one (the sign-out clears the save id and the library), so words chosen by what is on
 * screen would be untrue over a saved one. Each clause was measured by execution (the lane's
 * STATE). Held by tests/ui/sessionEvictedBannerOneSentence.test.jsx.
 *
 * ZERO EAGER: a lazy component (App renders it in the notices' Suspense block); its
 * body never touches the first-paint closure.
 */
import { useState } from 'react';
import { X } from 'lucide-react';
import { useStore } from '../store/index.js';
import IconButton from './primitives/IconButton.jsx';
import { sans, FS, SP } from './theme.js';
import { useNoticeLight } from './SiteNotices.jsx';

export default function SessionEvictedBanner() {
  const evicted = useStore((s) => s.sessionEvicted);
  const [dismissed, setDismissed] = useState(false);
  const light = useNoticeLight();

  if (!evicted || dismissed) return null;

  return (
    <div
      role="alert"
      className="sf-notice"
      style={{
        // A LINE IN THE PAGE'S FLOW (POP-UPS 6, unit (7), S4): no layer, ground or rule of its own (components/SiteNotices.jsx).
        display: 'flex', alignItems: 'center', gap: SP.md, padding: `${SP.sm}px 0`, textAlign: 'left',
        color: 'var(--sf-notice-ink, var(--oc-ink-body, #4A3B22))',
        fontFamily: sans, fontSize: FS.sm, lineHeight: 1.4,
      }}
    >
      <span>
        Signed out: your account signed in on another device.
        Unsaved work stays only while this page is open.
        To keep it, sign in here with your password, or open an emailed sign-in link in another tab;
        any other way reloads the page and loses it.
      </span>
      <span style={{ flexShrink: 0 }}>
        <IconButton Icon={X} label="Dismiss" onClick={() => setDismissed(true)} size="md" tone={light ? 'inverse' : undefined} />
      </span>
    </div>
  );
}
