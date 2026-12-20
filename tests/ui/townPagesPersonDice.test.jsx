/** @vitest-environment jsdom */
/**
 * THE DIE ON A PERSON'S PAGE (TOWN SECOND 2, STEP 4; the owner's order of 03:29 UTC on 2026-12-20: "Change the refill button to the
 * outline of a dice that stands in the sand row as the name and in all other counterparts on the dossier where currently present").
 * On a person's page each part that rolls again has ONE die, standing in the same row as the part's line, an outline with no fill,
 * spoken "Regenerate" and the part's heading; its press asks the part again, one step through the door, as the button "Reroll" did;
 * "Reroll" is printed nowhere on the page.
 */
/**
 * "ADD A PERSON" IN THE OWNER'S ORDER (TOWN SECOND 2, STEP 3; the owner's order of 03:18 UTC on 2026-12-20: "Add a person should
 * first start off with name, affiliation (as in institution with an unaffiliated option, no typing an entry), followed by
 * filtered to that institution role, then to personality traits. For everything other than affiliation they can optionally
 * type."; the twenty-fourth chair's R3 and R4 of 06:05 UTC). HELD: the sections stand Name, Affiliation, Role; the name's line
 * has the die in its row (an outline, no fill, spoken "Regenerate name"), and a press writes a name the town does not carry;
 * the affiliation is a pick alone, "Unaffiliated" first, then the standing houses grouped by their printed category; the role is
 * filtered to the house picked (its own face) and every role unaffiliated, and a change of house clears it; no explaining line
 * stands under the role; a role a person holds is offered as any other (the door takes a second holder: the domain case
 * below); after Add, Name, Affiliation and Role stand before the traits.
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

describe('the die on a person\'s page', () => {
  test('one die per rolling part, in the part\'s own row, spoken by the part; its press asks the part again; no "Reroll"', async () => {
    const s = forge();
    const person = s.npcs.find((p) => p.id != null && !p.activeConstraint);
    const { container } = draw(s, `person:${galleryMemberKey(person)}`);
    await waitFor(() => expect(container.querySelectorAll('[data-town-part="temperament"] [data-town-choice]').length).toBeGreaterThan(0), { timeout: 60_000 });
    expect(container.textContent).not.toMatch(/Reroll/);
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
});
