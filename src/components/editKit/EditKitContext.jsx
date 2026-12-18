import { createContext, useContext } from 'react';

/**
 * editKit/EditKitContext.jsx: EDIT MODE'S ONE STATE, AS THE KIT READS IT (EDIT KIT 1, unit K1). The maker's own saved page
 * (SettlementDetail.jsx) provides it; NO OTHER PAGE DOES. A part of the kit reads the value below wherever no provider stands,
 * and with it draws nothing at all: no eye, no quill, no mark, no word, no tooltip, no accessible name (G-P1 in its kit form).
 * So a shared page, the players' page and "Preview as reader" can show none, whatever tab they draw.
 *
 *   owner        the signed-in maker of the saved row is looking at it (the provider is mounted only there)
 *   editing      Edit mode is on (the bookmark's "Edit" line); leaving the page leaves it
 *   isHidden     (address) => whether that part's eye is closed, read where hides are kept (the row's overrides)
 *   editOf       (path) => the maker's edit of that field, or null
 *   isEdited     (path) => whether any field at or under that path holds an edit
 *   toggleHide   (address) => closes or opens that part's eye, written where hides are kept
 *   openPart     (address) => THE EDITING PAGE'S DOOR (Z-5): takes the part's address and, for now, does nothing
 *   toggleEditing () => turns Edit mode on or off
 */
export const INERT_KIT = Object.freeze({
  owner: false,
  editing: false,
  isHidden: () => false,
  editOf: () => null,
  isEdited: () => false,
  toggleHide: () => {},
  openPart: () => {},
  toggleEditing: () => {},
});

export const EditKitContext = createContext(INERT_KIT);

/** The kit's value where the part stands: the inert value on every page but the maker's own. */
export function useEditKit() {
  return useContext(EditKitContext);
}
