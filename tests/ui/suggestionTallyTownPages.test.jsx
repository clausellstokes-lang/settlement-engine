/** @vitest-environment jsdom */
/**
 * THE PAGES THAT ADD AND CHANGE TELL WHICH SUGGESTED LINES WERE KEPT AND WHICH NAMES WERE PICKED (USAGE 2), by code alone: a rumour's page and an
 * NPC's at Save, at Cancel and when left, once; the names at a Save alone; nothing on somebody else's page, and nothing at a phone's width,
 * where nothing is edited; how the settlement stands after a Save that changes its institutions or its powers, once, and never for a rumour or
 * an NPC; and an event that cannot be sent holds back no Save.
 */
import React, { useState } from 'react';
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor, within } from '@testing-library/react';

const sent = vi.hoisted(() => ({ events: /** @type {any[]} */ ([]), fails: false }));
vi.mock('../../src/lib/analytics.js', async (importOriginal) => ({ ...(await importOriginal()), track: (/** @type {string} */ name, /** @type {any} */ props) => {
  if (!['suggestions_seen', 'names_picked', 'settlement_measured'].includes(name)) return;
  if (sent.fails) throw new Error('no way out');
  sent.events.push({ name, ...props });
} }));
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => ({ ...(await importOriginal()), persistSaveUpdate: async () => true }));
vi.mock('../../src/lib/saves.js', async (importOriginal) => {
  const real = await importOriginal();
  return { ...real, saves: { ...real.saves, update: async (/** @type {any} */ id) => id, read: async (/** @type {any} */ id) => {
    const { useStore } = await import('../../src/store/index.js');
    return useStore.getState().savedSettlements.find((/** @type {any} */ r) => String(r.id) === String(id)) || null;
  } } };
});
// the powers' page is closed for release (powersPageOpen.js): its case opens it by a module double, as its own test does
vi.mock('../../src/components/townPages/powersPageOpen.js', () => ({ POWERS_PAGE_OPEN: true }));

import RumorsTab from '../../src/components/new/tabs/RumorsTab.jsx';
import TownAddingPage from '../../src/components/townPages/TownAddingPage.jsx';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import { TownPagesOpen } from '../../src/components/townPages/townPagesOpen.js';
import { useStore } from '../../src/store/index.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { townRumorsOf } from '../../src/domain/rumors/townRumors.js';
import { galleryMemberKey } from '../../src/domain/display/publicSafe.js';
import { nameCode, namesOf, suggestionCode } from '../../src/lib/suggestionTally.js';
import { balanceOf } from '../../src/lib/balanceCodes.js';
import { comeTo, lineOf } from '../helpers/personSheet.js';

/** @type {any} */ let TOWN;
beforeAll(async () => {
  Element.prototype.scrollIntoView = () => {};
  await loadGenerationLawPayloads();
  TOWN = JSON.parse(JSON.stringify(generateSettlementPipeline(birthConfig({ settType: 'town', culture: 'germanic' }), null, { seed: 'rr-germanic-town-5', customContent: {} })));
}, 120_000);

const media = { width: 1440, lists: new Map() };
window.matchMedia = /** @type {any} */ ((/** @type {string} */ query) => {
  if (!media.lists.has(query)) {
    const max = /max-width:\s*(\d+)px/.exec(query);
    const listeners = new Set();
    media.lists.set(query, { media: query, listeners, get matches() { return max ? media.width <= Number(max[1]) : false; },
      addEventListener: (/** @type {any} */ _t, /** @type {any} */ f) => listeners.add(f), removeEventListener: (/** @type {any} */ _t, /** @type {any} */ f) => listeners.delete(f),
      addListener: (/** @type {any} */ f) => listeners.add(f), removeListener: (/** @type {any} */ f) => listeners.delete(f) });
  }
  return media.lists.get(query);
});
/** @param {number} width */
const atWidth = (width) => act(() => { media.width = width; for (const list of media.lists.values()) for (const f of list.listeners) f({ matches: list.matches }); });

