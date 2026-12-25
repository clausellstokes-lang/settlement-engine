/** @vitest-environment jsdom */
/**
 * A PERSON'S PAGE IS SHORT (REMOVING 1, (w) and (x); the chair, 10:07 UTC on 2026-12-22; the owner's words: "as simple as possible for users", "use
 * consistent forms"; RE-AIMED by the owner's words of the same day, about 13:58 UTC "just five below", 14:20 "to replace all the long list ... in every
 * edit mode", 15:35 "at most up to 5 ready text ... you add the dice outline to the right and it rerolls ready text").
 * (w) A temperament and a flaw are single words: found by typing, or written; no list of them stands on the page.
 * RE-AIMED (TRAIT CHOICES, the owner's words of 2026-12-25): such a line holds several, and its own words stand among the five on the black blot.
 * (x) At most five ready ones stand under the line one is in, others than the one that stands; one pressed keeps its place on the black blot; the die
 *     brings five others and chooses nothing, and nothing is shown again until every one has been shown.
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
import { galleryMemberKey } from '../../src/domain/display/publicSafe.js';
import { HAND, handNow, keepHand, otherHand } from '../../src/components/townPages/readyHand.js';
import { curly } from '../../src/domain/display/townText.js';
import { comeTo, foundIn, lineOf, readyOf, typeName } from '../helpers/personSheet.js';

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
const said = (presses) => presses.map((b) => b.textContent);
const onBlot = (presses) => said(presses.filter((b) => b.getAttribute('aria-pressed') === 'true'));
const steps = () => watch.store.getState().townEdit?.steps ?? [];

describe('an NPC\'s page is short', () => {
  test('(w) a temperament and a flaw are found by typing, five of them ready under the line; words of one\'s own go in as they are', async () => {
    const s = forge();
    const person = s.npcs.find((p) => p.id != null && !p.activeConstraint && p.personality?.dominant && p.personality?.flaw);
    const { container } = draw(s, person);
    for (const part of ['temperament', 'flaw']) {
      const listed = personAttributeOptions(s, person.id, 'temperament', { part });
      const five = said(await comeTo(container, part));
      expect(five, part).toHaveLength(HAND);
      expect(five.filter((x) => !listed.options.includes(x)), part).toEqual([listed.current]);
      expect(onBlot(readyOf(container, part)), part).toEqual([listed.current]);
      expect(lineOf(container, part).value).toBe(listed.current);
    }
    const flaws = personAttributeOptions(s, person.id, 'temperament', { part: 'flaw' });
    const word = flaws.options.find((o) => o !== flaws.current);
    const found = typeName(container, 'flaw', `${flaws.current}, ${word.slice(0, 3)}`);
    expect(said(found)).toContain(word);
    expect(said(found).filter((x) => !flaws.options.includes(x)), 'ready ones alone').toEqual([]);
    fireEvent.click(found.find((b) => b.textContent === word));
    await waitFor(() => expect(steps()).toHaveLength(1), { timeout: 60_000 });
    expect(steps()[0].change).toMatchObject({ kind: 'set-person-attribute', attribute: 'temperament', part: 'flaw', typed: `${flaws.current}, ${word}` });
    await waitFor(() => expect(lineOf(container, 'flaw').value).toBe(`${flaws.current}, ${word}`));
    // a word of one's own: Enter takes what is written, never the name found beside it
    typeName(container, 'temperament', 'mood');
    fireEvent.keyDown(lineOf(container, 'temperament'), { key: 'Enter' });
    await waitFor(() => expect(steps()).toHaveLength(2), { timeout: 60_000 });
    expect(steps()[1].change).toEqual({ kind: 'set-person-attribute', id: person.id, attribute: 'temperament', part: 'temperament', typed: 'mood' });
    expect(foundIn(container)).toEqual([]);
    expect(container.querySelector('.tp-half'), 'never asked for a name from the list').toBeNull();
  }, 180_000);

  test('(x) at most five stand under the line one is in; the die brings five others and chooses nothing; one pressed keeps its place on the black blot', async () => {
    const s = forge();
    const person = s.npcs.find((p) => p.id != null && !p.activeConstraint);
    const { container } = draw(s, person);
    const pool = personAttributeOptions(s, person.id, 'hook', {}).options;
    expect(pool.length, 'NOT VACUOUS: more than two hands of hooks').toBeGreaterThan(HAND * 2);
    const seen = new Set(said(await comeTo(container, 'hook')));
    for (let press = 1; press <= 2; press += 1) {
      fireEvent.click(container.querySelector('button[aria-label="Show other suggestions"]'));
      const drawn = said(readyOf(container, 'hook'));
      expect(drawn).toHaveLength(HAND);
      expect(drawn.filter((x) => seen.has(x)), 'none that was shown').toEqual([]);
      drawn.forEach((x) => seen.add(x));
    }
    expect(steps(), 'the die chooses nothing').toHaveLength(0);
    // one pressed: it goes into the line, the five stay, the blot is on it; another one pressed moves the blot
    const before = said(readyOf(container, 'hook'));
    for (const at of [3, 1]) {
      fireEvent.click(readyOf(container, 'hook')[at]);
      await waitFor(() => expect(lineOf(container, 'hook').value).toBe(before[at]), { timeout: 60_000 });
      await waitFor(() => expect(onBlot(readyOf(container, 'hook'))).toEqual([before[at]]));
      expect(said(readyOf(container, 'hook'))).toEqual(before);
    }
    expect(steps().map((x) => curly(x.change.value))).toEqual([before[3], before[1]]);
  }, 180_000);

  test('(x) the dealing: every ready one stands once before any stands again, whatever their number', () => {
    for (const size of [1, 2, 6, 7, 11, 12, 13, 51, 118]) {
      const pool = Array.from({ length: size }, (_, i) => `line ${i}`);
      for (const inUse of [pool[0], pool[size - 1], null]) {
        const free = pool.filter((x) => x !== inUse);
        let dealt; const shown = new Set();
        const first = handNow(pool, inUse, dealt);
        expect(first).toHaveLength(Math.min(HAND, free.length));
        expect(first, 'never the one that stands').not.toContain(inUse); // anchored: the hand is found to hold its full number, one line above
        dealt = keepHand(first, dealt);
        first.forEach((x) => shown.add(x));
        for (let press = 1; shown.size < free.length; press += 1) {
          const next = otherHand(pool, inUse, dealt);
          expect(next.hand).toHaveLength(Math.min(HAND, free.length - first.length >= HAND || free.length > HAND ? HAND : free.length));
          expect(new Set(next.hand).size).toBe(next.hand.length);
          expect(next.hand).not.toContain(inUse); // anchored: the hand is found to hold its full number, two lines above
          // while any are unshown they come first
          expect(next.hand.filter((x) => !shown.has(x)).length).toBe(Math.min(HAND, free.length - shown.size));
          next.hand.forEach((x) => shown.add(x));
          dealt = next;
          expect(handNow(pool, inUse, dealt), 'what was dealt is what stands').toEqual(dealt.hand);
          expect(press).toBeLessThanOrEqual(Math.ceil(size / HAND));
        }
        expect(shown.size, `${size}: every one has stood`).toBe(free.length);
        if (free.length <= HAND) expect(otherHand(pool, inUse, keepHand(first, undefined)), 'no die where every one stands').toBeNull();
      }
    }
  });
});
