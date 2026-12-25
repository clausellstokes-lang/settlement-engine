/** @vitest-environment jsdom */
/**
 * EACH NAME OF AN ADDING PAGE IS A PRESS, AND "SAVE" ADDS WHAT IS CHOSEN (NO FOLDS, unit G, as the owner's words of 02:47 UTC on
 * 2026-12-22 moved it: "list all of the available options that can be clicked with ink blots ... rather than each one have an add yes
 * or no option"; LISTS 1). The question "Add?" with its Yes and No has left the pages: the press itself chooses and takes off again.
 *
 * HELD: no name is chosen when the page opens, and each says whether it is; several may be chosen; one taken off leaves the rest;
 * nothing is written until "Save", which writes once and all of them; one the town cannot take, at its press or after another was
 * taken off, is not chosen and its reason stands under "What changes", the others kept; what changes speaks for all of them and
 * names what follows from them, never the names chosen, though another size is shown; a press moves the focus nowhere. The column
 * tells of the one name the mouse or the keyboard is on, at once (when it goes: townPagesColumnOrder.test.jsx); the mouse's coming
 * chooses nothing and draws no name again.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { act as settle, cleanup, fireEvent, render, waitFor } from '@testing-library/react';

const watch = vi.hoisted(() => ({ store: null, writes: [], persisted: [], refuse: null }));
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => ({ ...(await importOriginal()), persistSaveUpdate: async (id, partial) => { watch.persisted.push(partial); return true; } }));
vi.mock('../../src/store/index.js', async () => {
  const { create } = await import('zustand');
  const { immer } = await import('zustand/middleware/immer');
  const useStore = create(immer(() => ({})));
  watch.store = useStore;
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
// the real door, which a case may make refuse one change on one town
vi.mock('../../src/domain/townEdit/door.js', async (importOriginal) => {
  const real = await importOriginal();
  return { ...real, applyTownChange: (save, change) => (watch.refuse?.(save, change) ? { ok: false, code: 'institution_held' } : real.applyTownChange(save, change)) };
});

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import TownAddingPage from '../../src/components/townPages/TownAddingPage.jsx';
import { tellTogether } from '../../src/components/townPages/useChosenSteps.js';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import { institutionAbsorbs } from '../../src/domain/townEdit/institutionAbsorbs.js';
import { galleryMemberKey } from '../../src/domain/display/publicSafe.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

let town;
beforeAll(() => {
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  Element.prototype.scrollIntoView = () => {};
  window.scrollBy = () => {};
  town = generateSettlementPipeline({ settType: 'village', terrainOverride: 'hills', tradeRouteAccess: 'river', culture: 'germanic', monsterThreat: 'moderate' }, null, { seed: 'town-pages-1', customContent: {} });
});
beforeEach(() => { watch.writes.length = 0; watch.persisted.length = 0; watch.refuse = null; });
afterEach(cleanup);

async function draw(kind = 'institution', settlement = town) {
  const row = { id: 's1', name: settlement.name, timestamp: '2026-12-22T00:00:00.000Z', settlement };
  watch.store.setState((d) => {
    d.savedSettlements = [row]; d.activeSaveId = 's1'; d.settlement = settlement; d.townEdit = null;
    d.updateSavedSettlement = (id, partial) => { watch.writes.push(partial); watch.store.setState((x) => { Object.assign(x.savedSettlements[0], partial); }); return { ok: true }; };
  });
  const onClose = vi.fn();
  const { container: c } = render(<DossierRail name="A page" settlement={settlement}><TownAddingPage kind={kind} saveId="s1" onClose={onClose} /></DossierRail>);
  await waitFor(() => expect(c.querySelectorAll('[data-town-choice]').length).toBeGreaterThan(3));
  own.clear();
  for (const i of settlement.institutions) own.add(i.name);
  for (const e of [settlement.stress].flat()) if (e) own.add(e.type);
  for (const [side, list] of [['export', settlement.economicState.primaryExports], ['import', settlement.economicState.primaryImports]]) for (const g of list) own.add(`${side}:${g}`);
  return { c, onClose };
}
const entry = (c, id) => [...c.querySelectorAll('[data-town-choice]')].find((li) => li.getAttribute('data-town-choice') === id);
const isOn = (b) => b.getAttribute('aria-pressed') === 'true';
// RE-AIMED (REMOVING 1): the settlement's own names stand chosen when the page opens, so what a maker chose is read beside them
const own = new Set();
const free = (c) => [...c.querySelectorAll('[data-town-choice]')].filter((b) => !own.has(b.getAttribute('data-town-choice')));
const chosen = (c) => free(c).filter(isOn).map((b) => b.getAttribute('data-town-choice'));
const act = (c, words) => [...c.querySelectorAll('.lk-dr__actions button')].find((b) => b.textContent === words);
const worked = (c) => waitFor(() => expect(act(c, 'Cancel').disabled).toBe(false), { timeout: 60_000 });
/** Chooses a name, or takes it off, by its press. */
const say = async (c, id, yes) => { const b = entry(c, id); expect(isOn(b), `${id} before the press`).toBe(!yes); fireEvent.click(b); await worked(c); };
const column = (c) => c.querySelector('.tp-follows').textContent;
const refusals = (c) => [...c.querySelectorAll('.tp-follows [data-town-refusal]')].map((p) => [p.getAttribute('data-town-refusal'), p.textContent]);
const told = (c) => c.querySelector('.tp-told h3')?.textContent ?? null;
const steps = () => watch.store.getState().townEdit.steps.map((s) => s.change.name ?? s.change.label);
/** The ids of the first entries that fit. */
const fitting = (c, n) => free(c).filter((b) => !b.hasAttribute('data-town-red')).slice(0, n).map((li) => li.getAttribute('data-town-choice'));

