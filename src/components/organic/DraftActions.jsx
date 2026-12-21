import { Children, Suspense, lazy, useCallback, useEffect, useRef } from 'react';
import AvailableAtLaunchPill from '../primitives/AvailableAtLaunchPill.jsx';
import { ActionLine, textOf } from './ActionLine.jsx';
import { SaveToLibraryButton } from '../generate/SaveToLibraryButton.jsx';
import BuyThisDossier from '../BuyThisDossier.jsx';
import { BUY_THIS_DOSSIER_ON } from '../../config/buyThisDossier.js';
import ExportDraftButton from '../generate/ExportDraftButton.jsx';
import { ForgeAgain, NewDraft } from '../generate/WizardOutputToolbar.jsx';
import { hostDraftActions } from '../generate/draftActionsLead.js';
import { useStore } from '../../store/index.js';
import { isSaveActive } from '../../lib/saveAccess.js';
import { anonAtCap } from '../../lib/anonGenCounter.js';
import { navigate } from '../../hooks/useRoute.js';
import { SHARE_ON_ARRIVAL } from '../settlementDetail/shareOnArrival.js';
import './draftActions.css';

// The drawer stays off the dossier's synchronous path, as it stayed off the bar's.
const SimulationDrawer = lazy(() => import('../dossier/SimulationDrawer.jsx'));

/**
 * organic/DraftActions.jsx: A MADE DRAFT'S ACTIONS IN THE DOSSIER'S BOOKMARKS (DRAFT ACTIONS 1; the twentieth chair's T-35 point
 * 2 (c), the owner's word of 2026-12-15: "remove the save to draft and the export button (because we can add those to hte
 * action options"). The row of three controls that stood under a made draft's card on Create (GenerateWizard.jsx) is gone; the
 * same three components stand here, among the box's actions (organic/DossierRail.jsx mounts this part once: in the box where the
 * box stands, else in the docked row's "Actions"):
 *   1. THE SAVE (generate/SaveToLibraryButton.jsx), first: since S3 a line like every other (X-4 point 2 (c)), no button.
 *   2. THE ONE-TIME PURCHASE (BuyThisDossier.jsx), a plain line by the kit's verb.
 *      Beside the save it draws no "save it first" line where a save is possible (T-39 point 5 (b)).
 *   3. THE EXPORT (generate/ExportDraftButton.jsx), a plain line by the kit's verb.
 *   4. THE DARK BAR'S THREE VERBS (the chair's T-37 point 2 (b), START-DRAFT-ACTIONS-2 unit 2), after the export in the bar's order:
 *      "How it was made" (dossier/SimulationDrawer.jsx), "Forge again" and "New Draft" (generate/WizardOutputToolbar.jsx's
 *      `ForgeAgain` and `NewDraft`), each a plain line; the mark that stood before "Forge again" left with the bar's box.
 *   5. "CHANGE SETTINGS" (DRAFT ACTIONS 8, S4 (i); the chair's ruling (A) of 20:46 UTC on 2026-12-15), after "Forge again" and before
 *      "Start over": Create's own way back to the form (`handleBack`, its confirm and its exit unchanged), handed ONLY where a form
 *      stands to go back to (a mode is set); a draft the landing's instant forge made has none, and "Start over" is its way back.
 *   6. "SHARE" (DRAFT ACTIONS 8, S4; the chair's seating order (f)), after the save's line, ONLY ON A JUST-SAVED DRAFT a signed-in
 *      maker can share now (its own copy of the condition: signed in; an active save id; its listed row, if the list holds one,
 *      active): its press opens the saved page with its share panel open (settlementDetail/shareOnArrival.js: one press of the
 *      page's own control, read once). Nothing of the share itself moves.
 * EACH BY ITS OWN COMPONENT'S OWN LOGIC AND CONDITIONS: who sees which, the launch gate, the door to an account, the busy and
 * saved states, every word each says. Only the control each draws with is handed in (its `as`): one line each
 * (organic/ActionLine.jsx, S3), a launch mark drawn as the line's state "At launch". A control that shows nothing leaves no line.
 *
 * THE LEAD (generate/draftActionsLead.js): while this part stands it hosts the card of next steps' way to an action: the box (or
 * the row's menu) is opened, and the keyboard's focus is put on that control, which brings it into view.
 */

