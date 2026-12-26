/** @vitest-environment jsdom */
/**
 * tests/components/publicChronicleTab.test.jsx: NO CHRONICLE ON A SHARED PAGE (CHRONICLE 1; the owner's word of 2026-12-23, "Chronicles does not
 * show in shared").
 *
 * RE-AIMED to that order: these cases held the tab "Chronicle" a public dossier drew from the column of migration 032. Now a shared page
 * handed one all the same draws no "Chronicle" and no "Notes", in either mode, and prints no line of it; and the maker's own feed is what it was, a
 * settlement with no save entry having none.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

const mocks = vi.hoisted(() => ({
  storeState: {
    settlement: null,
    savedSettlements: [],
    userPrefs: {},
  },
}));

vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.storeState);
  useStore.getState = () => mocks.storeState;
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
// The default landing tab — not under test; stub so the suite doesn't depend
// on OverviewTab's data needs.
vi.mock('../../src/components/new/tabs/OverviewTab', () => ({
  default: () => <div data-testid="overview-stub" />,
}));

import PublicDossierView from '../../src/components/PublicDossierView.jsx';
import { collectChronicle } from '../../src/components/OutputContainer.jsx';

// A list a page could still be handed; gallery.js hands an empty one.
const publicChronicle = [
  {
    appliedAt: '2026-02-03T00:00:00Z',
    narrativeSummary: 'A tremor damaged the granary.',
    event: { id: 'evt-1', type: 'natural_disaster', cause: 'world_event' },
  },
  {
    appliedAt: '2026-02-10T00:00:00Z',
    narrativeSummary: 'The party cleared the flooded mine.',
    event: { id: 'evt-2', type: 'mine_cleared', cause: 'party_action', partyCaused: true },
  },
];

const dossier = () => ({
  name: 'Bramblefen',
  tier: 'town',
  publishedAt: '2026-01-01T00:00:00Z',
  viewCount: 3,
  shareDm: false, // → playerView
  settlement: { name: 'Bramblefen', tier: 'town', population: 1200 },
  chronicle: publicChronicle,
});

afterEach(cleanup);

describe('a shared page has no chronicle, whatever it is handed', () => {
  for (const [what, over] of [['as a player reads it', {}], ['with everything shown', { shareDm: true }], ['with an empty list', { chronicle: [] }]]) {
    test(what, async () => {
      render(<PublicDossierView dossier={{ ...dossier(), ...over }} showHeader={false} />);
      expect(await screen.findByText('Summary')).toBeTruthy();
      // The maker's own tabs stay off the page: the strings are the tab strip's own labels (OutputContainer.jsx).
      for (const label of ['Chronicle', 'GM’s Tab', 'GM notes', 'Enhancement', 'Versions']) expect(screen.queryByText(label), label).toBeNull(); // anchored: the tab strip is found ("Summary") above
      for (const line of [/tremor damaged/, /cleared the flooded mine/, /natural disaster/, /No chronicle yet/, /No changes here/]) expect(screen.queryByText(line)).toBeNull(); // anchored: the page is drawn, above
    });
  }
});

describe('collectChronicle: the maker\'s events of play', () => {
  const settlement = { recentEvents: [] };
  const ownerEntry = { appliedAt: '2026-01-05T00:00:00Z', narrativeSummary: 'Owner-authored festival.', event: { id: 'own-1', type: 'festival', cause: 'authoring' } };

  test('a saved settlement\'s log is read, newest first, by the shared chronicleFeed helper', () => {
    const feed = collectChronicle({ campaignState: { startedAt: '2026-01-01T00:00:00Z', eventLog: [ownerEntry, ...publicChronicle] } }, settlement);
    expect(feed.map((e) => e.id)).toEqual(['evt-2', 'evt-1', 'own-1']);
    expect(feed[0]).toMatchObject({ title: 'mine_cleared', summary: 'The party cleared the flooded mine.', partyCaused: true, source: 'party' });
    expect(feed[1]).toMatchObject({ title: 'natural_disaster', summary: 'A tremor damaged the granary.', source: 'manual' });
  });

  test('a saved settlement with no log, and no saved settlement at all, have an empty feed', () => {
    expect(collectChronicle({ campaignState: { startedAt: '2026-01-01T00:00:00Z' } }, settlement)).toEqual([]);
    expect(collectChronicle(null, settlement)).toEqual([]);
  });
});

describe('what is said before an enhancement is sent (sibling rename pin)', () => {
  // RE-AIMED (the owner's order of 2026-12-26): the question "Send campaign context?" is a row and a line of the order that every enhancement
  // is confirmed in (enhance/OrderSheet.jsx, its words in copy/enhance.js); the pin follows the copy.
  test('the order names the maker\'s instructions, says that the facts stay and that GM notes are never sent, and never speaks of AI guidance', async () => {
    const { readFileSync } = await import('node:fs');
    const { join } = await import('node:path');
    // import.meta.url is not a file: URL under jsdom; vitest runs from the repo root.
    const read = (/** @type {string[]} */ ...p) => readFileSync(join(process.cwd(), 'src', ...p), 'utf8');
    const words = read('copy', 'enhance.js');
    expect(words).toMatch(/instructions: 'Your instructions'/);
    expect(words).toMatch(/The settlement’s facts stay as they are, and GM notes are never sent\./);
    const order = read('components', 'enhance', 'OrderSheet.jsx');
    expect(order).toMatch(/\[w\.instructions, ENHANCE\.instructions\(words\)\]/);
    expect(order).toMatch(/ENHANCE\.facts/);
    // And no stale words of the old question stand in either, or in the container it was asked in.
    for (const src of [words, order, read('components', 'OutputContainer.jsx')]) expect(src).not.toMatch(/Send (AI guidance|campaign context)\?/); // anchored: each file is read above
  });
});
