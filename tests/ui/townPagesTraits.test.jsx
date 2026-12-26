/** @vitest-environment jsdom */
/**
 * TRAIT CHOICES, the page: SEVERAL TEMPERAMENTS AND SEVERAL FLAWS AT ONCE (the owner's words of 2026-12-25: "the button choices should allow several to be
 * chosen at once. But if one is chosen beforehand ... it must not show the antithetical of a temperament amongst the suggested to the flaw and vice versa").
 * A press puts a word into the line, a press on another adds it, a press on a chosen one takes it out; the five keep their places; the line is written in
 * like any other; nothing contrary is offered; what its maker types stands; and a word put in and taken out again is no change.
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';

const watch = vi.hoisted(() => ({ store: null, told: [] }));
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
vi.mock('../../src/lib/analytics.js', async (importOriginal) => ({ ...(await importOriginal()), track: (name, props) => { watch.told.push([name, props]); } }));

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import TownAddingPage from '../../src/components/townPages/TownAddingPage.jsx';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import { galleryMemberKey } from '../../src/domain/display/publicSafe.js';
import { contraryToAny } from '../../src/data/people/contraryTraits.js';
import { traitWords } from '../../src/data/people/traitWords.js';
import { NPC_PERSONALITY_TRAITS } from '../../src/data/npcData.js';
import { handOfWords, keepHand, otherWords } from '../../src/components/townPages/readyHand.js';
import { suggestionCode } from '../../src/lib/suggestionTally.js';
import { comeTo, foundIn, lineOf, readyOf } from '../helpers/personSheet.js';

beforeAll(() => {
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  Element.prototype.scrollIntoView = () => {};
});
afterEach(() => { cleanup(); watch.told.length = 0; });

const forge = () => generateSettlementPipeline({ settType: 'town' }, null, { seed: 'people-page-1', customContent: {} });
/** One settlement whose first person has the lines given, and no secret that denies a temperament. */
function townWith(dominant, flaw) {
  const s = forge();
  const at = s.npcs.findIndex((p) => p.id != null && !p.activeConstraint);
  const { dominant: _d, flaw: _f, ...rest } = s.npcs[at].personality;
  s.npcs[at] = { ...s.npcs[at], secret: null, personality: { ...rest, ...(dominant ? { dominant } : {}), ...(flaw ? { flaw } : {}) } };
  return { s, person: s.npcs[at] };
}
function draw(settlement, person) {
  const row = { id: 's1', name: settlement.name, timestamp: '2026-12-19T00:00:00.000Z', settlement };
  const onClose = vi.fn();
  watch.store.setState((d) => {
    d.savedSettlements = [row]; d.activeSaveId = 's1'; d.settlement = settlement; d.townEdit = null;
    d.updateSavedSettlement = (id, patch) => { watch.store.setState((n) => { Object.assign(n.savedSettlements[0], patch); }); return { ok: true }; };
  });
  return { onClose, ...render(
    <EditKitContext.Provider value={{ ...INERT_KIT, owner: true, editing: true }}>
      <DossierRail name="NPCs" settlement={settlement}><TownAddingPage kind={`person:${galleryMemberKey(person)}`} saveId="s1" onClose={onClose} /></DossierRail>
    </EditKitContext.Provider>,
  ) };
}
const said = (presses) => presses.map((b) => b.textContent);
const onBlot = (root, part) => said(readyOf(root, part).filter((b) => b.getAttribute('aria-pressed') === 'true'));
const steps = () => watch.store.getState().townEdit?.steps ?? [];
const cardNow = (id) => { const n = steps(); return (n.length ? n[n.length - 1].town.settlement : watch.store.getState().savedSettlements[0].settlement).npcs.find((p) => p.id === id); };
const press = (root, part, word) => fireEvent.click(readyOf(root, part).find((b) => b.textContent === word));
const die = (root) => fireEvent.click(root.querySelector('button[aria-label="Show other suggestions"]'));
/** The page at rest: every step taken. */
const atRest = async (root) => { await act(async () => { await new Promise((r) => { setTimeout(r, 0); }); }); await waitFor(() => expect(root.querySelector('[data-town-working]')).toBeNull(), { timeout: 60_000 }); };
/** Letters typed one by one at the writing mark. */
function type(el, letters) {
  for (const letter of letters) {
    const [from, to] = [el.selectionStart, el.selectionEnd];
    const value = el.value.slice(0, from) + letter + el.value.slice(to);
    // what a browser does at a key: the words, then the mark behind the letter, then the page is told
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(el, value);
    el.setSelectionRange(from + 1, from + 1);
    fireEvent.input(el);
  }
}
const comeWithFocus = async (root, part) => { const ready = await comeTo(root, part); act(() => lineOf(root, part).focus()); return ready; };

