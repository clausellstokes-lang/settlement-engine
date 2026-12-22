/** @vitest-environment jsdom */
/**
 * tests/ui/hideGoesFirstRoads.test.jsx: THE PLAIN ROADS OF H2 AND H3 (LIFT 3). A power renamed in the Library and a snapshot
 * restored, where the town holds no share overrides or there is no cloud: no read, no first write, and no wait. And the Versions
 * page's own part: a restore whose answer comes later is told by the page's existing line, one restore at a time.
 */
import React, { act } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const H = vi.hoisted(() => ({ detail: /** @type {any} */ (null), closes: 0, batches: /** @type {any[]} */ ([]) }));
vi.mock('../../src/store/shareVeilFirst.js', () => ({ closeShareFirst: async () => { H.closes += 1; return { ok: false }; }, writeCarried: () => {} }));
vi.mock('../../src/components/SettlementDetail', () => ({ default: (/** @type {any} */ props) => { H.detail = props; return null; } }));
vi.mock('../../src/lib/flags.js', async (orig) => ({ ...(/** @type {any} */ (await orig())), flag: () => true }));

const { saves: savesService } = await import('../../src/lib/saves.js');
const { useStore } = await import('../../src/store/index.js');
const { default: SettlementsPanel } = await import('../../src/components/SettlementsPanel.jsx');
const { default: VersionsTab } = await import('../../src/components/settlement/VersionsTab.jsx');
const { writeShareVeil } = await import('../../src/domain/display/galleryVeil.js');
const { t } = await import('../../src/copy/index.js');

const OV = () => writeShareVeil({}, [{ address: 'field:faction:faction.zq_old:description', hidden: true }]);
const town = (/** @type {string} */ power) => ({ id: 'zq', name: 'Ashby', tier: 'town', npcs: [], institutions: [], powerStructure: { factions: [{ faction: power, name: power }] } });
const rowOf = (/** @type {any} */ overrides, /** @type {string} */ power = 'Zq Old') => ({ id: 'zq-row', name: 'Ashby', tier: 'town', accessState: 'active', settlement: town(power), gallery_member_overrides: overrides,
  versionHistory: [{ id: 'snap-1', ts: 1, label: 'Before', settlement: town('Zq Old') }], campaignState: { phase: 'draft', eventLog: [] } });
const was = { list: savesService.list, mutateBatch: savesService.mutateBatch, update: savesService.update, isConfigured: savesService.isConfigured };
const revert = useStore.getState().revertToSnapshot;
beforeEach(() => {
  H.closes = 0; H.batches = []; H.detail = null;
  savesService.mutateBatch = async (/** @type {any} */ b) => { H.batches.push(b); };
  savesService.update = async () => {};
});
afterEach(() => { cleanup(); Object.assign(savesService, was); useStore.setState({ revertToSnapshot: revert }); });
const power = () => useStore.getState().savedSettlements[0].settlement.powerStructure.factions[0].faction;
const PLAIN = /** @type {const} */ ([['no share overrides', null, true], ['no cloud', OV(), false]]);

describe('the Library\'s rename of a power', () => {
  const open = async (/** @type {any} */ overrides, /** @type {boolean} */ cloud) => {
    savesService.isConfigured = cloud;
    savesService.list = async () => [rowOf(overrides)];
    useStore.setState((/** @type {any} */ s) => ({ auth: { ...s.auth, user: { id: 'u1' }, tier: 'premium', loading: false }, savedSettlementsOwnerId: 'u1', campaigns: [], campaignsLoaded: true,
      getSettlementDeletionBlock: () => null, getCampaignMembershipBlock: () => null, getCampaignMutationBlock: () => null, applyCosmeticRename: () => {} }));
    await act(async () => { render(<SettlementsPanel onNavigate={() => {}} routeId="zq-row" />); });
    await waitFor(() => expect(H.detail?.detail?.saveData?.id).toBe('zq-row'));
  };
  test.each(PLAIN)('%s: laid and sent in the same turn, no row closed', async (_what, overrides, cloud) => {
    await open(overrides, cloud);
    act(() => { H.detail.applyRename('faction', 'x', 'Zq Old', 'Zq New'); });
    expect([power(), H.batches.length, H.closes]).toEqual(['Zq New', 1, 0]);
  });
  test('the control: overrides held and a cloud, the row is closed first; refused, nothing is laid or sent', async () => {
    await open(OV(), true);
    await act(async () => { H.detail.applyRename('faction', 'x', 'Zq Old', 'Zq New'); await waitFor(() => expect(H.closes).toBe(1)); });
    expect([power(), H.batches.length]).toEqual(['Zq Old', 0]);
  });
});

describe('a snapshot restored', () => {
  const seat = (/** @type {any} */ overrides, /** @type {boolean} */ cloud) => {
    savesService.isConfigured = cloud;
    useStore.setState({ activeSaveId: 'zq-row', settlement: town('Zq New'), phase: 'draft', eventLog: [], savedSettlements: [rowOf(overrides, 'Zq New')] });
    return useStore.getState().revertToSnapshot({ saveId: 'zq-row', snapshotId: 'snap-1' });
  };
  test.each(PLAIN)('%s: restored at once, the answer no promise, no row closed', (_what, overrides, cloud) => {
    const answer = /** @type {any} */ (seat(overrides, cloud));
    expect([answer.ok, power(), H.closes]).toEqual([true, 'Zq Old', 0]);
  });
  test('the control: overrides held and a cloud, the row is closed first; refused, the bare false and nothing restored', async () => {
    expect(await seat(OV(), true)).toBe(false);
    expect([power(), H.closes]).toEqual(['Zq New', 1]);
  });
  test('the Versions page tells a later refusal by its own line, and presses once', async () => {
    /** @type {(v: any) => void} */ let answer = () => {};
    const asked = vi.fn(() => new Promise((r) => { answer = r; }));
    useStore.setState({ revertToSnapshot: /** @type {any} */ (asked) });
    render(<VersionsTab save={rowOf(OV())} />);
    // RE-AIMED (MERGE 2): the verb and the question's press by their new words (the second pass, sheet 10, rows 1162 to 1181)
    fireEvent.click(screen.getByRole('button', { name: 'Restore this snapshot' }));
    const yes = screen.getByRole('button', { name: 'Restore' });
    fireEvent.click(yes); fireEvent.click(yes);
    expect(asked).toHaveBeenCalledTimes(1);
    expect(screen.queryByText(t('errors.snapshotRestoreFail'))).toBeNull(); // anchored: the same line is found below
    await act(async () => { answer(false); });
    expect(screen.getByText(t('errors.snapshotRestoreFail'))).toBeTruthy();
  });
});
