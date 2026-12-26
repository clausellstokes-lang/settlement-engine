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
  /** Under "Who can see this" while Public is chosen (the chair's rulings of 17:38 and 19:09 UTC): a line of privacy,
   *  worded as the chair ruled row 35 of the apple pass at 12:18 UTC on 2026-12-19. FOR THE OWNER with the rest of Sharing. */
  publicYouLine: 'Your email stays private. The Gallery page shows your public name and picture.',
  /** The same promise under Private: the page a link opens names the maker too, without a picture. */
  privateYouLine: 'Your email stays private. The page shows your public name.',
  /** The notes where the way changes (the old panel's, letter for letter): Public chosen on a town shared by link; Private
   *  chosen on a listed town. */
  toPublicNote: SHARE_SETTINGS.toPublicNote,
  toLinkNote: SHARE_SETTINGS.toLinkNote,
  /** Once shared by link: "New link" beside the copy mark, its error, and the caption's first sentence (ruled 2026-12-16). */
  newLink: SHARE_SETTINGS.newLink,
  newLinkFailed: SHARE_SETTINGS.newLinkFailed,
  linkCaption: 'It stays the same until you make a new link. It shows the settlement as of your last update.',
  /** On Private, in place of the switch's own line (the chair's P1): the old caption's second sentence, letter for letter. */
  privateWithholds: 'A private link never shows secrets, flaws, private ties, shares of power, weak points or criminal institutions, even where the eye is open.',
  /** The narrated switch (a town with a narration only), its label as it stood, and its lines, each where true. */
  narrated: 'Share the AI-narrated dossier',
  narratedOnWithheld: 'The page will show your AI-narrated dossier. Secrets, hooks and notes stay removed.',
  narratedOnOpen: 'The page will show your AI-narrated dossier, its Guidance included.',
  /** The switch standing at Off only because an eye is open: readers get no Guidance there. */
  narratedOnEyes: 'The page will show your AI-narrated dossier.',
  narratedOff: 'The page shows the settlement as forged. Your narration stays private.',
  copyLink: SHARE_SETTINGS.copyLink,
  copied: SHARE_SETTINGS.copied,
  /** Where the browser does not let the page copy (NEW WORDS 4, row 208). */
  copyFailed: 'The link was not copied. Select it and copy it.',
  hideAll: 'Hide all secrets',
  hideAllLine: 'Keeps secrets, flaws, private ties, shares of power and weak points off the shared page. To show one secret, open its eye.',
  /** Under Public alone (MEND 2 (I)): whether a reader may take a copy; the line is the chair's, HELD. */
  allowImport: 'Let others import a copy',
  allowImportLine: 'Anyone with the Cartographer plan can add the version readers see to their Library. A copy once taken stays theirs, even after you stop sharing.',
  /** Off pressed, and Off standing only because an eye is open (rows 199 and 200). */
  hideAllOffLine: 'Shows the secrets, the plot hooks, flaws, private ties, shares of power, weak points, what each person wants and what people say. To hide one secret, close its eye.',
  hideAllOffLinePhone: 'Shows the secrets, the plot hooks, flaws, private ties, shares of power, weak points, what each person wants and what people say.',
  hideAllEyesLine: 'Shows the secrets and rumours whose eyes are open, and no others.',
  /** The same line at a phone's width, where no eye is drawn (NEW WORDS 4, row 217). */
  hideAllLinePhone: 'Keeps secrets, flaws, private ties, shares of power and weak points off the shared page.',
  yes: 'On',
  no: 'Off',
  galleryTitle: 'Gallery title',
  summary: SHARE_SETTINGS.summary,
  description: SHARE_SETTINGS.description,
  cover: 'Cover image',
  /** While nothing is shared, alone on a phone's page (NEW WORDS 4, rows 196 and 207). */
  notShared: 'This settlement is not shared.',
  notSharedPhone: 'This settlement is not shared. To share it, use a tablet or larger screen.',
  upToDate: 'Your shared page is up to date.',
  changes: 'Your shared page does not show your latest changes.',
  /** On a phone, where the bookmark holds no "Update shared page". */
  changesPhone: 'Your shared page does not show your latest changes. Update it on a tablet or larger screen.',
  /** U5-C, in the status line's place while the town's served copy was taken before the new rules (the chair's words, held,
   *  approved under the owner's deferral; the owner's to strike), on the way chosen. */
  fromBeforePublic: 'This page was shared before the sharing rules changed. It shows what it showed then, until you update it. Your next update hides every secret. To keep one showing, open its eye first. To keep them all, set “Hide all secrets” to “Off”.',
  fromBeforePrivate: 'This page was shared before the sharing rules changed. It shows what it showed then, until you update it.',
  /** The design's point (3): "Preview as reader" stays. A press that shows and hides the preview below the form. */
  preview: 'Preview as reader',
  share: 'Share',
  update: 'Update shared page',
  /** The bookmark's lines while each works (NEW WORDS 4, row 210). */
  sharing: 'Sharing…',
  updating: 'Updating…',
  opening: 'Opening…',
  stop: 'Stop sharing',
  /** "Stop sharing" and "New link" each ask first, in place (EDIT PAGE 2, U2i; the chair's words, HELD FOR THE OWNER). */
  stopQuestion: SHARE_SETTINGS.stopQuestion,
  stopNote: SHARE_SETTINGS.choiceStopNote,
  stopLinkNote: SHARE_SETTINGS.choiceStopLinkNote,
  /** The same two where an uploaded cover stands, which goes with the share. */
  stopCoverNote: SHARE_SETTINGS.choiceStopCoverNote,
  stopLinkCoverNote: SHARE_SETTINGS.choiceStopLinkCoverNote,
  newLinkQuestion: SHARE_SETTINGS.newLinkQuestion,
  newLinkNote: SHARE_SETTINGS.newLinkNote,
  cancel: SHARE_SETTINGS.cancel,
  /** DRAFTED (EDIT PAGE 1), sent to the chair old beside new: the press's own error, with its remedy. */
  /** A private link's settlement refused as public: the link still stands (READER 4's reading of row 220). */
  notPublic: 'It was not made public. Try again.',
  updateFailed: 'The shared page was not updated. Try again.',
  /** EDIT PAGE 6, (V9) 3 (drafted, passed by the chair at 06:40 UTC): "Preview as reader" where no answer comes. */
  previewFailed: 'The preview did not open. Try again.',
});

/** THE PREVIEW ON THE SETTLEMENT'S OWN PAGE (EDIT PAGE 6, unit (V), (V8)): the owner's own two words, and no other. */
export const PREVIEW_WORD = 'Preview';
export const EXIT_PREVIEW = 'Exit preview';

/** The Chronicle's line where a share that ended took its cover image with it. @type {import('../domain/changeLog/changeLog.js').Line[]} */
export const COVER_LEFT = [{ now: 'Removed the cover image.', op: 'add' }];