describe('several temperaments and several flaws at once', () => {
  test('three chosen, the middle one taken out, saved and opened again: the line and the blots are the same; the five never move', async () => {
    const { s, person } = townWith('', '');
    const { container, onClose } = draw(s, person);
    const five = said(await comeTo(container, 'temperament'));
    expect(five).toHaveLength(5);
    expect(onBlot(container, 'temperament')).toEqual([]);
    const [a, b, c] = five.filter((w, i, all) => all.slice(0, i).every((x) => !contraryToAny(w, [x])));
    let line = [];
    for (const [word, now] of [[a, [a]], [c, [a, c]], [b, [a, c, b]], [c, [a, b]]]) {
      const before = said(readyOf(container, 'temperament'));
      press(container, 'temperament', word);
      line = now;
      expect(lineOf(container, 'temperament').value, 'at once').toBe(now.join(', '));
      expect(new Set(onBlot(container, 'temperament'))).toEqual(new Set(now));
      const after = said(readyOf(container, 'temperament'));
      before.forEach((w, i) => { if (!contraryToAny(w, now)) expect(after[i], 'its own place').toBe(w); });
    }
    await atRest(container);
    expect(steps(), 'one line, one step').toHaveLength(1);
    expect(cardNow(person.id).personality.dominant).toBe(line.join(', '));
    const [states, stood] = [said(readyOf(container, 'temperament')), onBlot(container, 'temperament')];
    fireEvent.click([...document.querySelectorAll('button')].find((x) => x.textContent === 'Save'));
    await waitFor(() => expect(onClose).toHaveBeenCalled(), { timeout: 60_000 });
    cleanup();
    const saved = watch.store.getState().savedSettlements[0].settlement;
    const again = draw(saved, saved.npcs.find((p) => p.id === person.id));
    await comeTo(again.container, 'temperament');
    expect(lineOf(again.container, 'temperament').value).toBe(line.join(', '));
    expect(onBlot(again.container, 'temperament')).toEqual(line);
    expect(new Set(stood)).toEqual(new Set(line));
    expect(states).toContain(c); // it stood there unpressed; opened again it is one of many
    expect(onBlot(again.container, 'temperament').includes(c)).toBe(false);
  }, 180_000);

  test('nothing contrary is offered, either way and inside a line; one that becomes contrary gives its very place to another; the other line is never touched', async () => {
    const { s, person } = townWith('', 'cruel');
    const { container } = draw(s, person);
    const seen = new Set(said(await comeTo(container, 'temperament')));
    for (let n = 0; n < 12; n += 1) { die(container); said(readyOf(container, 'temperament')).forEach((w) => seen.add(w)); }
    expect(seen).toContain('honest');
    for (const w of ['compassionate', 'merciful', 'warm-hearted', 'gracious']) expect(seen, w).not.toContain(w); // anchored: the line above finds the pool shown
    // the maker types a contrary one: it stands, and the flaw stands
    const line = lineOf(container, 'temperament');
    fireEvent.change(line, { target: { value: 'compassionate, brave' } });
    fireEvent.blur(line);
    await atRest(container);
    expect(cardNow(person.id).personality).toMatchObject({ dominant: 'compassionate, brave', flaw: 'cruel' });
    await comeTo(container, 'flaw');
    const all = new Set(said(readyOf(container, 'flaw')));
    for (let n = 0; n < 12; n += 1) { die(container); said(readyOf(container, 'flaw')).forEach((w) => { all.add(w); }); }
    expect([...all].filter((w) => contraryToAny(w, ['compassionate', 'brave', 'cruel'])), 'the chosen one alone stands on').toEqual(['cruel']);
    expect(all.size).toBeGreaterThan(15);
    // inside a line, in its very place
    while (!said(readyOf(container, 'flaw')).includes('reckless')) die(container);
    const before = said(readyOf(container, 'flaw'));
    fireEvent.change(lineOf(container, 'flaw'), { target: { value: 'cruel, paranoid' } });
    const after = said(readyOf(container, 'flaw'));
    expect(after).toHaveLength(5);
    before.forEach((w, i) => { if (w === 'reckless') expect(after[i]).not.toBe('reckless'); else expect(after[i]).toBe(w); }); // anchored: "reckless" is found above
    fireEvent.blur(lineOf(container, 'flaw'));
    await atRest(container);
    expect(cardNow(person.id).personality).toMatchObject({ dominant: 'compassionate, brave', flaw: 'cruel, paranoid' });
  }, 180_000);

  test('the line is written in: the mark stands behind its words, a letter begins a new one, a space and a comma go in as they are, a word can be written out', async () => {
    const { s, person } = townWith('honest', '');
    const { container } = draw(s, person);
    await comeWithFocus(container, 'temperament');
    const line = lineOf(container, 'temperament');
    expect([line.selectionStart, line.selectionEnd]).toEqual([6, 6]);
    type(line, 'pi');
    expect(line.value).toBe('honest, pi');
    expect(line.selectionStart).toBe(10);
    // the matches look for what is typed after the last comma, and one chosen takes its place
    expect(said(foundIn(container))).toEqual(['pious']); // the search reads a word from its head since lane/search-words-2026-12-25: "pi" was in "hospitable" too
    fireEvent.click(foundIn(container)[0]);
    expect(line.value).toBe('honest, pious');
    type(line, 'stub');
    type(line, 'born as a mule');
    expect(line.value).toBe('honest, pious, stubborn as a mule');
    fireEvent.keyDown(line, { key: 'Enter' });
    await atRest(container);
    expect(cardNow(person.id).personality.dominant).toBe('honest, pious, stubborn as a mule');
    expect(steps()).toHaveLength(1);
    // a finished word may be written on after a space, a comma is a comma, and a word that begins with another one's letters is no two words
    type(line, ' , vain');
    type(line, 'glorious');
    expect(line.value).toBe('honest, pious, stubborn as a mule , vainglorious');
    fireEvent.blur(line);
    await atRest(container);
    expect(lineOf(container, 'temperament').value).toBe('honest, pious, stubborn as a mule, vainglorious');
    // in the middle of the line, in that very place
    act(() => line.focus());
    line.setSelectionRange(6, 6);
    type(line, 'wis');
    expect(line.value).toBe('honest, wis, pious, stubborn as a mule, vainglorious');
    fireEvent.click(foundIn(container).find((b) => b.textContent === 'wise'));
    expect(line.value).toBe('honest, wise, pious, stubborn as a mule, vainglorious');
    expect(line.selectionStart).toBe(12);
    // emptied, it is empty
    fireEvent.change(line, { target: { value: '' } });
    fireEvent.blur(line);
    await atRest(container);
    expect('dominant' in cardNow(person.id).personality).toBe(false);
  }, 180_000);

  test('the typed matches leave out what is contrary, what is chosen, and nothing else', async () => {
    const { s, person } = townWith('compassionate, brave', 'greedy');
    const { container } = draw(s, person);
    await comeWithFocus(container, 'flaw');
    const line = lineOf(container, 'flaw');
    const { negative } = NPC_PERSONALITY_TRAITS;
    for (const letter of 'cr') {
      fireEvent.change(line, { target: { value: `greedy, ${letter}` } });
      expect(new Set(said(foundIn(container)))).toEqual(new Set(negative.filter((w) => w.split('-').some((x) => x.startsWith(letter)) && !contraryToAny(w, ['compassionate', 'brave', 'greedy']))));
    }
    fireEvent.change(line, { target: { value: 'gre' } });
    expect(said(foundIn(container)), 'the word being written is not beside itself').toEqual(['greedy']);
    fireEvent.change(line, { target: { value: 'greedy, gre' } });
    expect(said(foundIn(container))).toEqual([]);
  }, 180_000);

  test('a suggestion pressed while matches stand closes them: none goes on standing beside a word it is contrary to', async () => {
    const { s, person } = townWith('', '');
    const { container } = draw(s, person);
    await comeWithFocus(container, 'flaw');
    while (!said(readyOf(container, 'flaw')).includes('cowardly')) die(container);
    type(lineOf(container, 'flaw'), 're');
    expect(said(foundIn(container))).toContain('reckless');
    press(container, 'flaw', 'cowardly');
    expect(foundIn(container)).toEqual([]);
    expect(lineOf(container, 'flaw').value).toBe('re, cowardly');
    await atRest(container);
  }, 180_000);

  test('by the keyboard alone: the arrows and Enter take a match, the presses are buttons one can reach, Enter alone takes what is written', async () => {
    const { s, person } = townWith('', '');
    const { container } = draw(s, person);
    await comeWithFocus(container, 'temperament');
    const line = lineOf(container, 'temperament');
    type(line, 'wis');
    fireEvent.keyDown(line, { key: 'ArrowDown' });
    fireEvent.keyDown(line, { key: 'Enter' });
    expect(line.value).toBe('wise');
    type(line, 'hon');
    fireEvent.keyDown(line, { key: 'Enter' });
    expect(line.value, 'Enter with nothing pointed at takes what is written').toBe('wise, hon');
    await atRest(container);
    for (const b of readyOf(container, 'temperament')) expect([b.tagName, b.tabIndex, ['true', 'false'].includes(b.getAttribute('aria-pressed'))]).toEqual(['BUTTON', 0, true]);
    expect(cardNow(person.id).personality.dominant).toBe('wise, hon');
  }, 180_000);

  test('a word put in and taken out again is no change, with something else done between; the words are never told', async () => {
    const { s, person } = townWith('honest', 'greedy');
    const { container } = draw(s, person);
    await comeTo(container, 'flaw');
    const word = said(readyOf(container, 'flaw')).find((w) => w !== 'greedy');
    press(container, 'flaw', word);
    await atRest(container);
    const told = container.querySelector('.tp-follows');
    expect(told.textContent).toContain(`${person.name}: `);
    expect(told.textContent).toContain('Flaw');
    for (const w of ['greedy', 'honest', word]) expect(told.textContent).not.toContain(w); // anchored: the person and the line's name are found above
    fireEvent.change(lineOf(container, 'hook'), { target: { value: 'Wants the bell mended' } });
    fireEvent.blur(lineOf(container, 'hook'));
    await atRest(container);
    press(container, 'flaw', word);
    await atRest(container);
    expect(steps().map((x) => x.change.attribute), 'the other step alone').toEqual(['hook']);
    const { _userEdits: marks, _authored, ...card } = cardNow(person.id);
    expect(card).toEqual({ ...person, plotHooks: ['Wants the bell mended', ...person.plotHooks.slice(1)] });
    expect(Object.keys(marks)).toEqual(['plotHooks.0']); // the card's ledger marks the one line typed by hand, so that no page says it otherwise; the flaw put back leaves no mark
    fireEvent.change(lineOf(container, 'hook'), { target: { value: person.plotHooks[0] } });
    fireEvent.blur(lineOf(container, 'hook'));
    await atRest(container);
    expect(told.querySelector('[data-town-nothing-chosen]') || !told.textContent.includes('Flaw')).toBeTruthy();
  }, 180_000);

  test('the lines of one word of an older save read as they did, and opening the page changes nothing', async () => {
    const { s, person } = townWith('brave', 'vain');
    const { container } = draw(s, person);
    await comeTo(container, 'temperament');
    expect([lineOf(container, 'temperament').value, lineOf(container, 'flaw').value]).toEqual(['brave', 'vain']);
    expect(onBlot(container, 'temperament')).toEqual(['brave']);
    fireEvent.blur(lineOf(container, 'temperament'));
    await atRest(container);
    expect(steps()).toEqual([]);
    expect(watch.store.getState().savedSettlements[0].settlement).toEqual(s);
  }, 180_000);

  test('each word is a suggestion of its own: kept where it stands in the line when the page is saved', async () => {
    const { s, person } = townWith('', '');
    const { container, onClose } = draw(s, person);
    const five = said(await comeTo(container, 'temperament'));
    const [a, b, c] = five.filter((w, i, all) => all.slice(0, i).every((x) => !contraryToAny(w, [x])));
    for (const w of [a, b, c, b]) press(container, 'temperament', w);
    await atRest(container);
    fireEvent.click([...document.querySelectorAll('button')].find((x) => x.textContent === 'Save'));
    await waitFor(() => expect(onClose).toHaveBeenCalled(), { timeout: 60_000 });
    const [, seen] = watch.told.find(([name, props]) => name === 'suggestions_seen' && props.field === 'npc_temperament');
    expect(seen.end).toBe('kept');
    expect(new Set(seen.kept)).toEqual(new Set([a, c].map((w) => suggestionCode(w))));
    expect(new Set(seen.tried)).toEqual(new Set([a, b, c].map((w) => suggestionCode(w))));
  }, 180_000);
});

