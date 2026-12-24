/** @vitest-environment jsdom */
/**
 * EVERY NAME TELLS (the owner's words of 05:03 to 05:05 UTC on 2026-12-24: "the above what changed is the description of what the mouse is hovering
 * over ... it remains consistent for all similar pages", "And it dissapears bringing what changed back to the top if not hovering over anything on that
 * page"). On each of the six pages that change a settlement, for a town and for a village: the mouse over any name listed tells at least one
 * sentence of it, and with the mouse on none the column begins at "What changes".
 */
import React from 'react';
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => ({ ...(await importOriginal()), persistSaveUpdate: async () => true }));

import TownAddingPage from '../../src/components/townPages/TownAddingPage.jsx';
import WhatChanges from '../../src/components/townPages/WhatChanges.jsx';
import { useStore } from '../../src/store/index.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig } from '../../src/domain/density/densityCreateBoundary.js';
import { atWidth, forged, laySaved, named, chosenOf } from './placePagesSupport.jsx';

const VILLAGE = JSON.parse(JSON.stringify(generateSettlementPipeline({ ...birthConfig({ settType: 'village', terrainOverride: 'plains', tradeRouteAccess: 'river', monsterThreat: 'frontier' }) }, null, { seed: 'every-name-1', customContent: {} })));
const TOWNS = { 'a town': forged(), 'a village': VILLAGE };
const PAGES = ['institution', 'crisis', 'trade', 'powers', 'place', 'resources'];

beforeEach(() => { atWidth(1440); });
afterEach(() => { cleanup(); act(() => { useStore.setState({ settlement: null, savedSettlements: [], activeSaveId: null, townEdit: null }); }); });

const over = (name) => fireEvent.pointerEnter(name, { pointerType: 'mouse' });
/** The sentences said of the name itself. */
const told = (page) => [...page.querySelectorAll('.tp-told > p')].map((e) => e.textContent).join(' ');

/** Every name the page lists as it stands, each asked by the mouse. */
function quiet(page) {
  return [...page.querySelectorAll('[data-town-choice]')].flatMap((name) => {
    over(name);
    // the facts beside it (a label and its value) are no sentence; the catalogue's words of a resource carry no stop
    const [head, line] = [page.querySelector('.tp-told h3')?.textContent, told(page)];
    return head && line.trim().split(/\s+/).length > 2 ? [] : [`${name.getAttribute('data-town-choice')}: ${line}`];
  });
}

describe.each(Object.entries(TOWNS))('%s', (_what, settlement) => {
  test.each(PAGES)('%s: every name tells a sentence', async (kind) => {
    laySaved(JSON.parse(JSON.stringify(settlement)));
    const { container } = render(<TownAddingPage kind={kind} saveId="s1" onClose={() => {}} />);
    await waitFor(() => { if (!container.querySelector('[data-town-choice]')) throw new Error('not open yet'); });
    const page = container.querySelector('[data-town-page]');
    if (kind !== 'powers') expect(page.querySelector('.tp-pick').textContent).toMatch(/^What changes/); // nothing is hovered over
    if (kind === 'institution') fireEvent.click([...page.querySelectorAll('.tp-sizes button')].find((b) => b.textContent === 'All sizes'));
    if (kind === 'place') {
      // the two answers about the resources stand once another land is chosen; the Compendium's words come a moment after the page
      fireEvent.click(named(page, chosenOf(page).includes('terrain:desert') ? 'terrain:hills' : 'terrain:desert'));
      over(named(page, 'size:city'));
      await waitFor(() => expect(told(page)).toContain('A major centre'), { timeout: 30_000 });
      expect(named(page, 'resources:land')).not.toBeNull();
    }
    expect(page.querySelectorAll('[data-town-choice]').length).toBeGreaterThan(3);
    expect(quiet(page)).toEqual([]);
    if (kind === 'trade') {
      fireEvent.click([...page.querySelectorAll('.tp-sizes button')].find((b) => b.textContent === 'Imports'));
      expect(quiet(page)).toEqual([]);
    }
    // the mouse on nothing: what it told is gone, and "What changes" stands at the top again
    const last = [...page.querySelectorAll('[data-town-choice]')].pop();
    fireEvent.pointerLeave(last, { pointerType: 'mouse' });
    await waitFor(() => expect(page.querySelector('.tp-told').textContent).toBe(''));
  }, 60_000);
});

test('where a choice stands and nothing follows from it, the column says that nothing else changes', () => {
  const told = { added: [], changed: [], removed: [], left: [], warn: [], rulers: [], prices: [] };
  expect(render(<WhatChanges told={told} alone />).container.textContent).toBe('Nothing else changes.');
  cleanup();
  expect(render(<WhatChanges told={{ ...told, changed: ['Outlook'] }} alone />).container.textContent).toBe('Nothing else comes or goes.');
  cleanup();
  expect(render(<WhatChanges told={{ ...told, changed: ['Outlook'], added: ['A mill'] }} alone />).container.textContent).toBe('Also addedA mill');
  cleanup();
  expect(render(<WhatChanges told={{ ...told, prices: [['Costs more', 'Bread']] }} alone />).container.textContent).toBe('Costs moreBread'); // a price that moves is a change
});
