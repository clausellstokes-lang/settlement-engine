/** @vitest-environment jsdom */
/**
 * A PERSON'S PAGE IS SHORT (REMOVING 1, (w) and (x); the chair, 10:07 UTC on 2026-12-22; the owner's words: "as simple as possible for
 * users", "use consistent forms").
 * (w) A temperament and a flaw are single words: names to press, A to Z, the one in use on the black blot, with no search field.
 * (x) A goal, a secret, a presentation and a hook are sentences: at most six ready ones stand, the one in use among them; the die puts a
 *     new one in and deals five others, and nothing is shown again until every one has been shown.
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
import { personAttributeOptions } from '../../src/domain/townEdit/personAttribute.js';
import { compareNames } from '../../src/design/organic/lookOrder.js';
import { galleryMemberKey } from '../../src/domain/display/publicSafe.js';
import { HAND, dealAgain, handNow, keepHand } from '../../src/components/townPages/readyHand.js';

beforeAll(() => {
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  Element.prototype.scrollIntoView = () => {};
});
afterEach(cleanup);

const forge = () => generateSettlementPipeline({ settType: 'town' }, null, { seed: 'people-page-1', customContent: {} });
function draw(settlement, person) {
  const row = { id: 's1', name: settlement.name, timestamp: '2026-12-19T00:00:00.000Z', settlement };
  watch.store.setState((d) => { d.savedSettlements = [row]; d.activeSaveId = 's1'; d.settlement = settlement; d.townEdit = null; d.updateSavedSettlement = () => ({ ok: true }); });
  return render(
    <EditKitContext.Provider value={{ ...INERT_KIT, owner: true, editing: true }}>
      <DossierRail name="NPCs" settlement={settlement}><TownAddingPage kind={`person:${galleryMemberKey(person)}`} saveId="s1" onClose={vi.fn()} /></DossierRail>
    </EditKitContext.Provider>,
  );
}
const partOf = (container, key) => container.querySelector(`[data-town-part="${key}"]`);
const choices = (container, key) => [...partOf(container, key).querySelectorAll('[data-town-choice]')];
const says = (choice) => choice.getAttribute('data-town-choice');
const inUse = (container, key) => choices(container, key).filter((c) => (c.matches('button') ? c : c.querySelector('button')).getAttribute('aria-pressed') === 'true').map(says);
const SENTENCES = [['goal-short', 'goal', 'short'], ['goal-long', 'goal', 'long'], ['secret', 'secret', null], ['presentation', 'presentation', null], ['hook', 'hook', null]];

describe('an NPC\'s page is short', () => {
  test('(w) a temperament and a flaw are names to press, the one in use among them on the black blot, with no search field', async () => {
    const s = forge();
    const person = s.npcs.find((p) => p.id != null && !p.activeConstraint);
    const { container } = draw(s, person);
    await waitFor(() => expect(choices(container, 'flaw').length).toBeGreaterThan(12), { timeout: 60_000 });
    for (const part of ['temperament', 'flaw']) {
      const listed = personAttributeOptions(s, person.id, 'temperament', { part });
      const drawn = choices(container, part);
      expect(drawn.every((c) => c.matches('button.tp-name, button')), part).toBe(true);
      expect(drawn.map(says), part).toEqual([...new Set([listed.current, ...listed.options])].sort(compareNames));
      expect(inUse(container, part), part).toEqual([listed.current]);
      expect(partOf(container, part).querySelector('input'), `${part}: no search field`).toBeNull();
      expect(partOf(container, part).querySelector('textarea').value).toBe(listed.current);
    }
    const other = choices(container, 'flaw').find((c) => c.getAttribute('aria-pressed') !== 'true');
    const word = says(other);
    fireEvent.click(other);
    await waitFor(() => expect(inUse(container, 'flaw')).toEqual([word]), { timeout: 60_000 });
    expect(watch.store.getState().townEdit.steps[0].change).toMatchObject({ kind: 'set-person-attribute', attribute: 'temperament', part: 'flaw', value: word });
  }, 180_000);

  test('(x) at most six ready sentences stand, A to Z, the one in use among them; the die puts in a new one, and nothing comes back before all have stood', async () => {
    const s = forge();
    const person = s.npcs.find((p) => p.id != null && !p.activeConstraint);
    const { container } = draw(s, person);
    await waitFor(() => expect(choices(container, 'secret').length).toBeGreaterThan(1), { timeout: 60_000 });
    for (const [key, attribute, part] of SENTENCES) {
      const listed = personAttributeOptions(s, person.id, attribute, part ? { part } : {});
      const drawn = choices(container, key).map(says);
      expect(drawn, key).toEqual([...drawn].sort(compareNames));
      expect(drawn.length, key).toBe(Math.min(HAND, listed.options.length + (inUse(container, key).length && !listed.options.includes(inUse(container, key)[0]) ? 1 : 0)));
    }
    // the die, on the longest list: each press deals six not shown before, one of them in use, until no six are left unshown
    const pool = personAttributeOptions(s, person.id, 'hook', {}).options;
    expect(pool.length, 'NOT VACUOUS: more than two hands of hooks').toBeGreaterThan(HAND * 2);
    const seen = new Set(choices(container, 'hook').map(says));
    for (let press = 1; press <= 2; press += 1) {
      fireEvent.click(partOf(container, 'hook').querySelector('button[aria-label^="Regenerate "]'));
      await waitFor(() => expect(watch.store.getState().townEdit?.steps?.length).toBe(press), { timeout: 60_000 });
      const value = watch.store.getState().townEdit.steps[press - 1].change.value;
      await waitFor(() => expect(inUse(container, 'hook')).toEqual([value]), { timeout: 60_000 });
      const drawn = choices(container, 'hook').map(says);
      expect(drawn).toHaveLength(HAND);
      expect(drawn.filter((x) => seen.has(x)), 'none that was shown').toEqual([]);
      drawn.forEach((x) => seen.add(x));
    }
    // a row pressed: the six stay, the blot moves
    const before = choices(container, 'hook').map(says);
    const row = before.find((x) => x !== inUse(container, 'hook')[0]);
    fireEvent.click(choices(container, 'hook').find((c) => says(c) === row).querySelector('button'));
    await waitFor(() => expect(inUse(container, 'hook')).toEqual([row]), { timeout: 60_000 });
    expect(choices(container, 'hook').map(says)).toEqual(before);
  }, 180_000);

  test('(x) the dealing: every ready one stands once before any stands again, whatever their number', () => {
    for (const size of [1, 2, 6, 7, 11, 12, 13, 51, 118]) {
      const pool = Array.from({ length: size }, (_, i) => `line ${i}`);
      for (const first of [pool[0], pool[size - 1], null]) {
        let dealt; let now = first; const shown = new Map();
        const hand = handNow(pool, now, dealt);
        expect(hand).toHaveLength(Math.min(HAND, size));
        if (now !== null) expect(hand).toContain(now);
        dealt = keepHand(hand, dealt);
        hand.forEach((x) => shown.set(x, 1));
        for (let press = 1; press <= Math.ceil(size / HAND); press += 1) {
          const next = dealAgain(pool, now, dealt);
          if (!next) { expect(size === 1 && now !== null).toBe(true); break; }
          expect(next.value).not.toBe(now);
          expect(next.dealt.hand).toContain(next.value);
          expect(next.dealt.hand).toHaveLength(Math.min(HAND, size));
          expect(new Set(next.dealt.hand).size).toBe(next.dealt.hand.length);
          if (size > HAND) {
            const left = pool.filter((x) => !shown.has(x));
            // while any are unshown they come first, and the new one is of them
            expect(next.dealt.hand.filter((x) => !shown.has(x)).length).toBe(Math.min(HAND, left.length));
            if (left.length) expect(left).toContain(next.value);
          }
          next.dealt.hand.forEach((x) => shown.set(x, (shown.get(x) ?? 0) + 1));
          ({ dealt } = next); now = next.value;
          expect(handNow(pool, now, dealt), 'what was dealt is what stands').toEqual(size > HAND ? dealt.hand : pool);
          if (shown.size === size) break;
        }
        expect(shown.size, `${size}: every one has stood`).toBe(size);
      }
    }
  });
});
