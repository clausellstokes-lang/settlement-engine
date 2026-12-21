import BuyThisDossier from '../BuyThisDossier.jsx';
import { BUY_THIS_DOSSIER_ON } from '../../config/buyThisDossier.js';
import { FULL_EDITOR_LINE_SHOWN } from '../../config/bookmarkLines.js';
import PhaseBadge from '../settlement/PhaseBadge.jsx';
import { BoxVerb } from './DraftActions.jsx';

/**
 * organic/editModeVerbs.jsx: EDIT MODE'S VERBS IN THE BOOKMARKS' BOX (the twentieth chair's T-51 point 1 (i); DRAFT ACTIONS 6). The
 * head strip above a saved settlement's dossier is drawn in neither mode; the verbs it carried in edit mode
 * (settlementDetail/SettlementDetailActions.jsx, and the strip's Revert to Raw) stand here as the box's actions, each with its own
 * words, condition, gate and handler as the strip drew them; its title is the kit's hint. THE RULED ORDER: Stop Editing first and
 * heaviest; the narrative's verb the box held already (`narrative`, the box's own); Revert to Raw on a narrated page (its
 * handler opens the host's own confirm); Session Mode; Export dossier (the launch teaser where export is allowed, else the one-time
 * purchase by its own component); Export Image stays withheld. MARK CANON (a draft) OR RESET (canon,
 * not clock-bound) stand after Revert to Raw (DRAFT ACTIONS 7, unit (c), by the grant of X-2 point 3 (d)): the phase badge's own
 * verbs, drawn as the box's lines by its prop of form, each with its own confirm, handler, gate and words; the chip stands in the bar.
 * @param {object} v  what SettlementDetail handed the strip's verbs (`editVerbs`)
 * @param {object[]} narrative  the box's own narrative verb, if any
 */
export function editModeActs(v, narrative) {
  const locked = !v.canEdit && !v.purchasesAreOpen;
  const acts = [{
    id: 'edit-stop', main: true, launch: locked, disabled: locked,
    words: !v.canEdit ? 'Full editor' : 'Stop Editing',
    hint: v.canEdit ? 'Stop editing. Fields return to read-only display.' : 'Cartographer',
    onAction: () => { if (v.canEdit) { v.toggleEditMode(); } else if (v.setPurchaseModalOpen) { v.setPurchaseModalOpen(true); } },
  }, ...narrative];
  // "Full editor" HIDDEN WHILE ITS SWITCH IS CLOSED (config/bookmarkLines.js; EDIT PAGE 6, (A2)); "Stop Editing" is always drawn.
  if (!v.canEdit && !FULL_EDITOR_LINE_SHOWN) acts.shift();
  if (v.narrated) acts.push({ id: 'edit-revert', words: 'Revert to Raw', onAction: v.onRevertToRaw, hint: 'Removes the narrative.' });
  acts.push({ id: 'edit-phase', node: <PhaseBadge verbs={BoxVerb} /> });
  if (v.sessionModeEnabled) {
    acts.push({ id: 'edit-session', words: 'Session mode', onAction: v.onOpenSession,
      hint: 'Shows this dossier for play at the table.' });
  }
  // "edit-buy" HIDDEN FOR RELEASE (CURES LOOK B 3, unit (64); config/buyThisDossier.js): off, no line is pushed for it.
  if (v.exportAllowed) {
    acts.push({ id: 'edit-export', words: v.exporting ? 'Building PDF…' : 'Export dossier', onAction: v.onOpenExportSheet, busy: v.exporting, hint: 'Export', gate: true });
  } else if (BUY_THIS_DOSSIER_ON) {
    acts.push({ id: 'edit-buy', node: <BuyThisDossier settlement={v.settlement} saveId={v.saveId} as={BoxVerb} /> });
  }
  // "edit-share" GONE (EDIT PAGE 1, U2; the owner's design, point (7)): sharing lives in the Community tab's "Sharing".
  return acts;
}
