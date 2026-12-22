/** @vitest-environment jsdom */
/**
 * EACH ENTRY OF AN ADDING PAGE ASKS, AND "SAVE" ADDS WHAT IS CHOSEN (NO FOLDS, unit G; the owner's words of 2026-12-22: "Add anyway
 * should be two side by side mutually exclusive buttons that get black ink blot when chosen yes and no to the question add
 * anyway. Save in the action is the final button that adds those that are chosen. The default for add anyway is no.").
 *
 * HELD: every entry opens at "No", with "Yes" and "No" one choice of two, named by its entry; several may stand at "Yes"; one
 * taken out leaves the rest; nothing is written until "Save", which writes once and all of them; one the town cannot take, at
 * its press or after another was taken out, goes back to "No" with its reason under it, the others kept; what changes speaks
 * for all of them by name, though another size is shown; the arrow keys move between the two, and the focus stays where it was.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';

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
  return { c, onClose };
}
const entry = (c, id) => [...c.querySelectorAll('[data-town-choice]')].find((li) => li.getAttribute('data-town-choice') === id);
const word = (li, v) => li.querySelector(`[data-answer="${v}"]`);
const answers = (li) => [...li.querySelectorAll('[role="radio"]')].map((b) => [b.textContent, b.getAttribute('aria-checked')]);
const chosen = (c) => [...c.querySelectorAll('[data-town-choice]')].filter((li) => word(li, 'yes').getAttribute('aria-checked') === 'true').map((li) => li.getAttribute('data-town-choice'));
const act = (c, words) => [...c.querySelectorAll('.lk-dr__actions button')].find((b) => b.textContent === words);
const worked = (c) => waitFor(() => expect(act(c, 'Cancel').disabled).toBe(false), { timeout: 60_000 });
const say = async (c, id, v) => { fireEvent.click(word(entry(c, id), v)); await worked(c); };
const heading = (c) => c.querySelector('.tp-pick__head')?.textContent ?? null;
const steps = () => watch.store.getState().townEdit.steps.map((s) => s.change.name ?? s.change.label);
/** The ids of the first entries that fit. */
const fitting = (c, n) => [...c.querySelectorAll('[data-town-choice]')].filter((li) => li.querySelector('.tp-ask__words').textContent === 'Add?').slice(0, n).map((li) => li.getAttribute('data-town-choice'));

describe('the question and its default', () => {
  for (const kind of ['institution', 'trade', 'crisis']) {
    test(`${kind}: every entry asks and opens at "No"; the group is named by its entry; the chosen alone is on the blot; Save rests`, async () => {
      const { c } = await draw(kind);
      const seen = new Set();
      for (const li of c.querySelectorAll('[data-town-choice]')) {
        const name = li.querySelector('.tp-name').textContent; const ask = li.querySelector('.tp-ask__words').textContent;
        seen.add(ask);
        expect(answers(li)).toEqual([['Yes', 'false'], ['No', 'true']]);
        expect(li.querySelector('[role="radiogroup"]').getAttribute('aria-label')).toBe(ask === 'Add?' ? `Add ${name}?` : `Add ${name} anyway?`);
        expect([word(li, 'yes'), word(li, 'no')].map((b) => b.classList.contains('sf-blot'))).toEqual([false, true]);
        expect(li.querySelectorAll('button')).toHaveLength(2);
      }
      expect([...seen].sort(), 'NOT VACUOUS: both questions are asked').toEqual(['Add anyway?', 'Add?']);
      expect(act(c, 'Save').disabled).toBe(true);
    }, 120_000);
  }
});

