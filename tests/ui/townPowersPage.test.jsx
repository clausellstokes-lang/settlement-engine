/** @vitest-environment jsdom */
/**
 * "CHANGE POWERS" AND THE TOWN'S POWERS PAGE (TOWN SECOND 7, unit 6; the chair's ruling of 19:03 UTC on 2026-12-20, point 2; the owner's
 * words of 08:21 UTC on 2026-12-22: the page opens from the Power page's "Actions" in the bookmark, and the quill at the heading left):
 * every power of the roster, the hidden one too, A to Z, each in its own field as written; nothing is written until Save, which is ONE
 * `rename-powers` step carrying the changed fields together; a refusal is said and nothing is saved; at a phone's width, and where the
 * town's door does not stand, the line is not drawn.
 */
import React, { useState } from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor, within } from '@testing-library/react';

const watch = vi.hoisted(() => ({ calls: [] }));
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => ({ ...(await importOriginal()), persistSaveUpdate: async () => true }));
// the one saved row, read fresh at each press of Save (TOWN SECOND 8, unit 7 (c)): here the saved row is the store's own
vi.mock('../../src/lib/saves.js', async (importOriginal) => {
  const real = await importOriginal();
  return { ...real, saves: { ...real.saves, read: async (id) => {
    const { useStore } = await import('../../src/store/index.js');
    return useStore.getState().savedSettlements.find((r) => String(r.id) === String(id)) || null;
  } } };
});
// the renames' page is closed for release (powersPageOpen.js): these cases open it by a module double, as a closed door's cases do
vi.mock('../../src/components/townPages/powersPageOpen.js', () => ({ POWERS_PAGE_OPEN: true }));
vi.mock('../../src/domain/townEdit/door.js', async (importOriginal) => {
  const real = await importOriginal();
  return { ...real, applyTownChange: (save, change) => { const result = real.applyTownChange(save, change); watch.calls.push(change); return result; } };
});

import PowerTab from '../../src/components/new/tabs/PowerTab.jsx';
import TownAddingPage from '../../src/components/townPages/TownAddingPage.jsx';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { TownPagesOpen } from '../../src/components/townPages/townPagesOpen.js';
import { addingActOf } from '../../src/components/townPages/AddMark.jsx';
import useIsMobile from '../../src/hooks/useIsMobile.js';
import { useStore } from '../../src/store/index.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { rulerChoicesOf } from '../../src/domain/townEdit/rulerChoose.js';

const TOWN = () => ({
  id: 'settlement.powers', name: 'Orderby', tier: 'village', population: 300,
  institutions: [{ name: 'Granary', category: 'Economy', desc: 'Grain in, grain out.', factionSource: 'Merchant Council' }],
  powerStructure: { factions: [
    { faction: 'Merchant Council', category: 'merchant', power: 60 },
    { faction: 'Town Council', category: 'government', power: 40, isGoverning: true },
    { faction: 'The Quiet Hand', category: 'other', power: 15, hidden: true },
  ] },
});

/** The width the page is drawn at: one list per query, as the browser keeps them (useIsMobile holds its list for good), each told
 * when the width moves; at 600 px and under the phone's query answers. */
const media = { width: 1440, lists: new Map() };
window.matchMedia = (query) => {
  if (!media.lists.has(query)) {
    const max = /max-width:\s*(\d+)px/.exec(query);
    const listeners = new Set();
    media.lists.set(query, { media: query, listeners, get matches() { return max ? media.width <= Number(max[1]) : false; },
      addEventListener: (_t, f) => listeners.add(f), removeEventListener: (_t, f) => listeners.delete(f), addListener: (f) => listeners.add(f), removeListener: (f) => listeners.delete(f) });
  }
  return media.lists.get(query);
};
/** @param {number} width */
function atWidth(width) {
  act(() => { media.width = width; for (const list of media.lists.values()) for (const f of list.listeners) f({ matches: list.matches }); });
}

