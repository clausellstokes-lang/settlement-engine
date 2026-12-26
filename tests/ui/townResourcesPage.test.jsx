/** @vitest-environment jsdom */
/**
 * "CHANGE RESOURCES" (the owner's order 99 of 2026-12-24): opened from the Resources page's Actions; every resource of the catalogue in Create's
 * groups, the settlement's own chosen, in red what its land and route do not give; each added, removed, set to "Abundant" or "Depleted".
 */
import React from 'react';
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => ({ ...(await importOriginal()), persistSaveUpdate: async () => true }));

import { useStore } from '../../src/store/index.js';
import { groundStands } from '../../src/domain/facts/groundsStanding.js';
import { RESOURCE_DATA } from '../../src/data/goods/identity.js';
import { resourceDisplayName } from '../../src/domain/display/resourceDisplayName.js';
import { resourcesOfLand, resourceStateOf } from '../../src/domain/townEdit/placeFit.js';
import { groundsOf } from '../../src/components/new/tabs/resourcesView.js';
import { actOf, atWidth, chosenOf, closed, Dossier, forged, hadOf, laySaved, named, openPage, row, saveReady } from './placePagesSupport.jsx';

const TOWN = forged();
const copy = (v) => JSON.parse(JSON.stringify(v));
const open = () => openPage('resources', 'Change resources');
const stateMark = (page, key, state) => page.querySelector(`[data-town-states="${key}"] [data-town-state="${state}"]`);
const spoken = (button) => button.getAttribute('aria-label') ?? button.textContent;
/** The states behind black and behind grey, of one resource. */
const statesOf = (page, key) => ['abundant', 'depleted'].map((state) => { const b = stateMark(page, key, state); return b.getAttribute('aria-pressed') === 'true' ? 'black' : b.hasAttribute('data-blot-had') ? 'grey' : 'plain'; });
const OWN = TOWN.config.nearbyResources;
const absent = Object.keys(RESOURCE_DATA).filter((k) => !OWN.includes(k));

beforeEach(() => { atWidth(1440); laySaved(copy(TOWN)); });
afterEach(() => { cleanup(); act(() => { useStore.setState({ settlement: null, savedSettlements: [], activeSaveId: null, townEdit: null }); }); });