describe('several chosen', () => {
  test('three chosen, the second taken out: the others stand, by name, under another size too; Save writes once, all of them', async () => {
    const { c, onClose } = await draw();
    const [a, b, d] = fitting(c, 3);
    for (const id of [a, b, d]) await say(c, id, 'yes');
    expect(steps()).toEqual([a, b, d]);
    expect(chosen(c).sort()).toEqual([a, b, d].sort());
    const names = Object.fromEntries([a, b, d].map((id) => [id, entry(c, id).querySelector('.tp-name').textContent]));
    expect(heading(c)).toBe([a, b, d].map((id) => names[id]).join(', '));
    await say(c, b, 'no');
    expect(steps(), 'the later one laid again').toEqual([a, d]);
    expect(chosen(c).sort()).toEqual([a, d].sort());
    const added = () => c.querySelector('.tp-changes__part').textContent;
    expect(added()).toContain('Added');
    for (const id of [a, d]) expect(added()).toContain(names[id]);
    expect(added()).not.toContain(names[b]); // anchored: the two that stand, above
    // another size: the entries are not listed, what is chosen still is
    fireEvent.click([...c.querySelectorAll('.tp-sizes button')].find((x) => x.textContent === 'Metropolis'));
    expect(heading(c)).toBe(`${names[a]}, ${names[d]}`);
    expect(watch.writes, 'nothing is written before Save').toHaveLength(0);
    expect(watch.persisted).toHaveLength(0);
    fireEvent.click(act(c, 'Save'));
    await waitFor(() => expect(onClose).toHaveBeenCalled(), { timeout: 30_000 });
    expect(watch.writes).toHaveLength(1); expect(watch.persisted).toHaveLength(1);
    const held = watch.writes[0].settlement.institutions.map((i) => i.name);
    expect(held).toEqual(expect.arrayContaining([a, d]));
    expect(held).not.toContain(b); // anchored: the two that stand, above
  }, 180_000);

  test('presses made faster than the town is worked over are all kept; "No" last wins; Cancel asks when something is chosen', async () => {
    const { c, onClose } = await draw('trade');
    const [a, b] = fitting(c, 2);
    fireEvent.click(word(entry(c, a), 'yes')); fireEvent.click(word(entry(c, b), 'yes')); fireEvent.click(word(entry(c, a), 'no'));
    expect(act(c, 'Save').disabled, 'Save rests while they are worked').toBe(true);
    await worked(c);
    expect(chosen(c)).toEqual([b]);
    expect(steps()).toHaveLength(1);
    fireEvent.click(act(c, 'Cancel'));
    expect(onClose).not.toHaveBeenCalled();
    expect(document.body.textContent).toContain('Leave this edit?');
    // the question stands in the place of Cancel's line (POP-UPS 9): answered, the line is back
    fireEvent.click(act(c, 'Keep editing') ?? [...c.querySelectorAll('[data-question] button')].find((x) => x.textContent === 'Keep editing'));
    await say(c, b, 'no');
    expect(act(c, 'Save').disabled).toBe(true);
    expect(heading(c)).toBeNull();
    expect(watch.writes).toHaveLength(0);
  }, 180_000);
});

describe('one the town cannot take', () => {
  test('a smaller form after its larger: back to "No", the reason under it, the larger kept', async () => {
    const { c } = await draw();
    fireEvent.click(c.querySelector('.tp-sizes button'));
    const ids = [...c.querySelectorAll('[data-town-choice]')].map((li) => li.getAttribute('data-town-choice'));
    const bare = (names) => ({ ...town, institutions: [...town.institutions, ...names.map((name) => ({ name }))] });
    let pair = null;
    for (const larger of ids) {
      const small = ids.find((s) => s !== larger && !institutionAbsorbs(town, s).takenInBy.length && institutionAbsorbs(bare([larger]), s).takenInBy.some((n) => n.name === larger));
      if (small && applyTownChange({ id: 's1', settlement: town }, { kind: 'add-institution', name: larger }).ok) { pair = [larger, small]; break; }
    }
    expect(pair, 'NOT VACUOUS: the catalogue holds such a pair').not.toBeNull();
    const [larger, small] = pair;
    await say(c, larger, 'yes');
    await say(c, small, 'yes');
    expect(answers(entry(c, small))).toEqual([['Yes', 'false'], ['No', 'true']]);
    const told = entry(c, small).querySelector('[data-town-refusal]');
    expect(told.textContent).toMatch(new RegExp(`^${town.name} already has its larger form, `));
    expect(word(entry(c, small), 'no').getAttribute('aria-describedby').split(' ')).toContain(told.id);
    expect(steps()).toEqual([larger]);
    expect(chosen(c)).toEqual([larger]);
    // told beside what is chosen while its entry is not listed; gone at its next press
    fireEvent.change(c.querySelector('.tp-find input'), { target: { value: 'zzqx' } });
    expect(c.querySelector('.tp-pick [data-town-refusal]').textContent).toContain('already has its larger form');
  }, 180_000);

  test('one that needs another, the other taken out: it goes back to "No" with its reason; the third keeps', async () => {
    const { c } = await draw();
    const [a, b, d] = fitting(c, 3);
    watch.refuse = (save, change) => change.name === b && !save.settlement.institutions.some((i) => i.name === a);
    for (const id of [a, b, d]) await say(c, id, 'yes');
    expect(steps()).toEqual([a, b, d]);
    await say(c, a, 'no');
    expect(steps()).toEqual([d]);
    expect(chosen(c)).toEqual([d]);
    expect(entry(c, b).querySelector('[data-town-refusal]').textContent).toBe(`${town.name} already has this institution.`);
    expect(entry(c, a).querySelector('[data-town-refusal]')).toBeNull();
    expect(entry(c, d).querySelector('[data-town-refusal]')).toBeNull();
  }, 180_000);
});