describe('the names and their default', () => {
  for (const kind of ['institution', 'trade', 'crisis']) {
    test(`${kind}: every name is one press, none but the settlement's own chosen at first; the chosen alone is on the blot; no question is asked; Save rests`, async () => {
      // a grim village's imports hold both kinds; its exports may all be red
      const { c } = await draw(kind);
      if (kind === 'trade') fireEvent.click([...c.querySelectorAll('.tp-sizes button')].find((b) => b.textContent === 'Imports'));
      const seen = new Set();
      const held = c.querySelectorAll('[data-town-choice].sf-blot');
      for (const b of held) expect([own.has(b.getAttribute('data-town-choice')), isOn(b)]).toEqual([true, true]);
      for (const b of free(c)) {
        seen.add(b.hasAttribute('data-town-red'));
        expect([b.tagName, b.getAttribute('aria-pressed'), b.classList.contains('sf-blot')]).toEqual(['BUTTON', 'false', false]);
        expect(b.hasAttribute('data-sf-words'), 'the sheet blackens it under the mouse').toBe(true);
      }
      expect([...seen].sort(), 'NOT VACUOUS: both kinds are listed').toEqual([false, true]);
      expect(c.querySelector('.tp-list').textContent).not.toMatch(/Add\?|anyway|\bYes\b/); // anchored: the names are read just above
      expect(c.querySelectorAll('.tp-list [role="radio"]')).toHaveLength(0);
      expect([...c.querySelectorAll('[data-blot-each]')].map((e) => e.querySelectorAll('[data-town-choice]').length), 'one list, and no set whose chosen ones all turn grey').toEqual([c.querySelectorAll('[data-town-choice]').length]);
      expect(act(c, 'Save').disabled).toBe(true);
      expect(column(c)).toBe('What changesNothing changes yet.');
      const first = free(c)[0].getAttribute('data-town-choice');
      const stood = held.length;
      await say(c, first, true);
      expect(entry(c, first).classList.contains('sf-blot'), 'chosen: on the blot').toBe(true);
      expect(c.querySelectorAll('[data-town-choice].sf-blot')).toHaveLength(stood + 1);
      expect(column(c)).toContain('What changes');
      expect(column(c)).not.toContain('Nothing changes yet.'); // anchored: the same column is found to hold its heading on the line above
    }, 120_000);
  }
});

