/** @vitest-environment jsdom */
/**
 * THE DIE ON A PERSON'S PAGE (TOWN SECOND 2, STEP 4; the owner's order of 03:29 UTC on 2026-12-20: "Change the refill button to the
 * outline of a dice that stands in the sand row as the name and in all other counterparts on the dossier where currently present").
 * On a person's page the NAME has its die, standing in the same row as the name's line, an outline with no fill, spoken "Regenerate name"; its press
 * draws another, one step through the door. The other parts share the one at "Suggestions" (the owner's words of 2026-12-22, about 15:35 and 16:00
 * UTC), which brings five others and chooses nothing. "Reroll" is printed nowhere on the page.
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

beforeAll(() => {
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  Element.prototype.scrollIntoView = () => {};
});
afterEach(cleanup);

import { personAttributeOptions } from '../../src/domain/townEdit/personAttribute.js';
import { compareNames } from '../../src/design/organic/lookOrder.js';
import { galleryMemberKey } from '../../src/domain/display/publicSafe.js';
import { curly, withStop } from '../../src/domain/display/townText.js';
import { comeTo, lineOf, readyOf } from '../helpers/personSheet.js';

const forge = () => generateSettlementPipeline({ settType: 'town' }, null, { seed: 'people-page-1', customContent: {} });
function draw(settlement, kind) {
  const row = { id: 's1', name: settlement.name, timestamp: '2026-12-19T00:00:00.000Z', settlement };
  watch.store.setState((d) => { d.savedSettlements = [row]; d.activeSaveId = 's1'; d.settlement = settlement; d.townEdit = null; d.updateSavedSettlement = () => ({ ok: true }); });
  return render(
    <EditKitContext.Provider value={{ ...INERT_KIT, owner: true, editing: true }}>
      <DossierRail name="NPCs" settlement={settlement}><TownAddingPage kind={kind} saveId="s1" onClose={vi.fn()} /></DossierRail>
    </EditKitContext.Provider>,
  );
}

/** The parts that have ready texts: the page's key, the lister's attribute and its part. */
const WITH_TEXTS = [['temperament', 'temperament', 'temperament'], ['flaw', 'temperament', 'flaw'], ['goal-short', 'goal', 'short'], ['goal-long', 'goal', 'long'],
  ['secret', 'secret', null], ['presentation', 'presentation', null], ['hook', 'hook', null]];
const said = (presses) => presses.map((b) => b.textContent);

describe('the dice on a person\'s page', () => {
  // RE-AIMED (the owner's words of 2026-12-22: about 15:35 UTC, "you add the dice outline to the right and it rerolls ready text"; about 16:00 UTC, one list that follows the
  // field): was a die in every rolling part's own row, each press a choice. The name alone keeps one there (the owner's order of 03:29 UTC on 2026-12-20)
  test('the name\'s die in the name\'s own row, the ready texts\' die beside their heading: it brings five others and chooses nothing; no "Reroll"', async () => {
    const s = forge();
    const person = s.npcs.find((p) => p.id != null && !p.activeConstraint);
    const { container } = draw(s, `person:${galleryMemberKey(person)}`);
    const before = said(await comeTo(container, 'hook'));
    expect(container.textContent).not.toMatch(/Reroll/); // anchored: this container is found to hold its ready hooks above
    const dice = [...container.querySelectorAll('button')].filter((b) => b.querySelector('svg[data-mark="die"]'));
    expect(dice.map((d) => d.getAttribute('aria-label'))).toEqual(['Regenerate name', 'Show other suggestions']);
    for (const die of dice) expect([die.querySelector('svg[data-mark="die"]').getAttribute('fill'), die.textContent]).toEqual(['none', '']);
    expect(dice[0].parentElement.classList.contains('tp-namerow'), 'in the name\'s own row').toBe(true);
    expect(dice[1].closest('[data-town-part]').getAttribute('data-town-part')).toBe('hook');
    expect(before).toHaveLength(5);
    fireEvent.click(dice[1]);
    const after = said(readyOf(container, 'hook'));
    expect(after).toHaveLength(5);
    expect(after.filter((x) => before.includes(x)), 'five others').toEqual([]);
    expect(watch.store.getState().townEdit.steps, 'nothing chosen').toHaveLength(0);
    expect(lineOf(container, 'hook').value).toBe(curly(person.plotHooks[0]));
    fireEvent.click(dice[0]);
    await waitFor(() => expect(watch.store.getState().townEdit?.steps?.length).toBe(1), { timeout: 60_000 });
    expect(watch.store.getState().townEdit.steps[0].change).toMatchObject({ kind: 'set-person-attribute', attribute: 'name' });
  }, 180_000);

  // RE-AIMED (the same words): was every option of every part, A to Z, each secret with its stakes. The list one is in holds five at the most of the lister's own
  test('each part\'s ready texts are the lister\'s own, five at the most, others than the one that stands; each secret keeps its own stakes', async () => {
    const s = forge();
    const person = s.npcs.find((p) => p.id != null && !p.activeConstraint);
    const { container } = draw(s, `person:${galleryMemberKey(person)}`);
    for (const [key, attribute, part] of WITH_TEXTS) {
      const listed = personAttributeOptions(s, person.id, attribute, part ? { part } : {});
      // RE-AIMED (the owner's words of about 23:10 UTC the same day, the wording pass): a secret stands with its full stop, as every other line here does
      const words = (o) => curly(key === 'presentation' ? listed.rows[listed.options.indexOf(o)].behaviour : key === 'secret' ? withStop(o) : o);
      // RE-AIMED (TRAIT CHOICES, the owner's words of 2026-12-25: several at once): a trait's own words stand among the five, on the black blot
      const own = listed.chosen ?? [];
      const others = [...own, ...listed.options.filter((o) => o !== listed.current)].map(words);
      const drawn = await comeTo(container, key);
      expect(container.querySelectorAll('.ek-ready'), 'one list on the page').toHaveLength(1);
      expect(drawn.length, `${key}: five at the most`).toBe(Math.min(5, others.length));
      expect(said(drawn).filter((x) => !others.includes(x)), `${key}: ready ones alone`).toEqual([]);
      expect(said(drawn.filter((b) => b.getAttribute('aria-pressed') === 'true')), key).toEqual(own);
      if (key !== 'secret') continue;
      const notes = drawn.map((b) => b.closest('li').querySelector('.ek-ready__note')?.textContent || '');
      expect(notes).toEqual(said(drawn).map((w) => curly(listed.rows[listed.options.findIndex((o) => words(o) === w)].stakes || '')));
      expect(notes.some(Boolean), 'NOT VACUOUS: stakes are drawn').toBe(true);
    }
    expect(container.querySelector('[data-town-choice]'), 'no list of every option anywhere').toBeNull();
  }, 180_000);
});