/** @param {{ start?: string | null, door?: boolean }} props */
function Live({ start = null, door = true }) {
  const settlement = useStore((/** @type {any} */ s) => s.savedSettlements?.[0]?.settlement || null);
  const [page, setPage] = useState(/** @type {string | null} */ (start));
  const open = React.useMemo(() => (door ? { saveId: 's1', open: setPage } : null), [door]);
  return (
    <EditKitContext.Provider value={{ ...INERT_KIT, owner: door, editing: true }}><TownPagesOpen.Provider value={/** @type {any} */ (open)}>
      <DossierRail name="x" settlement={settlement}>{page ? <TownAddingPage kind={page} saveId="s1" onClose={() => setPage(null)} /> : <RumorsTab settlement={settlement} saveId="s1" />}</DossierRail>
    </TownPagesOpen.Provider></EditKitContext.Provider>
  );
}
const seat = (/** @type {any} */ of = TOWN) => act(() => {
  const settlement = JSON.parse(JSON.stringify(of));
  useStore.setState(/** @type {any} */ ({ settlement, activeSaveId: 's1', townEdit: null, campaigns: [], savedSettlements: [{ id: 's1', name: settlement.name, timestamp: '2026-12-23T00:00:00.000Z', settlement }],
    updateSavedSettlement: (/** @type {any} */ id, /** @type {any} */ patch) => { useStore.setState((/** @type {any} */ st) => ({ savedSettlements: st.savedSettlements.map((/** @type {any} */ r) => (r.id === id ? { ...r, ...patch } : r)) })); return { ok: true }; } }));
});
beforeEach(() => { atWidth(1440); sent.events.length = 0; sent.fails = false; seat(); });
afterEach(() => { cleanup(); act(() => { useStore.setState(/** @type {any} */ ({ settlement: null, savedSettlements: [], activeSaveId: null, townEdit: null })); }); });

const code = (/** @type {string} */ words) => suggestionCode(words, namesOf(TOWN));
const pressed = (/** @type {HTMLElement} */ c, /** @type {string} */ words) => /** @type {HTMLButtonElement} */ ([...c.querySelectorAll('.lk-dr__actions button')].find((b) => b.textContent?.trim() === words));
const closed = (/** @type {HTMLElement} */ c) => waitFor(() => expect(c.querySelector('[data-town-page]')).toBeNull(), { timeout: 60_000 });
const lines = (/** @type {HTMLElement} */ c) => /** @type {HTMLElement[]} */ ([...c.querySelectorAll('#tp-rumour-ready .ek-ready__item button')]);
const rumour = () => `rumour:${townRumorsOf(TOWN)[0].id}`;
const seen = () => sent.events.filter((e) => e.name === 'suggestions_seen');
/** How the settlement stands, as told: once at most. */
const measured = () => sent.events.filter((e) => e.name === 'settlement_measured').map(({ name: _name, ...props }) => props);
const standing = () => ({ moment: 'changed', ...balanceOf(/** @type {any} */ (useStore.getState()).savedSettlements[0].settlement) });
const picked = () => sent.events.filter((e) => e.name === 'names_picked').map(({ kind, added, removed }) => ({ kind, added, removed }));