describe('the five of a line of several', () => {
  test('whatever is pressed, typed, taken out and thrown, no contrary pair is offered and no place moves that need not', () => {
    const pools = { temperament: NPC_PERSONALITY_TRAITS.positive, flaw: NPC_PERSONALITY_TRAITS.negative };
    let n = 7;
    const roll = (of) => { n = (n * 48271) % 2147483647; return n % of; };
    let places = 0;
    for (let game = 0; game < 120; game += 1) {
      const lines = { temperament: [], flaw: [] };
      const dealt = {};
      const offered = (k) => pools[k].filter((w) => !lines[k].includes(w) && !contraryToAny(w, [...lines.temperament, ...lines.flaw]));
      const handOf = (k) => handOfWords(offered(k), lines[k], dealt[k]);
      const stay = () => { for (const k of ['temperament', 'flaw']) dealt[k] = keepHand(handOf(k), dealt[k]); };
      for (let turn = 0; turn < 40; turn += 1) {
        const k = roll(2) ? 'temperament' : 'flaw';
        const hand = handOf(k);
        const what = roll(4);
        if (what === 0) { stay(); dealt[k] = otherWords(offered(k), lines[k], dealt[k]) ?? dealt[k]; if (handOf(k).some((w) => lines[k].includes(w))) expect(offered(k).filter((w) => !hand.includes(w))).toEqual([]); }
        else if (what === 1) { stay(); const word = pools[k][roll(pools[k].length)]; if (!lines[k].includes(word)) lines[k] = [...lines[k], word]; } // typed, contrary or not
        else if (hand.length) {
          const word = hand[roll(hand.length)];
          const others = [...lines.temperament, ...lines.flaw].filter((w) => w !== word);
          if (!lines[k].includes(word)) expect(contraryToAny(word, others), `${word} beside ${others}`).toBe(false);
          stay();
          lines[k] = lines[k].includes(word) ? lines[k].filter((w) => w !== word) : [...lines[k], word];
          const now = handOf(k);
          // (where fewer than five are left to choose from, a place nobody can take is closed)
          if (now.length === 5) hand.forEach((w, i) => { if (offered(k).includes(w) || lines[k].includes(w)) { places += 1; expect(now[i]).toBe(w); } });
        }
        for (const side of ['temperament', 'flaw']) {
          const now = handOf(side);
          expect(new Set(now).size).toBe(now.length);
          expect(now.length).toBeLessThanOrEqual(5);
          for (const w of now) if (!lines[side].includes(w)) expect(contraryToAny(w, [...lines.temperament, ...lines.flaw])).toBe(false);
        }
      }
    }
    expect(places).toBeGreaterThan(3000);
    expect(traitWords('a, b')).toEqual(['a', 'b']);
  });
});
