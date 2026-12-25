/**
 * BuyThisDossier.jsx — the PDF-export purchase CTA (single-dossier ladder,
 * migration 108). Wave 4f closes the 4e handoff: the anon buy click now opens the
 * LADDER POPUP (free account / Cartographer / one-time download) instead of
 * jumping straight to Stripe, records a retro-claim voucher so a later same-device
 * sign-up can silently attach the durable right, and threads a saveId so a
 * signed-in durable purchase binds to the right save.
 *
 * ACCESS MODEL. The decision routes through one inline table (resolveExportAccess)
 * built on the store's own gates — `canExport()` / `isElevated()` — rather than a
 * pricing import, so it honors OUR tier gates exactly:
 *   · export-capable tier (elevated, or a tier whose gate allows export) → render
 *     NOTHING (they already export freely).                     reason 'tier'
 *   · anonymous visitor → the ladder popup.                     reason 'anon'
 *   · signed-in, no export gate, SAVED but no durable right yet → the $2.99
 *     durable purchase, keyed to this save.                      reason 'unpurchased'
 *   · signed-in, no export gate, UNSAVED draft → "save it first".reason 'unsaved'
 * ⛔ CORRECTED 2026-09-01: TIER_GATE.free.export is FALSE (authSlice.js:49), so a free
 * account CANNOT export and 'unpurchased'/'unsaved' are the LIVE paid path, not
 * dormant-but-wired. Comment only — the entitlement bit itself is the owner's call.
 *
 * Failure modes (anon one-time path): a secure-token or stash-write failure stops
 * the checkout BEFORE redirect so a buyer can never pay for a dossier we cannot
 * recover. The retro-claim stash is best-effort — a failure there never blocks a
 * paid download; it only forgoes the later auto-upgrade.
 */

import { BUY_THIS_DOSSIER_ON } from '../config/buyThisDossier.js';
import { useEffect, useState, useId } from 'react';
import { Download, Save } from 'lucide-react';
import { useStore } from '../store/index.js';
import { createdAfter } from '../store/lineAfter.js';
import { startCheckout } from '../lib/stripe.js';
import { createDossierCheckoutToken, stashPendingDossier } from '../lib/pendingDossier.js';
import { stashDossierClaim } from '../lib/dossierClaimStash.js';
import { SINGLE_DOSSIER } from '../config/pricing.js';
import { isConfigured } from '../lib/supabase.js';
import { purchasesOpen } from '../lib/launchGate.js';
import { viewToPath, SIGNIN_ADDRESS_MODE } from '../lib/routes.js';
import { t } from '../copy/index.js';
import useIsMobile from '../hooks/useIsMobile.js';
import { sans, FS, RED, BODY, STAYS } from './theme.js';
import Button from './primitives/Button.jsx';
import AvailableAtLaunchPill from './primitives/AvailableAtLaunchPill.jsx';
import DossierLadderModal from './dossier/DossierLadderModal.jsx';
import ExportUnlockDialog from './dossier/ExportUnlockDialog.jsx';
import { paidReturnLine, usePaidReturn } from '../lib/paidReturn.js';
import CaptchaGate from './perimeter/CaptchaGate.jsx';
import { paymentCheckOn } from '../lib/humanCheck.js';
import { chromeFontSize, proseFontSize } from '../design/proseScale.js';

/**
 * Pure export-access decision — exported for direct unit testing without a React
 * tree. Built on OUR store gates: `canExportFreely` folds elevated + any
 * export-capable tier together (the store's `canExport()` result).
 *
 * @param {{ tier: string|undefined, canExportFreely: boolean, saveId: string|null|undefined, entitled: boolean }} input
 * @returns {{ allowed: boolean, reason: 'tier'|'entitled'|'anon'|'unpurchased'|'unsaved' }}
 */
export function resolveExportAccess({ tier, canExportFreely, saveId, entitled }) {
  if (canExportFreely) return { allowed: true, reason: 'tier' };
  if (tier === 'anon') return { allowed: false, reason: 'anon' };
  if (!saveId) return { allowed: false, reason: 'unsaved' };
  if (entitled) return { allowed: true, reason: 'entitled' };
  return { allowed: false, reason: 'unpurchased' };
}

/**
 * HIDDEN FOR RELEASE (CURES LOOK B 3, unit (64); config/buyThisDossier.js): while the switch is off the control draws
 * nothing at all, wherever it is mounted; on, it is the control below, unchanged.
 * @param {Parameters<typeof BuyThisDossierControl>[0]} props
 */
