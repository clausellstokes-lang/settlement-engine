/**
 * @vitest-environment jsdom
 *
 * READER LEDGER-LEAK 2, probe screen-roads: EVERY ROAD BY WHICH THE SHARE SCREEN WRITES A FROZEN
 * COPY, driven through the real `ShareToGallery.jsx` and the real `useGalleryShareControls.js`
 * (the store and `lib/gallery.js` mocked exactly as the cure's own
 * `tests/components/shareToGalleryHeldCopy.test.jsx` mocks them). The builder says no test
 * drives the curate "Done" path through the hook: this does.
 *
 * It is COPIED INTO A SCRATCH COPY of a tree (never the judged tree) as
 * `tests/reader/screenRoads.test.jsx` and run there:
 *   READER_OUT=<out.json> npx vitest run tests/reader/screenRoads.test.jsx
 * It asserts nothing about the cure: it RECORDS what each road sends, so the same file runs
 * on master's tree and on the cure's and the two records are compared.
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { writeFileSync } from 'node:fs';
import { render, screen, fireEvent, cleanup, waitFor, within } from '@testing-library/react';
import { galleryPayloadFor, writeShareVeil, readShareMode } from '../../src/domain/display/galleryVeil.js';

const { storeRef, galleryRef } = vi.hoisted(() => ({ storeRef: { current: {} }, galleryRef: { updateCalls: [], publishCalls: [] } }));
vi.mock('../../src/store/index.js', () => ({ useStore: (selector) => selector(storeRef.current) }));
vi.mock('../../src/lib/gallery.js', () => ({
  publishSettlement: vi.fn(async (id, metadata) => { galleryRef.publishCalls.push({ id, metadata }); return 'slug'; }),
  unpublishSettlement: vi.fn(async () => {}),
  updateGalleryMetadata: vi.fn(async (id, metadata) => { galleryRef.updateCalls.push({ id, metadata }); return metadata; }),
}));
afterEach(() => { cleanup(); vi.clearAllMocks(); });

const FROZEN_AT = '2026-01-01T00:00:00.000Z';
const SECRET = 'She forged the seal.';
const town = (name = 'Rivermouth') => ({
  name, tier: 'town',
  institutions: [{ name: 'Smithy', category: 'crafts', desc: `The smithy of ${name}.` }],
  npcs: [
    { id: 'n1', name: 'Ana', role: 'Smith', secret: { what: SECRET }, goal: { short: 'Leave town' } },
    { id: 'n2', name: 'Bo', role: 'Guard', secret: { what: 'He takes bribes.' }, goal: { short: 'Get rich' } },
  ],
});
const today = () => town('Rivermouth Today');
const heldDmWide = (extra = {}) => writeShareVeil(extra, [], { mode: 'snapshot', at: FROZEN_AT, snapshot: galleryPayloadFor(town(), { shareDm: true }) });
const heldPublic = (extra = {}) => writeShareVeil(extra, [], { mode: 'snapshot', at: FROZEN_AT, snapshot: galleryPayloadFor(town(), {}) });

const RECORD = {};
/** What a sent metadata bag carries, reduced to the facts that matter. */
function describeSent(call) {
  if (!call) return { sent: false };
  const m = call.metadata || {};
  const o = m.memberOverrides;
  const share = o === undefined ? null : readShareMode(o);
  const text = JSON.stringify(o === undefined ? null : o);
  return {
    sent: true,
    keysWritten: Object.keys(m).sort(),
    writesTheSwitch: Object.prototype.hasOwnProperty.call(m, 'shareDm') ? m.shareDm : 'NOT WRITTEN',
    mode: share ? share.mode : null,
    at: share ? share.at : null,
    atIsFrozenMoment: share ? share.at === FROZEN_AT : null,
    hasSnapshot: !!(share && share.snapshot),
    snapshotTownName: share && share.snapshot ? share.snapshot.name : null,
    secretsInOverrides: (text.match(/"secret"/g) || []).length,
    goalsInOverrides: (text.match(/"goal"/g) || []).length,
    theSecretText: text.includes(SECRET),
  };
}
async function mount({ shareDm, overrides, settlement = today(), isPublic = true, reactive = false }) {
  galleryRef.updateCalls.length = 0; galleryRef.publishCalls.length = 0;
  const { default: ShareToGallery } = await import('../../src/components/ShareToGallery.jsx');
  let props = {
    saveId: 'sb-1', isPublic, publicSlug: isPublic ? 'rivermouth' : null, campaignState: { phase: 'canon', eventLog: [], locks: {} },
    settlement, galleryTags: ['town'], galleryShareDm: shareDm, galleryImportable: false, galleryMemberOverrides: overrides,
  };
  let rerender = null;
  // `reactive`: the parent re-renders the dialog from the store's saved entry after a save, as
  // the three real mount sites do (DossierActionBand, SettlementDetail, GalleryDetail).
  const updateSavedSettlement = vi.fn((_id, patch) => {
    if (!reactive || !rerender || !patch) return;
    props = { ...props,
      ...(Object.prototype.hasOwnProperty.call(patch, 'gallery_share_dm') ? { galleryShareDm: patch.gallery_share_dm } : {}),
      ...(Object.prototype.hasOwnProperty.call(patch, 'gallery_member_overrides') ? { galleryMemberOverrides: patch.gallery_member_overrides } : {}) };
    rerender(<ShareToGallery {...props} />);
  });
  storeRef.current = { auth: { user: { id: 'u1' } }, updateSavedSettlement, savedSettlements: [], campaigns: [] };
  ({ rerender } = render(<ShareToGallery {...props} />));
  if (isPublic) fireEvent.click(screen.getByRole('button', { name: /^manage gallery$/i }));
}
const nextCall = async (n) => { await waitFor(() => expect(galleryRef.updateCalls.length).toBeGreaterThanOrEqual(n)); return galleryRef.updateCalls[n - 1]; };
const toggleSwitch = () => fireEvent.click(screen.getByLabelText('Reveal DM-private content'));
const curateDone = async () => {
  fireEvent.click(screen.getByRole('button', { name: /^curate for visitors$/i }));
  const region = await screen.findByRole('region', { name: /curate for visitors/i });
  fireEvent.click(within(region).getByRole('button', { name: /^done$/i }));
};
const saveDetails = () => fireEvent.click(screen.getByRole('button', { name: /save gallery details/i }));
const refresh = () => fireEvent.click(screen.getByRole('button', { name: /refresh snapshot now/i }));
const record = (name, value) => { RECORD[name] = value; if (process.env.READER_OUT) writeFileSync(process.env.READER_OUT, JSON.stringify(RECORD, null, 1)); };