describe('the keyboard', () => {
  test('one stop an entry, on its chosen answer; the arrows move to the other and answer; the focus stays through the working', async () => {
    const { c } = await draw();
    const [a] = fitting(c, 1);
    const li = () => entry(c, a);
    expect([word(li(), 'yes').tabIndex, word(li(), 'no').tabIndex]).toEqual([-1, 0]);
    word(li(), 'no').focus();
    fireEvent.keyDown(document.activeElement, { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(word(li(), 'yes'));
    expect(document.activeElement.disabled, 'never disabled while worked, or the focus would fall').toBe(false);
    await worked(c);
    expect(document.activeElement).toBe(word(li(), 'yes'));
    expect(answers(li())).toEqual([['Yes', 'true'], ['No', 'false']]);
    expect([word(li(), 'yes').tabIndex, word(li(), 'no').tabIndex]).toEqual([0, -1]);
    fireEvent.keyDown(document.activeElement, { key: 'ArrowDown' });
    await worked(c);
    expect(document.activeElement).toBe(word(li(), 'no'));
    expect(chosen(c)).toEqual([]);
  }, 120_000);
});

describe('G7: an add stays', () => {
  const LINE = 'Once saved, what you add here cannot be taken out again. To keep a way back, take a snapshot first, under \u201cNotes\u201d, \u201cVersions\u201d.';
  const page = (kind, phase) => {
    watch.store.setState((d) => { d.savedSettlements = [{ id: 's1', name: town.name, timestamp: '2026-12-22T00:00:00.000Z', settlement: town, ...(phase ? { phase } : null) }]; d.settlement = town; d.townEdit = null; });
    return render(<DossierRail name="A page" settlement={town}><TownAddingPage kind={kind} saveId="s1" onClose={() => {}} /></DossierRail>).container;
  };
  test('said once under the heading of the four adding pages, before the first field; on no page that adds nothing', async () => {
    for (const kind of ['institution', 'trade', 'crisis', 'person']) {
      const c = page(kind);
      await waitFor(() => expect(c.querySelector('[data-town-page] .tp-body')).toBeTruthy());
      expect(c.textContent.split(LINE), kind).toHaveLength(2);
      expect(c.querySelector('.ek-page__heading').nextElementSibling.textContent, kind).toBe(LINE);
      cleanup();
    }
    const edited = page(`person:${galleryMemberKey(town.npcs[0])}`);
    await waitFor(() => expect(edited.querySelector('[data-town-page="person"]')).toBeTruthy());
    expect(edited.querySelector('[data-town-stays]')).toBeNull();
    cleanup();
    const canon = page('institution', 'canon');
    await waitFor(() => expect(canon.textContent).toContain('is canon and cannot be changed here.'));
    expect(canon.querySelector('[data-town-stays]')).toBeNull();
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
