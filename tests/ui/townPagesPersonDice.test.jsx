/** @vitest-environment jsdom */
/**
 * THE DIE ON A PERSON'S PAGE (TOWN SECOND 2, STEP 4; the owner's order of 03:29 UTC on 2026-12-20: "Change the refill button to the
 * outline of a dice that stands in the sand row as the name and in all other counterparts on the dossier where currently present").
 * On a person's page each part that rolls again has ONE die, standing in the same row as the part's line, an outline with no fill,
 * spoken "Regenerate" and the part's heading; its press asks the part again, one step through the door, as the button "Reroll" did;
 * "Reroll" is printed nowhere on the page.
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

/** The parts whose ready options are sentences (REMOVING 1, (x)). */
const SIX_AT_A_TIME = ['goal-short', 'goal-long', 'secret', 'presentation', 'hook'];

describe('the die on a person\'s page', () => {
  test('one die per rolling part, in the part\'s own row, spoken by the part; its press asks the part again; no "Reroll"', async () => {
    const s = forge();
    const person = s.npcs.find((p) => p.id != null && !p.activeConstraint);
    const { container } = draw(s, `person:${galleryMemberKey(person)}`);
    await waitFor(() => expect(container.querySelectorAll('[data-town-part="temperament"] [data-town-choice]').length).toBeGreaterThan(0), { timeout: 60_000 });
    expect(container.textContent).not.toMatch(/Reroll/); // anchored: this container is found to hold the temperament choices above
    const dice = [...container.querySelectorAll('[data-town-part] button[aria-label^="Regenerate "]')];
    expect(dice.length).toBeGreaterThan(3);
    for (const die of dice) {
      expect(die.querySelector('svg[data-mark="die"]').getAttribute('fill')).toBe('none');
      expect(die.parentElement.classList.contains('tp-namerow'), 'in the part\'s own row').toBe(true);
      expect(die.parentElement.querySelector('textarea, .tp-current') || die.parentElement.children.length === 1).toBeTruthy();
      expect(die.closest('[data-town-part]').querySelectorAll('button[aria-label^="Regenerate "]').length).toBe(1);
    }
    const names = dice.map((d) => d.getAttribute('aria-label'));
    expect(names).toContain('Regenerate name');
    expect(names).toContain('Regenerate temperament');
    const temper = container.querySelector('[data-town-part="temperament"] button[aria-label="Regenerate temperament"]');
    fireEvent.click(temper);
    await waitFor(() => expect(watch.store.getState().townEdit?.steps?.length).toBe(1), { timeout: 60_000 });
    expect(watch.store.getState().townEdit.steps[0].change).toMatchObject({ kind: 'set-person-attribute', attribute: 'temperament', part: 'temperament', ask: 0 });
  }, 180_000);

  // LISTS 1, rows 16 to 18: the drawn copy alone is sorted, the lister's order is the die's
  test('every part\'s options stand A to Z as printed; each secret keeps its own stakes; the lister\'s own order is not touched', async () => {
    const s = forge();
    const person = s.npcs.find((p) => p.id != null && !p.activeConstraint);
    const { container } = draw(s, `person:${galleryMemberKey(person)}`);
    await waitFor(() => expect(container.querySelectorAll('[data-town-part="secret"] [data-town-choice]').length).toBeGreaterThan(1), { timeout: 60_000 });
    let sortedByThePage = 0;
    for (const [key, attribute, part] of [['temperament', 'temperament', 'temperament'], ['flaw', 'temperament', 'flaw'], ['goal-short', 'goal', 'short'], ['goal-long', 'goal', 'long'],
      ['secret', 'secret', null], ['presentation', 'presentation', null], ['hook', 'hook', null], ['tie', 'tie', null]]) {
      const all = [...container.querySelectorAll(`[data-town-part="${key}"] [data-town-choice]`)];
      // RE-AIMED (REMOVING 1, (n)): a tie's first choice is "None", and the people stand A to Z after it
      if (key === 'tie') expect(all[0].getAttribute('data-town-choice')).toBe('none');
      const items = key === 'tie' ? all.slice(1) : all;
      const printed = items.map((li) => (li.querySelector('button') ?? li).textContent); // a tie's, a temperament's and a flaw's names are the presses themselves (REMOVING 1, (v) and (w))
      expect(printed, key).toEqual([...printed].sort(compareNames));
      const listed = personAttributeOptions(s, person.id, attribute, part ? { part } : {});
      // RE-AIMED (REMOVING 1, (v), (w), (x)): what is in use now is among the choices, alone on the black blot; of the sentences five stand at a time (the owner's "just five below", 2026-12-22)
      const pressed = all.filter((b) => (b.querySelector('button') ?? b).getAttribute('aria-pressed') === 'true').map((b) => b.getAttribute('data-town-choice')).filter((x) => x !== 'none');
      const kept = pressed.filter((x) => !(listed.options || []).includes(x));
      if (kept.length) expect(kept, key).toEqual([String(listed.current)]);
      if (['temperament', 'flaw'].includes(key)) expect(pressed, key).toEqual([listed.current]);
      if (key === 'tie') expect(all.filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.getAttribute('data-town-choice'))).toEqual(listed.current ? [String(listed.current)] : ['none']);
      const every = [...kept, ...(listed.options || [])];
      const drawn = items.map((li) => li.getAttribute('data-town-choice'));
      if (SIX_AT_A_TIME.includes(key)) {
        expect(drawn.length, `${key}: five at the most`).toBe(Math.min(5, every.length));
        expect(drawn.filter((x) => !every.includes(x)), `${key}: ready ones alone`).toEqual([]);
      } else expect([...drawn].sort(), `${key}: the same options`).toEqual([...every].sort());
      if (items.map((li) => li.getAttribute('data-town-choice')).join('|') !== (listed.options || []).join('|')) sortedByThePage += 1;
      if (key !== 'secret') continue;
      for (const li of items) expect(li.querySelector('.tp-note')?.textContent || '').toBe(kept.includes(li.getAttribute('data-town-choice')) ? person.secret.stakes || '' : listed.rows[listed.options.indexOf(li.getAttribute('data-town-choice'))].stakes || '');
      expect(items.some((li) => li.querySelector('.tp-note')), 'NOT VACUOUS: stakes are drawn').toBe(true);
    }
    expect(sortedByThePage, 'NOT VACUOUS: the lister hands another order').toBeGreaterThan(0);
  }, 180_000);
});
