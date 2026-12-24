// @vitest-environment jsdom
/**
 * SHARE MODEL, THE WORDS: the share settings' words as the chair ruled them (the word table, 13:18 UTC on 2026-12-16),
 * pinned word for word, every displayed apostrophe U+2019; the errors a failed share write shows; the description
 * editor's count in its ruled form.
 */
import { describe, expect, test } from 'vitest';
import { createElement } from 'react';
import { render } from '@testing-library/react';
import { SHARE_SETTINGS, SUMMARY_LIMIT, DESCRIPTION_LIMIT, shareErrorWords } from '../../src/copy/shareSettings.js';
import GalleryDescriptionEditor from '../../src/components/GalleryDescriptionEditor.jsx';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ACCOUNT_SHARES, endQuestion } from '../../src/copy/accountShares.js';
import { t } from '../../src/copy/index.js';
import { suggestedTagsFor } from '../../src/components/ShareToGallery.jsx';

describe('the share settings, word for word', () => {
  test('every word as ruled', () => {
    expect({ ...SHARE_SETTINGS }).toEqual({
      saveFirst: 'Save first to share.',
      choicePublic: 'Public',
      // RE-AIMED to the ruled lines (rows 33, 34, 37 and 49 of the apple pass, ruled by the chair at 12:18 UTC on 2026-12-19):
      choicePublicNote: 'Listed in the Gallery, where anyone can find it.',
      choiceLink: 'Private link',
      choiceLinkNote: 'Not listed. Anyone with the link can open it.',
      choiceStop: 'Stop sharing',
      choiceStopNote: 'Only you can open it until you share it again.',
      // NEW WORDS 4, rows 195 and 221: the note as it is true, and the line where a private link is what ends
      choiceStopLinkNote: 'Its private link ends for good. Only you can open it until you share it again.',
      choiceStopCoverNote: 'Only you can open it until you share it again. Its cover image is deleted.',
      choiceStopLinkCoverNote: 'Its private link ends for good, and its cover image is deleted. Only you can open it until you share it again.',
      toPublicNote: 'Your private link stops working while the settlement is public.',
      toLinkNote: 'It leaves the Gallery, and its Gallery address stops working.',
      applyShare: 'Share',
      applySave: 'Save',
      applyToPublic: 'Switch to Public',
      applyToLink: 'Switch to private link',
      applyStop: 'Stop sharing',
      stopQuestion: 'Stop sharing this settlement?',
      frozenStopNote: 'Until you reactivate it, nobody can open it and it cannot be shared again.',
      frozenStopLinkNote: 'Its private link ends for good. Until you reactivate it, nobody can open it and it cannot be shared again.',
      saved: 'Saved',
      galleryTitle: 'Gallery title',
      galleryTitleNote: 'Left blank, it takes the settlement’s name.',
      summary: 'Summary',
      summaryNote: 'Shown whole on its Gallery card.',
      description: 'Description',
      imageDescription: 'Image description',
      imageDescriptionNote: 'Read aloud by screen readers.',
      copyLink: 'Copy link',
      copied: 'Link copied',
      newLink: 'Make new link',
      newLinkQuestion: 'Make a new link?',
      newLinkNote: 'The old link stops working for everyone who has it.',
      cancel: 'Cancel',
      editShare: 'Edit share',
      editShareHint: 'Change how it’s shared, or stop sharing.',
      shareFailed: 'It was not shared. Try again.',
      saveFailed: 'It was not saved. Try again.',
      linkFailed: 'Could not make the private link. Try again.',
      stopFailed: 'Sharing was not stopped. Try again.',
      newLinkFailed: 'The new link was not made. Try again.',
      summaryTooLong: 'The summary is over 160 characters. Shorten it.',
      descriptionTooLong: 'The description is over 4,000 characters. Shorten it.',
      takenDown: 'This settlement was taken down by moderation and cannot be shared. If this is wrong, write to Support.',
    });
    expect([SUMMARY_LIMIT, DESCRIPTION_LIMIT]).toEqual([160, 4000]);
  });

  test('no word carries a straight apostrophe', () => {
    const straight = Object.entries(SHARE_SETTINGS).filter(([, words]) => words.includes("'"));
    expect(straight).toEqual([]);
    expect(SHARE_SETTINGS.editShareHint).toContain('’');
  });
});

