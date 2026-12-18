/**
 * sharing.js: THE WORDS OF THE COMMUNITY TAB'S "Sharing" (EDIT PAGE 1, unit U2). The lines of the owner's design (EDIT MODE 1's
 * start file, point (6)) are built letter for letter; the two hints are the share settings' own, as they stand
 * (copy/shareSettings.js). Every displayed apostrophe is U+2019.
 */
import { SHARE_SETTINGS } from './shareSettings.js';

export const SHARING = Object.freeze({
  tab: 'Sharing',
  whoCanSee: 'Who can see this',
  public: 'Public',
  private: 'Private',
  publicHint: SHARE_SETTINGS.choicePublicNote,
  privateHint: SHARE_SETTINGS.choiceLinkNote,
  /** Under "Who can see this" while Public is chosen (the chair's ruling of 17:38 UTC): the old panel's second sentence,
   *  letter for letter, a line of privacy. FOR THE OWNER with the rest of Sharing. */
  chronicleLine: 'Your settlement’s event chronicle (event titles and summaries) is publicly visible on the Gallery page.',
  copyLink: SHARE_SETTINGS.copyLink,
  copied: SHARE_SETTINGS.copied,
  hideAll: 'Hide all secrets',
  hideAllLine: 'Keeps every secret off the shared page. To show one, open its eye.',
  yes: 'Yes',
  no: 'No',
  galleryTitle: 'Gallery title',
  title: 'Title',
  summary: SHARE_SETTINGS.summary,
  description: SHARE_SETTINGS.description,
  cover: 'Cover image',
  upToDate: 'Your shared page is up to date.',
  changes: 'You have changes your shared page doesn’t show yet.',
  share: 'Share',
  update: 'Update shared page',
  stop: 'Stop sharing',
  /** DRAFTED (EDIT PAGE 1), sent to the chair old beside new: the press's own error, with its remedy. */
  updateFailed: 'Could not update the shared page. Try again.',
});
