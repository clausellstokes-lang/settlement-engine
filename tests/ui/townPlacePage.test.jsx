/** @vitest-environment jsdom */
/**
 * "CHANGE SETTLEMENT" (the owner's orders 98, 99 and 126 of 2026-12-24): opened from the Overview's Actions; the name, the size, the number of people, the
 * terrain, the trade route and the regional threat, the settlement's own chosen; what does not go together in red and why; what changes told
 * before Save; one Save for all of it with the new name; Cancel and the question on leaving; no such page at a phone's width or for a reader.
 */
import React from 'react';
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => ({ ...(await importOriginal()), persistSaveUpdate: async () => true }));

import { useStore } from '../../src/store/index.js';
import { selectTownEdit } from '../../src/store/townEditSession.js';
import { TOWN_PAGE_WORDS as W } from '../../src/copy/townPages.js';
import { resourcesPrinted } from '../../src/domain/display/resourcesSaid.js';
import { resourceDisplayName } from '../../src/domain/display/resourceDisplayName.js';
import { actOf, atWidth, chosenOf, closed, Dossier, forged, hadOf, laySaved, named, openPage, row, saveReady } from './placePagesSupport.jsx';

const TOWN = forged();
const copy = (v) => JSON.parse(JSON.stringify(v));
const open = () => openPage('overview', 'Change settlement');
const people = (page) => page.querySelector('.tp-people');
/** The line of the size's bounds, and whether it stands in red. */
const bounds = (page) => { const line = page.querySelector('[data-town-bounds]'); return [line.textContent, line.className === 'tp-warning']; };
const nowOf = (page) => Object.fromEntries([...page.querySelectorAll('[data-town-now]')].map((e) => [e.getAttribute('data-town-now'), e.querySelector('.tp-changes__run').textContent]));

beforeEach(() => { atWidth(1440); laySaved(copy(TOWN)); });
afterEach(() => { cleanup(); act(() => { useStore.setState({ settlement: null, savedSettlements: [], activeSaveId: null, townEdit: null }); }); });

