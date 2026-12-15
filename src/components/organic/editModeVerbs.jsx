import BuyThisDossier from '../BuyThisDossier.jsx';
import { BoxVerb } from './DraftActions.jsx';

/**
 * organic/editModeVerbs.jsx: EDIT MODE'S VERBS IN THE BOOKMARKS' BOX (the twentieth chair's T-51 point 1 (i); DRAFT ACTIONS 6). The
 * head strip above a saved settlement's dossier is drawn in neither mode; the verbs it carried in edit mode
 * (settlementDetail/SettlementDetailActions.jsx, and the strip's Revert to Raw) stand here as the box's actions, each with its own
 * words, condition, gate and handler as the strip drew them; its title is the kit's hint. THE RULED ORDER: Stop Editing first and
 * heaviest; the narrative's verb the box held already (`narrative`, the box's own); Revert to Raw on a narrated page (its
 * handler opens the host's own confirm); Session Mode; Export Dossier (the launch teaser where export is allowed, else the one-time
 * purchase by its own component); the Gallery's verb by its state. Export Image stays withheld. Mark Canon and Reset live inside the
 * phase badge with their own confirms and stand on its line in the strip's place (SettlementDetail.jsx).
 * @param {object} v  what SettlementDetail handed the strip's verbs (`editVerbs`)
 * @param {object[]} narrative  the box's own narrative verb, if any
 */
export function editModeActs(v, narrative) {
  const locked = !v.canEdit && !v.purchasesAreOpen;
  const acts = [{
    id: 'edit-stop', main: true, launch: locked, disabled: locked,
    words: !v.canEdit ? 'Edit (Cartographer)' : 'Stop Editing',
    hint: v.canEdit ? 'Stop editing. Fields return to read-only display.' : 'Cartographer',
    onAction: () => { if (v.canEdit) { v.toggleEditMode(); } else if (v.setPurchaseModalOpen) { v.setPurchaseModalOpen(true); } },
  }, ...narrative];
  if (v.narrated) acts.push({ id: 'edit-revert', words: 'Revert to Raw', onAction: v.onRevertToRaw, hint: 'Removes the narrative.' });
  if (v.sessionModeEnabled) {
    acts.push({ id: 'edit-session', words: 'Session Mode', onAction: v.onOpenSession,
      hint: 'A distraction-free run-of-play view for the table: tonight\'s beats, key NPCs, hooks, and the live world state.' });
  }
  acts.push(v.exportAllowed
    ? { id: 'edit-export', words: v.exporting ? 'Building PDF…' : 'Export Dossier', onAction: v.onOpenExportSheet, busy: v.exporting, hint: 'Export', gate: true }
    : { id: 'edit-buy', node: <BuyThisDossier settlement={v.settlement} saveId={v.saveId} as={BoxVerb} /> });
  if (v.saveId) {
    acts.push({ id: 'edit-share', words: v.shareOpen ? 'Close Gallery' : (v.galleryPublished ? 'Edit Gallery Listing' : 'Share to Gallery'),
      onAction: v.onToggleShare, pressed: !!v.shareOpen, hint: 'Publish this dossier to the public gallery, or manage its listing.' });
  }
  return acts;
}