function Live({ door = true }) {
  const settlement = useStore((s) => s.savedSettlements?.[0]?.settlement || null);
  const [page, setPage] = useState(null);
  const phone = useIsMobile(601); // the dossier hands no adding action at a phone's width (OutputContainer.jsx)
  const open = React.useMemo(() => (door ? { saveId: 's1', open: setPage } : null), [door]);
  return (
    <EditKitContext.Provider value={{ ...INERT_KIT, owner: door, editing: door }}><TownPagesOpen.Provider value={open}>
      <DossierRail name="Power" settlement={settlement} adding={page || phone ? null : addingActOf('power', open)}>
        {page ? <TownAddingPage kind={page} saveId="s1" onClose={() => setPage(null)} /> : <PowerTab powerStructure={settlement?.powerStructure} settlement={settlement} narrativeNote={null} />}
      </DossierRail>
    </TownPagesOpen.Provider></EditKitContext.Provider>
  );
}

beforeEach(() => {
  watch.calls.length = 0;
  act(() => {
    const settlement = TOWN();
    useStore.setState({ settlement, activeSaveId: 's1', townEdit: null,
      savedSettlements: [{ id: 's1', name: settlement.name, timestamp: '2026-12-20T00:00:00.000Z', settlement }],
      updateSavedSettlement: (id, partial) => {
        useStore.setState((st) => ({ savedSettlements: st.savedSettlements.map((r) => (String(r.id) === String(id) ? { ...r, ...partial } : r)) }));
        return { ok: true };
      } });
  });
});
afterEach(() => { cleanup(); act(() => { useStore.setState({ settlement: null, savedSettlements: [], activeSaveId: null, townEdit: null }); }); });

const lineOf = (container) => [...container.querySelectorAll('.lk-dr__actions button')].find((b) => b.textContent === 'Change powers') ?? null;
const saveOf = (container) => [...container.querySelectorAll('.lk-dr__actions button')].find((b) => b.textContent === 'Save');
const saved = () => useStore.getState().savedSettlements[0].settlement;