describe('the roads to a frozen copy', () => {
  test('R1 curate Done; the row\'s switch OFF and never touched; a DM-wide copy held (a row master stored)', async () => {
    await mount({ shareDm: false, overrides: heldDmWide() });
    await curateDone();
    record('R1 curate Done, switch off, DM-wide copy held', describeSent(await nextCall(1)));
  });
  test('R2 the switch turned OFF in the dialog (not saved), then curate Done; the row was a DM share', async () => {
    await mount({ shareDm: true, overrides: heldDmWide() });
    toggleSwitch();
    await curateDone();
    record('R2 switch on->off unsaved, curate Done', describeSent(await nextCall(1)));
  });
  test('R3 the switch turned ON in the dialog (not saved), then curate Done; a public copy held', async () => {
    await mount({ shareDm: false, overrides: heldPublic() });
    toggleSwitch();
    await curateDone();
    record('R3 switch off->on unsaved, curate Done, public copy held', describeSent(await nextCall(1)));
  });
  test('R4 the switch turned ON in the dialog (not saved), then Refresh snapshot now', async () => {
    await mount({ shareDm: false, overrides: heldPublic() });
    toggleSwitch();
    refresh();
    record('R4 switch off->on unsaved, Refresh snapshot', describeSent(await nextCall(1)));
  });
  test('R5 the switch ON then OFF again in the dialog (never saved), then Refresh; then Save details', async () => {
    await mount({ shareDm: false, overrides: heldPublic() });
    toggleSwitch(); refresh();
    const first = describeSent(await nextCall(1));
    toggleSwitch(); // off again: the row never held gallery_share_dm = true
    saveDetails();
    record('R5 on (unsaved), Refresh, off, Save details', { afterRefresh: first, afterSaveDetails: describeSent(await nextCall(2)) });
  });
  test('R6 the switch off; Refresh snapshot now (the DM asks for today\'s town)', async () => {
    await mount({ shareDm: false, overrides: heldDmWide() });
    refresh();
    record('R6 switch off, Refresh snapshot, DM-wide copy held', describeSent(await nextCall(1)));
  });
  test('R7 the mode to live and back to snapshot, the switch off, a DM-wide copy held', async () => {
    await mount({ shareDm: false, overrides: heldDmWide() });
    fireEvent.click(screen.getByRole('button', { name: /^live$/i }));
    const live = describeSent(await nextCall(1));
    fireEvent.click(screen.getByRole('button', { name: /^snapshot$/i }));
    record('R7 mode live, then snapshot', { toLive: live, backToSnapshot: describeSent(await nextCall(2)) });
  });
  // R8, both parents (added for unit 6m (m1): curate Done now clamps by the SAVED switch, which the dialog is handed
  // as a prop; so this road holds only where the parent re-renders the dialog from the saved entry after the save).
  for (const reactive of [false, true]) {
    test(`R8 Save details with the switch turned off, THEN curate Done in the same dialog (${reactive ? 'the parent re-renders from the saved entry' : 'the saved entry does NOT move'})`, async () => {
      await mount({ shareDm: true, overrides: heldDmWide(), reactive });
      toggleSwitch(); saveDetails();
      const saved = describeSent(await nextCall(1));
      await curateDone();
      record(`R8 switch off + Save details, then curate Done${reactive ? ' (reactive parent)' : ''}`, { saveDetails: saved, thenCurateDone: describeSent(await nextCall(2)) });
    });
  }
  test('R9 Save details, the switch off, NO town record on the mount (a row that is not active)', async () => {
    await mount({ shareDm: false, overrides: heldDmWide(), settlement: { ...today(), npcs: undefined, institutions: undefined } });
    saveDetails();
    record('R9 Save details, switch off, a mount with a thin town record', describeSent(await nextCall(1)));
  });
  test('R10 curate Done with one person revealed per member, the switch off, a DM-wide copy held', async () => {
    await mount({ shareDm: false, overrides: heldDmWide({ n1: { revealDm: true } }) });
    await curateDone();
    const d = describeSent(await nextCall(1));
    record('R10 curate Done, one person revealed, DM-wide copy held', d);
  });
  test('R11 the first export (Export to gallery) with the switch on, then what a later switch-off save sends', async () => {
    await mount({ shareDm: true, overrides: {}, isPublic: false, settlement: town() });
    const exportButton = screen.queryByRole('button', { name: /export to gallery|publish|share to gallery/i });
    if (!exportButton) { record('R11 first export with the switch on', { skipped: 'no export button found by name' }); return; }
    fireEvent.click(exportButton);
    await waitFor(() => expect(galleryRef.publishCalls.length).toBe(1));
    record('R11 first export with the switch on', describeSent(galleryRef.publishCalls[0]));
  });
  test('R12 the owner\'s DM share (the switch on and saved), a DM-wide copy held, curate Done: the copy must stay whole', async () => {
    await mount({ shareDm: true, overrides: heldDmWide() });
    await curateDone();
    record('R12 the DM share, curate Done, DM-wide copy held', describeSent(await nextCall(1)));
  });
  for (const reactive of [true, false]) {
    test(`R14 a DM share; the box UNTICKED and "Save gallery details"; then "Refresh snapshot now" (${reactive ? 'the parent re-renders from the saved entry' : 'the saved entry does NOT move'})`, async () => {
      await mount({ shareDm: true, overrides: heldDmWide(), reactive });
      toggleSwitch();
      saveDetails();
      const first = describeSent(await nextCall(1));
      await waitFor(() => expect(storeRef.current.updateSavedSettlement).toHaveBeenCalled());
      refresh();
      record(`R14 DM share, untick + Save details, then Refresh (${reactive ? 'reactive parent' : 'stale prop'})`, { theSave: first, theRefresh: describeSent(await nextCall(2)) });
    });
    test(`R15 a public share; the box TICKED and "Save gallery details"; then "Refresh snapshot now" (${reactive ? 'the parent re-renders' : 'the saved entry does NOT move'})`, async () => {
      await mount({ shareDm: false, overrides: heldPublic(), reactive });
      toggleSwitch();
      saveDetails();
      const first = describeSent(await nextCall(1));
      await waitFor(() => expect(storeRef.current.updateSavedSettlement).toHaveBeenCalled());
      refresh();
      record(`R15 public share, tick + Save details, then Refresh (${reactive ? 'reactive parent' : 'stale prop'})`, { theSave: first, theRefresh: describeSent(await nextCall(2)) });
    });
  }
  test('R13 the row\'s switch off, a DM-wide copy held, the box ticked (not saved), then curate Done', async () => {
    await mount({ shareDm: false, overrides: heldDmWide() });
    toggleSwitch();
    await curateDone();
    record('R13 switch off->on unsaved, curate Done, DM-wide copy held', describeSent(await nextCall(1)));
  });
  // (LL-17) the import box's own words on a frozen share, as the same dialog prints them.
  test('W1 the words of the import box (a frozen share)', async () => {
    await mount({ shareDm: false, overrides: heldPublic() });
    const box = screen.getByLabelText('Allow others to import this settlement');
    record('W1 the import box, a frozen share', { disabled: box.disabled, text: (box.closest('label')?.textContent || '').replace(/\s+/g, ' ').trim() });
  });
});
