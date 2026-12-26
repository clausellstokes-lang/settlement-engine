import { createContext, useContext } from 'react';

/**
 * editKit/EditKitContext.jsx: EDIT MODE'S ONE STATE, AS THE KIT READS IT (EDIT KIT 1, unit K1). The maker's own saved page
 * (SettlementDetail.jsx) provides it; NO OTHER PAGE DOES. A part of the kit reads the value below wherever no provider stands,
 * and with it draws nothing at all: no eye, no quill, no mark, no word, no tooltip, no accessible name (G-P1 in its kit form).
 * So a shared page, the players' page and "Preview as reader" can show none, whatever tab they draw.
 *
 *   owner        the signed-in maker of the saved row is looking at it (the provider is mounted only there)
 *   editing      Edit mode is on (always, for the maker at a desk); off, no part can be changed from the page
 *   marksHidden  the maker has put the marks away on this device (the bookmark's "Hide marks"): no eye, no quill and no sign is drawn
 *   isHidden     (address) => whether that part's eye is closed, read where hides are kept (the row's overrides)
 *   hasPart      (address) => whether the saved record holds exactly one part by that address (domain/editKit/partFields.js)
 *   editOf       (part, field) => the maker's edit of that field of that part, or null
 *   isEdited     (part) => whether any field of that part holds an edit
 *   typedAt      (part, field?) => whether that part, or that one field of it, holds words the maker typed (domain/editKit/typedByMaker.js)
 *   secretEye    (address) => a secret's own eye as drawn: { closed, inert, why } (editKitState.js :: secretEyeState)
 *   failedEye    (address) => 'hide' or 'show' where that part's eye was just pressed and its write failed, else null
 *   toggleHide   (address) => closes or opens that part's eye, written where hides are kept (THE EYE'S ONE DOOR)
 *   openPart     (address) => THE EDITING PAGE'S DOOR (Z-5): opens the editing page on that part (K5)
 *   enhancedAt   the text an enhancement wrote for a field of a part, where it stands and the enhanced view is open; else null
 *   laid         the saved record with the maker's words laid in it, or null where there are none: a line that says a reworded text again
 *                is not in it, so the maker's page leaves it out as a readers' page does (QUILLS 1)
 *   openField    the field the editing page opens at, or null for its first
 *   record       the saved record, on the maker's page alone (the editing page finds its part in it)
 *   openAddress  the address of the part open on the editing page, or null
 *   closePart    () => returns from the editing page to the dossier
 *   savePart     (address, entries) => SAVE'S ONE DOOR (G-P11): that part's entries through the server's function; resolves
 *                to the row's whole list of edits, laid into the store; rejects on a refusal; signed out, opens the sign-in
 *                pop-up, makes no call and resolves to null
 *   toggleEditing () => turns Edit mode on or off
 */
export const INERT_KIT = Object.freeze({
  owner: false,
  editing: false,
  marksHidden: false,
  isHidden: () => false,
  hasPart: () => false,
  editOf: () => null,
  isEdited: () => false,
  typedAt: () => false,
  secretEye: () => ({ closed: true, inert: true, why: null }),
  failedEye: () => null,
  toggleHide: () => {},
  openPart: () => {},
  record: null,
  laid: null,
  enhancedAt: () => null,
  openField: null,
  openAddress: null,
  closePart: () => {},
  savePart: async () => { throw new Error('inert'); },
  toggleEditing: () => {},
});

export const EditKitContext = createContext(INERT_KIT);

/** The kit's value where the part stands: the inert value on every page but the maker's own. */
export function useEditKit() {
  return useContext(EditKitContext);
}
