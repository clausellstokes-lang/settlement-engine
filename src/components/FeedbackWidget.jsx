/**
 * FeedbackWidget.jsx — the floating in-app feedback affordance (Wave 4d owner
 * item). A labelled bottom-right button opens a small panel; a submission files
 * a support ticket through the SAME `support_messages` seam the Account support
 * form uses, tagged with the current generation-id spine id (generation_ref) so
 * an operator triaging in the Support queue sees WHICH generated settlement the
 * feedback was about.
 *
 * Contract:
 *   • category is 'other' — the 055 support_messages CHECK constraint allows
 *     general|billing|bug|account|gallery|feature|other (NOT a 'feedback' value),
 *     so general product feedback lands in 'other'. (Bug reports still route
 *     through the Account support form with a chosen category.)
 *   • generation_ref = the store's generationId (the deriveGenerationId spine id),
 *     best-effort — null when no settlement is active.
 *   • Signed-in users submit with their account email. SIGNED OUT, NO FORM (MEND 1 (F1)): the server takes a message from an
 *     account alone (migrations 002 and 213), so the page gives the mail address and the sign-in link.
 *     Fire-and-forget: a failure surfaces inline and never blocks the app.
 *
 * MOUNTING: this is a GLOBAL floating widget — App.jsx (the shell owner) mounts
 * it once, passing `visible={!isAuthRoute}` so it stays off the auth/checkout
 * chrome. It is intentionally self-contained (reads the store, owns its own
 * open/submit state) so that mount is a one-liner. Styling uses this tree's
 * theme vocabulary only — no new raw colors.
 */
import { t } from '../copy/index.js';
import { SUPPORT_EMAIL, supportMailto } from '../copy/support.js';
import { viewToPath } from '../lib/routes.js';
import { navigate } from '../hooks/useRoute.js';
import { useState, useEffect } from 'react';
import { Check } from 'lucide-react';
import { useStore } from '../store/index.js';
import { supabase, isConfigured } from '../lib/supabase.js';
import { deriveGenerationId } from '../lib/generationTelemetry.js';
import useIsMobile from '../hooks/useIsMobile.js';
import { INK, BODY, BORDER, CARD, sans, SP, FS, swatch, CHROME, bottomClearance, aboveFooter, aboveBottomNav } from './theme.js';
import Button from './primitives/Button.jsx';
import DialogClose from './primitives/DialogClose.jsx';
import { useDialogDismiss } from './primitives/useDialogFocusTrap.js';
// its paper runs on past its box, torn and faded by its own number (PAPER 3, unit (4))
import '../styles/paperPop.css';