describe('"Change settlement"', () => {
  test('stands in the Actions of the Overview for the maker, and at a phone\'s width or for a reader it does not', () => {
    const { container } = render(<Dossier tab="overview" />);
    expect(actOf(container, 'Change settlement')).not.toBeNull();
    atWidth(390);
    expect(actOf(container, 'Change settlement')).toBeNull();
    cleanup(); atWidth(1440);
    expect(actOf(render(<Dossier tab="overview" door={false} />).container, 'Change settlement')).toBeNull();
  });

  test('its heading, its line, its parts in their order, and the settlement\'s own chosen', async () => {
    const { container, page } = await open();
    expect(page.getAttribute('aria-label')).toBe('Change settlement');
    expect(page.querySelector('.ek-page__top').textContent).toMatch(/^Change settlementChoose what to change\. When you.re done, press Save/);
    expect(page.querySelector('.tp-list').textContent).toContain(`A black ink blot marks what ${TOWN.name} has, a grey one what it had.`);
    expect([...page.querySelectorAll('h3')].map((h) => h.textContent)).toEqual(['Name', 'Size', 'Population', 'Terrain', 'Trade route', 'Regional threat']);
    expect(page.querySelector('textarea').value).toBe(TOWN.name);
    expect(people(page).value).toBe(String(TOWN.population));
    expect(bounds(page)).toEqual(['A town has 300 to 2,500 people.', false]);
    expect(chosenOf(page)).toEqual(['size:town', 'terrain:forest', 'route:road', 'threat:heartland']);
    const names = (part) => [...page.querySelectorAll(`[data-town-part="${part}"] [data-town-choice]`)].map((b) => b.textContent);
    expect(names('size')).toEqual(['Thorpe', 'Hamlet', 'Village', 'Town', 'City', 'Metropolis']);
    expect(page.querySelector('[data-town-part="size"] [data-town-red]')).toBeNull();
    expect(names('terrain')).toEqual(['Coastal', 'Desert', 'Farmland', 'Forest', 'Mountain', 'River valley', 'Rolling hills']);
    expect(names('route')).toEqual(['Crossroads', 'Mountain pass', 'Port', 'River', 'Road', 'Isolated']);
    expect(names('threat')).toEqual(['Safe heartland', 'Active frontier', 'Embattled region']);
    expect(actOf(container, 'Save').disabled).toBe(true);
  });

  test('a port in a desert is red, says why, and can be chosen; the names that share a set share the grey of it', async () => {
    const { container, page } = await open();
    expect(named(page, 'route:port').hasAttribute('data-town-red')).toBe(true);
    for (const part of ['size', 'terrain', 'route', 'threat']) expect(named(page, chosenOf(page).find((k) => k.startsWith(part))).closest('[data-blot-set]')).not.toBeNull();
    fireEvent.click(named(page, 'terrain:desert'));
    await saveReady(container);
    fireEvent.click(named(page, 'route:port'));
    await waitFor(() => expect(nowOf(page)['Trade route']).toBe('Road, now Port'), { timeout: 20_000 });
    expect(chosenOf(page)).toEqual(['size:town', 'terrain:desert', 'route:port', 'threat:heartland', 'resources:keep']);
    // what it had keeps its blot, in grey, one of each
    expect(hadOf(page)).toEqual(['terrain:forest', 'route:road']);
    expect(named(page, 'terrain:forest').getAttribute('aria-label')).toBe('Forest, what it had');
    fireEvent.focus(named(page, 'route:port'));
    expect(page.querySelector('.tp-pick').textContent).toContain('Not normally found in a desert.');
    expect(page.querySelector('[data-town-may-stop]')).not.toBeNull();
    expect(nowOf(page)).toEqual({ Terrain: 'Forest, now Desert', 'Trade route': 'Road, now Port' });
  });

  test('all five in one Save: the size as pressed, what changes as told, the settlement as saved', async () => {
    const { container, page } = await open();
    fireEvent.change(page.querySelector('textarea'), { target: { value: 'Cnocmor' } });
    fireEvent.click(named(page, 'size:city'));
    await saveReady(container);
    fireEvent.change(people(page), { target: { value: '9000' } });
    expect(actOf(container, 'Save').disabled).toBe(true); // what is typed and not worked is not saved
    fireEvent.blur(people(page));
    for (const key of ['terrain:coastal', 'route:port', 'threat:frontier', 'resources:land']) { await saveReady(container); fireEvent.click(named(page, key)); }
    await waitFor(() => expect(nowOf(page)).toEqual({ Name: `${TOWN.name}, now Cnocmor`, Population: `${TOWN.population.toLocaleString('en-US')}, now 9,000`, Size: 'Town, now City', Terrain: 'Forest, now Coastal', 'Trade route': 'Road, now Port', 'Regional threat': 'Safe heartland, now Active frontier' }), { timeout: 20_000 });
    // the rows follow the page (the chair, 07:20 UTC on 2026-12-24)
    expect(Object.keys(nowOf(page))).toEqual(['Name', 'Size', 'Population', 'Terrain', 'Trade route', 'Regional threat']);
    await saveReady(container);
    expect(row().settlement.population).toBe(TOWN.population); // nothing is written before Save
    fireEvent.click(actOf(container, 'Save'));
    await closed(container);
    const now = row();
    expect([now.name, now.tier, now.settlement.name, now.settlement.population, now.settlement.tier]).toEqual(['Cnocmor', 'city', 'Cnocmor', 9000, 'city']);
    expect([now.settlement.config.terrainType, now.settlement.config.tradeRouteAccess, now.settlement.config.monsterThreat]).toEqual(['coastal', 'port', 'frontier']);
    expect(now.settlement.npcs.map((p) => p.name)).toEqual(TOWN.npcs.map((p) => p.name));
  });

  test('what changes names the grounds that go with the road and those that come back with it', async () => {
    const at = (route) => { const s = copy(TOWN); s.config = { ...s.config, tradeRouteAccess: route, nearbyResources: [...s.config.nearbyResources, 'crossroads_position'] }; return s; };
    const lines = (page, how) => [...page.querySelectorAll('.tp-follows *')].filter((e) => !e.children.length).map((e) => e.textContent).join(' ').split(how)[1] ?? '';
    for (const [from, to, how] of [['road', 'crossroads', 'Also added'], ['crossroads', 'road', 'Also removed']]) {
      act(() => { laySaved(at(from)); });
      const { container, page } = await open();
      fireEvent.click(named(page, `route:${to}`));
      await saveReady(container);
      expect(lines(page, how), `${from} to ${to}`).toContain(resourceDisplayName('crossroads_position'));
      cleanup();
    }
  });

  test('what changes names a resource only where the Resources page gains or loses it: a landing keeps its river on any land', async () => {
    const at = (terrainType, tradeRouteAccess) => { const s = copy(TOWN); s.institutions = [...s.institutions, { name: "Fisher's landing", category: 'Economy', source: 'generated', desc: '' }];
      s.config = { ...s.config, terrainType, terrainOverride: terrainType, tradeRouteAccess, nearbyResources: ['grain_fields', 'river_fish'], nearbyResourcesNative: ['grain_fields', 'river_fish'] }; return s; };
    const also = (page, how) => page.querySelector(`[data-town-also="${how}"]`)?.textContent ?? '', fish = resourceDisplayName('river_fish');
    for (const [terrain, route, press, added, removed] of [['riverside', 'river', 'terrain:plains', false, false], ['plains', 'river', 'terrain:riverside', false, false], ['plains', 'river', 'route:road', false, true], ['plains', 'road', 'route:river', true, false]]) {
      const from = at(terrain, route);
      act(() => { laySaved(from); });
      const { container, page } = await open();
      fireEvent.click(named(page, press));
      await saveReady(container);
      expect([`${terrain}, ${route}, ${press}`, also(page, 'added').includes(fish), also(page, 'removed').includes(fish)]).toEqual([`${terrain}, ${route}, ${press}`, added, removed]);
      // and that is what the Resources page prints, before and after
      const [was, now] = [from, selectTownEdit(useStore.getState())?.town?.settlement].map((s) => resourcesPrinted(s).includes('river_fish'));
      expect([was, now]).toEqual([removed || !added, added || !removed]);
      cleanup();
    }
  }, 60_000);

  test('a number outside the limits is said and not saved, and one typed back is no change', async () => {
    const { container, page } = await open();
    for (const wrong of ['299', '2501', '9000', '']) {
      fireEvent.change(people(page), { target: { value: wrong } });
      fireEvent.blur(people(page));
      expect(bounds(page)).toEqual(['A town has 300 to 2,500 people.', true]); // the size does not follow the number
      expect(chosenOf(page)[0]).toBe('size:town');
      expect(actOf(container, 'Save').disabled).toBe(true);
    }
    fireEvent.change(people(page), { target: { value: String(TOWN.population) } });
    expect(page.querySelector('[data-town-refusal]')).toBeNull();
    expect(page.querySelector('[data-town-nothing-chosen]').textContent).toBe(W.nothingChosen);
    expect(actOf(container, 'Save').disabled).toBe(true);
  });

  test('each size pressed draws a number of its own people, its bounds stand under the field, and the settlement\'s own brings its number back', async () => {
    const { container, page } = await open();
    const BOUNDS = { thorp: [5, 30], hamlet: [20, 100], village: [75, 400], city: [2000, 15000], metropolis: [15000, 1000000] };
    for (const [size, [min, max]] of Object.entries(BOUNDS)) {
      fireEvent.click(named(page, `size:${size}`));
      const drawn = () => Number(people(page).value);
      expect([size, drawn() >= min && drawn() <= max]).toEqual([size, true]);
      expect(bounds(page)).toEqual([`A ${size === 'thorp' ? 'thorpe' : size} has ${min.toLocaleString('en-US')} to ${max.toLocaleString('en-US')} people.`, false]);
      await saveReady(container);
      expect([chosenOf(page)[0], hadOf(page)]).toEqual([`size:${size}`, ['size:town']]);
      const { settlement } = useStore.getState().townEdit.steps[0].town;
      expect([settlement.tier, settlement.population]).toEqual([size, drawn()]);
    }
    // the die draws another of the size that stands chosen
    const last = people(page).value;
    fireEvent.click(page.querySelector('button[aria-label="Regenerate population"]'));
    expect(people(page).value).not.toBe(last);
    expect(Number(people(page).value)).toBeGreaterThanOrEqual(15000);
    await saveReady(container);
    fireEvent.click(named(page, 'size:town'));
    expect(people(page).value).toBe(String(TOWN.population));
    await waitFor(() => expect(page.querySelector('[data-town-nothing-chosen]')).not.toBeNull(), { timeout: 20_000 });
    expect(actOf(container, 'Save').disabled).toBe(true);
  });

  test('its own number stands sound where the Realm has carried it past the bounds of its size', async () => {
    laySaved({ ...copy(TOWN), population: 5200 });
    const { container, page } = await open();
    expect([people(page).value, ...bounds(page)]).toEqual(['5200', 'A town has 300 to 2,500 people.', false]);
    fireEvent.change(people(page), { target: { value: '5201' } });
    fireEvent.blur(people(page));
    expect(bounds(page)[1]).toBe(true);
    fireEvent.change(people(page), { target: { value: '5200' } });
    expect(bounds(page)[1]).toBe(false);
    fireEvent.click(named(page, 'threat:plagued'));
    await saveReady(container);
    expect(useStore.getState().townEdit.steps[0].change).toEqual({ kind: 'change-place', threat: 'plagued' });
  });

  test('Cancel asks where something is chosen, and leaves the settlement as it was', async () => {
    const { container, page } = await open();
    const before = JSON.stringify(row());
    fireEvent.click(named(page, 'threat:plagued'));
    await saveReady(container);
    fireEvent.click(actOf(container, 'Cancel'));
    expect(container.textContent).toContain(W.leaveTitle);
    fireEvent.click([...container.querySelectorAll('button')].find((b) => b.textContent === W.discard));
    await closed(container);
    expect(JSON.stringify(row())).toBe(before);
  });

  test('the first choice pressed again is no change', async () => {
    const { container, page } = await open();
    fireEvent.click(named(page, 'terrain:mountain'));
    await saveReady(container);
    fireEvent.click(named(page, 'terrain:forest'));
    await waitFor(() => expect(page.querySelector('[data-town-nothing-chosen]')).not.toBeNull(), { timeout: 20_000 });
    expect(actOf(container, 'Save').disabled).toBe(true);
    expect(chosenOf(page)).toEqual(['size:town', 'terrain:forest', 'route:road', 'threat:heartland']);
    expect(hadOf(page)).toEqual([]);
  });

  test('the maker\'s own words that still say what it was are named, never touched', async () => {
    laySaved(copy(TOWN), { dossier_edits: [{ part: 'part:history.founding', field: ['reason'], html: 'It grew where the forest was cut.', font: 'lora', size: 'body', ink: 'ink' }] });
    const { container, page } = await open();
    fireEvent.click(named(page, 'terrain:mountain'));
    await saveReady(container);
    // the names that still stand have a heading of their own
    expect(page.querySelector('[data-town-named]').textContent).toContain('Your own words on History still name Forest.');
  });
});
