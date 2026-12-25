/** @vitest-environment jsdom */
/**
 * WHERE SAVE STANDS (the owner's order of 2026-12-23: every add, edit and change page says to press Save in the bookmark).
 *
 * HELD: each kind of page prints its own exact words under its heading while the bookmark holds its actions with Save among them;
 * none is printed where no bookmark stands, and none on a blocked page; Add NPC says "Choose a role, then press Add." until "Add" has been pressed.
 * Where the bookmark is a row (a phone, a narrow window) the line names "Actions", the word that stands there.
 */
import React from 'react';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';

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
import EditingPage from '../../src/components/editKit/EditingPage.jsx';
import { EditKitContext } from '../../src/components/editKit/EditKitContext.jsx';
import { useEditKitState } from '../../src/components/editKit/editKitState.js';
import { townRumorsOf } from '../../src/domain/rumors/townRumors.js';
import { editKitTown } from '../fixtures/editKitTown.js';
import { InRail } from '../security/editTabsInRail.jsx';

const DONE = 'When you’re done, press Save in the bookmark.';

beforeAll(() => {
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  Element.prototype.scrollIntoView = () => {};
});
afterEach(() => { cleanup(); window.history.replaceState(null, '', '/'); });

let forged = null;
const town = () => {
  forged ||= generateSettlementPipeline({ settType: 'town', culture: 'germanic' }, null, { seed: 'save-place', customContent: {} });
  return JSON.parse(JSON.stringify(forged));
};
function seed(settlement) {
  watch.store.setState((d) => {
    d.savedSettlements = [{ id: 's1', name: settlement.name, timestamp: '2026-12-23T00:00:00.000Z', settlement }];
    d.activeSaveId = 's1';
    d.settlement = settlement;
    d.townEdit = null;
    d.updateSavedSettlement = () => ({ ok: true });
  });
}
function draw(kind, { rail = true, settlement = town() } = {}) {
  act(() => seed(settlement));
  const page = <TownAddingPage kind={kind} saveId="s1" onClose={() => {}} />;
  return render(rail ? <InRail name="A page" settlement={settlement}>{page}</InRail> : page);
}
const lines = (c) => [...c.querySelectorAll('[data-save-line]')].map((p) => p.textContent);
const saveListed = (c) => [...c.querySelectorAll('.lk-dr__actions button')].some((b) => b.textContent.trim() === 'Save');
/** The line stands directly under the heading, or under the person's title line where there is one. */
const underHeading = (c) => {
  const before = c.querySelector('[data-save-line]').previousElementSibling;
  return before.matches('.ek-page__heading') || (before.matches('.tp-lead') && before.previousElementSibling.matches('.ek-page__heading'));
};

/** @type {Array<[string, () => string, string]>} */
const PAGES = [
  ['Change institutions', () => 'institution', `Press a name to add or remove it. ${DONE}`],
  ['Change trade goods', () => 'trade', `Press a name to add or remove it. ${DONE}`],
  ['Change crises', () => 'crisis', `Press a name to add or remove it. ${DONE}`],
  ['Change powers', () => 'powers', DONE],
  ['who a house backs', () => `backs:${town().institutions[0].name}`, `Move the sliders. ${DONE}`],
  ['an NPC', () => { const p = town().npcs[0]; return `person:${p.id}`; }, DONE],
  ['Add NPC, before Add', () => 'person', `Choose a role, then press Add. ${DONE}`],
  ['Add rumour', () => 'rumours:add', DONE],
  ['a rumour', () => `rumour:${townRumorsOf(town())[0].id}`, DONE],
];

describe.each(PAGES)('%s', (_name, kind, words) => {
  test('its words stand under the heading while the bookmark lists Save', async () => {
    const { container } = draw(kind());
    await waitFor(() => expect(saveListed(container)).toBe(true), { timeout: 60_000 });
    expect(lines(container)).toEqual([words]);
    expect(underHeading(container)).toBe(true);
  }, 120_000);

  test('no line where no bookmark stands', () => {
    const { container } = draw(kind(), { rail: false });
    expect(container.querySelector('.ek-page__heading')).not.toBeNull();
    expect(lines(container)).toEqual([]);
  }, 120_000);
});

describe('where the bookmark is a row', () => {
  test('the line names "Actions", and Save stands in that menu', async () => {
    const sheet = document.head.appendChild(document.createElement('style'));
    sheet.textContent = '.lk-dr { display: none; }';
    try {
      const { container } = draw('institution');
      await waitFor(() => expect([...container.querySelectorAll('.lk-dr-row__menu[aria-label="Actions"] button')].some((b) => b.textContent.trim() === 'Save')).toBe(true), { timeout: 60_000 });
      expect(container.querySelector('.lk-dr-row__more[data-part="actions"] summary').textContent).toBe('Actions');
      expect(lines(container)).toEqual(['Press a name to add or remove it. When you\u2019re done, press Actions, then Save.']);
    } finally { sheet.remove(); }
  }, 120_000);
});

describe('a blocked page lists no Save and prints no line', () => {
  test.each(['institution', 'trade', 'crisis', 'person'])('%s', async (kind) => {
    const settlement = town();
    settlement.config = { ...settlement.config, nearbyResourcesCustom: ['a custom thing'] };
    const { container } = draw(kind, { settlement });
    await waitFor(() => expect([...container.querySelectorAll('.lk-dr__actions button')].map((b) => b.textContent.trim())).toContain('Cancel'));
    expect(saveListed(container)).toBe(false);
    expect(lines(container)).toEqual([]);
  }, 120_000);
});

describe('Add NPC after "Add"', () => {
  test('the sentence stands alone', async () => {
    const { container } = draw('person');
    const role = () => container.querySelector('#tp-person-role-line');
    await waitFor(() => expect(role().disabled).toBe(false), { timeout: 60_000 });
    fireEvent.change(role(), { target: { value: 'Miller' } });
    fireEvent.click([...container.querySelectorAll('[data-town-page] button')].find((b) => b.textContent === 'Add'));
    await waitFor(() => expect(lines(container)).toEqual([DONE]), { timeout: 60_000 });
  }, 120_000);
});

/** The page of words through the kit's own state, opened on the fixture's past event. */
function Words({ rail }) {
  const record = editKitTown();
  const kit = useEditKitState({ owner: true, saveId: 's1', overrides: null, edits: [], record, saveEdits: async () => [], updateSavedSettlement: () => {} });
  React.useEffect(() => { if (!kit.editing) kit.toggleEditing(); else if (!kit.openAddress) kit.openPart('card:event:event.the-long-flood'); }, [kit]);
  const page = kit.openAddress ? <EditingPage address={kit.openAddress} /> : null;
  return (
    <EditKitContext.Provider value={kit}>
      {rail ? <InRail name="History" settlement={record}>{page}</InRail> : page}
    </EditKitContext.Provider>
  );
}

describe('a page of words', () => {
  test('the sentence alone, under the heading, over the tools', async () => {
    const { container } = render(<Words rail />);
    await waitFor(() => expect(lines(container)).toEqual([DONE]));
    expect(underHeading(container)).toBe(true);
    expect(container.querySelector('[data-save-line]').nextElementSibling.matches('.ek-tools')).toBe(true);
  });

  test('no line where no bookmark stands', async () => {
    const { container } = render(<Words rail={false} />);
    await waitFor(() => expect(container.querySelector('.ek-page__heading')).not.toBeNull());
    expect(lines(container)).toEqual([]);
  });
});
