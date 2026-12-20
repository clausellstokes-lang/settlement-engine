/** @vitest-environment jsdom */
/**
 * A PERSON'S GOAL LINES SHOW THE PRESENT GOAL THROUGH THE ONE DOOR (THE CHAIR's yes of 17:47 UTC on 2026-12-19, through the town
 * chair): both goal lines of a person's page show the person's present goal, read through npcInteriorityRead.js ::
 * npcGoalShownOf; a half the crossed pair's rule withholds starts empty and a choice replaces it. The door's withholding is
 * stood in for here by a wrap of the real reader that withholds one half of one person (the crossed pair's own shape: that
 * half, while it holds the line it names, reads '').
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';

const watch = vi.hoisted(() => ({ calls: [], persisted: [], writes: [], store: null, withhold: null }));
vi.mock('../../src/domain/display/npcInteriorityRead.js', async (importOriginal) => {
  const real = await importOriginal();
  return {
    ...real,
    npcGoalShownOf: (settlement, npc) => {
      const shown = real.npcGoalShownOf(settlement, npc);
      if (!watch.withhold || !npc || String(npc.id) !== String(watch.withhold.id) || !shown?.goal || shown.goal[watch.withhold.part] !== watch.withhold.words) return shown;
      return { ...shown, goal: { ...shown.goal, [watch.withhold.part]: '' } };
    },
  };
});

vi.mock('../../src/domain/townEdit/door.js', async (importOriginal) => {
  const real = await importOriginal();
  return {
    ...real,
    applyTownChange: (save, change) => {
      const result = real.applyTownChange(save, change);
      watch.calls.push({ change, result });
      return result;
    },
  };
});
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => {
  const real = await importOriginal();
  return { ...real, persistSaveUpdate: async (id, partial) => { watch.persisted.push({ id, partial }); return true; } };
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
import { galleryMemberKey } from '../../src/domain/display/publicSafe.js';
import { cardPartAddress } from '../../src/domain/editKit/partFields.js';
import { TYPED_NAME_MAX } from '../../src/domain/townEdit/addPerson.js';

beforeAll(() => {
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  Element.prototype.scrollIntoView = () => {};
});
afterEach(cleanup);

function seedStore(settlement) {
  watch.calls.length = 0; watch.persisted.length = 0; watch.writes.length = 0;
  const row = { id: 's1', name: settlement.name, timestamp: '2026-12-19T00:00:00.000Z', settlement };
  watch.store.setState((draft) => {
    draft.savedSettlements = [row];
    draft.activeSaveId = 's1';
    draft.settlement = settlement;
    draft.townEdit = null;
    draft.updateSavedSettlement = (id, partial) => {
      watch.writes.push({ id, partial });
      watch.store.setState((d) => {
        const at = d.savedSettlements.findIndex((r) => String(r.id) === String(id));
        if (at >= 0) Object.assign(d.savedSettlements[at], partial);
      });
      return { ok: true };
    };
  });
}

const forge = () => generateSettlementPipeline({ settType: 'town' }, null, { seed: 'people-page-1', customContent: {} });

function drawPage(settlement, kind, kit) {
  const onClose = vi.fn();
  const view = render(
    <EditKitContext.Provider value={kit}>
      <DossierRail name="NPCs" settlement={settlement}><TownAddingPage kind={kind} saveId="s1" onClose={onClose} /></DossierRail>
    </EditKitContext.Provider>,
  );
  return { ...view, onClose };
}
// RE-AIMED ((PT), the owner's word of about 17:39 UTC on 2026-12-19, the twenty-third chair's ruling): every part is one line on paper and its options are the house's own picks
const options = (container, part) => [...container.querySelectorAll(`[data-town-part="${part}"] [data-town-choice] button`)];
const rail = (container, words) => [...container.querySelectorAll('.lk-dr__actions button')].find((b) => b.textContent === words);
const waitOptions = (container, part) => waitFor(() => { const o = options(container, part); expect(o.length).toBeGreaterThan(0); return o; }, { timeout: 60_000 });
const sectionsOf = (container) => [...container.querySelectorAll('[data-town-page] [id][data-lk-mark]')].map((s) => s.getAttribute('data-lk-mark'));


describe('the goal\'s two lines', () => {
  test('both show the present goal through the door; a withheld half starts empty and a choice replaces it', async () => {
    const settlement = forge();
    const person = settlement.npcs.find((p) => p.id != null && p.goal?.short && p.goal?.long);
    watch.withhold = { id: person.id, part: 'long', words: person.goal.long };
    seedStore(settlement);
    const { container } = drawPage(settlement, `person:${galleryMemberKey(person)}`, { ...INERT_KIT, owner: true, editing: true });
    const longs = await waitOptions(container, 'goal-long');
    const lineOf = (part) => container.querySelector(`[data-town-part="${part}"] textarea`);
    expect(lineOf('goal-short').value, 'the season\'s goal on its line').toBe(person.goal.short);
    expect(lineOf('goal-long').value, 'a half the door withholds starts empty').toBe('');
    const words = longs[0].textContent;
    fireEvent.click(longs[0]);
    await waitFor(() => expect(lineOf('goal-long').value).toBe(words), { timeout: 60_000 });
    expect(watch.calls.at(-1).change).toEqual({ kind: 'set-person-attribute', id: person.id, attribute: 'goal', part: 'long', value: words });
    watch.withhold = null;
  }, 180_000);
});
