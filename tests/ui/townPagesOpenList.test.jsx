/** @vitest-environment jsdom */
/**
 * THE ADDING PAGES' OPEN LIST IS NOT A WALL (NO FOLDS, unit F; the twenty-fifth chair's order of 01:57 UTC on 2026-12-22).
 *
 * HELD: (F1) "Add an institution" opens on the town's own size, for each of the six; "All sizes" stands first and is one press
 * away; a search looks through every size whatever is chosen. (F2) In each group the entries that fit stand first, in the
 * catalogue's order, then ONE warning, then the entries that do not fit; no entry carries a warning; no warning where every entry
 * fits. (F3) What stands under every entry of a list is said once at its head: an isolated village's "nothing leaves it". (F5)
 * each answer is described by the lines that tell why. No reason is lost: each is under its entry or at the head of its list.
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';

const watch = vi.hoisted(() => ({ store: null }));
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => ({ ...(await importOriginal()), persistSaveUpdate: async () => true }));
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
import { fitFirst, saidOfAll } from '../../src/components/townPages/addingGroups.js';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import { institutionChoices } from '../../src/domain/townEdit/institutionChoices.js';
import { goodChoices } from '../../src/domain/townEdit/goodFit.js';
import { goodListed, heldGoods } from '../../src/domain/townEdit/goodsListed.js';
import { goodReasonSentence } from '../../src/copy/townFit.js';
import { SIZE_LABEL } from '../../src/config/tierFacts.js';

beforeAll(() => {
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  Element.prototype.scrollIntoView = () => {};
});
afterEach(cleanup);

const forge = (config, seed = 'open-list') => generateSettlementPipeline(config, null, { seed, customContent: {} });
async function draw(settlement, kind) {
  const row = { id: 's1', name: settlement.name, timestamp: '2026-12-22T00:00:00.000Z', settlement };
  watch.store.setState((d) => { d.savedSettlements = [row]; d.activeSaveId = 's1'; d.settlement = settlement; d.townEdit = null; d.updateSavedSettlement = () => ({ ok: true }); });
  const { container } = render(<DossierRail name="A page" settlement={settlement}><TownAddingPage kind={kind} saveId="s1" onClose={() => {}} /></DossierRail>);
  await waitFor(() => expect(container.querySelectorAll('[data-town-choice]').length).toBeGreaterThan(2));
  return container;
}
const WARNING = (town) => `${town} would not be forged with these, so parts of the town may stop adding up.`;
const names = (root) => [...root.querySelectorAll('[data-town-choice]')].map((li) => li.getAttribute('data-town-choice'));
const press = (li) => li.querySelector('.tp-ask__words').textContent;
const chosen = (c) => [...c.querySelectorAll('.tp-sizes button')].filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.textContent);
/** The page's groups: each run of rolls that follow one another, with its warnings. */
const groupsOf = (c) => [...new Set([...c.querySelectorAll('.tp-list .tp-roll')].map((ul) => ul.parentElement))];

describe('F1: the size the institutions open on', () => {
  for (const size of ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']) {
    test(`a ${size}'s page opens at its own size; "All sizes" is first and one press away; a search looks through every size`, async () => {
      const s = forge({ settType: size });
      expect(s.tier, 'positive control: the size forged').toBe(size);
      const c = await draw(s, 'institution');
      expect(chosen(c)).toEqual([SIZE_LABEL[size]]);
      const own = institutionChoices(s, { size }); const all = institutionChoices(s);
      expect(names(c).sort()).toEqual(own.groups.flatMap((g) => g.rows.map((r) => r.name)).sort());
      expect(all.count, 'NOT VACUOUS: other sizes hold more').toBeGreaterThan(own.count);
      // a name of another size, typed: found
      const other = all.groups.flatMap((g) => g.rows).find((r) => !r.sizes.sizes.includes(size)).name;
      expect(names(c)).not.toContain(other); // anchored: the town's own size's list is read whole just above
      const field = c.querySelector('.tp-find input');
      fireEvent.change(field, { target: { value: other } });
      expect(names(c)).toContain(other);
      expect(chosen(c), 'the choice stands').toEqual([SIZE_LABEL[size]]);
      fireEvent.change(field, { target: { value: '' } });
      const first = c.querySelector('.tp-sizes button');
      expect(first.textContent).toBe('All sizes');
      fireEvent.click(first);
      expect(chosen(c)).toEqual(['All sizes']);
      expect(names(c)).toHaveLength(all.count);
    }, 120_000);
  }
});

