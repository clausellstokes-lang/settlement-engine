/**
 * accountShares.js — the words of the Account page's take-down for a person's shared
 * maps (components/account/AccountShareTakeDown.jsx; the owner's word of 2026-12-06,
 * "And yes to the account page"). Each is listed with its key for the chair's ruling.
 * Reused words keep the share editor's own spelling for the same act.
 */
export const ACCOUNT_SHARES = Object.freeze({
  /** New: the heading over the list. */
  heading: 'Party links',
  /** New: a map with no title. */
  untitled: 'Untitled map',
  /** Reused (gallery/UnlistedShareBar.jsx): the one control. */
  rotate: 'Rotate link',
  /** Reused (gallery/UnlistedShareBar.jsx, gallery/MapShareEditor.jsx): the control while its call runs. */
  working: 'Working…',
  /** New: said once the call has returned. */
  rotated: 'Rotated',
  /** Reused (ShareToGallery.jsx, lib/galleryUnlisted.js): a failed call. */
  rotateFailed: 'Could not rotate the link',
});

/** The control's accessible name for one map: the control's words and the map's title. */
export function rotateLabel(title) {
  return `${ACCOUNT_SHARES.rotate}: ${title}`;
}