export default function BuyThisDossier(props) {
  if (!BUY_THIS_DOSSIER_ON) return null;
  return <BuyThisDossierControl {...props} />;
}

/**
 * @param {object} props
 * @param {object} props.settlement                    — the in-memory or saved settlement.
 * @param {string|null} [props.saveId]                 — the SAVED settlement id, or null for a draft.
 * @param {() => void} [props.onSignIn]                — open the auth flow (ladder "create account").
 * @param {() => void} [props.onSaveFirst]            — save the unsaved draft (the "save first" rung); falls back to the canonical save chokepoint when omitted.
 * @param {(view: string) => void} [props.onNavigate] — app navigation (ladder "Cartographer").
 * @param {string} [props.size]                        — Button size token.
 * @param {import('react').ElementType} [props.as]      : the control it draws with, its one prop of form (the house button by
 *   default; the dossier's bookmarks hand their own, organic/DraftActions.jsx): what it does, gates and says is the same with either.
 */
function BuyThisDossierControl({ settlement, saveId = null, onSignIn, onSaveFirst, onNavigate, size = 'sm', as: Control = Button, besideTheSave = false }) {
  const mobile = useIsMobile();
  const tier = useStore(s => s.auth?.tier);
  const canExportFreely = useStore(s => (typeof s.isElevated === 'function' && s.isElevated())
    || (typeof s.canExport === 'function' && s.canExport()));
  // When THIS component owns the fallback save (no caller-supplied saveId or
  // onSaveFirst), the returned id is held locally so the rung advances from
  // 'unsaved' → 'unpurchased' on the very next render even before the parent
  // re-threads activeSaveId (finding components-shell-commerce-2).
  const [localSaveId, setLocalSaveId] = useState(null);
  const effectiveSaveId = saveId ?? localSaveId;
  // `undefined` = never fetched. Guard the map so a partial store reads undefined.
  const cached = useStore(s => (effectiveSaveId ? s.dossierEntitlements?.[effectiveSaveId] : undefined));
  const paid = usePaidReturn(effectiveSaveId); // paid already, the right on its way (MEND 1 (O))
  const canSave = useStore(s => (typeof s.canSave === 'function' ? s.canSave() : false));
  const refreshDossierEntitlement = useStore(s => s.refreshDossierEntitlement);
  const setActiveSaveId = useStore(s => s.setActiveSaveId);
  // The ladder's "Create a free account" asks the pop-up for create account (E-32 point 3).
  const setAuthModalOpen = useStore(s => s.setAuthModalOpen);

  const [busy, setBusy]   = useState(false);
  const [error, setError] = useState(null);
  const [ladderOpen, setLadderOpen] = useState(false);
  // The durable-buy pitch is a popup now (owner order 2026-07-22) — the button
  // opens ExportUnlockDialog instead of dropping a static explainer caption.
  const [unlockOpen, setUnlockOpen] = useState(false);
  // The check's token (lib/humanCheck.js), ADDITIVE onto the create-checkout body.
  // This page asks for none (paymentCheckOn), so it stays null and the body carries none.
  const [captchaToken, setCaptchaToken] = useState(null);
  // Order W2-b — the anon reassurance caption rides a hover/focus tooltip pill
  // rather than a permanent line. captionHover drives its visibility; noteId wires
  // the button's aria-describedby to the (always-in-DOM) pill text.
  const [captionHover, setCaptionHover] = useState(false);
  const noteId = useId();
  // Pre-launch lockout (lib/launchGate.js): both buy buttons render disabled and
  // wear the Available at launch pill until purchases open. The save-first rung is
  // a save, not a purchase, and stays live. On a phone the pill wraps below the
  // label: this control sits in a min-content grid, so an inline pill would push
  // the button past the screen edge.
  const purchasesAreOpen = purchasesOpen();
  const isMobile = useIsMobile();
  const lockedButtonStyle = !purchasesAreOpen && isMobile ? { flexWrap: 'wrap' } : null;

  const access = resolveExportAccess({ tier, canExportFreely, saveId: effectiveSaveId, entitled: cached === true });

  // Only the signed-in unpurchased path needs a durable-right lookup; fetch once
  // when the save id is known and nothing is cached yet.
  useEffect(() => {
    if (access.reason === 'unpurchased' && cached === undefined && effectiveSaveId
        && typeof refreshDossierEntitlement === 'function') {
      refreshDossierEntitlement(effectiveSaveId);
    }
  }, [access.reason, cached, effectiveSaveId, refreshDossierEntitlement]);

  if (!settlement) return null;
  if (access.allowed) return null;    // export-capable tier or a durable right already held.

  // Ladder nav — prefer the injected callbacks; fall back to a real route change so
  // the upsell rungs are never dead buttons when a caller omits nav.
  const goPricing = () => (typeof onNavigate === 'function' ? onNavigate('pricing') : window.location.assign(viewToPath('pricing')));
  const goSignIn  = () => (typeof onSignIn === 'function'
    ? (onSignIn(), setAuthModalOpen?.(true, SIGNIN_ADDRESS_MODE.register))
    : window.location.assign(viewToPath('register')));

  // ── The anonymous one-time checkout ─────────────────────────────────────────
  // Stashes the settlement so it survives the Stripe round-trip, AND records a
  // versioned claim voucher so a later same-device sign-up + save of THIS
  // settlement can silently attach the durable right (the retro auto-upgrade).
  async function runOneTimeCheckout() {
    setBusy(true); setError(null);
    try {
      const checkoutToken = createDossierCheckoutToken();
      if (!stashPendingDossier(settlement, checkoutToken)) {
        throw new Error('This browser could not keep the dossier for the checkout. Allow this site to store data, then try again.');
      }
      // Best-effort retro-claim voucher — a failure must not block a paid download.
      try { stashDossierClaim({ settlement, checkoutToken }); } catch { /* non-fatal */ }
      await startCheckout('single_dossier', { checkoutToken, settlement, captchaToken: captchaToken || undefined });
      // startCheckout redirects on success; we only reach here on failure.
    } catch (e) {
      setError(e.message || t('dossierExport.buySaved.error'));
      setBusy(false);
      setLadderOpen(false);
    }
  }

  // ── The "save it first" action (signed-in, unsaved draft) ───────────────────
  // The honest CTA is "save this settlement" — so it MUST trigger the save flow,
  // never the sign-in route (which, for an already-signed-in user, bounces to
  // /create and the save never happens: finding components-commerce-5). Prefer a
  // caller-supplied save handler; otherwise persist through the same chokepoint
  // SaveToLibraryButton uses (savesService.save + the F34 save moments), so the
  // rung saves even when a caller doesn't wire onSaveFirst.
  async function runSaveFirst() {
    if (typeof onSaveFirst === 'function') { onSaveFirst(); return; }
    if (busy) return; // re-entrancy guard: a second click must not re-insert a row
    setBusy(true); setError(null);
    try {
      const { saves: savesService } = await import('../lib/saves.js');
      // V2 DEFAULT-MINT (create chokepoint 3/3): the save-first rung persists a NEW settlement —
      // mint layout v2 onto its fresh blob (non-clobbering; an existing mapEdits container is
      // preserved verbatim). Lazy import keeps first-paint byte-identical.
      const { newSettlementMapEdits } = await import('../domain/townMap/mapEdits.js');
      const minted = settlement.mapEdits ? settlement : { ...settlement, mapEdits: newSettlementMapEdits() };
      const config = minted._config || null;
      const newSaveId = await savesService.save({
        name: minted.name || 'Untitled settlement',
        tier: minted.tier || 'unknown',
        settlement: minted,
        config,
      });
      // Stamp the active save id AND hold it locally so the rung advances to
      // 'unpurchased' immediately — the save-first button is gone on re-render, so
      // there is no button left to double-insert with.
      if (typeof setActiveSaveId === 'function') setActiveSaveId(newSaveId);
      createdAfter(useStore.getState, newSaveId, 'forged', minted);
      // (31): the Library's own read, so the saved row reaches the store without leaving the page (store/freshSaveListRead.js).
      import('../store/freshSaveListRead.js').then(({ readListAfterFreshSave }) => readListAfterFreshSave(newSaveId)).catch(() => {});
      setLocalSaveId(newSaveId);
      import('../store/saveMoments.js')
        .then(({ recordSaveMomentForActiveSave }) =>
          recordSaveMomentForActiveSave({ saveId: newSaveId, settlement, store: useStore }))
        .catch(() => { /* never block the save */ });
    } catch (e) {
      // The program's own words go to the log (second pass, sheet 8, row 829).
      console.error('[BuyThisDossier] save-first failed:', e);
      setError(t('dossierExport.saveFirst.error'));
    } finally {
      setBusy(false);
    }
  }

  // ── The signed-in durable purchase now lives in ExportUnlockDialog (owner
  // order 2026-07-22): the durable single-dossier checkout runs from the popup's
  // confirm through the same startCheckout('single_dossier', { saveId }) seam, so
  // this component no longer holds a runSavedCheckout of its own. (Wave-D captcha
  // is inert today; when it activates, thread its token into ExportUnlockDialog —
  // the anon one-time path below still carries the CaptchaGate.)

  // ── State: ANON → the ladder popup ──────────────────────────────────────────
  if (access.reason === 'anon') {
    return (
      <div style={wrapStyle}>
        {/* The Buy button + its hover pill. The reassurance caption (order W2-b,
            owner-dictated) rides a hover/focus tooltip instead of a permanent line.
            It stays in the DOM and is wired through the button's aria-describedby via
            an OPACITY toggle (never display/visibility) — so it never leaves the a11y
            tree and screen readers announce it even while the pill is visually hidden.
            (The manager flagged mobile-invisibility to the owner separately; the
            string's aria-describedby home keeps it reachable regardless.) */}
        <div style={{ position: 'relative', display: 'inline-flex' }}>
          <Control
            type="button"
            variant="primary"
            size={size}
            icon={<Download size={12} />}
            disabled={!purchasesAreOpen || !isConfigured}
            aria-describedby={noteId}
            onClick={() => { setError(null); setLadderOpen(true); }}
            onMouseEnter={() => setCaptionHover(true)}
            onMouseLeave={() => setCaptionHover(false)}
            onFocus={() => setCaptionHover(true)}
            onBlur={() => setCaptionHover(false)}
            style={{ minHeight: 44, ...lockedButtonStyle }}
            {...(Control === Button
              ? { title: isConfigured
                ? `Buy this dossier as a PDF for ${SINGLE_DOSSIER.priceLabel}. No account required.`
                : 'Payments are not configured in this environment.' }
              // AS A LINE (the chair's ruling of 2026-12-21): the price is the line's quiet word; no sentence, no mark.
              : { state: isConfigured ? SINGLE_DOSSIER.priceLabel : undefined })}
          >
            {/* The owner (2026-11-09): no price on the button; the pill alone says
                "Available at launch". The price stays in the title and on the ladder's
                one-time rung, both seen before checkout. */}
            Buy this dossier
            {!purchasesAreOpen && <AvailableAtLaunchPill style={{ marginLeft: 6 }} />}
          </Control>
          <span id={noteId} role="tooltip" style={{ ...pillStyle(mobile), opacity: captionHover ? 1 : 0 }}>
            One-time, no account needed.
          </span>
        </div>
        {/* The check's place, empty on this page (paymentCheckOn). */}
        {paymentCheckOn() && <CaptchaGate action="dossier" onToken={setCaptchaToken} />}
        {error && <span style={errStyle(mobile)}>{error}</span>}
        {ladderOpen && (
          <DossierLadderModal
            busy={busy}
            onClose={() => { if (!busy) setLadderOpen(false); }}
            onCreateAccount={() => { setLadderOpen(false); goSignIn(); }}
            onCartographer={() => { setLadderOpen(false); goPricing(); }}
            onOneTime={runOneTimeCheckout}
          />
        )}
      </div>
    );
  }

  // ── State: signed-in, no export gate, UNSAVED draft → save-first CTA ─────────
  if (access.reason === 'unsaved') {
    // BESIDE THE SAVE (a prop of form: the box's actions on a made draft draw the save first, organic/DraftActions.jsx; the
    // chair's T-39 point 5 (b)): where a save is possible this line is not drawn, since the save beside it is the same act. At
    // the save limit the line and its warning stand. Everywhere else the line is drawn as below.
    if (besideTheSave && canSave) return null;
    // IN THE BOX AT THE SAVE LIMIT (the chair's ruling of 20:17 UTC on 2026-12-15, DRAFT ACTIONS 7): a line that is a sentence is not a
    // line. The line is "Export" in the unavailable look with the state word "Save first"; the save-limit sentence stands whole, word
    // for word, printed under the line in its quiet ink (the chair's ruling of 2026-12-21: no "?", no hover; it is the only place
    // the reason and the way out are said). Its press is the same (`runSaveFirst`). Every other host draws the control below.
    if (besideTheSave) {
      return (
        <div style={wrapStyle}>
          <Control type="button" busy={busy} onClick={runSaveFirst} unavailable state="Save first" reason={t('dossierExport.saveFirst.atCap')}>
            Export
          </Control>
          {error && <span style={errStyle(mobile)}>{error}</span>}
        </div>
      );
    }
    // Owner order (2026-07-22, order-6 extension): the save-first EXPORT-pitch
    // explainer no longer renders as a static caption. The button label already
    // states the action ("Save this settlement to unlock its exports"), so the
    // save-first path needs no static pitch (JUDGMENT: plain removal, not a dialog
    // variant — the click's behavior is self-evident from its label). The at-cap
    // WARNING (why saving is blocked) is not an export pitch and stays, surfaced
    // only when the account is at its save limit.
    return (
      <div style={wrapStyle}>
        <Control
          type="button"
          variant="secondary"
          size={size}
          icon={<Save size={12} />}
          busy={busy}
          onClick={runSaveFirst}
          style={{ minHeight: 44 }}
          title={canSave ? undefined : t('dossierExport.saveFirst.atCap')}
        >
          {t('dossierExport.saveFirst.cta')}
        </Control>
        {!canSave && <span style={captionStyle(mobile)}>{t('dossierExport.saveFirst.atCap')}</span>}
        {error && <span style={errStyle(mobile)}>{error}</span>}
      </div>
    );
  }

  // ── State: signed-in, no export gate, SAVED, not entitled → durable $2.99 ────
  // (access.reason === 'unpurchased'). Owner order (2026-07-22): the explainer no
  // longer sits as a static caption — the button opens the ExportUnlockDialog
  // popup, whose title carries the price ("Unlock this settlement’s dossier PDF · $2.99") + explainer
  // and runs the durable checkout on confirm. Entitled owners never reach here
  // (access.allowed short-circuits to null above), so the export runs directly.
  // The offer waits for a good reading (row 1036); a payment on its way keeps its own words.
  if (!paid && cached == null) return cached === null ? <span role="alert" style={errStyle(mobile)}>{t('dossierExport.buySaved.unread')}</span> : null;
  return (
    <div style={wrapStyle}>
      <Control
        type="button"
        variant="secondary"
        size={size}
        icon={<Download size={12} />}
        disabled={!purchasesAreOpen || !isConfigured}
        onClick={() => { setError(null); setUnlockOpen(true); }}
        style={{ minHeight: 44, ...lockedButtonStyle }}
      >
        {paid ? paidReturnLine(paid) : t('dossierExport.buySaved.cta')}
        {!purchasesAreOpen && <AvailableAtLaunchPill style={{ marginLeft: 6 }} />}
      </Control>
      {error && <span style={errStyle(mobile)}>{error}</span>}
      <ExportUnlockDialog open={unlockOpen} saveId={effectiveSaveId} onClose={() => setUnlockOpen(false)} />
    </div>
  );
}