/** "CHANGE SETTINGS": its words and its explanation, as ordered (the chair's order of 16:53 UTC on 2026-12-15, ruling (A) of 20:46). */
export const CHANGE_SETTINGS = 'Change settings';
export const CHANGE_SETTINGS_HINT = 'Back to the form, your settings kept. The current draft is discarded.';
/** "SHARE": its words and its explanation, the saved page's own (organic/editModeVerbs.jsx). */
export const SHARE = 'Share';
export const SHARE_HINT = 'List it in the Gallery, or make a link for your players.';
/** A SIGNED-OUT VISITOR AFTER THE DAY'S FORGE (CURES LOOK 3, unit (27) a4; the owner's word of 2026-12-16, one forge a day without an
 *  account): "Forge again" becomes this line, which opens the house's sign-in pop-up, its note the reason. */
export const SIGN_IN_TO_FORGE = 'Sign in to forge again';
export const SIGN_IN_TO_FORGE_HINT = 'One forge a day without an account.';

const isLaunchPill = (child) => !!child && typeof child === 'object' && 'type' in child && child.type === AvailableAtLaunchPill;

/**
 * THE LINE FOR A CONTROL'S OWN BUTTON (S3; organic/ActionLine.jsx): the props the control hands its house button, drawn as one
 * line. A launch mark (the pill a locked control carries, or the launch teaser's `launch`) is the line's state "At launch". THE
 * CONTROL'S HOVER TITLE MOVES WHOLE INTO THE HELP MARK (its explanation, the same words), except where it only repeats the words.
 * A control that hands `quiet` draws an inert state, not an act.
 * @param {any} props
 */
export function BoxVerb({ children, variant, size: _size, icon: _icon, trailingIcon: _trailing, fullWidth: _full, style: _style,
  className: _className, launch = false, title, quiet = false, ...rest }) {
  const parts = Children.toArray(children);
  const locked = launch || variant === 'launch' || parts.some(isLaunchPill);
  const words = parts.filter((p) => !isLaunchPill(p));
  const hint = title && title !== textOf(words) ? title : null;
  return <ActionLine {...rest} words={words} hint={hint} launch={locked} quiet={quiet} />;
}

/** THE SAVE IN THE BOX (the owner's words of 2026-12-15, X-4 point 2 (c)): a line like every other, first; no button of its own. */
export const BoxSave = BoxVerb;

/**
 * @param {{ draft: { settlement: object, canSave: boolean, isMobile?: boolean, saveId?: string|null, onSignIn?: () => void,
 *   onNavigate?: (view: string) => void, handleGenerate?: () => unknown, generating?: boolean, handleNewSettlement?: () => void,
 *   handleBack?: () => void },
 *   reveal: () => void }} props
 *   draft: what Create handed its row; reveal: opens the box or the row's menu that holds this part.
 */
