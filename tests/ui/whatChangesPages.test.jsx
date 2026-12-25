/** @vitest-environment jsdom */
/**
 * "WHAT CHANGES" ON EVERY PAGE THAT ADDS OR EDITS SOMETHING (WHAT CHANGES; the owner's words of 2026-12-25: "every add or edit page should have that what
 * changes column, don't you think, or their own version of it in the right column"), drawn on the real door and the store's own town editor.
 *
 * HELD: before a choice "Nothing changes yet."; a new NPC is told before "Add" is pressed, once the lines have rested, and "Add" takes the very answer that was
 * told; while letters follow one another the door is asked nothing and the column says that it works; an institution or a crisis tells what follows as an NPC does; a refusal is told in place; a rumour tells its lines, where it is heard and whom
 * it names; over "What changes" stands what the mouse is on, and nothing once it has left; on a finger's tap what was tapped.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';

const watch = vi.hoisted(() => ({ store: /** @type {any} */ (null), asked: /** @type {any[]} */ ([]) }));
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => ({ ...(await importOriginal()), persistSaveUpdate: async () => true }));
vi.mock('../../src/store/index.js', async () => {
  const { create } = await import('zustand');
  const { immer } = await import('zustand/middleware/immer');
  watch.store = create(immer(() => ({})));
  return { useStore: watch.store };
});
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/domain/townEdit/door.js', async (importOriginal) => {
  const real = /** @type {any} */ (await importOriginal());
  return { ...real, applyTownChange: (/** @type {any} */ town, /** @type {any} */ change) => { watch.asked.push(change); return real.applyTownChange(town, change); } };
});

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import TownAddingPage from '../../src/components/townPages/TownAddingPage.jsx';
import { pagesThatFollow } from '../../src/components/townPages/partTold.js';
import { followsTold } from '../../src/components/townPages/followsTold.js';
import { namesTold } from '../../src/components/townPages/heldNames.js';
import { personLine, personSaid } from '../../src/components/townPages/nameTold.js';
import { seatCandidatesOf } from '../../src/domain/dossier/seatHolder.js';
import { faceOfInstitution, FACE_SEAT } from '../../src/data/institutionalCatalog.js';
import { galleryMemberKey } from '../../src/domain/display/publicSafe.js';
import { rumourTold } from '../../src/components/townPages/rumourTold.js';
import { OWN_RUMOUR_PREFIX } from '../../src/domain/rumors/rumourEdits.js';
import { powerNameWithArticle } from '../../src/data/people/powerSentenceName.js';
import { rumourNamesOf, townRumorWordsOf } from '../../src/domain/rumors/rumorWords.js';
import { chooseName, foundIn, lineOf, typeName } from '../helpers/personSheet.js';

