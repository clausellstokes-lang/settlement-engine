/** @vitest-environment jsdom */
/**
 * "DELETE" ON THE PAGE WHERE A THING IS EDITED (REMOVING 1; the owner's words of about 07:56 UTC on 2026-12-22): the last section of a
 * person's page and the end of every rumour ask "Are you sure you want to delete ...?" with "No" chosen, and only Save deletes; a tie's first
 * choice is "Nobody".
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';

const watch = vi.hoisted(() => ({ store: null, writes: [] }));
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => {
  const real = await importOriginal();
  return { ...real, persistSaveUpdate: async (id, patch) => { watch.writes.push([id, patch]); return true; } };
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
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import TownAddingPage from '../../src/components/townPages/TownAddingPage.jsx';
import { galleryMemberKey } from '../../src/domain/display/publicSafe.js';
import { townRumorWordsOf } from '../../src/domain/rumors/rumorWords.js';
import { seatCandidatesOf } from '../../src/domain/dossier/seatHolder.js';
import { rulerTitleOn } from '../../src/domain/seat/rulerTitleShown.js';
import { chooseName, comeTo, lineOf } from '../helpers/personSheet.js';

let town;
beforeAll(async () => {
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  Element.prototype.scrollIntoView = () => {};
  await loadGenerationLawPayloads();
  town = JSON.parse(JSON.stringify(generateSettlementPipeline({ ...birthConfig({ settType: 'town', selectedStresses: ['under_siege'], selectedStressesRandom: false }), _seatLawVersion: 3 }, null, { seed: 'rm-council-under_siege', customContent: {} })));
}, 60_000);
afterEach(cleanup);

function open(kind, settlement = town) {
  watch.writes.length = 0;
  const onClose = vi.fn();
  watch.store.setState((d) => {
    d.savedSettlements = [{ id: 's1', name: settlement.name, timestamp: '2026-12-22T00:00:00.000Z', settlement }];
    d.activeSaveId = 's1';
    d.settlement = settlement;
    d.townEdit = null;
    d.updateSavedSettlement = (id, patch) => { watch.store.setState((x) => { Object.assign(x.savedSettlements.find((r) => r.id === id), patch); }); return { ok: true }; };
  });
  const view = render(<DossierRail name="x" settlement={settlement}><TownAddingPage kind={kind} saveId="s1" onClose={onClose} /></DossierRail>);
  const q = (sel) => view.container.querySelector(sel);
  const act = (words) => [...view.container.querySelectorAll('.lk-dr__actions .lk-act__press')].find((b) => b.textContent.trim() === words);
  return { ...view, q, act, onClose };
}
const saved = () => watch.store.getState().savedSettlements[0].settlement;
const part = (page, at) => page.q(at)?.textContent ?? null;

describe('"Delete" on the page where the thing is edited', () => {
  const choice = (page, at = '') => ({ yes: () => page.q(`${at} [data-town-delete] button`), no: () => page.container.querySelectorAll(`${at} [data-town-delete] button`)[1] });
  test('a person, the ruler: the last section, "No" chosen; "Yes" tells who takes the seat and leaves the page\'s other changes out, "No" brings them back; only Save deletes; never for a new person', async () => {
    const old = town.npcs.find((p) => p.id === seatCandidatesOf(town)[0].id);
    const page = open(`person:${galleryMemberKey(old)}`);
    // RE-AIMED (the owner's words of 2026-12-22, about 14:20 and 16:00 UTC): the parts are lines of one sheet, the ready texts stand under the line one is in, a tie
    // is found by typing; the title and whom the NPC leads stand under the name at the head of the page
    const ready = await comeTo(page.container, 'hook');
    expect([...page.container.querySelectorAll('.tp-list .tp-class')].at(-1).id).toBe('tp-person-delete');
    expect(page.q('#tp-person-delete').getAttribute('data-lk-mark')).toBe('Delete');
    // a ruler goes by the ruler's title, as on their own card, and both lines begin with a capital
    const [titled, ...leads] = page.q('[data-town-standing]').textContent.split(/(?<=\.) /);
    expect(titled).toBe(`${rulerTitleOn(town, old).replace(/^./, (c) => c.toUpperCase())}.`);
    for (const line of leads) expect(line).toMatch(/^\p{Lu}/u);
    expect(page.q('[data-town-delete] p').textContent).toBe(`Are you sure you want to delete ${old.name}?`);
    const { yes, no } = choice(page);
    expect([yes().textContent, no().textContent, yes().getAttribute('aria-pressed'), no().getAttribute('aria-pressed')]).toEqual(['Yes', 'No', 'false', 'true']);
    fireEvent.click(ready[0]);
    await waitFor(() => expect(watch.store.getState().townEdit.steps).toHaveLength(1), { timeout: 30_000 });
    const before = watch.store.getState().townEdit.steps[0].change;
    await waitFor(() => expect(yes().disabled).toBe(false));
    fireEvent.click(yes());
    await waitFor(() => expect(watch.store.getState().townEdit.steps.map((s) => s.change)).toEqual([{ kind: 'remove-person', id: old.id }]), { timeout: 30_000 });
    await waitFor(() => expect(part(page, '[data-town-ruler-now="Ruler"]')).toMatch(/, now \S/));
    expect(watch.writes).toHaveLength(0);
    fireEvent.click(no());
    await waitFor(() => expect(watch.store.getState().townEdit.steps.map((s) => s.change)).toEqual([before]), { timeout: 30_000 });
    await waitFor(() => expect(no().disabled).toBe(false));
    fireEvent.click(yes());
    await waitFor(() => expect(page.act('Save').disabled).toBe(false), { timeout: 30_000 });
    await waitFor(() => expect(part(page, '[data-town-ruler-now="Ruler"]')).toBeTruthy());
    fireEvent.click(page.act('Save'));
    await waitFor(() => expect(page.onClose).toHaveBeenCalled());
    expect(saved().npcs.some((p) => p.id === old.id)).toBe(false);
    cleanup();
    expect(open('person').q('[data-town-delete]')).toBeNull();
  }, 90_000);

  test('"Yes" pressed straight from a line still being written is taken at the first press; the page\'s bookmark stays to the foot, where "Delete" stands', async () => {
    const old = town.npcs.find((p) => p.id !== seatCandidatesOf(town)[0].id);
    const page = open(`person:${galleryMemberKey(old)}`);
    await comeTo(page.container, 'hook');
    const hook = lineOf(page.container, 'hook');
    fireEvent.change(hook, { target: { value: `${hook.value} It was delivered twice.` } });
    fireEvent.blur(hook);
    fireEvent.click(choice(page).yes());
    await waitFor(() => expect(watch.store.getState().townEdit.steps.map((s) => s.change)).toEqual([{ kind: 'remove-person', id: old.id }]), { timeout: 30_000 });
    await waitFor(() => expect(choice(page).yes().getAttribute('aria-pressed')).toBe('true'));
    // "No" brings the line's words back
    fireEvent.click(choice(page).no());
    await waitFor(() => expect(watch.store.getState().townEdit.steps.map((s) => s.change.kind)).toEqual(['set-person-attribute']), { timeout: 30_000 });
    await waitFor(() => expect(lineOf(page.container, 'hook').value).toMatch(/It was delivered twice\.$/));
    expect(page.q('.lk-dr-frame').hasAttribute('data-page-acts')).toBe(true);
  }, 60_000);

  test('a tie\'s line emptied is "Nobody": the person\'s own tie goes, and nothing else of the ties', async () => {
    const { personAttributeOptions } = await import('../../src/domain/townEdit/personAttribute.js');
    const who = town.npcs.find((p) => { const o = personAttributeOptions(town, p.id, 'tie'); return o.none && o.current; });
    const page = open(`person:${galleryMemberKey(who)}`);
    // RE-AIMED (the owner's words of 2026-12-22, about 14:20 and 19:49 UTC): whom a tie joins is found by typing; the line left empty is no tie
    await comeTo(page.container, 'hook');
    expect([lineOf(page.container, 'tie').value, lineOf(page.container, 'tie').placeholder]).toEqual([town.npcs.find((p) => String(p.id) === String(personAttributeOptions(town, who.id, 'tie').current)).name, 'Nobody']);
    expect(page.q('#tp-person-tie .ek-hint').textContent).toBe('Type a letter to find an NPC, or leave this empty.');
    chooseName(page.container, 'tie', '');
    await waitFor(() => expect(watch.store.getState().townEdit.steps).toHaveLength(1), { timeout: 30_000 });
    expect(watch.store.getState().townEdit.steps[0].town.settlement.relationships).toEqual(town.relationships.filter((t) => t.id !== `tie_${who.id}`));
    // RE-AIMED (WHAT CHANGES, 2026-12-25): the column tells the tie itself, with whom and of what kind, where it said only "Tie"
    await waitFor(() => expect(page.q('[data-town-follows="ties-ended"]').textContent).toContain(`${who.name} and `));
  }, 60_000);

  test('a rumour the town made: "Yes" keeps it on the page until Save; after it, it is told nowhere', async () => {
    const id = townRumorWordsOf(town)[0].id;
    const page = open(`rumour:${id}`);
    // RE-AIMED (the owner's words of 2026-12-22, about 15:35 UTC): "Delete" stands last, under the suggestions, no more among the rumour's lines
    const at = `[data-town-rumour="${id}"]`;
    expect(page.container.querySelectorAll('[data-town-delete]')).toHaveLength(1);
    expect(page.q('[data-town-delete] p').textContent).toBe('Are you sure you want to delete this rumour?');
    fireEvent.click(choice(page).yes());
    expect(page.q(at)).toBeTruthy();
    fireEvent.click(choice(page).no());
    expect(page.act('Save').disabled).toBe(true);
    fireEvent.click(choice(page).yes());
    fireEvent.click(page.act('Save'));
    await waitFor(() => expect(page.onClose).toHaveBeenCalled(), { timeout: 30_000 });
    expect(saved().dmNotes.rumours).toEqual({ edits: {}, added: [], removed: [id] });
    expect(townRumorWordsOf(saved()).some((w) => w.id === id)).toBe(false);
  }, 60_000);
});