describe('the words a failed share write shows', () => {
  test('the two limits read as the page’s own lines', () => {
    expect(shareErrorWords(new Error('The summary is longer than 160 characters'), SHARE_SETTINGS.saveFailed))
      .toBe('The summary is over 160 characters. Shorten it.');
    expect(shareErrorWords(new Error('The description is longer than 4,000 characters'), SHARE_SETTINGS.saveFailed))
      .toBe('The description is over 4,000 characters. Shorten it.');
  });

  test('a settlement taken down says by whom and what to do (RE-AIMED, NEW WORDS 4, row 222)', () => {
    expect(shareErrorWords(new Error('This settlement was taken down and cannot be shared'), SHARE_SETTINGS.shareFailed))
      .toBe('This settlement was taken down by moderation and cannot be shared. If this is wrong, write to Support.');
  });

  test('anything else shows the page’s own error for that write, never the server’s message', () => {
    expect(shareErrorWords(new Error('This link belongs to another settlement'), SHARE_SETTINGS.linkFailed))
      .toBe('Could not make the private link. Try again.');
    expect(shareErrorWords(new Error('Not found or not owned by caller'), SHARE_SETTINGS.stopFailed))
      .toBe('Sharing was not stopped. Try again.');
    expect(shareErrorWords(undefined, SHARE_SETTINGS.shareFailed)).toBe('It was not shared. Try again.');
  });
});

describe('the description editor’s count (the word table, row 52)', () => {
  test('reads "0 / 4,000" at its default limit', () => {
    const { getByText } = render(createElement(GalleryDescriptionEditor, { value: '', onChange: () => {} }));
    expect(getByText('0 / 4,000')).toBeTruthy();
  });
});

describe('the new name and the other ruled rows, where the site prints them', () => {
  const read = (file) => readFileSync(resolve(process.cwd(), file), 'utf8');

  test('the Gallery: "Only private links" under Yours (row 61) and a row marked "Private link" (row 62)', () => {
    expect(read('src/components/gallery/GallerySidebar.jsx')).toContain("['unlistedMine', 'Only private links'],");
    expect(read('src/components/gallery/GalleryListCard.jsx')).toContain('item.unlisted ? <span key="u">Private link</span> : null,');
  });

  test('the Account: the state "Private link" and its confirm question (rows 63 and 64)', () => {
    expect(ACCOUNT_SHARES.stateLinked).toBe('Private link');
    expect(endQuestion('Highkeep')).toBe('End the private link to Highkeep?');
  });

  test('the consistency error says share (row 17) and a failed upload says its remedy (row 50)', () => {
    expect(t('errors.publishBlocked')).toBe('It was not shared: its food figures contradict each other. Write to Support.');
    // RE-AIMED to the ruled line (row 58 of the apple pass, ruled by the chair at 12:18 UTC on 2026-12-19)
    expect(read('src/components/gallery/CoverImageField.jsx')).toContain("setError(e?.message === PICTURES_FULL ? PICTURES_FULL : t('errors.imageUploadFail'));");
    expect(t('errors.imageUploadFail')).toBe('The image was not uploaded. Try again.'); // RE-AIMED (NEW WORDS 4, row 197)
  });

  test('the automatic tags print the dossier’s words, never the code names (row 32)', () => {
    const tags = suggestedTagsFor({ tier: 'town', config: { culture: 'east_asian', nearbyResources: ['managed_forest'] } });
    expect(tags).toEqual(['Town', 'East-Asian-inspired', 'Managed woodland']); // RE-AIMED (NEW WORDS 3, row 109): was 'town'; a size by the word its page prints
  });
});