export default function DraftActions({ draft, reveal }) {
  const listRef = useRef(/** @type {HTMLUListElement | null} */ (null));
  const lead = useCallback((/** @type {string} */ id) => {
    const control = /** @type {HTMLElement | null} */ (listRef.current?.querySelector(`[data-draft-action="${id}"] button`) ?? null);
    if (!control) return false;
    // AT THE PAGE'S END the box fades and can be neither seen nor reached (the rail's sheet): the lead holds it while it lands.
    const frame = /** @type {HTMLElement | null} */ (control.closest('.lk-dr-frame'));
    frame?.setAttribute('data-draft-lead', '');
    reveal();
    const land = (tries) => {
      control.focus();
      if (document.activeElement !== control && tries > 0) { requestAnimationFrame(() => land(tries - 1)); return; }
      // The box's own hold is the keyboard's alone (the rail's sheet), and this focus was put by a press: so the lead holds the
      // box while the focus it put stays within it, and lets go when the focus leaves.
      const box = control.closest('.lk-dr');
      if (document.activeElement !== control || !box) { frame?.removeAttribute('data-draft-lead'); return; }
      const leave = (/** @type {FocusEvent} */ e) => {
        if (e.relatedTarget instanceof Node && box.contains(e.relatedTarget)) return;
        box.removeEventListener('focusout', leave);
        frame?.removeAttribute('data-draft-lead');
      };
      box.addEventListener('focusout', leave);
    };
    requestAnimationFrame(() => land(3));
    return true;
  }, [reveal]);
  useEffect(() => hostDraftActions(lead), [lead]);

  // THE SHARE'S CONDITION (the chair's ruling of 22:17 UTC on 2026-12-15), this part's own copy: (a) signed in; (b) an active save
  // id; (c) the store's row of that id, IF THE LIST HOLDS ONE, active. A row the list does not hold (the box's save writes the id
  // alone) does not keep the line away; a listed row that is not active does.
  const shareId = useStore((s) => {
    const tier = s.auth?.tier;
    if (!tier || tier === 'anon' || s.activeSaveId == null) return null;
    const row = Array.isArray(s.savedSettlements) ? s.savedSettlements.find((e) => String(e?.id) === String(s.activeSaveId)) : null;
    return !row || isSaveActive(row) ? String(s.activeSaveId) : null;
  });
  const { settlement, canSave, isMobile, saveId = null, onSignIn, onNavigate, handleGenerate, generating = false, handleNewSettlement, handleBack } = draft;
  // The day's forge is spent (read at each render: a forge's own end re-renders this part, its `generating` turning back).
  const anon = useStore((s) => s.auth?.tier === 'anon');
  const daySpent = anon && !generating && anonAtCap();
  return (
    <ul className="lk-dr__verbs lk-dr__verbs--draft" ref={listRef}>
      <li className="lk-dr__act lk-dr__act--draft lk-dr__act--save" data-draft-action="save">
        <SaveToLibraryButton settlement={settlement} canSave={canSave} isMobile={isMobile} onSignIn={onSignIn} as={BoxSave} />
      </li>
      {/* EDIT MODE'S LINE, SIGNED OUT (EDIT KIT 1, unit K1; the design's point (1)): "Edit" opens the sign-in pop-up as the save
          does; signed in, a town not yet saved has no Edit line (Edit mode keeps its words on the saved row). */}
      {anon && (
        <li className="lk-dr__act lk-dr__act--draft" data-draft-action="edit">
          <ActionLine words="Edit" onClick={() => onSignIn?.()} />
        </li>
      )}
      {shareId && (
        <li className="lk-dr__act lk-dr__act--draft" data-draft-action="share">
          <ActionLine words={SHARE} hint={SHARE_HINT} onClick={() => navigate('settlements', { params: { id: shareId }, search: SHARE_ON_ARRIVAL })} />
        </li>
      )}
      {/* HIDDEN FOR RELEASE (CURES LOOK B 3, unit (64); config/buyThisDossier.js): off, no line is left for it. */}
      {BUY_THIS_DOSSIER_ON && (
        <li className="lk-dr__act lk-dr__act--draft" data-draft-action="buy">
          <BuyThisDossier settlement={settlement} saveId={saveId} onSignIn={onSignIn} onNavigate={onNavigate} size="lg" as={BoxVerb} besideTheSave />
        </li>
      )}
      <li className="lk-dr__act lk-dr__act--draft" data-draft-action="export">
        <ExportDraftButton as={BoxVerb} />
      </li>
      <li className="lk-dr__act lk-dr__act--draft" data-draft-action="made">
        <Suspense fallback={null}><SimulationDrawer variant="toolbar" as={BoxVerb} /></Suspense>
      </li>
      <li className="lk-dr__act lk-dr__act--draft" data-draft-action="forge">
        {daySpent
          ? <ActionLine words={SIGN_IN_TO_FORGE} hint={SIGN_IN_TO_FORGE_HINT} onClick={() => onSignIn?.()} />
          : <ForgeAgain handleGenerate={handleGenerate} generating={generating} as={BoxVerb} />}
      </li>
      {handleBack && (
        <li className="lk-dr__act lk-dr__act--draft" data-draft-action="settings">
          <ActionLine words={CHANGE_SETTINGS} hint={CHANGE_SETTINGS_HINT} onClick={() => handleBack()} />
        </li>
      )}
      <li className="lk-dr__act lk-dr__act--draft" data-draft-action="new">
        <NewDraft handleNewSettlement={handleNewSettlement} as={BoxVerb} />
      </li>
    </ul>
  );
}