describe('"Change powers" and the town\'s powers page', () => {
  test('every power, the hidden one too, A to Z, each as written; Save is one rename-powers step with the changed names', async () => {
    atWidth(1440);
    const { container } = render(<Live />);
    expect(container.querySelectorAll('.lk-dr__actions [data-town-add="powers"]').length).toBe(1);
    fireEvent.click(lineOf(container));
    const page = container.querySelector('[data-town-page="powers"]');
    expect(page).not.toBeNull();
    expect(page.getAttribute('aria-label')).toBe('Change powers');
    const fields = [...page.querySelectorAll('[data-town-power] textarea')];
    expect(fields.map((f) => [f.getAttribute('aria-label'), f.value])).toEqual([
      ['Merchant Council', 'Merchant Council'], ['The Quiet Hand', 'The Quiet Hand'], ['Town Council', 'Town Council']]);
    expect(saveOf(container).disabled).toBe(true);
    const before = JSON.stringify(saved());
    fireEvent.change(within(page).getByRole('textbox', { name: 'The Quiet Hand' }), { target: { value: 'The Still Hand' } });
    fireEvent.change(within(page).getByRole('textbox', { name: 'Town Council' }), { target: { value: '  Burgh   Council ' } });
    expect(watch.calls).toEqual([]);
    expect(JSON.stringify(saved())).toBe(before);
    fireEvent.click(saveOf(container));
    await waitFor(() => expect(container.querySelector('[data-town-page="powers"]')).toBeNull());
    // RE-AIMED BACK (the chair's ruling of 21:13 UTC, point (C): the check runs after the step, no dry run): one watched call again
    expect(watch.calls).toEqual([{ kind: 'rename-powers', renames: [['The Quiet Hand', 'The Still Hand'], ['Town Council', '  Burgh   Council ']] }]);
    const rows = saved().powerStructure.factions;
    expect(rows.map((f) => f.faction)).toEqual(['Merchant Council', 'Burgh Council', 'The Still Hand']);
    expect(rows[2].hidden).toBe(true);
    expect(rows[1].isGoverning).toBe(true);
    expect(rows.map((f) => f.power)).toEqual([60, 40, 15]);
  });

  test('a name another power goes by is refused and said; nothing is saved', async () => {
    atWidth(1440);
    const { container } = render(<Live />);
    fireEvent.click(lineOf(container));
    const page = container.querySelector('[data-town-page="powers"]');
    const before = JSON.stringify(saved());
    fireEvent.change(within(page).getByRole('textbox', { name: 'Town Council' }), { target: { value: 'Merchant Council' } });
    fireEvent.click(saveOf(container));
    await waitFor(() => expect(page.querySelector('[data-town-refusal]')).not.toBeNull());
    expect(page.querySelector('[data-town-refusal]').getAttribute('data-town-refusal')).toBe('name_held_power');
    expect(page.querySelector('[data-town-refusal]').textContent).toBe('A power in Orderby already has this name. Choose another.');
    expect(JSON.stringify(saved())).toBe(before);
  });

  test('a name the row\'s narrative copy already holds is refused in place, before the door (the guard reads the copy as Edit Names does)', async () => {
    atWidth(1440);
    act(() => { useStore.setState((st) => ({ savedSettlements: st.savedSettlements.map((r) => ({ ...r, aiData: { aiSettlement: { summary: 'The Ferrymen Compact keeps the landing.' } } })) })); });
    const { container } = render(<Live />);
    fireEvent.click(lineOf(container));
    const page = container.querySelector('[data-town-page="powers"]');
    const before = JSON.stringify(saved());
    fireEvent.change(within(page).getByRole('textbox', { name: 'Town Council' }), { target: { value: 'Ferrymen Compact' } });
    fireEvent.click(saveOf(container));
    await waitFor(() => expect(page.querySelector('[data-town-refusal]')).not.toBeNull());
    expect(page.querySelector('[data-town-refusal]').getAttribute('data-town-refusal')).toBe('name_held_carried');
    expect(page.querySelector('[data-town-refusal]').textContent).toBe('This name is already used in Orderby. Choose another.');
    expect(watch.calls).toEqual([]);
    expect(JSON.stringify(saved())).toBe(before);
  });

  test('the shared page and the players\' page draw no "Change powers" (no town door there), nor a phone\'s width', () => {
    atWidth(1440);
    const town = saved();
    for (const props of [{ publicDossier: true }, { playerView: true }]) {
      const { container, unmount } = render(<PowerTab powerStructure={town.powerStructure} settlement={town} narrativeNote={null} {...props} />);
      expect(container.querySelector('.lk-power-roster'), 'anchored: the roster is drawn').not.toBeNull();
      expect(within(container).queryByRole('button', { name: 'Change powers' })).toBeNull();
      expect(container.querySelector('[data-town-add]')).toBeNull();
      unmount();
    }
    atWidth(390);
    const { container } = render(<Live />);
    expect(container.querySelector('.lk-power-roster'), 'anchored: the roster is drawn').not.toBeNull();
    expect(lineOf(container)).toBeNull();
  });

  test('at a desk and a tablet the line stands; at a phone\'s width the line is not drawn; with no town door there is none', () => {
    // the two gates of the dossier that the harness above answers to: it hands none at a phone, and the sheet draws none there
    expect(readFileSync('src/components/OutputContainer.jsx', 'utf8')).toContain('adding={addingKind || phone ? null : addingActOf(');
    expect(readFileSync('src/components/townPages/addingActions.css', 'utf8')).toMatch(/@media \(max-width: 600px\) \{\s*\.lk-dr__act:has\(\[data-town-add\]\) \{ display: none; \}/);
    for (const [width, drawn] of [[1440, true], [820, true], [601, true], [600, false], [390, false]]) {
      atWidth(width);
      const { container, unmount } = render(<Live />);
      expect(!!lineOf(container), `at ${width} px`).toBe(drawn);
      unmount();
    }
    atWidth(1440);
    const { container } = render(<Live door={false} />);
    expect(lineOf(container)).toBeNull();
  });
});

describe('the government has a field of its own on that page (GOVERNMENT ONE 8)', () => {
  test('it stands apart from the powers; Save is one step that moves its name and no power\'s', async () => {
    const seat = { v: 1, from: 'folded', way: 'council', box: 'merchants.town.council', name: 'Merchant oligarchy', title: null, kind: 'merchant', sex: null, officePart: 0, crisis: null, standing: null, folk: { name: 'Town Council' }, why: null, vacant: false };
    act(() => {
      const settlement = { ...TOWN(), powerStructure: { governingName: 'Merchants', government: 'Merchant oligarchy', seat,
        factions: [{ faction: 'Merchants', category: 'economy', power: 60, isGoverning: true }, { faction: 'Religion', category: 'religious', power: 40 }] } };
      useStore.setState({ settlement, savedSettlements: [{ id: 's1', name: settlement.name, timestamp: '2026-12-20T00:00:00.000Z', settlement }] });
    });
    atWidth(1440);
    const { container } = render(<Live />);
    fireEvent.click(lineOf(container));
    const page = container.querySelector('[data-town-page="powers"]');
    expect([...page.querySelectorAll('[data-town-power]')].map((e) => e.getAttribute('data-town-power'))).toEqual(['Merchants', 'Religion']);
    const field = within(page).getByRole('textbox', { name: 'Government' });
    expect(field.value).toBe('Merchant Oligarchy');
    fireEvent.change(field, { target: { value: 'The Quorum' } });
    fireEvent.click(saveOf(container));
    await waitFor(() => expect(container.querySelector('[data-town-page="powers"]')).toBeNull());
    expect(watch.calls).toEqual([{ kind: 'rename-government', to: 'The Quorum' }]);
    expect(saved().powerStructure).toMatchObject({ governingName: 'Merchants', government: 'The Quorum', seat: { name: 'The Quorum', way: 'council' } });
    expect(saved().powerStructure.factions.map((f) => f.faction)).toEqual(['Merchants', 'Religion']);
  });
});

describe('who rules, and by what government (R82)', () => {
  const open = () => {
    const seat = { v: 1, from: 'born', way: 'council', box: 'merchants.town.council', name: 'Merchant oligarchy', title: null, desc: null, modifier: null, modifiers: [], verdicts: null, kind: 'merchant', sex: null, officePart: 0, crisis: null, standing: null, folk: { name: 'Town Council' }, why: { seat: 'strongest', way: [] }, vacant: false };
    act(() => {
      const settlement = { ...TOWN(), tier: 'town', powerStructure: { governingName: 'Merchants', government: 'Merchant oligarchy', seat,
        factions: [{ faction: 'Merchants', category: 'economy', power: 60, desc: 'They buy and sell.', isGoverning: true }, { faction: 'Religion', category: 'religious', power: 40, desc: 'They keep the feasts.' }] } };
      useStore.setState({ settlement, savedSettlements: [{ id: 's1', name: settlement.name, timestamp: '2026-12-20T00:00:00.000Z', settlement }] });
    });
    atWidth(1440);
    const { container } = render(<Live />);
    fireEvent.click(lineOf(container));
    return { container, page: container.querySelector('[data-town-page="powers"]') };
  };
  const names = (part) => [...part.querySelectorAll('[data-town-choice]')].map((b) => b.textContent);
  const black = (part) => [...part.querySelectorAll('[data-town-choice][aria-pressed="true"]')].map((b) => b.textContent);

  const grey = (part) => [...part.querySelectorAll('[data-town-choice][data-blot-had]')].map((b) => b.textContent);
  const told = (page, words) => waitFor(() => expect(page.querySelector('[data-town-changes]').textContent).toContain(words));

  test('two choices in this order, A to Z, one name black in each; the explanation only while the mouse is on a name', async () => {
    const { page } = open();
    expect([...page.querySelectorAll('h3')].map((h) => h.textContent)).toEqual(['Who rules', 'Government', 'Names']);
    expect([...page.querySelectorAll('.tp-list .tp-changes__label')].map((h) => h.textContent)).toEqual(['Government', 'Powers']);
    const [who, rule] = [page.querySelector('[data-town-ruler]'), page.querySelector('[data-town-government]')];
    expect(names(who)).toEqual(['Merchants', 'Officials', 'Religion']);
    expect(black(who)).toEqual(['Merchants']);
    expect([...grey(who), ...grey(rule)]).toEqual([]);
    expect(page.querySelector('[data-town-ink-key]').textContent).toBe('A black ink blot marks what Orderby has, a grey one what it had.');
    expect(names(rule)).toEqual([...names(rule)].sort());
    expect(black(rule)).toHaveLength(1);
    const said = () => page.querySelector('.tp-told').textContent;
    expect(said()).toBe('');
    const religion = within(who).getByRole('button', { name: 'Religion' });
    fireEvent.pointerEnter(religion, { pointerType: 'mouse' });
    expect(said()).toContain('They keep the feasts.');
    fireEvent.pointerLeave(religion, { pointerType: 'mouse' });
    await waitFor(() => expect(said()).toBe(''));
  });

  test('the second choice is the chosen power\'s; the old and the new are told; Save is two steps', async () => {
    const { container, page } = open();
    const [who, rule] = [page.querySelector('[data-town-ruler]'), page.querySelector('[data-town-government]')];
    // RE-AIMED (WHAT CHANGES, the chair's second order of 2026-12-25): before a choice the column says so, as its neighbours do
    expect(page.querySelector('[data-town-changes]').textContent).toBe('What changesNothing changes yet.');
    fireEvent.click(within(who).getByRole('button', { name: 'Religion' }));
    expect(black(who)).toEqual(['Religion']);
    // who ruled keeps the blot, in grey, until it is pressed in again (the owner's words of about 05:05 UTC on 2026-12-24)
    expect(grey(who)).toEqual(['Merchants']);
    expect(within(who).getByRole('button', { name: 'Merchants, what it had' }).textContent).toBe('Merchants');
    expect(names(rule)).toContain('Temple Council');
    await told(page, 'Merchants, now Religion');
    const other = names(rule).find((n) => !black(rule).includes(n));
    fireEvent.click(within(rule).getByRole('button', { name: other }));
    expect(black(rule)).toEqual([other]);
    await told(page, `now ${other}`);
    expect(saved().powerStructure.governingName, 'nothing is saved by a press').toBe('Merchants');
    fireEvent.click(saveOf(container));
    await waitFor(() => expect(container.querySelector('[data-town-page="powers"]')).toBeNull());
    // what was told beside the names is what Save wrote: each choice asked of the door once
    expect(watch.calls.map((c) => c.kind)).toEqual(['choose-ruler', 'choose-government']);
    expect(saved().powerStructure).toMatchObject({ governingName: 'Religion', government: other, seat: { kind: 'religious', name: other } });
  });

  test('another government of the same power: the one it had is grey, a third leaves the second plain, and pressed in again nothing is', () => {
    const { page } = open();
    const rule = page.querySelector('[data-town-government]');
    const [own] = black(rule);
    const [second, third] = names(rule).filter((n) => n !== own);
    for (const pick of [second, third]) {
      fireEvent.click(within(rule).getByRole('button', { name: pick }));
      expect([black(rule), grey(rule)]).toEqual([[pick], [own]]);
    }
    fireEvent.click(within(rule).getByRole('button', { name: `${own}, what it had` }));
    expect([black(rule), grey(rule)]).toEqual([[own], []]);
  });

  test('a fixed label at the end of every line says which power it names, from the start and while it is typed over', () => {
    const { page } = open();
    const own = () => [...page.querySelectorAll('[data-town-own]')].map((e) => e.textContent);
    expect(own()).toEqual(['Merchant Council', 'Merchants', 'Religion']);
    fireEvent.change(within(page).getByRole('textbox', { name: 'Religion' }), { target: { value: 'The Dawn Choir' } });
    fireEvent.change(within(page).getByRole('textbox', { name: 'Government' }), { target: { value: 'The Quorum' } });
    expect(own()).toEqual(['Merchant Council', 'Merchants', 'Religion']);
  });

  test('what changes tells who rules and the legitimacy that the ruler\'s place costs: the figure, or the word where it is another', async () => {
    const town = JSON.parse(JSON.stringify(generateSettlementPipeline({ settType: 'town', _seatLawVersion: 3 }, null, { seed: 'ruler-costs-1', customContent: {} })));
    const first = (s, power) => s.npcs.find((n) => (n.memberships || []).some((m) => m.power === power && m.rank === 1)).name;
    const was = town.powerStructure.publicLegitimacy;
    const seated = rulerChoicesOf(town).filter((c) => !c.on).map(({ id }) => ({ id, s: applyTownChange({ id: 's1', name: town.name, settlement: town }, { kind: 'choose-ruler', power: id }).town.settlement }));
    const costs = seated.map((x) => ({ ...x, now: x.s.powerStructure.publicLegitimacy })).filter((x) => x.now.score < was.score);
    const [figure, word] = [costs.find((x) => x.now.label === was.label), costs.find((x) => x.now.label !== was.label)];
    expect(!!figure && !!word, 'NOT VACUOUS: one ruler costs a few points, another the word').toBe(true);
    act(() => { useStore.setState({ settlement: town, savedSettlements: [{ id: 's1', name: town.name, timestamp: '2026-12-20T00:00:00.000Z', settlement: town }] }); });
    atWidth(1440);
    const { container } = render(<Live />);
    fireEvent.click(lineOf(container));
    const page = container.querySelector('[data-town-page="powers"]');
    for (const [x, cost] of [[figure, `${was.score}, now ${figure.now.score}`], [word, `${was.label}, now ${word.now.label}`]]) {
      fireEvent.click(within(page.querySelector('[data-town-ruler]')).getByRole('button', { name: x.id }));
      await told(page, `, now ${x.id}`);
      const parts = Object.fromEntries([...page.querySelectorAll('[data-town-changes] .tp-changes__part')].map((d) => [d.children[0].textContent, d.children[1].textContent]));
      // RE-AIMED (the same order): under them stands what follows among the people and the powers, where they moved
      expect(Object.keys(parts).slice(0, 4)).toEqual(['Who rules', 'Government', 'Ruler', 'Legitimacy']);
      expect(Object.keys(parts)).toEqual(expect.arrayContaining(['Places in powers', 'Powers']));
      expect(page.querySelector('[data-town-follows="powers"]').textContent).not.toContain('Legitimacy'); // anchored: the part is found, and the legitimacy stands in its own above it
      const [before, after] = parts.Ruler.split(', now ');
      expect([before.startsWith(`${first(town, town.powerStructure.governingName)}, `), after.startsWith(`${first(x.s, x.id)}, `)]).toEqual([true, true]);
      expect(parts.Legitimacy).toBe(cost);
    }
  }, 60000);
});

describe('a renamed power prints its own name behind the new one', () => {
  const row = (faction, category, power, more = {}) => ({ faction, category, power, desc: `${faction} words.`, ...more });
  const drawn = (settlement, props) => {
    const { container, unmount } = render(<PowerTab powerStructure={settlement.powerStructure} settlement={settlement} narrativeNote={null} {...props} />);
    const text = container.querySelector('.lk-power-roster').textContent;
    unmount();
    return text;
  };
  test('on the maker\'s page and a reader\'s; a renamed Organized Crime alone, with no word of its kind, on every reader\'s', () => {
    atWidth(1440);
    const town = { ...TOWN(), powerStructure: { factions: [row('Merchants', 'economy', 40, { isGoverning: true }),
      row('The Dawn Choir', 'religious', 30, { formerNames: ['Religious Authorities'] }), row('The Red Hand', 'criminal', 20, { formerNames: ['Organized Crime'] })] } };
    expect(drawn(town)).toMatch(/The Dawn Choir \(Religion\).*The Red Hand \(Organized Crime\)/s);
    for (const props of [{ publicDossier: true }, { playerView: true }]) {
      const read = drawn(toPublicSafe(town), props);
      expect(read).toContain('The Dawn Choir (Religion)');
      expect(read, 'anchored: the row is drawn').toContain('The Red Hand');
      expect(read).not.toMatch(/crim|organi[sz]ed|The Red Hand \(/i); // anchored: the same reading is found to hold both rows above
    }
  });
});
