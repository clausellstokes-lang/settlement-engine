/** @vitest-environment jsdom */
/**
 * THE ADDING PAGES' SEARCH FIELDS (TOWN SECOND 2, STEP 2; the owner's words of 03:17 UTC on 2026-12-20: "Add institution and trade
 * goods and services should also have search bars"; R5 of the twenty-fourth chair's word of 06:05 UTC). On "Add an institution"
 * and "Add a trade good", ONE field at the head of the list, its label printed above, its temporary text "Search institutions,
 * e.g. blacksmith" and "Search trade goods, e.g. salt": the example, typed exactly as it stands, finds a row. Typing narrows the
 * list into the search's own order of relevance: by the name a row prints, by the table's common words ("forger" finds the
 * scriveners), an institution by its services. Nothing typed: the page as it was. A found row is the same row, with the same
 * fit and the same press (the field changes what is listed, never what may be added). The best match stands first, black and red
 * alike; equal matches A to Z by the name printed (LISTS 1, row 3). Nothing found: one line. The rows the
 * search's table holds back are found by their own name alone, by no common word.
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';

const watch = vi.hoisted(() => ({ store: null }));
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => {
  const real = await importOriginal();
  return { ...real, persistSaveUpdate: async () => true };
});
vi.mock('../../src/store/index.js', async () => {
  const { create } = await import('zustand');
  const { immer } = await import('zustand/middleware/immer');
  const useStore = create(immer(() => ({})));
  watch.store = useStore;
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import TownAddingPage from '../../src/components/townPages/TownAddingPage.jsx';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import { SEARCH_WORD_GROUPS, SEARCH_HELD_ROWS } from '../../src/domain/dossier/dossierSearchWords.js';
import { rankAddingRows } from '../../src/components/townPages/addingSearch.js';
import { compareNames } from '../../src/design/organic/lookOrder.js';
import { institutionalCatalog, catalogIdForName } from '../../src/data/institutionalCatalog.js';

beforeAll(() => {
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  Element.prototype.scrollIntoView = () => {};
});
afterEach(cleanup);

const forge = (seed = 'people-page-1', settType = 'town') => generateSettlementPipeline({ settType }, null, { seed, customContent: {} });
function draw(settlement, kind) {
  const row = { id: 's1', name: settlement.name, timestamp: '2026-12-19T00:00:00.000Z', settlement };
  watch.store.setState((d) => { d.savedSettlements = [row]; d.activeSaveId = 's1'; d.settlement = settlement; d.townEdit = null; d.updateSavedSettlement = () => ({ ok: true }); });
  return render(
    <EditKitContext.Provider value={{ ...INERT_KIT, owner: true, editing: true }}>
      <DossierRail name="Institutions" settlement={settlement}><TownAddingPage kind={kind} saveId="s1" onClose={vi.fn()} /></DossierRail>
    </EditKitContext.Provider>,
  );
}
const field = (c) => c.querySelector('.tp-find input');
const rows = (c) => [...c.querySelectorAll('.tp-list button[data-town-choice]')];
const names = (c) => rows(c).map((li) => li.getAttribute('data-town-choice'));
const type = (c, words) => fireEvent.change(field(c), { target: { value: words } });

describe('"Add an institution": the field', () => {
  test('one field at the head of the list, its label spoken and not drawn, its temporary text; the example finds a row', async () => {
    const { container } = draw(forge(), 'institution');
    await waitFor(() => expect(rows(container).length).toBeGreaterThan(10));
    expect(container.querySelectorAll('.tp-find input').length).toBe(1);
    expect(container.querySelector('.tp-list').firstElementChild.classList.contains('tp-find')).toBe(true);
    expect(container.querySelector('.tp-find__label').textContent).toBe('Search institutions');
    // THE LABEL IS SPOKEN, NOT DRAWN (the twenty-fourth chair's word of 09:13 UTC on 2026-12-20): as the dossier's own field, the
    // field is named by its label and shows its temporary text alone
    expect(container.querySelector('.tp-find__label').classList.contains('sr-only'), 'the label is not drawn').toBe(true);
    expect(field(container).getAttribute('aria-labelledby')).toBe(container.querySelector('.tp-find__label').id);
    expect(field(container).getAttribute('placeholder')).toBe('Search this list: blacksmith');
    type(container, 'blacksmith');
    expect(names(container).length).toBeGreaterThan(0);
    expect(names(container)[0]).toMatch(/blacksmith/i);
  }, 120_000);
  test('nothing typed: the page as it was; a found row is the same row with the same press', async () => {
    const { container } = draw(forge(), 'institution');
    await waitFor(() => expect(rows(container).length).toBeGreaterThan(10));
    // a name's markup, the button whole, with its drawn ink set aside (the blot is laid on a button once it is measured, styles/blot.css)
    const markup = (b) => b.outerHTML.replace(/ style="[^"]*"/g, '');
    // the page opens on the town's own size (NO FOLDS, F1); a search looks through every size, so every size is read here first
    fireEvent.click(container.querySelector('.tp-sizes button'));
    const before = new Map(rows(container).map((li) => [li.getAttribute('data-town-choice'), markup(li)]));
    const heads = [...container.querySelectorAll('.tp-class__head')].map((h) => h.textContent);
    type(container, 'blacksmith');
    for (const li of rows(container)) expect(markup(li)).toBe(before.get(li.getAttribute('data-town-choice')));
    type(container, '');
    expect(new Map(rows(container).map((li) => [li.getAttribute('data-town-choice'), markup(li)]))).toEqual(before);
    expect([...container.querySelectorAll('.tp-class__head')].map((h) => h.textContent)).toEqual(heads);
  }, 120_000);
  test('the best match first, black and red alike; equal matches A to Z by the name printed', async () => {
    const say = (names) => [names[0]];
    const row = (...names) => ({ names });
    const found = rankAddingRows([row('The mill lane'), row('Water mill'), row('Dye mill'), row('A saw mill'), row('Mill')], 'mill', (r) => r.names);
    expect(say(found[0].names), 'the whole name before a part of one').toEqual(['Mill']);
    const equal = rankAddingRows([row('Water mill'), row('Dye mill'), row('A saw mill')], 'mill', (r) => r.names).map((r) => r.names[0]);
    expect(equal).toEqual(['Dye mill', 'A saw mill', 'Water mill']);
    // on the page: the run a search finds is drawn as found, not laid A to Z again
    const { container } = draw(forge(), 'institution');
    await waitFor(() => expect(rows(container).length).toBeGreaterThan(10));
    const orders = ['smith', 'guild', 'market', 'temple', 'house'].map((w) => { type(container, w); return rows(container).map((b) => b.textContent); });
    expect(orders.some((o) => o.length > 2 && o.join() !== [...o].sort(compareNames).join()), 'NOT VACUOUS: a best match stands before its place in the alphabet').toBe(true);
    expect(container.querySelector('.tp-class__head'), 'one run, no group').toBeNull();
  }, 120_000);
  test('a common word finds by the table ("forger" finds the scriveners); a service finds its house; nothing found is one line', async () => {
    const { container } = draw(forge(), 'institution');
    await waitFor(() => expect(rows(container).length).toBeGreaterThan(10));
    type(container, 'forger');
    expect(names(container).some((n) => /scribe|scrivener|notary/i.test(n))).toBe(true);
    type(container, 'Fresh bread');
    expect(names(container).some((n) => /^Bakers/.test(n))).toBe(true);
    type(container, 'zzqx');
    expect(rows(container)).toEqual([]);
    expect(container.querySelector('[data-town-found="none"]').textContent).toBe('No institution matches this search. Clear it to see the list.');
  }, 120_000);
});

describe('"Add a trade good": the field', () => {
  test('its label spoken and not drawn, its temporary text; the example finds a row', async () => {
    const { container } = draw(forge(), 'trade');
    await waitFor(() => expect(rows(container).length).toBeGreaterThan(3));
    expect(container.querySelector('.tp-find__label').textContent).toBe('Search trade goods');
    // THE LABEL IS SPOKEN, NOT DRAWN (the twenty-fourth chair's word of 09:13 UTC on 2026-12-20): as the dossier's own field, the
    // field is named by its label and shows its temporary text alone
    expect(container.querySelector('.tp-find__label').classList.contains('sr-only'), 'the label is not drawn').toBe(true);
    expect(field(container).getAttribute('aria-labelledby')).toBe(container.querySelector('.tp-find__label').id);
    expect(field(container).getAttribute('placeholder')).toBe('Search this list: salt');
    type(container, 'salt');
    expect(names(container).length).toBeGreaterThan(0);
    for (const n of names(container)) expect(n).toMatch(/salt/i);
  }, 120_000);
});

describe('the rows the search\'s table holds back', () => {
  test('found by their own name alone, by no common word of the table', async () => {
    const held = new Set(SEARCH_HELD_ROWS.houseNames); // THE HELD ROWS' ONE LIST: the search lane's export
    for (const tier of Object.values(institutionalCatalog)) for (const shelf of Object.values(tier)) for (const name of Object.keys(shelf)) {
      if (SEARCH_HELD_ROWS.ids.includes(catalogIdForName(name))) held.add(name);
    }
    const { container } = draw(forge('adding-search-city', 'city'), 'institution');
    await waitFor(() => expect(rows(container).length).toBeGreaterThan(10));
    const listed = [...held].filter((n) => names(container).includes(n));
    expect(listed.length, 'positive control: a held row is listed on the page').toBeGreaterThan(0);
    for (const n of listed) { type(container, n); expect(names(container)).toContain(n); }
    for (const g of SEARCH_WORD_GROUPS) for (const word of g.common) {
      type(container, word);
      // a word the row's own name holds finds it by its own name (the one matcher), as the dossier's search does ("king" in "trafficking")
      for (const n of listed) if (!n.toLowerCase().includes(word.toLowerCase())) expect(names(container), word).not.toContain(n); // anchored: the same list is found to hold each of these names when searched by its own name above
    }
  }, 300_000);
});
