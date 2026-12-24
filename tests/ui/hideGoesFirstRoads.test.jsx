/** @vitest-environment jsdom */
/**
 * tests/ui/hideGoesFirstRoads.test.jsx: THE PLAIN ROADS OF H2 AND H3 (LIFT 3). A power renamed in the Library and a snapshot
 * * laid back (RE-AIMED, VERSIONS, 2026-12-24: a version restored by its own road), where the town holds no share overrides: no first
 * write; without a cloud, no road at all. A version restored has no first write at all: the server closes in the same act. And the preview's own part: a restore whose answer comes later is told by its line, one at a time.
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
const { default: VersionPreview } = await import('../../src/components/settlement/VersionPreview.jsx');
const { layWholeState } = await import('../../src/store/wholeStateWrite.js');
const { layVersion } = await import('../../src/domain/versions/layVersion.js');
const { writeShareVeil } = await import('../../src/domain/display/galleryVeil.js');
const { VERSION_REFUSALS } = await import('../../src/copy/versions.js');

const OV = () => writeShareVeil({}, [{ address: 'field:faction:faction.zq_old:description', hidden: true }]);
const town = (/** @type {string} */ power) => ({ id: 'zq', name: 'Ashby', tier: 'town', npcs: [], institutions: [], powerStructure: { factions: [{ faction: power, name: power }] } });
const rowOf = (/** @type {any} */ overrides, /** @type {string} */ power = 'Zq Old') => ({ id: 'zq-row', name: 'Ashby', tier: 'town', accessState: 'active', settlement: town(power), gallery_member_overrides: overrides,
  timestamp: 't0', dossier_edits: [], aiData: {}, campaignState: { phase: 'draft', eventLog: [] } });
const was = { list: savesService.list, mutateBatch: savesService.mutateBatch, update: savesService.update, isConfigured: savesService.isConfigured, read: savesService.read, restoreState: savesService.restoreState };
beforeEach(() => {
  H.closes = 0; H.batches = []; H.detail = null;
  savesService.mutateBatch = async (/** @type {any} */ b) => { H.batches.push(b); };
  savesService.update = async () => {};
});
afterEach(() => { cleanup(); Object.assign(savesService, was); });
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

describe('a version restored', () => {
  /** @type {any[]} */ let sent = [];
  const seat = (/** @type {any} */ overrides, /** @type {boolean} */ cloud) => {
    const row = rowOf(overrides, 'Zq New');
    sent = [];
    savesService.isConfigured = cloud;
    savesService.read = /** @type {any} */ (async () => structuredClone(row));
    savesService.restoreState = cloud ? /** @type {any} */ (async (/** @type {any[]} */ ...a) => { sent.push(a[2]); return { row: { ...structuredClone(row), settlement: a[2].settlement, timestamp: 't1' } }; }) : null;
    useStore.setState((/** @type {any} */ s) => ({ auth: { ...s.auth, user: { id: 'u1' } }, activeSaveId: 'zq-row', settlement: town('Zq New'), phase: 'draft', eventLog: [], savedSettlements: [row] }));
    return row;
  };
  const restore = () => layWholeState(useStore.getState, useStore.setState, 'zq-row', (row) => layVersion({ data: town('Zq Old') }, row));
  test('no share overrides: restored, no row closed', async () => {
    seat(null, true);
    expect([(await restore()).told, power(), sent.length, H.closes]).toEqual(['done', 'Zq Old', 1, 0]);
  });
  test('no cloud: no version is kept there, and nothing is laid', async () => {
    seat(OV(), false);
    expect([(await restore()).told, power(), sent.length, H.closes]).toEqual(['refused', 'Zq New', 0, 0]);
  });
  test('share overrides held: one act alone, no row closed before it', async () => {
    seat(OV(), true);
    expect([(await restore()).told, power(), sent.length, H.closes]).toEqual(['done', 'Zq Old', 1, 0]);
  });
  test('the preview tells a later refusal by its own line, and presses once', async () => {
    const row = seat(null, true);
    /** @type {(v: any) => void} */ let answer = () => {};
    const asked = vi.fn(() => new Promise((_, no) => { answer = no; }));
    savesService.restoreState = /** @type {any} */ (asked);
    const copy = { data: town('Zq Old') };
    const shown = { saveId: 'zq-row', version: { id: 'v1', at: '2026-12-20T14:00:00Z', name: 'Before', kind: 'hand' }, copy, state: layVersion(copy, row) };
    render(<VersionPreview shown={/** @type {any} */ (shown)} hookNames={{}} onExit={() => {}} />);
    const press = screen.getAllByRole('button', { name: 'Restore' })[0];
    fireEvent.click(press); fireEvent.click(press);
    await waitFor(() => expect(asked).toHaveBeenCalledTimes(1));
    expect(screen.queryByText(VERSION_REFUSALS.not_restored)).toBeNull(); // anchored: the same line is found below
    await act(async () => { answer(new Error('refused')); });
    expect((await screen.findAllByText(VERSION_REFUSALS.not_restored)).length).toBeGreaterThan(0);
    expect([asked.mock.calls.length, power()]).toEqual([1, 'Zq New']);
  });
});