/** What follows among the people and the powers (RE-AIMED, WHAT CHANGES, 2026-12-25), under what comes and goes. */
const FOLLOWS = ['Changed', 'New ties', 'Ended ties', 'Changed ties', 'New conflicts', 'Ended conflicts', 'Changed conflicts', 'Institutions', 'Places in powers', 'Powers'];
describe('several chosen', () => {
  test('three chosen, the second taken off: the others stand, under another size too; the column names what follows and not them; Save writes once, all of them', async () => {
    const { c, onClose } = await draw();
    const [a, b, d] = fitting(c, 3);
    for (const id of [a, b, d]) await say(c, id, true);
    expect(steps()).toEqual([a, b, d]);
    expect(chosen(c).sort()).toEqual([a, b, d].sort());
    const names = Object.fromEntries([a, b, d].map((id) => [id, entry(c, id).textContent]));
    await say(c, b, false);
    expect(steps(), 'the later one laid again').toEqual([a, d]);
    expect(chosen(c).sort()).toEqual([a, d].sort());
    const parts = () => [...c.querySelectorAll('.tp-changes .tp-changes__part')].map((p) => [p.querySelector('.tp-changes__label').textContent, p.querySelector('.tp-changes__run').textContent]);
    const before = parts();
    expect(before.length, 'NOT VACUOUS: something follows').toBeGreaterThan(0);
    expect(before.map(([label]) => label)).toEqual(['Who rules', 'Government', 'Ruler', 'Also added', 'Also removed', ...FOLLOWS, 'Costs more', 'Costs less', 'What is left'].filter((l) => before.some(([label]) => label === l)));
    for (const id of [a, b, d]) for (const [, run] of before) expect(run.split(', '), 'the page shows the choice itself').not.toContain(names[id]); // anchored: the same runs are read from the column's parts, found non-empty above
    expect(c.querySelector('[data-town-may-stop]'), 'no red name is chosen').toBeNull();
    // another size: the names are not listed, what they change still is
    const size = (words) => fireEvent.click([...c.querySelectorAll('.tp-sizes button')].find((x) => x.textContent === words));
    size('Metropolis');
    expect(parts()).toEqual(before);
    expect(steps()).toEqual([a, d]);
    size('All sizes');
    expect(chosen(c).sort()).toEqual([a, d].sort());
    expect(watch.writes, 'nothing is written before Save').toHaveLength(0);
    expect(watch.persisted).toHaveLength(0);
    fireEvent.click(act(c, 'Save'));
    await waitFor(() => expect(onClose).toHaveBeenCalled(), { timeout: 30_000 });
    expect(watch.writes).toHaveLength(1); expect(watch.persisted).toHaveLength(1);
    const held = watch.writes[0].settlement.institutions.map((i) => i.name);
    expect(held).toEqual(expect.arrayContaining([a, d]));
    expect(held).not.toContain(b); // anchored: the two that stand, above
  }, 180_000);

  test('presses made faster than the town is worked over are all kept; the last press wins; Cancel asks when something is chosen', async () => {
    const { c, onClose } = await draw('trade');
    const [a, b] = free(c).slice(0, 2).map((x) => x.getAttribute('data-town-choice'));
    fireEvent.click(entry(c, a)); fireEvent.click(entry(c, b)); fireEvent.click(entry(c, a));
    expect(act(c, 'Save').disabled, 'Save rests while they are worked').toBe(true);
    await worked(c);
    expect(chosen(c)).toEqual([b]);
    expect(steps()).toHaveLength(1);
    fireEvent.click(act(c, 'Cancel'));
    expect(onClose).not.toHaveBeenCalled();
    expect(document.body.textContent).toContain('Leave this page?');
    // the question stands in the place of the bookmark's Cancel (POP-UPS 9); kept, the page goes on
    fireEvent.click([...document.querySelectorAll('button')].find((x) => x.textContent === 'Keep editing'));
    await say(c, b, false);
    expect(act(c, 'Save').disabled).toBe(true);
    expect(column(c)).toBe('What changesNothing changes yet.');
    expect(watch.writes).toHaveLength(0);
  }, 180_000);

  test('a name in red chosen: the column says that parts of the town may stop adding up, and only while it is; the two sides of trade keep each other\'s choices', async () => {
    const { c } = await draw('trade');
    const red = c.querySelector('[data-town-red]').getAttribute('data-town-choice');
    const MAY = `Parts of ${town.name} may stop adding up.`;
    expectAbsentWithAnchor(c.textContent, MAY, 'What changes');
    await say(c, red, true);
    expect(column(c).split(MAY)).toHaveLength(2);
    expect(entry(c, red).style.color, 'on the blot its words take the paper\'s colour').not.toBe('var(--_rubric)');
    const side = (words) => fireEvent.click([...c.querySelectorAll('.tp-sizes button')].find((x) => x.textContent === words));
    side('Imports');
    expect(entry(c, red)).toBeUndefined();
    expect(column(c)).toContain(MAY);
    side('Exports');
    expect(chosen(c)).toEqual([red]);
    await say(c, red, false);
    expectAbsentWithAnchor(c.textContent, MAY, 'What changes');
  }, 180_000);
});

