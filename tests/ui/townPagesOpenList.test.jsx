/** @vitest-environment jsdom */
/**
 * THE ADDING PAGES' OPEN LIST IS NOT A WALL (NO FOLDS, unit F; the twenty-fifth chair's order of 01:57 UTC on 2026-12-22).
 *
 * HELD: (F1) "Add an institution" opens on the town's own size, for each of the six; "All sizes" stands first and is one press
 * away; a search looks through every size whatever is chosen. (F2, as the owner's word of 03:38 UTC on 2026-12-22 moved it: "Don't
 * separate what is coherent and not, that is what the red is for ... Keep it alphabetized.") Every group is one run, A to Z by the
 * name printed, black and red together; the groups A to Z; one line at the head of the page says what the red ink means, and no
 * group and no name carries a warning. (F3) What stands under every entry is said of the one that is told, and nowhere else: an
 * isolated village's "nothing leaves it". (F5) a name in red says so to a listener, and coming to a name tells why, every reason.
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
import { oneRun, saidOnce, goodGroups, institutionGroups } from '../../src/components/townPages/addingGroups.js';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import { institutionDisplayNameShownIn } from '../../src/domain/display/institutionDisplayNameShown.js';
import { institutionChoices } from '../../src/domain/townEdit/institutionChoices.js';
import { goodChoices } from '../../src/domain/townEdit/goodFit.js';
import { goodListed, heldGoods } from '../../src/domain/townEdit/goodsListed.js';
import { goodReasonSentence } from '../../src/copy/townFit.js';
import { compareNames } from '../../src/design/organic/lookOrder.js';
import { GOOD_KINDS } from '../../src/domain/display/goodKinds.js';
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
const RED_KEY = (town) => `A black ink blot marks what ${town} has, a grey one what it had. Names in red are not normally forged here.`;
const CLASSES = ['Adventuring', 'Crafts', 'Criminal', 'Defence', 'Economy', 'Entertainment', 'Exotic', 'Government', 'Infrastructure', 'Magic', 'Religious'];
const names = (root) => [...root.querySelectorAll('[data-town-choice]')].map((li) => li.getAttribute('data-town-choice'));
const isRed = (b) => b.hasAttribute('data-town-red');
const sorted = (words) => [...words].sort(compareNames);
const toldText = (c) => c.querySelector('.tp-told').textContent;
const chosen = (c) => [...c.querySelectorAll('.tp-sizes button')].filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.textContent);
/** The page's groups: each run of names, with the word over it. */
const groupsOf = (c) => [...c.querySelectorAll('.tp-list .tp-class')];

describe('F1: the size the institutions open on', () => {
  for (const size of ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']) {
    test(`a ${size}'s page opens at its own size; "All sizes" is first and one press away; a search looks through every size`, async () => {
      const s = forge({ settType: size });
      expect(s.tier, 'positive control: the size forged').toBe(size);
      const c = await draw(s, 'institution');
      expect(chosen(c)).toEqual([SIZE_LABEL[size]]);
      const own = institutionChoices(s, { size }); const all = institutionChoices(s);
      // RE-AIMED (REMOVING 1): the settlement's own stand in the list at every size, and no other name that prints as one of them
      const held = s.institutions.map((i) => i.name); const word = (n) => institutionDisplayNameShownIn(n, s) || n;
      const rows = (of) => of.groups.flatMap((g) => g.rows.map((r) => r.name)).filter((n) => !held.some((h) => word(h).toLowerCase() === word(n).toLowerCase()));
      expect(names(c).sort()).toEqual([...rows(own), ...held].sort());
      expect(all.count, 'NOT VACUOUS: other sizes hold more').toBeGreaterThan(own.count);
      // a name of another size, typed: found
      const other = all.groups.flatMap((g) => g.rows).find((r) => !r.sizes.sizes.includes(size) && rows(all).includes(r.name)).name;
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
      expect(names(c)).toHaveLength(rows(all).length + held.length);
    }, 120_000);
  }
});

