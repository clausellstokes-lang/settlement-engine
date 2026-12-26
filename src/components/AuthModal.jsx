/**
 * AuthModal.jsx — the overlay entry point into auth.
 *
 * Signed-out visitors only: App hard-gates the mount to `authTier === 'anon'`,
 * and signed-in account affordances live in the AccountMenu header chip + the
 * Account page (the legacy in-modal account card was unreachable dead code and
 * was removed in W5.1). A successful sign-in closes the modal (onAuthed =
 * onClose).
 *
 * The form body itself lives in components/auth/AuthPanel.jsx and is shared
 * byte-for-byte with the dedicated /signin · /register · /reset-password
 * pages; inside the dialog it draws the sheet's controls (components/auth/sheetControls.jsx) on the site
 * grammar, as those pages do.
 * This file is now just modal chrome.
 */
import { useEffect, useState } from 'react';
import { GOLD, STAYS, BORDER, CARD, serif_, SP, FS } from './theme.js';
import { t } from '../copy/index.js';
import Button from './primitives/Button.jsx';
import AuthPanel from './auth/AuthPanel.jsx';
import { SheetRefusal, SheetAlert } from './auth/sheetControls.jsx';
import { passwordSetNoticePending, clearPasswordSetNotice } from './auth/passwordSetNotice.js';
import { guardedNextRefusal, signInNext } from '../lib/signinAddress.js';
import { navigate, navigatePath } from '../hooks/useRoute.js';
import { withoutCardMark } from '../lib/cardMark.js';
import { routeLabelForView, SIGNIN_ADDRESS_MODE } from '../lib/routes.js';
import { useDialogFocusTrap } from './primitives/useDialogFocusTrap.js';
import { useStore } from '../store/index.js';
// The panel stands on the site grammar's sheet (SITE-PAGE SIGNIN 7): the grammar's rules and the sign-in family's own,
// both under `.sg`, arriving with this lazy chunk (never with the landing's first paint).
import '../styles/siteGrammar.css';
import '../styles/signinSheet.css';
// No paper of its own past its box (FIXES 5, unit (SG); the owner's word of about 18:16 UTC on 2026-12-19, "Also revert the
// sign in back to its boxes and regular buttons. That is the only place it's allowed to be geometric"): the dialog wears no
// `.paper-pop` mark, its hairline frame and its flat band as they were drawn before the new look.

// The band's heading follows the form the panel shows (SITE-PAGE SIGNIN 11, step 2; the chair's ruling): sign in keeps
// the copy's "Welcome back"; create account and forgot password take their route's own title, the words their pages
// printed as their heading ("Create your account", "Reset your password"). No new word.
const HEADING = Object.freeze({
  signin: () => t('auth.modalTitle'),
  signup: () => routeLabelForView('register'),
  reset: () => routeLabelForView('reset-password'),
});

// `isMobile` is still accepted from the callers; since step 1 the drawing is the same at every width.
// SITE-PAGE SIGNIN 11, step 2 (the measure's plan): the pop-up takes its state (`initialMode`), its success (`onAuthed`,
// `onClose` when none) and a notice (`notice`, a refusal: a guarded page sent the visitor), so an address can open it
// in place of a page. Every opener that passes none of them gets the pop-up as before.
// SITE-PAGE SIGNIN 12, step 3: `address` names the sign-in address that opened it ('signin', 'register',
// 'reset-password'; none from a button). Opened by an address it shows that address's form; a sign-in made in it goes to
// the address's safe `next`, or /create (read once, as it opens); closing it (Close, Escape, the dim ground) replaces the
// address with the landing's own, /home. At the sign-in address it also carries the two lines the /signin page printed
// above its form, while it shows sign in: the refusal of a guarded `next` and, once, New password's line that the
// password is set (passwordSetNotice.js, held in memory alone).
// SITE-PAGE SIGNIN 15, P7 G14 (the chair's ruling E-24 point 4): a button may ask the store's opener for a form (the
// Guide's "Create a free account" asks for create account); the pop-up reads it from the store, beside the open flag.
// An address's own form comes first; with nothing asked it opens in sign in, as before.
// NEW WORDS 13, row 892: `returned` is what a provider or an emailed sign-in link refused on its way back to the site
// ('expired', or 'refused'); its line stands above the sign-in form, as an error.
// SIGNIN 18 (G7, with the reader's precision): an address that changes under a showing pop-up (a page's guard, Back,
// Forward) counts as a showing, so the pop-up is drawn afresh for each address and reads its form and its return again.
// The shell renders this on every move of the address (its router hears each one), so reading the address here is live.
export default function AuthModal(props) {
  // the mark of the dark look comes and goes in the address bar and names no other address: what is typed here stands
  const at = typeof window === 'undefined' ? '' : withoutCardMark(window.location.pathname + window.location.search);
  return <AuthModalShowing key={at} {...props} />;
}

// THE SHEET'S OWN CLOSE IS A REGULAR BUTTON IN ITS BOX (FIXES 5, unit (SG), by the owner's word above): its word in the band's
// own gold so it reads on the dark band, a line of that gold round it, the shared button's ground under the pointer and its
// target floor; no underline (the export sheet's verb, LOOK SITE 3, F4, is left).
const SHEET_CLOSE = Object.freeze({ color: GOLD, border: `1px solid ${GOLD}` });