describe('F2 and F5: one warning a group, none an entry', () => {
  const s = () => forge({ settType: 'town', tradeRouteAccess: 'road' });
  for (const kind of ['institution', 'trade', 'crisis']) {
    test(`${kind}: the entries that fit, one warning, those that do not; each answer described by it`, async () => {
      const town = s(); const c = await draw(town, kind);
      let warned = 0; let mixed = 0;
      for (const g of groupsOf(c)) {
        const presses = [...g.querySelectorAll('[data-town-choice]')].map(press);
        const unfit = presses.filter((p) => p === 'Add anyway?').length;
        expect(presses, 'those that fit first').toEqual([...presses].sort((a, b) => (a === b ? 0 : a === 'Add?' ? -1 : 1)));
        const warnings = [...g.querySelectorAll('.tp-warning')];
        expect(warnings.map((w) => w.textContent)).toEqual(unfit ? [WARNING(town.name)] : []);
        if (!unfit) continue;
        warned += 1; if (unfit < presses.length) mixed += 1;
        const first = [...g.querySelectorAll('[data-town-choice]')].find((li) => press(li) === 'Add anyway?');
        expect(warnings[0].compareDocumentPosition(first) & Node.DOCUMENT_POSITION_FOLLOWING, 'the warning stands over them').toBeTruthy();
        for (const li of g.querySelectorAll('[data-town-choice]')) {
          expect(li.querySelector('.tp-warning, .tp-warn'), 'no warning of its own').toBeNull();
          const ids = (li.querySelector('.tp-act button').getAttribute('aria-describedby') || '').split(' ').filter(Boolean);
          expect(ids.includes(warnings[0].id)).toBe(press(li) === 'Add anyway?');
          for (const id of ids) expect(c.querySelectorAll(`[id="${id}"]`), `one line named ${id}`).toHaveLength(1);
        }
      }
      expect(warned, 'NOT VACUOUS: a group is warned').toBeGreaterThan(0);
      expect(mixed, 'NOT VACUOUS: a group holds both kinds').toBeGreaterThan(0);
    }, 120_000);
  }
});

describe('F3: what is true of every entry is said once', () => {
  test('an isolated village: "nothing leaves it" and "it imports nothing" once each, and described to every press', async () => {
    const s = forge({ settType: 'village', tradeRouteAccess: 'isolated' });
    const c = await draw(s, 'trade');
    const text = c.querySelector('.tp-list').textContent;
    const OUT = `${s.name} is an isolated village: nothing leaves it.`; const IN = `${s.name} is an isolated village: it imports little or nothing.`;
    for (const [line, id] of [[OUT, 'tp-exports'], [IN, 'tp-imports']]) {
      expect(text.split(line), line).toHaveLength(2);
      const side = c.querySelector(`#${id}`);
      const head = [...side.querySelectorAll('.tp-reason--once')].find((p) => p.textContent.includes(line));
      expect(head.closest('[data-town-choice]')).toBeNull();
      expect(side.querySelectorAll('[data-town-choice]').length, 'NOT VACUOUS').toBeGreaterThan(5);
      for (const li of side.querySelectorAll('[data-town-choice]')) expect(li.querySelector('.tp-act button').getAttribute('aria-describedby').split(' ')).toContain(head.id);
    }
    // no reason is lost: each good's every sentence stands under it, at its group's head or at its side's
    const ctx = { townName: s.name, townSize: s.tier, population: s.population };
    for (const g of goodChoices(s).groups) for (const r of g.rows.filter((x) => goodListed(x.label, 'export', heldGoods(s).exports))) { // row 414: the goods the page lists
      const li = [...c.querySelectorAll('#tp-exports [data-town-choice]')].find((x) => x.getAttribute('data-town-choice') === `export:${r.label}`);
      const near = [li, li.closest('.tp-roll').parentElement.querySelector('.tp-reason--once'), c.querySelector('#tp-exports-once')].map((e) => e?.textContent || '').join(' ');
      for (const reason of r.fit.reasons) expect(near).toContain(goodReasonSentence(reason, ctx));
    }
  }, 120_000);
  test('the two leaves: a list of one keeps its own sentences; two keep what they share, in the first one\'s order; fit first keeps the order', () => {
    const say = (r) => r.s;
    expect(saidOfAll([{ s: ['a'] }], say)).toEqual([]);
    expect(saidOfAll([{ s: ['a', 'b', 'c'] }, { s: ['c', 'a'] }], say)).toEqual(['a', 'c']);
    expect(saidOfAll([{ s: ['a'] }, { s: [] }], say)).toEqual([]);
    const row = (id, fits) => ({ id, fit: { fits } });
    const { fit, unfit } = fitFirst([row(1, false), row(2, true), row(3, false), row(4, true)]);
    expect([fit, unfit].map((l) => l.map((r) => r.id))).toEqual([[2, 4], [1, 3]]);
  });
});