describe('a rumour\'s page', () => {
  test('a suggestion pressed and saved is kept, told once; own words are told as own and are in no event', async () => {
    const { container, unmount } = render(<Live start={rumour()} />);
    const words = lines(container).map((b) => String(b.textContent));
    expect(words).toHaveLength(5);
    fireEvent.click(lines(container)[2]);
    fireEvent.click(pressed(container, 'Save'));
    await closed(container);
    unmount();
    expect(measured()).toEqual([]);
    expect(seen()).toHaveLength(1);
    expect(seen()[0]).toMatchObject({ field: 'rumour_words', page: 'rumour', end: 'kept', tried: [code(words[2])], kept: [code(words[2])], again: 0, size: 'town', culture: 'germanic' });
    expect([...seen()[0].shown].sort()).toEqual([...new Set(words.map(code))].sort());
    sent.events.length = 0;
    const next = render(<Live start={rumour()} />);
    fireEvent.change(within(next.container).getByRole('textbox', { name: 'What people say' }), { target: { value: 'Queen Ysolde hid her silver here.' } });
    fireEvent.click(pressed(next.container, 'Save'));
    await closed(next.container);
    expect(seen().map((e) => [e.end, e.kept])).toEqual([['own', []]]);
    expect(JSON.stringify(sent.events)).not.toMatch(/ysolde|silver/i); // anchored: the one event is read on the line above
  }, 120_000);

  test('left after a press is cancelled, left as it was is unchanged; once each', () => {
    const page = render(<Live start={rumour()} />);
    fireEvent.click(lines(page.container)[0]);
    page.unmount();
    render(<Live start={rumour()} />).unmount();
    expect(seen().map((e) => [e.end, e.tried.length, e.kept.length])).toEqual([['cancelled', 1, 0], ['unchanged', 0, 0]]);
  });

  test('nothing at a phone\'s width and nothing on somebody else\'s page: no page opens, no event is sent', () => {
    const quills = (/** @type {HTMLElement} */ c) => within(c).queryAllByRole('button', { name: 'Edit this rumour' }).length;
    const maker = render(<Live />);
    expect(quills(maker.container)).toBeGreaterThan(0);
    maker.unmount();
    const reader = render(<Live door={false} />);
    expect(quills(reader.container)).toBe(0);
    reader.unmount();
    atWidth(390);
    const phone = render(<Live />);
    expect([phone.container.querySelector('[data-testid="town-rumors"]') !== null, quills(phone.container)]).toEqual([true, 0]);
    phone.unmount();
    expect(sent.events).toEqual([]);
  });

  test('an event that cannot be sent holds back no Save', async () => {
    sent.fails = true;
    const { container } = render(<Live start={rumour()} />);
    const words = String(lines(container)[1].textContent);
    fireEvent.click(lines(container)[1]);
    fireEvent.click(pressed(container, 'Save'));
    await closed(container);
    expect(JSON.stringify(/** @type {any} */ (useStore.getState()).savedSettlements[0].settlement.dmNotes.rumours)).toContain(words.slice(0, 12));
  }, 120_000);
});

describe('an NPC\'s page', () => {
  const someone = () => TOWN.npcs.find((/** @type {any} */ p) => p.id != null && !p.activeConstraint);
  test('the line one came to alone is counted, the one kept with it; at Save, once', async () => {
    const { container, unmount } = render(<Live start={`person:${galleryMemberKey(someone())}`} />);
    const five = await comeTo(container, 'hook');
    const words = five.map((b) => b.textContent);
    fireEvent.click(five[3]);
    await waitFor(() => expect(lineOf(container, 'hook').value).toBe(words[3]), { timeout: 60_000 });
    await waitFor(() => expect(pressed(container, 'Save').disabled).toBe(false), { timeout: 60_000 });
    fireEvent.click(pressed(container, 'Save'));
    await closed(container);
    unmount();
    expect(measured()).toEqual([]);
    expect(seen().map(({ field, page, end, tried, kept }) => ({ field, page, end, tried, kept }))).toEqual([{ field: 'npc_hook', page: 'person', end: 'kept', tried: [code(words[3])], kept: [code(words[3])] }]);
  }, 180_000);
  test('a page opened and left with no line come to tells nothing; one come to and left tells "unchanged"', async () => {
    const page = render(<Live start={`person:${galleryMemberKey(someone())}`} />);
    await waitFor(() => expect(page.container.querySelector('.ek-ready__item')).not.toBeNull(), { timeout: 60_000 });
    page.unmount();
    expect(sent.events).toEqual([]);
    const next = render(<Live start={`person:${galleryMemberKey(someone())}`} />);
    await comeTo(next.container, 'secret');
    next.unmount();
    expect(seen().map((e) => [e.field, e.end])).toEqual([['npc_secret', 'unchanged']]);
  }, 180_000);
});