describe('one the town cannot take', () => {
  test('a smaller form after its larger: not chosen, the reason under "What changes" by its name, the larger kept', async () => {
    const { c } = await draw();
    fireEvent.click(c.querySelector('.tp-sizes button'));
    const ids = free(c).map((li) => li.getAttribute('data-town-choice'));
    const bare = (names) => ({ ...town, institutions: [...town.institutions, ...names.map((name) => ({ name }))] });
    let pair = null;
    for (const larger of ids) {
      const small = ids.find((s) => s !== larger && !institutionAbsorbs(town, s).takenInBy.length && institutionAbsorbs(bare([larger]), s).takenInBy.some((n) => n.name === larger));
      if (small && applyTownChange({ id: 's1', settlement: town }, { kind: 'add-institution', name: larger }).ok) { pair = [larger, small]; break; }
    }
    expect(pair, 'NOT VACUOUS: the catalogue holds such a pair').not.toBeNull();
    const [larger, small] = pair;
    await say(c, larger, true);
    await say(c, small, true);
    expect(isOn(entry(c, small))).toBe(false);
    expect(refusals(c)).toHaveLength(1);
    expect(refusals(c)[0][0]).toBe(small);
    expect(refusals(c)[0][1].startsWith(`${entry(c, small).textContent}: ${town.name} already has its larger form, `)).toBe(true);
    expect(c.querySelector('.tp-follows').getAttribute('aria-live'), 'the reason is heard').toBe('polite');
    expect(steps()).toEqual([larger]);
    expect(chosen(c)).toEqual([larger]);
    // it stands there while its name is not listed, too; gone at its next press
    fireEvent.change(c.querySelector('.tp-find input'), { target: { value: 'zzqx' } });
    expect(refusals(c)[0][1]).toContain('already has its larger form');
    fireEvent.change(c.querySelector('.tp-find input'), { target: { value: '' } });
    fireEvent.click(entry(c, small));
    expect(refusals(c)).toEqual([]);
    await worked(c);
  }, 180_000);

  test('one that needs another, the other taken off: it is not chosen any more, with its reason; the third keeps', async () => {
    const { c } = await draw();
    const [a, b, d] = fitting(c, 3);
    watch.refuse = (save, change) => change.name === b && !save.settlement.institutions.some((i) => i.name === a);
    for (const id of [a, b, d]) await say(c, id, true);
    expect(steps()).toEqual([a, b, d]);
    await say(c, a, false);
    expect(steps()).toEqual([d]);
    expect(chosen(c)).toEqual([d]);
    // the one refusal is the second's: none for the first, none for the third
    expect(refusals(c)).toEqual([[b, `${entry(c, b).textContent}: ${town.name} already has this institution.`]]);
  }, 180_000);
});