function AuthModalShowing({ onClose: close, initialMode: asked, onAuthed: authed, notice = null, address = null, returned = null }) {
  const addressMode = (address && SIGNIN_ADDRESS_MODE[address]) || null;
  const askedForm = useStore(s => s.authModalForm);
  const initialMode = addressMode || asked || askedForm || 'signin';
  const [next] = useState(signInNext);
  const onClose = addressMode ? () => { close?.(); navigate('home', { replace: true, scroll: false }); } : close;
  const onAuthed = authed || (addressMode ? () => navigatePath(next, { replace: true }) : onClose);
  const [mode, setMode] = useState(initialMode);
  const atSignIn = address === 'signin';
  const [passwordSet] = useState(() => atSignIn && passwordSetNoticePending());
  useEffect(() => { if (atSignIn) clearPasswordSetNotice(); }, [atSignIn]);
  const refusal = notice || (atSignIn && mode === 'signin' ? guardedNextRefusal() : null);
  // Real focus management (trap Tab, dismiss on Escape, restore focus) —
  // replaces the hand-rolled backdrop role=button/onKeyDown idiom, whose
  // Enter/Space-closes handler bubbled up from the form and silently dismissed
  // the modal mid-sign-in (hiding auth errors) and blocked space in passphrases.
  const dialogRef = useDialogFocusTrap(true, onClose);
  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- backdrop click-to-close; keyboard dismissal (Escape) is handled by useDialogFocusTrap.
    <div
      onClick={onClose}
      className="oc-m-warmdim"
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      {/* Propagation guard only: stops clicks/keys inside the card from bubbling to the backdrop's close handler — not real interactivity. */}
      {/* Escape passes (SITE-PAGE SIGNIN 9, by the owner's word, 2026-12-09): the trap hears it on `window` and closes
          the dialog, the focus back on its opener. Tab passes too (SITE-PAGE SIGNIN 12, the chair's ruling): the trap
          wraps it, last to first and Shift+Tab first to last, so the focus stays inside. Every other key stays in the
          card, as W-R2-TRUST set it. */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
      <div
        ref={dialogRef}
        tabIndex={-1}
        onClick={e => e.stopPropagation()}
        onKeyDown={e => { if (e.key !== 'Escape' && e.key !== 'Tab') e.stopPropagation(); }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        style={{
          // The auth plate on the warm-dim ground: hairline frame, square-cut,
          // no elevation shadow (depth is the dim room, not a z-axis lift).
          background: CARD,
          border: `1px solid ${BORDER}`,
          width: '90%', maxWidth: 420, overflow: 'hidden',
          // The tall forms can overrun a short window, a phone's or a desk's (SITE-PAGE SIGNIN 10, step 1: at 1440 x 600
          // the unbounded card hid its lowest controls). Bound the dialog to the visible height at every width and let
          // the body scroll within it; a card shorter than the bound draws at its natural height, as before.
          maxHeight: '90dvh', display: 'flex', flexDirection: 'column',
        }}
      >
        {/* Header */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: `${SP.lg}px ${SP.xl}px`,
          background: `linear-gradient(to right, ${STAYS.INK}, ${STAYS.INK_DEEP})`,
          color: GOLD,
        }}>
          <h2 id="auth-modal-title" style={{ margin: 0, fontSize: FS.xl + 1, fontFamily: serif_, fontWeight: 600 }}>
            {(HEADING[mode] || HEADING.signin)()}
          </h2>
          {/* The close prints its spoken name, in the band's own ink (LOOK SITE 2, the chair's ruling), in its box (FIXES 5). */}
          <Button variant="ghost" size="md" aria-label={t('common.close')} onClick={onClose} style={SHEET_CLOSE}>
            Close
          </Button>
        </div>

        <div style={{
          padding: `${SP.xxl}px ${SP.xl}px`,
          // This body owns the overflow so the header stays pinned while the form scrolls, at every width. flex:1 +
          // minHeight:0 lets it shrink inside the height-bounded flex-column dialog above.
          flex: 1, minHeight: 0, overflowY: 'auto', WebkitOverflowScrolling: 'touch',
        }}>
          {/* Shared with the dedicated auth pages, drawn as they draw it: the sheet's controls in a `.sg` wrapper of the
              dialog's own (signinSheet.css zeroes the page padding the root would carry). This body, the band above
              and the dialog's box are the dialog's frame and stay as they are. */}
          <div className="sg sg-signin-modal">
            {passwordSet && mode === 'signin' && <SheetAlert type="success">{t('auth.setNew.signInNotice')}</SheetAlert>}
            {returned && mode === 'signin' && (
              <SheetAlert type="error">{t(returned === 'expired' ? 'auth.error.returnExpired' : 'auth.error.oauthFailed')}</SheetAlert>
            )}
            <SheetRefusal refusal={refusal} />
            <AuthPanel initialMode={initialMode} onAuthed={onAuthed} onModeShown={setMode} sheet />
          </div>
        </div>
      </div>
    </div>
  );
}
