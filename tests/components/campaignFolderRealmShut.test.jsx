/** @vitest-environment jsdom */
/**
 * campaignFolderRealmShut.test.jsx: A CAMPAIGN'S FOLDER OFFERS NOTHING THAT ONLY THE CLOSED REALM PAGE SHOWS (MEND 1 (F8); the
 * twenty-fifth chair's order of 2026-12-21). While DOOR.REALM is closed: no links between settlements, no "Import notes"; opened,
 * both as before; the record is the same either way. On a phone the empty folder does not send the reader to "Select".
 * RE-AIMED (the owner, 2026-12-24): a settlement's row has no "Actions", so a settlement goes into a campaign by "Select" and "Add
 * to campaign", and the empty folder's second sentence says so; "Books and export" unfolds buttons, no menu.
 */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

const M = vi.hoisted(() => ({ open: false, phone: false }));
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, doorClosed: (name) => (name === actual.DOOR.REALM && M.open ? false : actual.doorClosed(name)) };
});
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => M.phone, getIsMobile: () => M.phone }));
import { CampaignFolder } from '../../src/components/settlements/CampaignFolder.jsx';
import { DOOR, doorClosed } from '../../src/lib/underDevelopment.js';
import { useStore } from '../../src/store/index.js';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';

const town = (id, name) => ({ id, name, tier: 'town', settlement: { id, name, tier: 'town', npcs: [], factions: [], neighbourNetwork: [] } });
const TWO = [town('a', 'Zq Ash'), town('b', 'Zq Birch')];
const campaign = Object.freeze({ id: 'c1', name: 'Zq Realm', accessState: 'active', settlementIds: ['a', 'b'], createdAt: '2026-12-01T00:00:00Z' });
const folder = (settlements) => render(<CampaignFolder campaign={campaign} settlements={settlements} allModifiers={new Map()} campaigns={[campaign]} canManageCampaigns
  addToCampaign={() => {}} removeFromCampaign={() => {}} onViewSettlement={() => {}} toggleCollapsed={() => {}} onDiscoverRegional={() => {}} />);

beforeEach(async () => { await preloadCampaignRuntimeForStore(useStore); });
afterEach(() => { cleanup(); M.open = false; M.phone = false; });

const drawn = () => {
  const books = screen.queryByRole('button', { name: /Books and export/ });
  if (books) fireEvent.click(books);
  return [!!screen.queryByRole('button', { name: /Suggest links/ }), !!screen.queryByRole('button', { name: 'Import notes' })];
};

describe('a campaign\'s folder and the Realm\'s door', () => {
  it('closed, as this build has it: neither is drawn; the folder and its settlements stand', () => {
    expect(doorClosed(DOOR.REALM)).toBe(true);
    folder(TWO);
    expect(screen.getAllByText('Zq Ash').length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: 'Rename Zq Realm' })).toBeTruthy();
    expect(drawn()).toEqual([false, false]);
  });
  it('opened: both are drawn as before', () => {
    M.open = true;
    folder(TWO);
    expect(drawn()).toEqual([true, true]);
  });
  it('the empty folder: at a desk its second sentence, on a phone the first alone', () => {
    folder([]);
    expect(screen.getByText('No settlements in this campaign. Press “Select” to add some.')).toBeTruthy();
    cleanup(); M.phone = true;
    folder([]);
    expect(screen.getByText('No settlements in this campaign.')).toBeTruthy();
  });
});
