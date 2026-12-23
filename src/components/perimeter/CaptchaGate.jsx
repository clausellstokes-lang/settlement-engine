/**
 * CaptchaGate.jsx — the lazy mount point for the Cloudflare Turnstile
 * human-verification widget (Wave-D perimeter, item 7 → code-complete WD-h).
 *
 * This is the ONE place the auth + purchase surfaces reach for the widget, so the
 * switch + Suspense + lazy-import idiom lives here once instead of being
 * duplicated at every call site. It renders NOTHING and imports NOTHING extra
 * while the check is off (lib/humanCheck.js): the switch short-circuits before the
 * lazy component is ever referenced, so TurnstileGate — and the Cloudflare script it
 * loads at mount — stay out of a build without the key. TurnstileGate itself is a React.lazy chunk, so it contributes ZERO eager
 * bytes; only this ~20-line wrapper is eager (the switch + a Suspense boundary).
 *
 * Managed / invisible-first: the widget is silent for humans and only surfaces an
 * interactive challenge under automation signals. GRACEFUL DEGRADATION is owned by
 * TurnstileGate (a blocked/expired/errored challenge emits a null token rather than
 * dead-ending the form); the honest gate is the server (Supabase-native auth captcha
 * + verifyTurnstile on the checkout edge functions). See docs/PERIMETER_RUNBOOK.md.
 *
 * @param {object} props
 * @param {(token: string | null) => void} props.onToken — receives the solved token, or null on degradation.
 * @param {string} [props.action] — a Turnstile action label for analytics ('signin' | 'signup' | 'checkout' | 'dossier' | 'verify').
 * @param {string} [props.className]
 */
import { lazy, Suspense } from 'react';
import { humanCheckOn } from '../../lib/humanCheck.js';

const TurnstileGate = lazy(() => import('./TurnstileGate.jsx'));

export default function CaptchaGate({ onToken, action, className }) {
  // With the check off nothing below the guard is reached: no chunk and no script is asked for.
  if (!humanCheckOn()) return null;
  return (
    <Suspense fallback={null}>
      <TurnstileGate action={action} onToken={onToken} className={className} />
    </Suspense>
  );
}