// inline-GRID with a single min-content column pins this control to the button's
// intrinsic width; the caption wraps within that width rather than shoving the
// neighbouring Save / Edit / Share buttons off-centre.
const wrapStyle = {
  display: 'inline-grid', gridTemplateColumns: 'min-content', justifyItems: 'center',
  gap: 6, fontFamily: sans,
};
const errStyle = (mobile) => ({ fontSize: chromeFontSize(FS.xs, mobile), color: RED, textAlign: 'center' });
// BODY (ink-600) is the WCAG-passing helper-text color; MUTED fails 4.5:1 and
// must not carry the price/rationale a purchaser needs.
const captionStyle = (mobile) => ({ fontSize: proseFontSize(FS.xs, mobile), color: BODY, textAlign: 'center', lineHeight: 1.4 });
// Order W2-b — the anon reassurance as a hover/focus tooltip. Absolutely positioned
// above the button so it never shifts layout; toggled by OPACITY only (stays in the
// DOM + a11y tree so aria-describedby keeps announcing it). A flat dark ink plate /
// parchment text (the deep-craft rule-framed idiom — no rounded corner, no z-axis
// shadow); pointer-events off so it never eats a click.
const pillStyle = (mobile) => ({
  position: 'absolute', bottom: 'calc(100% + 6px)', left: '50%', transform: 'translateX(-50%)',
  whiteSpace: 'nowrap', padding: '4px 10px',
  // Its one consumer is an inline <span> carrying role="tooltip" — which a source
  // scanner cannot see from a detached factory, so it reads the box as a block card.
  // phone-floor: an inline tooltip chip, not a card; it keeps the chrome floor.
  background: STAYS.INK, color: STAYS.PARCH, fontSize: chromeFontSize(FS.xs, mobile), fontFamily: sans, lineHeight: 1.4,
  pointerEvents: 'none', transition: 'opacity 0.15s ease', zIndex: 5,
});