describe('F2 and F5: one run a group, no warning in it', () => {
  const s = () => forge({ settType: 'town', tradeRouteAccess: 'road', monsterThreat: 'plagued' });
  for (const kind of ['institution', 'trade', 'crisis']) {
    test(`${kind}: every group A to Z as printed, black and red together; one line at the head; a red name says so and is told why`, async () => {
      const town = s(); const c = await draw(town, kind);
      // the one line, once, only its own two words in red
      expect(c.querySelector('.tp-list').textContent.split(RED_KEY(town.name))).toHaveLength(2);
      expect(c.querySelector('.tp-key__red').textContent).toBe('in red');
      const heads = groupsOf(c).map((g) => g.querySelector('.tp-class__head')?.textContent ?? '');
      expect(heads).toEqual(sorted(heads));
      if (kind !== 'crisis') for (const h of heads) expect(kind === 'trade' ? GOOD_KINDS : CLASSES).toContain(h);
      expect(groupsOf(c).map((g) => g.getAttribute('data-lk-mark') ?? ''), 'the bookmark lists the words printed; a list in one run by the page\'s heading').toEqual(heads.map((h) => h || c.querySelector('.ek-page__heading').textContent));
      let reds = 0; let mixed = 0;
      for (const g of groupsOf(c)) {
        const all = [...g.querySelectorAll('[data-town-choice]')];
        expect(all.length, 'an empty group is not printed').toBeGreaterThan(0);
        const printed = all.map((b) => b.textContent);
        expect(printed, 'one run, A to Z').toEqual(sorted(printed));
        const red = all.filter(isRed);
        reds += red.length;
        // black after red: the two are not parted
        if (red.length && all.some((b, i) => !isRed(b) && i > all.indexOf(red[0]))) mixed += 1;
        expect(g.querySelector('.tp-warning, .tp-warn'), 'no warning in a group').toBeNull();
        for (const b of all) {
          expect(b.tagName).toBe('BUTTON');
          expect(b.style.color === 'var(--_rubric)', b.textContent).toBe(isRed(b));
          expect(b.getAttribute('aria-label')).toBe(isRed(b) ? `${b.textContent}, not normally forged here` : null);
        }
        if (red.length) {
          fireEvent.focus(red[0]);
          expect(c.querySelector('.tp-told h3').textContent).toBe(red[0].textContent);
          expect(c.querySelector('.tp-told [data-town-needs]').textContent.length, red[0].textContent).toBeGreaterThan(5);
        }
        const fit = all.find((b) => !isRed(b));
        if (fit) { fireEvent.focus(fit); expect(c.querySelector('.tp-told h3').textContent).toBe(fit.textContent); expect(c.querySelector('.tp-told [data-town-needs]')).toBeNull(); }
      }
      expect(reds, 'NOT VACUOUS: a name is red').toBeGreaterThan(0);
      if (kind === 'institution') expect(mixed, 'NOT VACUOUS: a group holds both kinds, a black name after a red one').toBeGreaterThan(0);
    }, 120_000);
  }
});

describe('F3: what is true of every entry stands with the one that is told', () => {
  test('an isolated village: "nothing leaves it" and "it imports nothing" told of the name one comes to, never over the list; no reason lost', async () => {
    const s = forge({ settType: 'village', tradeRouteAccess: 'isolated' });
    const c = await draw(s, 'trade');
    const OUT = `${s.name} is an isolated village: nothing leaves it.`; const IN = `${s.name} is an isolated village: it imports little or nothing.`;
    const sides = [...c.querySelectorAll('.tp-sizes button')];
    expect(sides.map((b) => b.textContent)).toEqual(['Exports', 'Imports']);
    const ctx = { townName: s.name, townSize: s.tier, population: s.population };
    const reasonsOf = new Map(goodChoices(s).groups.flatMap((g) => g.rows.filter((x) => goodListed(x.label, 'export', heldGoods(s).exports))).map((r) => [`export:${r.label}`, r.fit.reasons])); // row 414: the goods the page lists
    for (const [at, line, side] of [[0, OUT, 'export:'], [1, IN, 'import:']]) {
      fireEvent.click(sides[at]);
      expect(chosen(c), 'one side at a time').toEqual([sides[at].textContent]);
      expect(names(c).length, 'NOT VACUOUS').toBeGreaterThan(5);
      expect(names(c).every((k) => k.startsWith(side))).toBe(true);
      expect(c.querySelector('.tp-list').textContent.split(line), 'not over the list').toHaveLength(1); // anchored: told of each name just below
      for (const b of c.querySelectorAll('[data-town-choice][aria-pressed="false"]')) {
        fireEvent.focus(b);
        expect(toldText(c).split(line), b.textContent).toHaveLength(2);
        // no reason is lost: each good's every sentence is told with it
        for (const reason of reasonsOf.get(b.getAttribute('data-town-choice')) || []) expect(toldText(c)).toContain(goodReasonSentence(reason, ctx));
      }
    }
  }, 120_000);
  test('the leaves: an entry keeps its own sentences, each once and in its order; one run A to Z keeps black and red together', () => {
    expect(saidOnce(['a'])).toEqual(['a']);
    expect(saidOnce(['a', 'b', 'c', 'a', '', null])).toEqual(['a', 'b', 'c']);
    expect(saidOnce([])).toEqual([]);
    const row = (name, fits) => ({ key: name, name, fits, label: name });
    const handed = [row('Dyer', false), row('Abbey', true), row('The Cooper', false), row('Baker', true)];
    expect(oneRun(handed).map((r) => r.name)).toEqual(['Abbey', 'Baker', 'The Cooper', 'Dyer']);
    expect(handed.map((r) => r.name), 'what it is handed stays').toEqual(['Dyer', 'Abbey', 'The Cooper', 'Baker']);
    expect(goodGroups([row('Salt', true), row('Ferries', false), row('Coal', false), row('Barrels and containers', true)]).map((g) => [g.word, g.entries.map((e) => e.name)]))
      .toEqual([['Manufactured', ['Barrels and containers', 'Ferries']], ['Raw materials', ['Coal', 'Salt']]]);
    expect(institutionGroups([{ ...row('Mint', true), category: 'Economy' }, ...handed.map((h) => ({ ...h, category: 'Defense' })), { ...row('Bank', true), category: 'Economy' }]).map((g) => [g.word, g.entries.length])).toEqual([['Defence', 4], ['Economy', 2]]);
  });
});
