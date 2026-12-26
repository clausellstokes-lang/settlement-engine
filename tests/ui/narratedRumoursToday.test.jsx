/** @vitest-environment jsdom */
/**
 * narratedRumoursToday.test.jsx: THE PAGE RUMOURS WITH THE NARRATED TEXT ON, in one visit: the maker rewords one rumour, deletes one and adds one, and the
 * open page tells them so at once, though the narrated copy is as old as its narration (R1 voices, the third reading, points 2 and 3).
 */
import React, { act } from 'react';
import { afterEach, beforeAll, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';

vi.mock('../../src/lib/supabase.js', async () => (await import('./lookPatternGuard.js')).supabaseStub());

import OutputContainer, { TAB_GROUPS } from '../../src/components/OutputContainer.jsx';
import { loadVoices } from '../../src/components/primitives/CardVoice.jsx';
import { useStore } from '../../src/store/index.js';
import { curly } from '../../src/domain/display/townText.js';
import { townRumorWordsOf } from '../../src/domain/rumors/rumorWords.js';
import { townRumorsOf } from '../../src/domain/rumors/townRumors.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { bornAs, loadGenerationLawPayloads } from '../helpers/round1Births.js';

/** @type {any} */ let town;
beforeAll(async () => {
  window.HTMLElement.prototype.scrollIntoView = function () {};
  window.scrollTo = () => {};
  await loadGenerationLawPayloads();
  town = { ...JSON.parse(JSON.stringify(bornAs('town', 'narrated-town-1'))), id: 'row-1' };
  await loadVoices();
}, 120000);
afterEach(cleanup);

const text = (/** @type {Element | null} */ el) => curly((el?.textContent || '').replace(/\s+/g, ' '));
const holds = (/** @type {any} */ settlement, /** @type {any} */ narration) => useStore.setState(/** @type {any} */ ({ settlement, activeSaveId: 'row-1', aiSettlement: narration, showNarrative: true, campaigns: [], getCampaignForSettlement: () => null, isSettlementClockBound: () => false,
  savedSettlements: [{ id: 'row-1', name: settlement.name, tier: settlement.tier, settlement, gallery_member_overrides: null, campaignState: { phase: 'draft', eventLog: [] } }] }));

test('one reworded, one deleted and one added stand on the open page at once', async () => {
  const narration = { ...structuredClone(town), thesis: 'A town by the water, told at length.' };
  holds(town, narration);
  const view = render(<OutputContainer settlement={town} saveId="row-1" />);
  const c = view.container;
  const group = /** @type {string} */ (Object.keys(TAB_GROUPS).find((g) => /** @type {any} */ (TAB_GROUPS)[g].tabs.includes('rumors')));
  if (!c.querySelector('#sf-tab-rumors')) await act(async () => { fireEvent.click(/** @type {Element} */ ([...c.querySelectorAll('[role="tab"], button')].find((b) => text(b).trim() === /** @type {any} */ (TAB_GROUPS)[group].label))); });
  await act(async () => { fireEvent.click(/** @type {Element} */ (c.querySelector('#sf-tab-rumors'))); });
  const page = () => text(c.querySelector('#sf-panel-rumors'));
  const [first, second] = townRumorWordsOf(town);
  await waitFor(() => expect(page()).toContain(curly(first.telling)), { timeout: 20000 });
  expect(page()).toContain(curly(second.telling));

  const [one, two] = townRumorsOf(town);
  const done = /** @type {any} */ (applyTownChange({ id: 'row-1', settlement: town }, { kind: 'edit-rumours', rumours: {
    edits: { [one.id]: { words: 'The mill turned by itself all night.' } }, added: [{ id: 'rumour.own.zq1', words: 'A wolf was seen at the ford.' }], removed: [two.id] } }));
  expect(done.ok, done.code).toBe(true);
  await act(async () => { holds(done.town.settlement, narration); view.rerender(<OutputContainer settlement={done.town.settlement} saveId="row-1" />); });
  await waitFor(() => expect(page()).toContain('The mill turned by itself all night.'));
  expect(page()).toContain('A wolf was seen at the ford.');
  expect(page()).not.toContain(curly(first.telling));
  expect(page()).not.toContain(curly(second.telling));
}, 60000);
