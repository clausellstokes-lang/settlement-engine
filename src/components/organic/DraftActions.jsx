import { Children, Suspense, lazy, useCallback, useEffect, useId, useRef } from 'react';
import Button from '../primitives/Button.jsx';
import AvailableAtLaunchPill, { AVAILABLE_AT_LAUNCH } from '../primitives/AvailableAtLaunchPill.jsx';
import { SaveToLibraryButton } from '../generate/SaveToLibraryButton.jsx';
import BuyThisDossier from '../BuyThisDossier.jsx';
import ExportDraftButton from '../generate/ExportDraftButton.jsx';
import { ForgeAgain, NewDraft } from '../generate/WizardOutputToolbar.jsx';
import { hostDraftActions } from '../generate/draftActionsLead.js';
import './draftActions.css';

// The drawer stays off the dossier's synchronous path, as it stayed off the bar's.
const SimulationDrawer = lazy(() => import('../dossier/SimulationDrawer.jsx'));

/**
 * organic/DraftActions.jsx: A MADE DRAFT'S ACTIONS IN THE DOSSIER'S BOOKMARKS (DRAFT ACTIONS 1; the twentieth chair's T-35 point
 * 2 (c), the owner's word of 2026-12-15: "remove the save to draft and the export button (because we can add those to hte
 * action options"). The row of three controls that stood under a made draft's card on Create (GenerateWizard.jsx) is gone; the
 * same three components stand here, among the box's actions (organic/DossierRail.jsx mounts this part once: in the box where the
 * box stands, else in the docked row's "Actions"):
 *   1. THE SAVE (generate/SaveToLibraryButton.jsx), first, and the one filled control of the box: a button, the look's primary.
 *   2. THE ONE-TIME PURCHASE (BuyThisDossier.jsx), a plain line by the kit's verb.
 *      Beside the save it draws no "save it first" line where a save is possible (T-39 point 5 (b)).
 *   3. THE EXPORT (generate/ExportDraftButton.jsx), a plain line by the kit's verb.
 *   4. THE DARK BAR'S THREE VERBS (the chair's T-37 point 2 (b), START-DRAFT-ACTIONS-2 unit 2), after the export in the bar's order:
 *      "How it was made" (dossier/SimulationDrawer.jsx), "Forge again" and "New Draft" (generate/WizardOutputToolbar.jsx's
 *      `ForgeAgain` and `NewDraft`), each a plain line; the mark that stood before "Forge again" left with the bar's box.
 * EACH BY ITS OWN COMPONENT'S OWN LOGIC AND CONDITIONS: who sees which, the launch gate, the door to an account, the busy and
 * saved states, every word each says. Only the control each draws with is handed in (its `as`): the save's button in the look's
 * primary; the kit's verb for the other two, whose launch mark is drawn as the kit's note after it. A control that shows nothing
 * leaves no line.
 *
 * THE LEAD (generate/draftActionsLead.js): while this part stands it hosts the card of next steps' way to an action: the box (or
 * the row's menu) is opened, and the keyboard's focus is put on that control, which brings it into view.
 */

/** The kit's verb drawing (organic/Devices.jsx, `AS_DRAWN`): the house button's own inline look taken away, the kit's classes draw. */
const AS_DRAWN = Object.freeze({ display: undefined, alignItems: undefined, justifyContent: undefined, gap: undefined,
  minHeight: undefined, padding: undefined, border: undefined, borderRadius: undefined, '--sf-btn-bg': undefined,
  color: undefined, fontFamily: undefined, fontSize: undefined, fontWeight: undefined, cursor: undefined, opacity: undefined,
  boxShadow: undefined, transition: undefined, whiteSpace: undefined });
const cx = (...a) => a.filter(Boolean).join(' ');
const isLaunchPill = (child) => !!child && typeof child === 'object' && 'type' in child && child.type === AvailableAtLaunchPill;

/**
 * THE KIT'S VERB FOR A CONTROL'S OWN BUTTON: the props the control hands its house button, drawn as one plain line. The launch
 * mark (the pill a locked control carries, or the launch teaser's `launch`) is drawn after the words as the kit's note.
 * @param {any} props
 */
export function BoxVerb({ children, variant, size: _size, icon: _icon, trailingIcon: _trailing, fullWidth: _full, style: _style,
  className = '', launch = false, 'aria-describedby': described, ...rest }) {
  const noteId = `${useId().replace(/[^A-Za-z0-9_-]/g, '')}-note`;
  const parts = Children.toArray(children);
  const locked = launch || variant === 'launch' || parts.some(isLaunchPill);
  const words = parts.filter((p) => !isLaunchPill(p));
  const by = [described, locked ? noteId : null].filter(Boolean).join(' ') || undefined;
  const button = (
    <Button {...rest} className={cx('lk-verb', 'lk-verb--act', locked && 'lk-verb--launch', className)} style={AS_DRAWN}
      aria-describedby={by}><span className="lk-verb__text">{words}</span></Button>
  );
  if (!locked) return button;
  return <span className="lk-verbline">{button}<span id={noteId} className="lk-verb__note">{AVAILABLE_AT_LAUNCH}</span></span>;
}

/**
 * THE SAVE'S BUTTON IN THE BOX: a button's form, the look's primary, its words wrapping inside the box rather than past it.
 * @param {any} props
 */
export function BoxSave({ variant: _variant, style, ...rest }) {
  return <Button {...rest} variant="primary" fullWidth style={{ ...style, whiteSpace: 'normal' }} />;
}

/**
 * @param {{ draft: { settlement: object, canSave: boolean, isMobile?: boolean, saveId?: string|null, onSignIn?: () => void,
 *   onNavigate?: (view: string) => void, handleGenerate?: () => unknown, generating?: boolean, handleNewSettlement?: () => void },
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

  const { settlement, canSave, isMobile, saveId = null, onSignIn, onNavigate, handleGenerate, generating = false, handleNewSettlement } = draft;
  return (
    <ul className="lk-dr__verbs lk-dr__verbs--draft" ref={listRef}>
      <li className="lk-dr__act lk-dr__act--draft lk-dr__act--save" data-draft-action="save">
        <SaveToLibraryButton settlement={settlement} canSave={canSave} isMobile={isMobile} onSignIn={onSignIn} as={BoxSave} />
      </li>
      <li className="lk-dr__act lk-dr__act--draft" data-draft-action="buy">
        <BuyThisDossier settlement={settlement} saveId={saveId} onSignIn={onSignIn} onNavigate={onNavigate} size="lg" as={BoxVerb} besideTheSave />
      </li>
      <li className="lk-dr__act lk-dr__act--draft" data-draft-action="export">
        <ExportDraftButton as={BoxVerb} />
      </li>
      <li className="lk-dr__act lk-dr__act--draft" data-draft-action="made">
        <Suspense fallback={null}><SimulationDrawer variant="toolbar" as={BoxVerb} /></Suspense>
      </li>
      <li className="lk-dr__act lk-dr__act--draft" data-draft-action="forge">
        <ForgeAgain handleGenerate={handleGenerate} generating={generating} as={BoxVerb} />
      </li>
      <li className="lk-dr__act lk-dr__act--draft" data-draft-action="new">
        <NewDraft handleNewSettlement={handleNewSettlement} as={BoxVerb} />
      </li>
    </ul>
  );
}