/** @type {any} */ let town;
beforeAll(async () => {
  window.matchMedia = /** @type {any} */ (() => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
  Element.prototype.scrollIntoView = () => {};
  await loadGenerationLawPayloads();
  town = JSON.parse(JSON.stringify(generateSettlementPipeline({ ...birthConfig({ settType: 'town', culture: 'germanic' }) }, null, { seed: 'rr-germanic-town-5', customContent: {} })));
}, 60_000);
beforeEach(() => { watch.asked.length = 0; });
afterEach(() => { vi.useRealTimers(); cleanup(); });

/** @param {string} kind @param {any} [settlement] */
function open(kind, settlement = town) {
  watch.store.setState((/** @type {any} */ d) => {
    d.savedSettlements = [{ id: 's1', name: town.name, timestamp: '2026-12-25T00:00:00.000Z', settlement }];
    d.activeSaveId = 's1'; d.settlement = settlement; d.townEdit = null; d.updateSavedSettlement = () => ({ ok: true });
  });
  const { container: c } = render(<DossierRail name="x" settlement={settlement}><TownAddingPage kind={kind} saveId="s1" onClose={() => {}} /></DossierRail>);
  const column = () => /** @type {HTMLElement} */ (c.querySelector('.tp-pick'));
  return { c, column, q: (/** @type {string} */ at) => /** @type {HTMLElement} */ (c.querySelector(at)), steps: () => watch.store.getState().townEdit?.steps ?? [],
    lines: (/** @type {string} */ at) => [...column().querySelectorAll(`${at} .tp-changes__run`)].map((p) => p.textContent) };
}
const BEFORE = 'What changesNothing changes yet.';
const WORKING = 'What changesWorking out what changes\u2026';
const quiet = async (/** @type {any} */ page) => waitFor(() => expect(page.column()?.textContent).toBe(BEFORE), { timeout: 30_000 });

describe('a new NPC', () => {
  test('is told before "Add" is pressed, once the lines have rested; "Add" takes the answer that was told and works nothing twice', async () => {
    const page = open('person');
    await quiet(page);
    await waitFor(() => expect(lineOf(page.c, 'role').disabled).toBe(false), { timeout: 30_000 });
    chooseName(page.c, 'affiliation', String(town.institutions.find((/** @type {any} */ i) => { const face = faceOfInstitution(i); return face && face !== FACE_SEAT && /^[A-Za-z ]+$/.test(i.name); }).name));
    fireEvent.change(lineOf(page.c, 'name'), { target: { value: 'Wenna Hartley' } });
    expect(lineOf(page.c, 'role').value).not.toBe('');
    expect(watch.asked, 'nothing is asked while the lines are being filled').toEqual([]);
    await waitFor(() => expect(page.lines('[data-town-cards="added"]')[0]).toMatch(/^Wenna Hartley, /), { timeout: 30_000 });
    expect(watch.asked).toHaveLength(1);
    expect(page.steps(), 'nothing is taken yet').toHaveLength(0);
    expect(page.lines('[data-town-follows="institutions"]')).toHaveLength(1);
    expect(page.lines('[data-town-follows="places"]').some((l) => String(l).startsWith('Wenna Hartley: '))).toBe(true);
    const told = page.column().textContent;
    fireEvent.click(/** @type {HTMLElement} */ ([...page.c.querySelectorAll('[data-town-page] button')].find((b) => b.textContent === 'Add')));
    await waitFor(() => expect(page.steps()).toHaveLength(1), { timeout: 30_000 });
    expect(watch.asked, 'the very answer that was told').toHaveLength(1);
    await waitFor(() => expect(page.column().textContent).toBe(told));
    const after = page.steps()[0].town.settlement;
    expect(followsTold(town, after).parts.flatMap((p) => p.lines).every((l) => told?.includes(l))).toBe(true);
  }, 90_000);

  test('letters that follow one another ask the door nothing; a name that is taken is told in place, and once', async () => {
    const page = open('person');
    await waitFor(() => expect(lineOf(page.c, 'role').disabled).toBe(false), { timeout: 30_000 });
    vi.useFakeTimers();
    fireEvent.change(lineOf(page.c, 'role'), { target: { value: 'Keeper of the weir' } });
    fireEvent.blur(lineOf(page.c, 'role')); // left, as everybody leaves it for the next line: the roles a "Keeper" is like stand in the column only while one is in it
    const name = String(town.npcs[0].name);
    for (let n = 1; n <= name.length; n += 1) {
      fireEvent.change(lineOf(page.c, 'name'), { target: { value: name.slice(0, n) } });
      act(() => { vi.advanceTimersByTime(300); });
    }
    expect(watch.asked).toEqual([]);
    expect(page.column().textContent, 'one steady line from the first letter until the answer').toBe(WORKING);
    act(() => { vi.advanceTimersByTime(700); });
    vi.useRealTimers();
    await waitFor(() => expect(page.q('[data-town-refusal="name_taken"]')).not.toBeNull(), { timeout: 30_000 });
    expect([watch.asked.length, page.q('[data-town-working]'), page.q('[data-town-nothing-chosen]')]).toEqual([1, null, null]);
    // refused at the press too; with another name nothing of the refusal stands beside what is told
    fireEvent.click(/** @type {HTMLElement} */ ([...page.c.querySelectorAll('[data-town-page] button')].find((b) => b.textContent === 'Add')));
    await waitFor(() => expect(watch.asked).toHaveLength(2), { timeout: 30_000 });
    fireEvent.change(lineOf(page.c, 'name'), { target: { value: 'Wenna Hartley' } });
    await waitFor(() => expect(page.lines('[data-town-cards="added"]')).toEqual(['Wenna Hartley, Keeper of the weir']), { timeout: 30_000 });
    expect(page.q('[data-town-refusal]')).toBeNull();
  }, 90_000);
});

describe('what the mouse is on', () => {
  test('stands over "What changes" while it is there and goes when it has left; a finger\'s tap leaves what was tapped', async () => {
    const who = town.npcs.find((/** @type {any} */ p) => town.npcs.filter((/** @type {any} */ x) => x.name === p.name).length === 1);
    const page = open(`person:${galleryMemberKey(town.npcs.find((/** @type {any} */ p) => p !== who))}`);
    await waitFor(() => expect(lineOf(page.c, 'tie')).not.toBeNull(), { timeout: 30_000 });
    typeName(page.c, 'tie', String(who.name).slice(0, 4));
    const found = foundIn(page.c).find((b) => b.textContent === who.name) ?? foundIn(page.c)[0];
    const name = String(found.textContent);
    vi.useFakeTimers();
    fireEvent.pointerEnter(found, { pointerType: 'mouse' });
    const told = page.q('.tp-told');
    expect(told.querySelector('h3')?.textContent).toBe(name);
    expect(told.textContent).toBe(`${name}${personLine(personSaid(town.npcs.find((/** @type {any} */ p) => p.name === name), town))}`);
    expect([...page.column().children].map((x) => x.className)).toEqual(['ek-found', 'tp-told', 'tp-follows']);
    fireEvent.pointerLeave(found, { pointerType: 'mouse' });
    act(() => { vi.advanceTimersByTime(250); });
    expect(page.q('.tp-told').childElementCount).toBe(0);
    vi.useRealTimers();
    // a tap takes the name, and what it told stands until the next tap
    fireEvent.pointerDown(found, { pointerType: 'touch', pointerId: 1 });
    fireEvent.pointerUp(found, { pointerType: 'touch', pointerId: 1 });
    fireEvent.click(found);
    await waitFor(() => expect(page.lines('[data-town-follows="ties-new"]').some((l) => String(l).includes(name))).toBe(true), { timeout: 30_000 });
    expect(page.q('.tp-told h3').textContent).toBe(name);
  }, 90_000);
});

describe('one NPC, several steps', () => {
  test('given another name and deleted: one name for them all over the column; the name put back is no change', async () => {
    const who = town.npcs.find((/** @type {any} */ p) => town.relationships.some((/** @type {any} */ t) => t.from === p.id));
    const page = open(`person:${galleryMemberKey(who)}`);
    await waitFor(() => expect(lineOf(page.c, 'hook')?.disabled).toBe(false), { timeout: 30_000 });
    const name = async (/** @type {string} */ to, /** @type {number} */ steps) => {
      fireEvent.change(lineOf(page.c, 'name'), { target: { value: to } });
      fireEvent.keyDown(lineOf(page.c, 'name'), { key: 'Enter' });
      await waitFor(() => expect(page.steps()).toHaveLength(steps), { timeout: 30_000 });
    };
    await name('Bo Peep', 1);
    await waitFor(() => expect(page.lines('[data-town-cards="changed"]')).toContain('Bo Peep: Name'));
    const [yes, no] = page.c.querySelectorAll('[data-town-delete] button');
    fireEvent.click(yes);
    await waitFor(() => expect(page.lines('[data-town-follows="ties-ended"]').some((l) => String(l).includes('Bo Peep'))).toBe(true), { timeout: 30_000 });
    const parts = [...page.column().querySelectorAll('[data-town-cards], [data-town-follows]')].map((x) => x.textContent).join(' ');
    expect([parts.includes('Bo Peep'), parts.includes(who.name)]).toEqual([true, false]);
    fireEvent.click(no);
    await waitFor(() => expect(page.lines('[data-town-cards="changed"]')).toContain('Bo Peep: Name'), { timeout: 30_000 });
    await name(who.name, 2);
    await quiet(page);
    // a name that is taken, then what stood: nothing of the refusal is left
    const line = () => lineOf(page.c, 'name');
    fireEvent.change(line(), { target: { value: town.npcs.find((/** @type {any} */ p) => p !== who).name } });
    fireEvent.keyDown(line(), { key: 'Enter' });
    await waitFor(() => expect(page.q('[data-town-refusal="name_taken"]')).not.toBeNull(), { timeout: 30_000 });
    fireEvent.change(line(), { target: { value: who.name } });
    fireEvent.keyDown(line(), { key: 'Enter' });
    await quiet(page);
  }, 90_000);
  test('the ruler, given another name and deleted: the ruler\'s line and every other by that name', async () => {
    const ruler = seatCandidatesOf(town)[0];
    const page = open(`person:${galleryMemberKey(town.npcs.find((/** @type {any} */ p) => p.id === ruler.id))}`);
    await waitFor(() => expect(lineOf(page.c, 'hook')?.disabled).toBe(false), { timeout: 30_000 });
    fireEvent.change(lineOf(page.c, 'name'), { target: { value: 'Bo Peep' } });
    fireEvent.keyDown(lineOf(page.c, 'name'), { key: 'Enter' });
    await waitFor(() => expect(page.steps()).toHaveLength(1), { timeout: 30_000 });
    fireEvent.click(page.c.querySelectorAll('[data-town-delete] button')[0]);
    await waitFor(() => expect(page.lines('[data-town-ruler-now="Ruler"]')[0]).toMatch(/^Bo Peep, .+, now \S/), { timeout: 30_000 });
  }, 90_000);
  test('with a neighbour, and a page whose words say the name: the pages it is also renamed on, what still says the old one; the name put back is no change', async () => {
    const who = town.npcs.find((/** @type {any} */ p) => town.relationships.some((/** @type {any} */ t) => t.from === p.id));
    const beside = JSON.parse(JSON.stringify(town));
    beside.neighbourNetwork = [{ id: 'n1', name: 'Ashford', type: 'trade_partner' }];
    const page = open(`person:${galleryMemberKey(who)}`, beside);
    await waitFor(() => expect(lineOf(page.c, 'hook')?.disabled).toBe(false), { timeout: 30_000 });
    const name = async (/** @type {string} */ to, /** @type {number} */ steps) => {
      fireEvent.change(lineOf(page.c, 'name'), { target: { value: to } });
      expect(page.column().textContent, 'from the first letter').toBe(WORKING);
      fireEvent.keyDown(lineOf(page.c, 'name'), { key: 'Enter' });
      await waitFor(() => expect(page.steps()).toHaveLength(steps), { timeout: 30_000 });
    };
    await name('Bo Peep', 1);
    await waitFor(() => expect(page.lines('[data-town-cards="changed"]')).toContain('Bo Peep: Name'), { timeout: 30_000 });
    expect(page.steps()[0].left.map((/** @type {any} */ l) => l.cause), 'NOT VACUOUS: the door leaves the old name with the neighbour').toContain('neighbour_contacts_name_old');
    expect(page.lines('[data-town-left]').length).toBeGreaterThan(0);
    expect(page.lines('[data-town-name-on]')[0]).toContain('Relationships');
    await name(who.name, 2);
    expect(page.steps()[1].left.map((/** @type {any} */ l) => l.cause), 'NOT VACUOUS: and leaves it again when the name is put back').toContain('neighbour_contacts_name_old');
    await quiet(page);
  }, 90_000);
  test('while a line is being written the column says that it works, and nothing told before; left as it stood, nothing changes', async () => {
    const page = open(`person:${galleryMemberKey(town.npcs[0])}`);
    await waitFor(() => expect(lineOf(page.c, 'hook')?.disabled).toBe(false), { timeout: 30_000 });
    const was = lineOf(page.c, 'hook').value;
    for (const more of ['', ' A', ' An', ' And']) {
      if (more) fireEvent.change(lineOf(page.c, 'hook'), { target: { value: `${was}${more}` } });
      expect(page.column().textContent).toBe(more ? WORKING : BEFORE);
    }
    expect(watch.asked, 'the door is asked when the line is left').toEqual([]);
    fireEvent.change(lineOf(page.c, 'hook'), { target: { value: was } });
    fireEvent.blur(lineOf(page.c, 'hook'));
    await quiet(page);
  }, 90_000);
});

describe('a thing of the settlement', () => {
  test('an institution that brings an NPC: the NPC once, their ties, their places and the powers; taken out again, nothing', async () => {
    const page = open('institution');
    await waitFor(() => expect(page.c.querySelectorAll('[data-town-choice]').length).toBeGreaterThan(3), { timeout: 30_000 });
    await quiet(page);
    const press = () => fireEvent.click(/** @type {HTMLElement} */ ([...page.c.querySelectorAll('[data-town-choice]')].find((b) => b.getAttribute('data-town-choice') === 'Jeweller')));
    press();
    await waitFor(() => expect(page.lines('[data-town-follows="ties-new"]').length).toBeGreaterThan(0), { timeout: 30_000 });
    const after = page.steps()[0].town.settlement;
    const comes = after.npcs.find((/** @type {any} */ p) => !town.npcs.some((/** @type {any} */ q) => q.id === p.id));
    const ties = after.relationships.filter((/** @type {any} */ t) => [t.from, t.to].includes(comes.id));
    expect(page.lines('[data-town-follows="ties-new"]').filter((l) => String(l).includes(comes.name))).toHaveLength(ties.length);
    expect(page.lines('[data-town-follows="places"]').some((l) => String(l).startsWith(`${comes.name}: `))).toBe(true);
    expect(page.lines('[data-town-follows="powers"]').length).toBeGreaterThan(0);
    // who comes stands under "Also added" and nowhere else as one who comes
    const said = (/** @type {string} */ at) => page.lines(at).filter((l) => String(l).startsWith(`${comes.name}, `));
    expect([said('[data-town-also="added"]').length, said('').length]).toEqual([1, 1]);
    expect(page.q('[data-town-cards="added"]')).toBeNull();
    expect(page.q('[data-town-nothing-else]'), 'something else comes').toBeNull();
    press();
    await quiet(page);
  }, 90_000);
  test('a number of people: from the first figure until it is worked the column says that it works, and nothing told before', async () => {
    const page = open('place');
    await quiet(page);
    const people = () => /** @type {HTMLInputElement} */ (page.q('.tp-people'));
    for (const more of [7, 8]) {
      fireEvent.change(people(), { target: { value: String(town.population + more) } });
      expect(page.column().textContent).toBe(WORKING);
      await waitFor(() => expect(page.lines('[data-town-now="Population"]')).toHaveLength(1), { timeout: 30_000 });
    }
  }, 90_000);
  test('a crisis that moves what a conflict is about says so, and never that nothing else comes or goes', async () => {
    const page = open('crisis');
    await waitFor(() => expect(page.c.querySelectorAll('[data-town-choice]').length).toBeGreaterThan(3), { timeout: 30_000 });
    await quiet(page);
    fireEvent.click(/** @type {HTMLElement} */ ([...page.c.querySelectorAll('[data-town-choice]')].find((b) => b.getAttribute('data-town-choice') === 'under_siege')));
    await waitFor(() => expect(page.lines('[data-town-follows="conflicts-changed"]').length).toBeGreaterThan(0), { timeout: 30_000 });
    expect(page.q('[data-town-nothing-else]')).toBeNull();
  }, 90_000);
});

describe('what the two settlements say of a tie, a hidden power and a longer name', () => {
  test('a tie taken away and drawn again of the same kind is told where its words are others', () => {
    const [tie] = town.relationships;
    const [one, two] = [tie.from, tie.to].map((id) => town.npcs.find((/** @type {any} */ p) => p.id === id).name);
    const with_ = (/** @type {any} */ over) => ({ ...town, relationships: town.relationships.map((/** @type {any} */ t) => (t === tie ? { ...t, ...over } : t)) });
    const parts = (/** @type {any} */ after) => followsTold(town, after).parts.map((p) => [p.id, p.lines]);
    expect(parts(with_({ description: 'They keep one ledger.' }))[0]).toEqual(['ties-changed', [expect.stringContaining(`${one} and ${two}: `)]]);
    expect(parts(with_({ id: 'tie_drawn_again' }))).toEqual([]);
  });
  test('a power its maker hid is not told of, on whichever side it is hidden', () => {
    const [power] = town.powerStructure.factions;
    const who = town.npcs.find((/** @type {any} */ p) => p.memberships?.some((/** @type {any} */ m) => m.power === power.faction));
    const hide = (/** @type {any} */ s) => ({ ...s, powerStructure: { ...s.powerStructure, factions: s.powerStructure.factions.map((/** @type {any} */ f) => (f.faction === power.faction ? { ...f, hidden: true } : f)) } });
    const out = { ...town, npcs: town.npcs.map((/** @type {any} */ p) => (p === who ? { ...p, memberships: p.memberships.filter((/** @type {any} */ m) => m.power !== power.faction) } : p)) };
    const places = (/** @type {any} */ a, /** @type {any} */ b) => followsTold(a, b).parts.filter((p) => p.id === 'places').flatMap((p) => p.lines).filter((l) => l.startsWith(`${who.name}: `));
    expect(places(town, out)).toHaveLength(1);
    expect([places(hide(town), out), places(town, hide(out)), places(hide(town), hide(out))]).toEqual([[], [], []]);
  });
  test('"Anna Voss" is not named where only "Anna Voss the Younger" stands, and is where the words say Anna Voss', () => {
    const anna = { id: 'a', name: 'Anna Voss' };
    const younger = { id: 'b', name: 'Anna Voss the Younger' };
    const record = (/** @type {any[]} */ npcs, /** @type {string} */ said) => ({ npcs, institutions: [], history: { founding: { reason: said } } });
    const told = (/** @type {string} */ said) => namesTold(record([anna, younger], said), record([younger], said));
    expect(told('Anna Voss the Younger built the ford.')).toEqual([]);
    expect(told('Anna Voss the Younger and Anna Voss built the ford.')).toEqual([expect.stringMatching(/^Anna Voss, /)]);
  });
});

describe('a rumour', () => {
  test('in the maker\'s own words names the NPCs and the powers its words name, and nobody else', () => {
    const [one, two] = town.npcs;
    const power = town.powerStructure.factions.find((/** @type {any} */ f) => f.hidden !== true).faction;
    const withRumour = (/** @type {any} */ over) => ({ ...town, dmNotes: { rumours: { edits: {}, added: [{ id: 'own_0123456789abcdef', words: 'x', ...over }] } } });
    const id = `${OWN_RUMOUR_PREFIX}0123456789abcdef`;
    const at = (/** @type {string} */ said) => withRumour({ id, words: said });
    const told = Object.fromEntries(rumourTold(town, at(`${one.name} and ${two.name} robbed ${powerNameWithArticle(power)}.`), id));
    expect([told.NPCs.split(', ').sort(), told.Powers]).toEqual([[one.name, two.name].sort(), power]);
    // a name that begins another's is not read out of it
    const longer = { ...town, npcs: [...town.npcs, { ...one, id: 'npc_x', name: `${one.name} son of Odo` }] };
    expect(Object.fromEntries(rumourTold(longer, { ...longer, dmNotes: at(`${one.name} son of Odo waters the beer.`).dmNotes }, id)).NPCs).toBe(`${one.name} son of Odo`);
    expect(Object.fromEntries(rumourTold(at(`${one.name} is a thief.`), at('Somebody is a thief.'), id))).toEqual({ Changed: 'What people say', NPCs: `${one.name}, now nobody` });
  });

  test('a suggestion taken on "Add rumour": added, where it is heard, whom it names; nothing else changes', async () => {
    const page = open('rumours:add');
    await quiet(page);
    fireEvent.click(/** @type {HTMLElement} */ (page.q('#tp-rumour-ready .ek-ready__item button')));
    await waitFor(() => expect(page.lines('[data-town-now="Added"]')).toEqual(['Rumour']), { timeout: 30_000 });
    expect(page.lines('[data-town-now="Heard at"]')).toEqual(['Nowhere in particular']);
    expect(page.q('[data-town-nothing-else]').textContent).toBe('Nothing else changes.');
    expect(page.steps()).toHaveLength(0);
  }, 90_000);

  test('one the settlement tells: its words, where it is heard, and "Delete"; "No" and the words put back tell nothing', async () => {
    const told = townRumorWordsOf(town).find((w) => rumourNamesOf(town, w.id)?.place);
    const page = open(`rumour:${told?.id}`);
    await quiet(page);
    const words = /** @type {HTMLTextAreaElement} */ (page.q('#tp-rumour-words-line'));
    const was = words.value;
    fireEvent.change(words, { target: { value: `${was} So it is said.` } });
    expect(page.column().textContent, 'while the lines rest').toBe(WORKING);
    await waitFor(() => expect(page.lines('[data-town-now="Changed"]')[0]).toMatch(/^What people say/), { timeout: 30_000 });
    fireEvent.change(words, { target: { value: was } });
    await quiet(page);
    fireEvent.change(page.q('#tp-rumour-heard-line'), { target: { value: '' } });
    fireEvent.blur(page.q('#tp-rumour-heard-line'));
    await waitFor(() => expect(page.lines('[data-town-now="Heard at"]')[0]).toMatch(/^.+, now Nowhere in particular$/), { timeout: 30_000 });
    const [yes, no] = page.c.querySelectorAll('[data-town-delete] button');
    fireEvent.click(yes);
    await waitFor(() => expect(page.lines('')).toEqual(['Rumour', 'Nothing else changes.']), { timeout: 30_000 });
    expect(page.lines('[data-town-now="Removed"]')).toEqual(['Rumour']);
    fireEvent.click(no);
    await waitFor(() => expect(page.lines('[data-town-now="Heard at"]')).toHaveLength(1), { timeout: 30_000 });
  }, 90_000);
});

describe('who an institution backs', () => {
  test('before a move nothing; over a power\'s slider its description; the move is told among the powers', async () => {
    const house = town.institutions.find((/** @type {any} */ i) => i.backs)?.name ?? town.institutions[0].name;
    const page = open(`backs:${house}`);
    await quiet(page);
    const row = town.powerStructure.factions.map((/** @type {any} */ f) => page.c.querySelector(`[data-town-choice="${f.faction}"]`)).find(Boolean);
    fireEvent.pointerEnter(row, { pointerType: 'mouse' });
    expect(page.q('.tp-told h3').textContent).toBe(row.getAttribute('data-town-choice'));
    const slider = /** @type {HTMLInputElement} */ (page.c.querySelector('input[type="range"]'));
    fireEvent.change(slider, { target: { value: slider.value === '100' ? '0' : '100' } });
    expect(page.lines('[data-town-follows="powers"]').length).toBeGreaterThan(0);
    // a power the slider raises is told by its influence from nought, and not once more among what comes
    for (const line of page.lines('[data-town-follows="powers"]')) if (/ influence from 0 to /.test(String(line))) expect(page.column().textContent).not.toContain('Also added'); // anchored: the same column is found to hold the power's line
    expect(page.steps()).toHaveLength(0);
  }, 90_000);
});

describe('another name of a past event', () => {
  test('the pages that say it are told, and none where nothing says it', () => {
    const record = (/** @type {string} */ said) => ({ id: 's1', name: 'Ashford', tier: 'town', npcs: [{ id: 'npc_1', name: 'Mara Vell', goal: { short: said } }], relationships: [], institutions: [], powerStructure: { factions: [] },
      history: { founding: { reason: 'Mara Vell built the ford.' }, historicalEvents: [{ id: 'event_1', name: 'The Dry Year', description: 'The wells failed.' }], currentTensions: [] } });
    const entry = { field: ['name'], html: 'The Long Drought', font: 'lora', size: 'body', ink: 'ink' };
    expect(pagesThatFollow(record('Have the Dry Year told as it was.'), 'card:event:event_1', entry)).toEqual(['NPCs']);
    expect(pagesThatFollow(record('Buy the mill.'), 'card:event:event_1', entry)).toEqual([]);
  });
});
