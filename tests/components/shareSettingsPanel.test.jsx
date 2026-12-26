/**
 * @vitest-environment jsdom
 *
 * SHARE MODEL, S2 (b): THE SHARE SETTINGS' PANEL (the seating's ruling (a), (f), (g); migration 222).
 *
 * Guaranteed: three choices, "Stop sharing" only while shared; only the chosen option's controls are drawn, the
 * public page's fields under "Public" alone and the private link's under "Private link" alone; the apply button
 * reads what the choice will do; the Summary counts as typed and stops at 160, and rides the Public share's
 * write; each way is written by its own function (publish, share_settlement_unlisted, stop_sharing_settlement)
 * and never by the old remove path.
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent, waitFor } from '@testing-library/react';
import { applyButton, choose } from '../helpers/shareChoice.js';

vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));
const storeState = vi.hoisted(() => ({ auth: { user: { id: 'u1' } }, savedSettlements: [], campaigns: [], updateSavedSettlement: null }));
vi.mock('../../src/store/index.js', () => ({ useStore: (selector) => selector(storeState) }));
const gallery = vi.hoisted(() => ({}));
vi.mock('../../src/lib/gallery.js', () => Object.assign(gallery, {
  publishSettlement: vi.fn(async () => 'pub-slug'),
  unpublishSettlement: vi.fn(async () => {}),
  updateGalleryMetadata: vi.fn(async (_id, m) => m),
  shareSettlementUnlisted: vi.fn(async () => 'u'.repeat(42)),
  rotateSettlementUnlistedSlug: vi.fn(async () => 'r'.repeat(42)),
  revokeSettlementUnlisted: vi.fn(async () => {}),
  stopSharingSettlement: vi.fn(async () => {}),
}));

afterEach(() => { cleanup(); vi.clearAllMocks(); storeState.savedSettlements = []; });

const SETTLEMENT = { name: 'Saltmoor', tier: 'town', npcs: [] };
const CANON = { phase: 'canon', eventLog: [], locks: {} };
const PUBLIC_ONLY = ['Gallery title', 'Summary', 'Image description', 'Gallery tags', 'Reveal DM-private content', 'Allow others to import this settlement'];

async function mount(props) {
  storeState.updateSavedSettlement = vi.fn();
  const { default: ShareToGallery } = await import('../../src/components/ShareToGallery.jsx');
  return render(<ShareToGallery saveId="s1" settlement={SETTLEMENT} campaignState={CANON} {...props} />);
}
// The Description's editor is a rich-text box; it is found by the line under its name.
const named = (name) => screen.queryByRole('textbox', { name }) || screen.queryByRole('checkbox', { name }) || screen.queryByText(name === 'Description' ? 'Description' : '\u0000'); // RE-AIMED (WORDS 2, group D, held): the note under it is cut, so the field is found by its label
PUBLIC_ONLY.push('Description');

describe('what shows under which choice', () => {
  test('not shared: two choices, nothing chosen, no control and no apply button', async () => {
    await mount({ isPublic: false });
    expect(screen.getAllByRole('radio').map(r => r.getAttribute('aria-label'))).toEqual(['Public', 'Private link']);
    expect(screen.getAllByRole('radio').some(r => r.checked)).toBe(false);
    for (const name of PUBLIC_ONLY) expect(named(name), name).toBeNull();
    expect(screen.queryByRole('button', { name: /^share$/i })).toBeNull();
  });

  test('Public: the public page\'s fields alone; Private link: none of them and no Gallery title', async () => {
    await mount({ isPublic: false });
    choose('Public');
    for (const name of PUBLIC_ONLY) expect(named(name), name).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Snapshot' })).toBeTruthy();
    choose('Private link');
    for (const name of PUBLIC_ONLY) expect(named(name), name).toBeNull();
    expect(screen.queryByRole('button', { name: 'Snapshot' })).toBeNull();
    expect(applyButton('Share')).toBeTruthy();
  });

  test('shared by a private link: its controls alone, three choices, and the apply button by the choice', async () => {
    await mount({ isPublic: false, unlistedSlug: 'u'.repeat(42) });
    expect(screen.getAllByRole('radio').map(r => r.getAttribute('aria-label'))).toEqual(['Public', 'Private link', 'Stop sharing']);
    expect(screen.getByRole('checkbox', { name: 'Update open pages live' })).toBeTruthy();
    expect(applyButton('Save')).toBeTruthy();
    choose('Public');
    expect(screen.queryByRole('checkbox', { name: 'Update open pages live' })).toBeNull();
    expect(applyButton('Switch to Public')).toBeTruthy();
    choose('Stop sharing');
    expect(applyButton('Stop sharing')).toBeTruthy();
    for (const name of PUBLIC_ONLY) expect(named(name), name).toBeNull();
  });
});

describe('the Summary', () => {
  test('counts as typed and stops at 160; rides the Public share\'s write', async () => {
    await mount({ isPublic: false });
    choose('Public');
    const box = screen.getByRole('textbox', { name: 'Summary' });
    fireEvent.change(box, { target: { value: 'A salt town on the marsh.' } });
    expect(screen.getByText('25 / 160')).toBeTruthy();
    fireEvent.change(box, { target: { value: 'x'.repeat(200) } });
    expect(box.value).toHaveLength(160);
    expect(screen.getByText('160 / 160')).toBeTruthy();
    fireEvent.change(box, { target: { value: 'A salt town on the marsh.' } });
    fireEvent.click(applyButton('Share'));
    await waitFor(() => expect(gallery.publishSettlement).toHaveBeenCalledTimes(1));
    expect(gallery.publishSettlement.mock.calls[0][1].summary).toBe('A salt town on the marsh.');
    expect(storeState.updateSavedSettlement.mock.calls.at(-1)[1]).toMatchObject({ is_public: true, unlisted_slug: null, gallery_summary: 'A salt town on the marsh.' });
  });

  test('a Public share seeds the Summary from the saved row', async () => {
    await mount({ isPublic: true, publicSlug: 'saltmoor', gallerySummary: 'Saved summary.' });
    expect(screen.getByRole('textbox', { name: 'Summary' }).value).toBe('Saved summary.');
  });
});

describe('each way by its own write, never the old remove path', () => {
  test('Stop sharing calls stop_sharing_settlement alone', async () => {
    await mount({ isPublic: true, publicSlug: 'saltmoor' });
    choose('Stop sharing');
    fireEvent.click(applyButton('Stop sharing'));
    await waitFor(() => expect(gallery.stopSharingSettlement).toHaveBeenCalledWith('s1'));
    expect(gallery.unpublishSettlement).not.toHaveBeenCalled();
    expect(gallery.revokeSettlementUnlisted).not.toHaveBeenCalled();
    expect(gallery.updateGalleryMetadata).not.toHaveBeenCalled();
    expect(storeState.updateSavedSettlement.mock.calls.at(-1)[1]).toEqual({ is_public: false, visibility: 'public', unlisted_slug: null });
  });

  test('a private link switched to Public publishes, and the link is no longer the players\' page', async () => {
    await mount({ isPublic: false, unlistedSlug: 'u'.repeat(42) });
    choose('Public');
    fireEvent.click(applyButton('Switch to Public'));
    await waitFor(() => expect(gallery.publishSettlement).toHaveBeenCalledTimes(1));
    expect(gallery.revokeSettlementUnlisted).not.toHaveBeenCalled();
    expect(await screen.findByRole('button', { name: /^save$/i })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^make new link$/i })).toBeNull();
  });

  test('a server refusal of a limit reads as the page\'s own line', async () => {
    gallery.publishSettlement.mockRejectedValueOnce(new Error('The summary is longer than 160 characters'));
    await mount({ isPublic: false });
    choose('Public');
    fireEvent.click(applyButton('Share'));
    expect(await screen.findByRole('alert')).toHaveProperty('textContent', ' The summary is over 160 characters. Shorten it.');
  });
});

describe('the narrated lines say only what is true (the chair, 14:05 UTC)', () => {
  const ROW21_PUBLIC = 'Readers see your enhanced prose; DM-private content is removed unless you enable the option below.';
  const ROW21_LINK = 'Readers see your enhanced prose; DM-private content is removed.';
  const ROW18 = 'The page will show your AI-enhanced dossier. Readers see the enhanced prose; DM-private content (secrets, hooks, notes) is still removed.';
  const ROW18_DM = 'The page will show your AI-enhanced dossier. Readers see the enhanced prose.';
  const narrated = async (props) => {
    storeState.savedSettlements = [{ id: 's1', aiData: { aiSettlement: { name: 'Saltmoor' } } }];
    return mount({ galleryShareNarrated: true, ...props });
  };
  const text = () => document.body.textContent.replace(/\s+/g, ' ');

  test('row 21: under Public it points to the option below; under Private link it does not (control: Public)', async () => {
    await narrated({ isPublic: false, unlistedSlug: 'u'.repeat(42) });
    expect(text()).toContain(ROW21_LINK);
    expect(text()).not.toContain('unless you enable the option below'); // anchored: the same text is found to hold row 21's link line on the line above
    choose('Public');
    expect(text()).toContain(ROW21_PUBLIC);
  });

  test('row 18: with Reveal DM-private content on under Public, the removal clause goes (control: off, and Private link)', async () => {
    await narrated({ isPublic: true, publicSlug: 'saltmoor', galleryShareDm: false });
    expect(text()).toContain(ROW18);
    fireEvent.click(screen.getByRole('checkbox', { name: 'Reveal DM-private content' }));
    expect(text()).toContain(ROW18_DM);
    expect(text()).not.toContain('(secrets, hooks, notes) is still removed'); // anchored: the same text is found to hold row 18's revealed wording on the line above
    choose('Private link');
    expect(text()).toContain(ROW18);
  });
});

describe('the five words of the chair\'s 13:45 message', () => {
  test('the Gallery page; the rotate error; the curate heading and rows; the editor\'s limit line', async () => {
    const { readFileSync } = await import('node:fs');
    const src = (f) => readFileSync(`${process.cwd()}/${f}`, 'utf8');
    // RE-AIMED (CHRONICLE 1, D; the owner's word of 2026-12-23): the sentence of the public chronicle is gone; the line that stays is read
    expect(src('src/components/ShareToGallery.jsx')).toContain('Your email stays private.');
    expect(src('src/components/ShareToGallery.jsx')).not.toMatch(/on the gallery page|event chronicle/i); // anchored: the same source is found to hold the line of privacy above
    const { SHARE_SETTINGS } = await import('../../src/copy/shareSettings.js');
    expect(SHARE_SETTINGS.newLinkFailed).toBe('The new link was not made. Try again.');
    const curate = src('src/components/gallery/CurateMode.jsx');
    expect(curate).toContain('>Choose what’s hidden</strong>');
    expect(curate).toContain("'Hidden from readers, by default' : 'Hidden from readers, by you'");
    expect(curate).not.toContain('Curate for visitors<'); // anchored: the same source is found to hold the curate heading and rows above
    expect(src('src/components/GalleryDescriptionEditor.jsx')).toContain("The limit is {maxLength.toLocaleString('en-US')} characters. Anything past it is cut.");
  });

  test('a failed new link reads as the page\'s own line', async () => {
    gallery.rotateSettlementUnlistedSlug.mockRejectedValueOnce(new Error('boom'));
    await mount({ isPublic: false, unlistedSlug: 'u'.repeat(42) });
    fireEvent.click(screen.getByRole('button', { name: /^make new link$/i }));
    expect((await screen.findByRole('alert')).textContent).toContain('The new link was not made. Try again.');
  });
});