describe('"Change resources"', () => {
  test('stands in the Actions of Resources, not at a phone\'s width and not for a reader', () => {
    const { container } = render(<Dossier tab="resources" />);
    expect(actOf(container, 'Change resources')).not.toBeNull();
    atWidth(390);
    expect(actOf(container, 'Change resources')).toBeNull();
    cleanup(); atWidth(1440);
    expect(actOf(render(<Dossier tab="resources" door={false} />).container, 'Change resources')).toBeNull();
  });

  test('every resource once, by group, A to Z, its own chosen, the rest of the land\'s in black and what it does not give in red', async () => {
    const { page } = await open();
    expect(page.querySelector('.ek-page__top').textContent).toMatch(/^Change resourcesPress a name to add or remove it\. When you.re done, press Save/);
    expect([...page.querySelectorAll('h3')].map((h) => h.textContent)).toEqual(['Land', 'Underground', 'Water', 'Special']);
    const all = [...page.querySelectorAll('[data-town-choice]:not([data-town-state])')];
    expect(all.map((b) => b.getAttribute('data-town-choice')).sort()).toEqual(Object.keys(RESOURCE_DATA).sort());
    for (const g of page.querySelectorAll('.tp-names')) {
      const words = [...g.querySelectorAll('[data-town-choice]:not([data-town-state])')].map((b) => b.textContent);
      expect(words).toEqual([...words].sort((a, b) => a.localeCompare(b, 'en')));
    }
    expect(chosenOf(page).sort()).toEqual([...OWN].sort());
    const given = resourcesOfLand('forest', 'road');
    expect(all.filter((b) => b.hasAttribute('data-town-red')).map((b) => b.getAttribute('data-town-choice')).sort()).toEqual(absent.filter((k) => !given.has(k)).sort());
    expect([...page.querySelectorAll('[data-town-states]')].map((e) => e.getAttribute('data-town-states')).sort()).toEqual([...OWN].sort());
  });

  test('added, set, set back, taken out, and saved in one press', async () => {
    const { container, page } = await open();
    // 2026-12-25 (round 2, road, class 5): the first that this land can hold, since the sea's fishing grounds count at the sea alone
    const more = absent.find((k) => groundStands(TOWN.config, k)); const [first, second] = OWN;
    fireEvent.click(named(page, more));
    await saveReady(container);
    fireEvent.focus(named(page, more));
    expect(page.querySelector('.tp-pick').textContent).toContain(RESOURCE_DATA[more].desc);
    fireEvent.click(stateMark(page, more, 'abundant'));
    await waitFor(() => expect(statesOf(page, more)).toEqual(['black', 'plain']), { timeout: 20_000 });
    fireEvent.click(stateMark(page, first, 'depleted'));
    fireEvent.click(named(page, second));
    // what is taken out keeps its blot, in grey, and says so when it is spoken; what is put in has none to keep
    await waitFor(() => expect(hadOf(page)).toEqual([second]), { timeout: 20_000 });
    expect(spoken(named(page, second))).toBe(`${resourceDisplayName(second)}, what it had`);
    expect(statesOf(page, first)).toEqual(['plain', 'black']);
    // the column names no press above "What changes" (the owner's words of about 05:03 UTC on 2026-12-24)
    expect([...page.querySelectorAll('.tp-follows > *')][0].textContent).toBe('What changes');
    // one of the two at most, and a second press takes it off
    fireEvent.click(stateMark(page, more, 'depleted'));
    await waitFor(() => expect(stateMark(page, more, 'abundant').getAttribute('aria-pressed')).toBe('false'), { timeout: 20_000 });
    fireEvent.click(stateMark(page, more, 'depleted'));
    await waitFor(() => expect(statesOf(page, more)).toEqual(['plain', 'plain']), { timeout: 20_000 });
    fireEvent.click(stateMark(page, more, 'abundant'));
    await waitFor(() => expect(statesOf(page, more)).toEqual(['black', 'plain']), { timeout: 20_000 });
    await saveReady(container);
    fireEvent.click(actOf(container, 'Save'));
    await closed(container);
    const { config } = row().settlement;
    expect([more, first, second].map((k) => resourceStateOf(config, k))).toEqual(['abundant', 'depleted', 'none']);
    const grounds = groundsOf(row().settlement);
    expect(grounds.abundant).toEqual([more]);
    expect(grounds.available.sort()).toEqual(OWN.filter((k) => k !== first && k !== second && resourceStateOf(TOWN.config, k) === 'there').sort());
  });

  test('the state it had keeps the grey while another stands, and each state tells what it does', async () => {
    const [key] = OWN;
    const held = copy(TOWN);
    for (const home of [held.config, held._config]) home.nearbyResourcesDepleted = [key];
    laySaved(held);
    const { container, page } = await open();
    expect(statesOf(page, key)).toEqual(['plain', 'black']);
    fireEvent.click(stateMark(page, key, 'abundant'));
    await saveReady(container);
    expect(statesOf(page, key)).toEqual(['black', 'grey']);
    expect(spoken(stateMark(page, key, 'depleted'))).toBe(`Depleted: ${resourceDisplayName(key)}, what it had`);
    const told = (state) => { fireEvent.pointerEnter(stateMark(page, key, state), { pointerType: 'mouse' }); return page.querySelector('.tp-told').textContent; };
    expect([told('abundant'), told('depleted')]).toEqual(['AbundantIt gives one and a half times the usual.', 'DepletedIt gives at most a quarter of the usual, and nothing to sell.']);
    fireEvent.click(stateMark(page, key, 'depleted'));
    await waitFor(() => expect(page.querySelector('[data-town-nothing-chosen]')).not.toBeNull(), { timeout: 20_000 });
    expect(statesOf(page, key)).toEqual(['plain', 'black']);
  });

  test('in a siege "Abundant" tells that the Resources page does not say it now', async () => {
    laySaved({ ...copy(TOWN), stress: [{ type: 'under_siege' }] });
    const { page } = await open();
    fireEvent.pointerEnter(stateMark(page, OWN[0], 'abundant'), { pointerType: 'mouse' });
    expect(page.querySelector('.tp-told').textContent).toBe('AbundantIt gives one and a half times the usual. While the siege lasts, the Resources page calls it available.');
  });

  test('a good that is still made, sold or bought there is nothing left behind', async () => {
    const { container, page } = await open();
    const now = () => useStore.getState().townEdit.steps[0].town.settlement.economicState;
    const left = () => page.querySelector('[data-town-left]')?.textContent ?? '';
    expect(TOWN.economicState.primaryImports).toContain('Iron');
    fireEvent.click(named(page, 'iron_deposits'));
    await saveReady(container);
    // bought before, its own now
    expect([now().primaryImports.includes('Iron'), now().localProduction.includes('iron')]).toEqual([false, true]);
    expect(left()).not.toMatch(/\bIron,/); // anchored: the step before is found to have moved the iron
    // its own no more, and bought again under a longer name
    fireEvent.click(stateMark(page, 'iron_deposits', 'depleted'));
    await waitFor(() => expect(now().localProduction.includes('iron')).toBe(false), { timeout: 20_000 });
    await saveReady(container);
    expect(now().primaryImports.some((label) => /^Iron/.test(label))).toBe(true);
    expect(left()).not.toMatch(/\bIron\b[^,]*,/); // anchored: the imports are found to hold it on the line above
  });

  test('pressed there and back is no change', async () => {
    const { container, page } = await open();
    const [first] = OWN;
    fireEvent.click(named(page, first));
    await saveReady(container);
    fireEvent.click(named(page, first));
    await waitFor(() => expect(page.querySelector('[data-town-nothing-chosen]')).not.toBeNull(), { timeout: 20_000 });
    expect(chosenOf(page).sort()).toEqual([...OWN].sort());
    expect(actOf(container, 'Save').disabled).toBe(true);
  });
});
