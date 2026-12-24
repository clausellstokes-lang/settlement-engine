/** @vitest-environment jsdom */
/**
 * THE PAGE HOLDS CHOICES; THE BOOKMARK HOLDS THE PAGE'S ACTIONS (TOWN PAGES 2, (B1) to (B3) and (B6); the owner's order of about
 * 07:30 UTC on 2026-12-19: "save and cancel should be in the action of the bookmark and removed from the page. Edit should be
 * removed because it has no purpose on this page").
 *
 * HELD: (1) THE GENERAL WAY: a page drawn inside the bookmark that hands its actions makes the bookmark's "Actions" list exactly
 * those, in the order handed, and nothing else, each a line like every other action (no blot, no form of its own); when the page closes, the actions are as before. (2) THE ADDING PAGE: no "Save" and no "Cancel" is drawn outside
 * the bookmark; its actions there are exactly "Save" then "Cancel", no "Edit"; Save rests until a pick stands, then can be
 * pressed. (3) ONE LINE A FACT: where the size's line names the people needed, the population's line of the same number is
 * not drawn.
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { useState } from 'react';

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
import DossierRail, { useHandRailActions } from '../../src/components/organic/DossierRail.jsx';
import TownAddingPage, { oneLinePerFact } from '../../src/components/townPages/TownAddingPage.jsx';
import { reasonSentence } from '../../src/copy/townFit.js';

beforeAll(() => {
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  Element.prototype.scrollIntoView = () => {};
});
afterEach(cleanup);

const railWords = (container) => [...container.querySelectorAll('.lk-dr__actions .lk-dr__verbs > li')].map((li) => li.textContent.trim());
const ACTS = [
  { id: 'p-commit', words: 'Keep', onAction: () => {} },
  { id: 'p-leave', words: 'Leave', onAction: () => {} },
];
function Handing() { useHandRailActions(ACTS); return <p>a page</p>; }
const VISIT = { acts: [{ id: 'v-one', words: 'Before' }] };
function Host() {
  const [open, setOpen] = useState(true);
  return (
    <>
      <button type="button" onClick={() => setOpen(false)}>close page</button>
      <DossierRail name="A page" settlement={{}} visit={VISIT}>{open ? <Handing /> : <p>the tab</p>}</DossierRail>
    </>
  );
}

describe('a page hands the bookmark its own actions (the general way)', () => {
  test('the bookmark lists exactly the handed actions, each a line like every other; closed, the actions are as before', async () => {
    const { container, getByText } = render(<Host />);
    await waitFor(() => expect(railWords(container)).toEqual(['Keep', 'Leave']));
    // each handed act is a line like every other action: no blot and no form of its own
    const lines = [...container.querySelectorAll('.lk-dr__actions .lk-dr__verbs > li')];
    for (const li of lines) {
      expect(li.querySelector('.lk-act__press'), 'drawn by the kit\'s line').toBeTruthy();
      expect(li.querySelector('.sf-blot'), 'no blot on a handed act').toBeNull();
    }
    fireEvent.click(getByText('close page'));
    await waitFor(() => expect(railWords(container)).toEqual(['Before']));
  });
});

const forge = () => generateSettlementPipeline({ settType: 'village', terrainOverride: 'hills', tradeRouteAccess: 'river', culture: 'germanic', monsterThreat: 'moderate' }, null, { seed: 'town-pages-2', customContent: {} });

describe('the adding page: Save and Cancel stand in the bookmark alone', () => {
  test('no Save or Cancel outside the bookmark; its actions are Save then Cancel, no Edit; Save a line like every other and rests until a pick stands', async () => {
    const settlement = forge();
    watch.store.setState((d) => {
      d.savedSettlements = [{ id: 's1', name: settlement.name, timestamp: '2026-12-19T00:00:00.000Z', settlement }];
      d.activeSaveId = 's1';
      d.settlement = settlement;
      d.townEdit = null;
      d.updateSavedSettlement = () => ({ ok: true });
    });
    const { container } = render(
      <DossierRail name="Institutions" settlement={settlement}><TownAddingPage kind="institution" saveId="s1" onClose={() => {}} /></DossierRail>,
    );
    await waitFor(() => expect(railWords(container)).toEqual(['Save', 'Cancel']));
    expect(railWords(container)).not.toContain('Edit'); // anchored: the same words are held equal to Save and Cancel on the line above
    const page = container.querySelector('[data-town-page]');
    const onPage = [...page.querySelectorAll('button')].map((b) => b.textContent.trim());
    expect(onPage.length).toBeGreaterThan(0);
    expect(onPage, 'no Save on the page').not.toContain('Save'); // anchored: the same list is found to hold the page's buttons on the line above
    expect(onPage, 'no Cancel on the page').not.toContain('Cancel'); // anchored: the same list is found to hold the page's buttons above
    const outside = [...container.querySelectorAll('button')].filter((b) => !b.closest('.lk-dr, .lk-dr-row__more, .lk-dr-row__menu')).map((b) => b.textContent.trim()); // RE-AIMED (2026-12-24): the row's lines stand beneath it
    expect(outside.length).toBeGreaterThan(0);
    expect(outside).not.toContain('Save'); // anchored: the same list is found to hold buttons on the line above
    expect(outside).not.toContain('Cancel'); // anchored: the same list is found to hold buttons above
    const save = () => [...container.querySelectorAll('.lk-dr__actions .lk-act__press')].find((b) => b.textContent.trim() === 'Save');
    expect(save(), 'Save is a line of the bookmark').toBeTruthy();
    expect(container.querySelector('.lk-dr__actions .sf-blot'), 'no blot in the bookmark\'s actions').toBeNull();
    expect(save().disabled, 'Save rests until a pick stands').toBe(true);
    const choice = [...page.querySelectorAll('[data-town-choice]')].find((b) => !b.hasAttribute('data-town-red'));
    fireEvent.click(choice);
    await waitFor(() => expect(page.querySelector('.tp-changes')).toBeTruthy(), { timeout: 60_000 });
    await waitFor(() => expect(save().disabled, 'a pick stands: Save can be pressed').toBe(false));
  }, 120_000);
});

describe('a blocked adding page lists Cancel alone (the twenty-third chair, 12:41 UTC)', () => {
  test.each(['institution', 'crisis', 'trade'])('%s: on a canon town the bookmark\'s actions hold Cancel alone', async (kind) => {
    const settlement = forge();
    watch.store.setState((d) => {
      d.savedSettlements = [{ id: 's1', name: settlement.name, timestamp: '2026-12-19T00:00:00.000Z', settlement, phase: 'canon' }];
      d.activeSaveId = 's1';
      d.settlement = settlement;
      d.townEdit = null;
      d.updateSavedSettlement = () => ({ ok: true });
    });
    const { container } = render(
      <DossierRail name="Institutions" settlement={settlement}><TownAddingPage kind={kind} saveId="s1" onClose={() => {}} /></DossierRail>,
    );
    await waitFor(() => expect(container.querySelector('[data-town-page] [role="status"]')?.textContent).toContain('is canon and cannot be changed here.'));
    expect(railWords(container)).toEqual(['Cancel']);
  }, 60_000);
});

describe('one line a fact', () => {
  test('the size\'s line names the people needed: the population\'s line of the same number is not drawn', () => {
    const reasons = [{ code: 'size-above', smallest: 'city' }, { code: 'population', population: 1133, needs: 10000 }];
    const ctx = { townName: 'Goldbach', townSize: 'town', population: 1133, institution: 'Great temple', needs: 10000 };
    const lines = oneLinePerFact(reasons, ctx).map((r) => reasonSentence(r, ctx));
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatch(/10,000 people or more/);
    // a population need of another number is another fact: both stand
    expect(oneLinePerFact([reasons[0], { ...reasons[1], needs: 5000 }], ctx)).toHaveLength(2);
  });
});