export default function FeedbackWidget({ visible = true }) {
  const auth = useStore(s => s.auth);
  const generationId = useStore(s => s.generationId);
  const lastSeed = useStore(s => s.lastSeed);
  const generatedAt = useStore(s => s.generatedAt);
  const isMobile = useIsMobile();

  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(null);

  const reset = () => { setMessage(''); setError(null); setSent(false); };
  const handleClose = () => { setOpen(false); reset(); };

  // ⭐ ESCAPE AND THE WAY BACK (owner order, ODQ §934.31). This panel is an anchored
  // corner surface, NOT a modal — it has no scrim and the page behind it stays live — so
  // it takes the non-modal half of the dialog lifecycle: Escape dismisses, focus returns
  // to the footer control that opened it, and Tab is deliberately NOT trapped, because a
  // reader who opens feedback while reading a dossier must still be able to reach the
  // dossier. Before this the panel had neither: the only way out was a 24px ghost ×.
  const panelRef = useDialogDismiss(open, handleClose);

  // The floating button was retired (order W2-a-REVISED). The panel now opens from
  // the footer's 'Feedback & support' control, which dispatches this app-wide event.
  useEffect(() => {
    const openPanel = () => setOpen(true);
    window.addEventListener('sf:open-feedback', openPanel);
    return () => window.removeEventListener('sf:open-feedback', openPanel);
  }, []);

  if (!visible) return null;

  const signedIn = Boolean(auth?.user);
  const effectiveEmail = signedIn ? (auth.user.email || '') : '';
  const canSubmit = message.trim().length > 0 && effectiveEmail.length > 0 && !sending;

  // Best-effort generation context: the store-held spine id, else derive it from
  // the active seed + generatedAt (matches recordGenerationMilestone), else null.
  const generationRef = generationId
    || (lastSeed != null || generatedAt != null ? deriveGenerationId(lastSeed, generatedAt) : null);


  const handleSubmit = async () => {
    if (!canSubmit) return;
    setSending(true);
    setError(null);
    try {
      // RULED-9 FW3: the sent line follows only a write that did not fail. With no
      // server set up there is no write, so the panel says the note was not sent.
      if (!isConfigured || !supabase) throw new Error('');
      const { error: insErr } = await supabase.from('support_messages').insert({
        user_id: auth?.user?.id || null,
        email: effectiveEmail,
        subject: 'In-app feedback',
        message: message.trim(),
        category: 'other',
        generation_ref: generationRef,
      });
      if (insErr) throw insErr;
      setSent(true);
      setMessage('');
    } catch {
      setError(t('errors.feedbackSendFail'));
    } finally {
      setSending(false);
    }
  };

  // The panel is footer-triggered now (the floating button was retired, W2-a-REVISED),
  // but it still anchors bottom-right and clears the mobile bottom nav + home indicator
  // via the shared bottomClearance(CHROME.fabLift) token while it is open. On desktop
  // aboveFooter opens it above the pinned footer that launched it (2026-09-16), and from
  // 640 to 1023 px aboveBottomNav clears the bottom bar.
  const anchor = {
    position: 'fixed',
    right: SP.lg,
    bottom: aboveFooter(isMobile ? bottomClearance(CHROME.fabLift) : aboveBottomNav(SP.lg)),
    // M10: the FEEDBACK layer (910), one step above the post-generate coach's corner
    // card (PostGenCoach, `coach` 900). Both are fixed bottom-right on the desktop again
    // (the owner, 2026-10-30, re-decided the coach's in-flow dock), so the panel the reader
    // summons opens over the coach and its close control is never covered; the coach can
    // also be dragged or folded out of the way. See the Z_LAYERS manifest
    // (scripts/.ui-a11y-contract.json).
    zIndex: 910,
  };

  if (!open) return null; // no floating button — the panel shows only when opened

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-label="Support"
      tabIndex={-1}
      className="paper-pop" data-paper-pop="feedback"
      style={{
        ...anchor,
        width: isMobile ? 'calc(100vw - 32px)' : 340,
        maxWidth: 'calc(100vw - 32px)',
        background: CARD,
        border: '1px solid transparent',
        padding: SP.lg,
        display: 'flex', flexDirection: 'column', gap: SP.md,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: SP.sm }}>
        {/* THE FLOORS (FIXES 1, row i-36; the census's table, ruled by the chair at 12:59 UTC on 2026-12-19): 14 px, size only. */}
        <span style={{ fontFamily: sans, fontSize: FS['14'], fontWeight: 700, color: INK }}>
          Support
        </span>
        {/* ⭐ THE EXIT (owner order, ODQ §934.31). This was a ghost icon-only Button at
            `size="sm"` — a 24px box with no chrome, which the owner opened the panel and
            could not find. It is now the house close control: the word "Close" as its
            accessible name, the × text twin so it survives icons-off, and a ≥44×44 tap
            target on a phone. Escape and focus restoration arrive with it (the hook
            above) — a close button that worked while Escape did not would be half a
            door. */}
        <DialogClose onClose={handleClose} />
      </div>

      {!signedIn ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: SP.sm, fontFamily: sans, fontSize: FS['14'], color: INK, lineHeight: 1.5 }}>
          <a href={supportMailto()} style={{ color: 'inherit', textDecoration: 'underline' }}>{SUPPORT_EMAIL}</a>
          <span>
            <a
              href={viewToPath('signin')}
              style={{ color: 'inherit', textDecoration: 'underline' }}
              onClick={(e) => {
                if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                navigate('signin');
              }}
            >
              Sign in
            </a>
            {' to send a message here.'}
          </span>
        </div>
      ) : sent ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: SP.sm, padding: SP.md }}>
          <Check size={28} color={swatch.success} />
          <div style={{ fontSize: FS.sm, color: BODY, textAlign: 'center', lineHeight: 1.5 }}>
            Message sent.
          </div>
          <Button variant="secondary" size="sm" onClick={reset}>Send another</Button>
        </div>
      ) : (
        <>
          {error && (
            <div role="alert" style={{ padding: `${SP.sm}px ${SP.md}px ${SP.sm}px ${SP.md + 3}px`, fontSize: FS.sm, color: swatch.danger }}>{/* on the paper (CARDS 2): no ground, no side bar; its 3 px join the left padding */}
              {error}
            </div>
          )}

          <label htmlFor="sf-feedback-message" style={{ display: 'flex', flexDirection: 'column', gap: SP.xs, fontFamily: sans, fontSize: FS['14'], color: INK }}>
          <span>Message</span>
          <textarea
            id="sf-feedback-message"
            aria-label="Message"
            value={message}
            onChange={e => setMessage(e.target.value)}
            rows={4}
            style={{
              width: '100%', padding: `${SP.sm + 2}px ${SP.md}px`,
              border: `1px solid ${BORDER}`,
              fontSize: FS.sm, fontFamily: sans, outline: 'none',
              resize: 'vertical', boxSizing: 'border-box',
            }}
          />
          </label>

          {generationRef && (
            <div style={{ fontSize: FS['14'], color: swatch['#6B5340'], lineHeight: 1.5 }}>
              Sent with a reference to the settlement you are viewing.
            </div>
          )}

          {/* Auto-ID (W2-a-REVISED): a signed-in submission carries the account's
              unique id (auth.user.id → the support_messages.user_id column, already
              on the payload above), disclosed in the same microcopy voice. */}
          {signedIn && (
            <div style={{ fontSize: FS['14'], color: swatch['#6B5340'], lineHeight: 1.5 }}>
              Sent with your account’s ID and email address.
            </div>
          )}

          <Button variant="primary" size="md" fullWidth busy={sending} disabled={!canSubmit} onClick={handleSubmit}>
            {sending ? 'Sending…' : 'Send'}
          </Button>
        </>
      )}
    </div>
  );
}