describe('the names a Save adds and removes', () => {
  test('institutions put in and taken out, by their codes; nothing where the page is left', async () => {
    const press = (/** @type {HTMLElement} */ c, /** @type {string} */ name) => fireEvent.click(/** @type {HTMLElement} */ ([...c.querySelectorAll('[data-town-choice]')].find((b) => /** @type {HTMLElement} */ (b).dataset.townChoice === name)));
    const free = (/** @type {HTMLElement} */ c) => String(/** @type {HTMLElement} */ ([...c.querySelectorAll('[data-town-choice]')].find((b) => b.getAttribute('aria-pressed') === 'false' && !b.hasAttribute('data-town-red'))).dataset.townChoice);
    const first = render(<Live start="institution" />);
    press(first.container, free(first.container));
    await waitFor(() => expect(pressed(first.container, 'Save').disabled).toBe(false), { timeout: 60_000 });
    first.unmount();
    expect(sent.events).toEqual([]);
    seat();
    const { container } = render(<Live start="institution" />);
    const put = free(container);
    press(container, put);
    await waitFor(() => expect(pressed(container, 'Save').disabled).toBe(false), { timeout: 60_000 });
    fireEvent.click(pressed(container, 'Save'));
    await closed(container);
    expect(picked()).toEqual([{ kind: 'institution', added: [nameCode(put)], removed: [] }]);
    await waitFor(() => expect(measured()).toHaveLength(1), { timeout: 60_000 });
    expect(measured()[0]).toMatchObject({ size: 'town', ...standing() });
    expect(Object.keys(standing()).length).toBeGreaterThan(12);
  }, 180_000);

  test('who rules and by what government, on the powers\' page', async () => {
    const seatRow = { v: 1, from: 'born', way: 'council', box: 'merchants.town.council', name: 'Merchant oligarchy', title: null, desc: null, modifier: null, modifiers: [], verdicts: null, kind: 'merchant', sex: null, officePart: 0 };
    seat({ id: 'settlement.powers', name: 'Orderby', tier: 'town', population: 300, config: { _fortuneLawVersion: 3 }, institutions: [{ name: 'Granary', category: 'Economy', desc: 'Grain in, grain out.' }],
      powerStructure: { governingName: 'Merchants', government: 'Merchant oligarchy', seat: seatRow,
        factions: [{ faction: 'Merchants', category: 'economy', power: 60, desc: 'They buy and sell.', isGoverning: true }, { faction: 'Religion', category: 'religious', power: 40, desc: 'They keep the feasts.' }] } });
    const { container } = render(<Live start="powers" />);
    fireEvent.click(within(/** @type {HTMLElement} */ (container.querySelector('[data-town-ruler]'))).getByRole('button', { name: 'Religion' }));
    const rule = /** @type {HTMLElement} */ (container.querySelector('[data-town-government]'));
    const other = /** @type {HTMLElement} */ (rule.querySelector('[data-town-choice][aria-pressed="false"]'));
    const name = String(other.textContent);
    fireEvent.click(other);
    // RE-AIMED 2026-12-25: Save waits, on this page as on the others, until what follows is worked out, by 802ab1eb3a
    await waitFor(() => expect(pressed(container, 'Save').disabled).toBe(false), { timeout: 60_000 });
    fireEvent.click(pressed(container, 'Save'));
    await closed(container);
    expect(picked()).toEqual(expect.arrayContaining([{ kind: 'ruler', added: ['religion'], removed: ['merchants'] }]));
    expect(picked().filter((e) => e.kind === 'government')).toEqual([{ kind: 'government', added: [nameCode(name)], removed: ['merchant_oligarchy'] }]);
    await waitFor(() => expect(measured()).toHaveLength(1), { timeout: 60_000 });
    expect(measured()[0]).toMatchObject(standing());
    expect(measured()[0]).toMatchObject({ lead: 'far' });
  }, 60_000);
});
