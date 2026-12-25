/**
 * shareSettings.js: THE WORDS OF THE SHARE SETTINGS (SHARE MODEL, the chair's word table ruled at 13:18 UTC on
 * 2026-12-16; the choices, notes and fields of the seating's ruling (i), built exactly). One way at a time: Public
 * (listed in the Gallery) or a Private link (for the players), or not shared. Every displayed apostrophe is U+2019.
 * Pinned word for word in tests/components/shareSettingsWords.test.js.
 */
import { tellBroken } from '../lib/brokenDossier.js';

export const SHARE_SETTINGS = Object.freeze({
  /** A settlement not yet saved. */
  saveFirst: 'Save first to share.',
  /** The three choices and the line under each. "Stop sharing" is drawn only while shared. */
  choicePublic: 'Public',
  choicePublicNote: 'Listed in the Gallery, where anyone can find it.',
  choiceLink: 'Private link',
  choiceLinkNote: 'Not listed. Anyone with the link can open it.',
  choiceStop: 'Stop sharing',
  choiceStopNote: 'Only you can open it until you share it again.',
  /** The same line where a private link is what ends (NEW WORDS 4, row 221). */
  choiceStopLinkNote: 'Its private link ends for good. Only you can open it until you share it again.',
  /** The same two where an uploaded cover image stands: ending the share deletes its file (lib/galleryCovers.js). */
  choiceStopCoverNote: 'Only you can open it until you share it again. Its cover image is deleted.',
  choiceStopLinkCoverNote: 'Its private link ends for good, and its cover image is deleted. Only you can open it until you share it again.',
  /** The notes on a switch: a private link exists and Public is chosen; Public and Private link is chosen. */
  toPublicNote: 'Your private link stops working while the settlement is public.',
  toLinkNote: 'It leaves the Gallery, and its Gallery address stops working.',
  /** The apply button, by what it will do. */
  applyShare: 'Share',
  applySave: 'Save',
  applyToPublic: 'Switch to Public',
  applyToLink: 'Switch to private link',
  applyStop: 'Stop sharing',
  /** "Stop sharing" asks first, in place (EDIT PAGE 2, U2i; the chair's ruling): the question; under it `choiceStopNote`;
   *  the act's press `applyStop`. HELD FOR THE OWNER. */
  stopQuestion: 'Stop sharing this settlement?',
  /** One line more under the question on the Library card of a town the plan has locked (the chair's cure (i)); DRAFTED, HELD
   *  FOR THE OWNER. The Sharing form's question on an active town does not carry it. */
  frozenStopNote: 'Until you reactivate it, nobody can open it and it cannot be shared again.',
  /** The same where a private link is what ends (row 270, the chair's word of 00:14 UTC on 2026-12-22). */
  frozenStopLinkNote: 'Its private link ends for good. Until you reactivate it, nobody can open it and it cannot be shared again.',
  saved: 'Saved',
  /** The fields, each name with its line under it. */
  galleryTitle: 'Gallery title',
  galleryTitleNote: 'Left blank, it takes the settlement’s name.',
  summary: 'Summary',
  summaryNote: 'Shown whole on its Gallery card.',
  description: 'Description',
  imageDescription: 'Image description',
  imageDescriptionNote: 'Read aloud by screen readers.',
  /** The private link's own controls. */
  copyLink: 'Copy link',
  copied: 'Link copied',
  newLink: 'Make new link',
  /** "New link" asks first, in place (U2i): the question and the line under it; the act's press `newLink`. HELD FOR THE OWNER. */
  newLinkQuestion: 'Make a new link?',
  newLinkNote: 'The old link stops working for everyone who has it.',
  /** The safe press beside the act's press of either question. */
  cancel: 'Cancel',
  /** The Actions line on a saved settlement shared either way. */
  editShare: 'Edit share',
  editShareHint: 'Change how it’s shared, or stop sharing.',
  /** Errors, each with its remedy (never the server's own message, but the two limits and a take-down). */
  shareFailed: 'It was not shared. Try again.',
  saveFailed: 'It was not saved. Try again.',
  linkFailed: 'Could not make the private link. Try again.',
  stopFailed: 'Sharing was not stopped. Try again.',
  newLinkFailed: 'The new link was not made. Try again.',
  summaryTooLong: 'The summary is over 160 characters. Shorten it.',
  descriptionTooLong: 'The description is over 4,000 characters. Shorten it.',
  takenDown: 'This settlement was taken down by moderation and cannot be shared. If this is wrong, write to Support.',
});

/** The Summary's limit, in characters (plain text, every character counted; migration 222). */
export const SUMMARY_LIMIT = 160;
/** The Description's limit, in visible characters (markup not counted; migration 222). */
export const DESCRIPTION_LIMIT = 4000;

/**
 * The words a failed share write shows. The server's two limits read as the page's own lines; a settlement taken
 * down reads as the page's own line, by whom and what to do; anything else shows the page's own error for that write.
 * @param {unknown} error  what the write threw
 * @param {string} fallback  the page's own error for that write (one of the four above)
 * @param {unknown} seed  the seed of the settlement the write was about, null where it has none: a report names no other
 * @returns {string}
 */
export function shareErrorWords(error, fallback, seed) {
  const message = String((error && /** @type {{message?: string}} */ (error).message) || '');
  if (/summary is longer than 160/i.test(message)) return SHARE_SETTINGS.summaryTooLong;
  if (/description is longer than 4,000/i.test(message)) return SHARE_SETTINGS.descriptionTooLong;
  if (/taken down and cannot be shared/i.test(message)) return SHARE_SETTINGS.takenDown;
  tellBroken('share.failed', error, seed ?? null); // what no sentence of its own is for is a fault of ours, or a lost connection, which is not told
  return fallback;
}