describe('the mouse and the keyboard', () => {
  test('one stop a name; a press keeps the focus through the working; never disabled while worked', async () => {
    const { c } = await draw();
    const [a] = fitting(c, 1);
    const b = entry(c, a);
    expect(b.tabIndex).toBe(0);
    settle(() => b.focus());
    expect(told(c), 'the focus tells as the mouse does').toBe(b.textContent);
    fireEvent.click(b);
    expect(document.activeElement).toBe(b);
    expect(b.disabled, 'never disabled while worked, or the focus would fall').toBe(false);
    await worked(c);
    expect(document.activeElement).toBe(entry(c, a));
    expect(isOn(entry(c, a))).toBe(true);
    fireEvent.click(document.activeElement);
    await worked(c);
    expect(document.activeElement).toBe(entry(c, a));
    expect(chosen(c)).toEqual([]);
  }, 120_000);

  test('the mouse over a name tells of it at once, by no press; to the next, never gone between; no name is drawn again', async () => {
    const { c } = await draw();
    const [x, y] = [...c.querySelectorAll('[data-town-choice]')];
    expect(told(c), 'nothing is told before').toBeNull();
    const list = c.querySelector('.tp-list');
    let drawn = 0;
    const watcher = new MutationObserver((all) => { drawn += all.length; });
    watcher.observe(list, { subtree: true, childList: true, attributes: true, characterData: true });
    fireEvent.pointerEnter(x);
    expect(told(c)).toBe(x.textContent);
    fireEvent.pointerLeave(x);
    expect(told(c)).toBe(x.textContent);
    fireEvent.pointerEnter(y);
    expect(told(c)).toBe(y.textContent);
    drawn += watcher.takeRecords().length; watcher.disconnect();
    expect(drawn, 'the names stand as they were').toBe(0);
    expect(chosen(c), 'only a press chooses').toEqual([]);
    expect(watch.store.getState().townEdit.steps).toHaveLength(0);
  }, 120_000);
});

describe('G7: no page that adds or changes says how Undo works', () => {
  // RE-AIMED on the owner's words of about 00:06 UTC on 2026-12-23: "Remove the undo explanation here. And from any counterparts in the dossier."
  const page = (kind) => {
    watch.store.setState((d) => { d.savedSettlements = [{ id: 's1', name: town.name, timestamp: '2026-12-22T00:00:00.000Z', settlement: town }]; d.settlement = town; d.townEdit = null; });
    return render(<DossierRail name="A page" settlement={town}><TownAddingPage kind={kind} saveId="s1" onClose={() => {}} /></DossierRail>).container;
  };
  test('the heading of each of the five pages stands alone, with the page\u2019s own parts right under it', async () => {
    for (const kind of ['institution', 'trade', 'crisis', 'person', 'rumours:add']) {
      const c = page(kind);
      await waitFor(() => expect(c.querySelector('[data-town-page] .tp-body')).toBeTruthy());
      const head = c.querySelector('.ek-page__heading');
      expect(head.textContent, kind).toMatch(/^(?:Change|Add) /);
      // RE-AIMED (the owner's order of 2026-12-23): was nothing under the heading; the one line that says where Save stands is there now
      const under = head.nextElementSibling;
      expect(under.matches('[data-save-line]'), kind).toBe(true);
      expect(under.textContent, kind).toMatch(/When you\u2019re done, press Save in the bookmark\.$/);
      expect(under.nextElementSibling, kind).toBeNull();
      expect(head.parentElement.nextElementSibling.className, kind).toMatch(/^tp-body/);
      expectAbsentWithAnchor(c.querySelector('[data-town-page]').textContent, 'Undo', head.textContent, kind);
      cleanup();
    }
  }, 60_000);
});

describe('what several changes do together', () => {
  const t = (name) => ({ kind: 'institution', name });
  test('added then removed is neither; removed then added is changed; each line once; the last word on the whole town', () => {
    const { delta, left } = tellTogether([
      { delta: [{ op: 'add', thing: t('A') }, { op: 'remove', thing: t('B') }, { op: 'add', thing: t('C') }], left: [{ thing: t('x'), cause: 'not_fit', where: '2' }, { thing: t('S'), cause: 'not_taken_in' }] },
      { delta: [{ op: 'remove', thing: t('A') }, { op: 'add', thing: t('B') }, { op: 'add', thing: t('D') }], left: [{ thing: t('x'), cause: 'not_fit', where: '3' }, { thing: t('S'), cause: 'not_taken_in' }] },
    ]);
    expect(delta.map((l) => `${l.op} ${l.thing.name}`)).toEqual(['change B', 'add C', 'add D']);
    expect(left.map((l) => `${l.cause} ${l.where ?? ''}`.trim())).toEqual(['not_taken_in', 'not_fit 3']);
  });
});
