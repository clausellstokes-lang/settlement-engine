/** @vitest-environment jsdom */
/** storedLogKept.test.jsx: A STORED LOG IS KEPT WHEN AN OLDER SETTLEMENT IS BROUGHT FORWARD (NEW WORDS 4, row 202; lib/saves.js). */
import React, { act } from 'react';
import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

vi.mock('../../src/lib/sharedPage.js', () => ({
  fetchSharedPageStatus: async () => null, fetchSharedPagePreview: async () => null, updateSharedPage: async () => null,
}));
import { admitSupabaseSavedSettlementRows } from '../../src/lib/saves.js';
import MakerSharing from '../../src/components/gallery/MakerSharing.jsx';
import { SHARING } from '../../src/copy/sharing.js';
import { InRail } from '../security/editTabsInRail.jsx';

afterEach(cleanup);

const row = (campaignState) => ({
  id: '11111111-1111-4111-8111-111111111111', user_id: '22222222-2222-4222-8222-222222222222', name: 'Millbrook', tier: 'village',
  data: { name: 'Millbrook', tier: 'village', population: 141, npcs: [], institutions: [] }, config: {}, seed: 'zq',
  created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z', campaign_state: campaignState,
});
/** The row as the page holds it, and the line of row 202 the page prints for it. */
async function brought(campaignState) {
  const { entries } = await admitSupabaseSavedSettlementRows([row(campaignState)]);
  expect(entries, 'the row is admitted').toHaveLength(1);
  await act(async () => {
    render(<InRail><MakerSharing saveId={entries[0].id} save={entries[0]} settlement={entries[0].settlement} auth={{ user: { id: 'u' } }} /></InRail>);
  });
  return { state: entries[0].campaignState, line: document.querySelector('[data-sharing-chronicle]').textContent };
}

test('a row with a date of canon, one event and no phase keeps its event', async () => {
  const event = { id: 'e1', timestamp: '2026-02-01T00:00:00Z', narrativeSummary: 'The bridge fell.' };
  const { state, line } = await brought({ canonizedAt: '2026-01-15T00:00:00Z', eventLog: [event] });
  expect(state.eventLog).toEqual([event]);
  expect(line).toBe(SHARING.publicYouLine); // RE-AIMED (CHRONICLE 1, D): one line, whatever the log holds
});

test('a row with no log is given an empty one, as before', async () => {
  const { state, line } = await brought(null);
  expect(state.eventLog).toEqual([]);
  expect(line).toBe(SHARING.publicYouLine);
});

test('a stored log that is not a list is given an empty one, as a row with none', async () => {
  for (const eventLog of ['x', 7, true, { id: 'e1' }]) {
    const { state } = await brought({ canonizedAt: '2026-01-15T00:00:00Z', eventLog });
    expect(state.eventLog).toEqual([]);
    cleanup();
  }
});
