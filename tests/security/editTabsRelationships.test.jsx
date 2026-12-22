/** @vitest-environment jsdom */
/**
 * editTabsRelationships.test.jsx: EDIT TABS 1's GUARANTEES ON THE RELATIONSHIPS TAB (security class by guarantee; the start file's
 * G-T1 to G-T5, the chair's rule (m) and G-T7).
 *   G-T1: with the kit inert the tab carries no trace of the kit, and its markup equals the tab with the kit's parts taken away.
 *   G-T2: in Edit mode every tie and every conflict carries its eye by its veil address, on its lead line; nothing else carries a
 *     mark; a tie with words of its own carries its quill; a conflict never takes one.
 *   G-T3: every press of a mark goes through the kit's one door; nothing else is written; no fold or filter moves.
 *   G-T4: nothing of how a person looks, talks or fidgets is printed, in or out of Edit mode.
 *   G-T5: a tie whose words are all deleted keeps its marks.
 *   G-T7: a tie's description and line of tension are printed in two places (the tab and the dossier search's tie card), each
 *     through the kit, counted; on the search's card the maker's words stand in the card's own frame, words all deleted leave
 *     the frame out, and on a reader's page and with the kit away the card's markup is unchanged.
 */
import React from 'react';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));

import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import { PART_KINDS, partAt, partFields } from '../../src/domain/editKit/partFields.js';
import { CARD_KINDS } from '../../src/domain/display/galleryVeil.js';
import { useStore } from '../../src/store/index.js';
import { RelationshipsTab } from '../../src/components/new/tabs/RelationshipsTab.jsx';
import { NPCRelCard2 } from '../../src/components/new/npcComponents.jsx';
import { editTabsTown, LOOK_WORDS } from '../fixtures/editTabsTown.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const town = editTabsTown();
const TIES = town.relationships.map((t) => `card:relationship:${CARD_KINDS.relationship.idOf(t)}`);
const CONFLICTS = town.conflicts.map((c) => `card:conflict:${CARD_KINDS.conflict.idOf(c)}`);
const ALL = [...TIES, ...CONFLICTS];
/** The ties with words of their own (the quill's census). */
const QUILLED = [...(town.relationships.filter((t) => t.description || t.tension).map((t) => `card:relationship:${CARD_KINDS.relationship.idOf(t)}`)), ...CONFLICTS]; // QUILLS 1: a quarrel's own quill
const kitOf = (over = {}) => ({ ...INERT_KIT, owner: true, hasPart: (a) => partAt(town, a) !== null, toggleHide: vi.fn(),
  openPart: vi.fn(), ...over });
const draw = (kit, props = {}) => render(kit
  ? <EditKitContext.Provider value={kit}><RelationshipsTab settlement={town} {...props} /></EditKitContext.Provider>
  : <RelationshipsTab settlement={town} {...props} />);
/** Open every tie's fold (its words stand inside). */
const openTies = (container) => { for (const b of container.querySelectorAll('.lk-relationships-press')) fireEvent.click(b); };

const SAYS = /hidden from readers|edited|readers see|hide |show |edit |could not/i;
function kitTrace(container) {
  const named = [...container.querySelectorAll('[aria-label],[title]')]
    .map((el) => `${el.getAttribute('aria-label') || ''} ${el.getAttribute('title') || ''}`).filter((w) => SAYS.test(w));
  return {
    parts: container.querySelectorAll('[data-edit-kit-part]').length,
    marks: container.querySelectorAll('[data-mark]').length,
    words: container.querySelectorAll('.ek-words, .ek-marks, .ek-failed').length,
    named,
  };
}
const NOTHING = { parts: 0, marks: 0, words: 0, named: [] };
const FULL = { ...INERT_KIT, isHidden: () => true, isEdited: () => true, hasPart: () => true, failedEye: () => 'hide',
  editOf: (part, field) => ({ part, field, html: '<b>Maker words</b>', font: 'lora', size: 'body', ink: 'ink' }) };

describe('G-T1: nothing of the kit unless the maker\'s own page turned it on', () => {
  it('with no provider, on a reader\'s and a players\' page, and with a provider not the maker\'s: no trace', () => {
    for (const props of [{}, { publicDossier: true }, { playerView: true }]) {
      const { container, unmount } = draw(null, props);
      openTies(container);
      expect(kitTrace(container)).toEqual(NOTHING);
      expect(container.textContent).toContain('Alda and Bran both want the ford toll.');
      unmount();
    }
    for (const editing of [false, true]) {
      const { container, unmount } = draw({ ...FULL, owner: false, editing });
      openTies(container);
      expect(kitTrace(container)).toEqual(NOTHING);
      expectAbsentWithAnchor(container.textContent, 'Maker words', 'Alda and Bran both want the ford toll.');
      unmount();
    }
  });
  it('its markup equals the tab\'s markup with the kit\'s parts taken away (the tab before the hang)', async () => {
    const one = draw(null); openTies(one.container); const hung = one.container.innerHTML;
    cleanup();
    vi.resetModules();
    vi.doMock('../../src/components/editKit/PartMarks.jsx', () => ({
      default: () => null,
      FieldWords: ({ children = null }) => <>{children}</>,
      useFieldStands: () => () => true,
    }));
    const { RelationshipsTab: Bare } = await import('../../src/components/new/tabs/RelationshipsTab.jsx');
    const two = render(<Bare settlement={town} />); openTies(two.container);
    vi.doUnmock('../../src/components/editKit/PartMarks.jsx');
    expect(hung).toBe(two.container.innerHTML);
  });
  it('NOT VACUOUS: the maker\'s own page draws the kit', () => {
    const t = kitTrace(draw({ ...FULL, owner: true, editing: true }).container);
    expect(t.parts).toBeGreaterThan(0);
    expect(t.marks).toBeGreaterThan(0);
  });
});

describe('G-T2: every tie and conflict carries its eye, a tie with words and a conflict its quill, and nothing else carries a mark', () => {
  it('a census over the tab\'s parts', () => {
    const { container } = draw(kitOf({ editing: true }));
    const parts = [...container.querySelectorAll('[data-edit-kit-part]')].map((el) => el.getAttribute('data-edit-kit-part'));
    expect(parts.sort()).toEqual([...ALL].sort());
    for (const a of ALL) expect(container.querySelector(`[data-edit-kit-part="${a}"] [data-mark="open-eye"]`)).not.toBeNull();
    expect(container.querySelectorAll('[data-mark="open-eye"]').length).toBe(ALL.length);
    for (const a of ALL) expect(container.querySelectorAll(`[data-edit-kit-part="${a}"] [data-mark="quill"]`).length).toBe(QUILLED.includes(a) ? 1 : 0);
    expect(container.querySelectorAll('[data-mark="quill"]').length).toBe(QUILLED.length);
    expect(QUILLED.length).toBe(2 + CONFLICTS.length);
    for (const el of container.querySelectorAll('[data-edit-kit-part]')) expect(el.closest('.lk-entry__lead')).not.toBeNull();
    expect(container.querySelector('[aria-label="Hide Alda Reeve and Bran Smith"]')).not.toBeNull();
    // the conflict named by its own head as the tab prints it (the chair's word of 21:16 UTC, point 5)
    expect(container.querySelector('[aria-label="Hide Moderate tension Council against Guild · Who sets the ford toll"]')).not.toBeNull();
  });
  it('in Edit mode a tie\'s marks stand first in its lead line (a phone floats them at the right of its FIRST line); out of it, last', () => {
    const on = draw(kitOf({ editing: true }));
    const lead = on.container.querySelector(`[data-edit-kit-part="${TIES[0]}"]`).closest('.lk-entry__lead');
    const first = lead.querySelector('.lk-entry__name').firstElementChild;
    expect(first.getAttribute('data-edit-kit-part')).toBe(TIES[0]);
    cleanup();
    const off = draw(kitOf({ isHidden: (a) => a === TIES[0] }));
    const after = off.container.querySelector(`[data-edit-kit-part="${TIES[0]}"]`);
    expect(after.closest('.lk-entry__parts')).not.toBeNull();
    expect(after.nextElementSibling).toBeNull();
  });
  it('the kind: a tie is a card of the veil\'s `relationship` in the town\'s ties; its fields its two stored sentences; a quarrel its own kind', () => {
    expect(PART_KINDS.tie).toEqual({ card: 'relationship', lists: [['relationships']], heading: 'NPC Relationships',
      fields: [['description', null], ['tension', null]] });
    expect(partFields(town, TIES[0]).map((f) => f.field.join('.'))).toEqual(['description', 'tension']);
    expect(partFields(town, TIES[2])).toEqual([]);
    expect(Object.values(PART_KINDS).filter((k) => k.card === 'conflict').map((k) => k.fields.map(([f]) => f))).toEqual([['issue', 'stakes', 'plotHooks']]);
    expect(partAt(town, CONFLICTS[0])?.kind).toBe('quarrel');
  });
});

describe('G-T3: every press through the kit\'s one door, and no other write', () => {
  it('each eye hands its address to toggleHide; nothing else moves', () => {
    const spies = [vi.spyOn(Storage.prototype, 'setItem'), vi.spyOn(Storage.prototype, 'removeItem')];
    const before = Object.fromEntries(Object.entries(useStore.getState()).filter(([, v]) => typeof v !== 'function'));
    const kit = kitOf({ editing: true });
    const { container } = draw(kit);
    const pressed = () => [...container.querySelectorAll('[aria-pressed="true"], [aria-expanded="true"]')].length;
    const was = pressed();
    for (const b of container.querySelectorAll('.ek-mark')) fireEvent.click(b);
    expect(kit.toggleHide.mock.calls.map((c) => c[0]).sort()).toEqual([...ALL].sort());
    expect(kit.openPart.mock.calls.map((c) => c[0]).sort()).toEqual([...QUILLED].sort());
    for (const s of spies) expect(s).not.toHaveBeenCalled();
    const after = useStore.getState();
    for (const [k, v] of Object.entries(before)) expect(after[k]).toBe(v);
    expect(pressed()).toBe(was);
  });
});

describe('G-T4: nothing of how a person looks, talks or fidgets', () => {
  it('no line of the tab prints one, in or out of Edit mode', () => {
    for (const kit of [null, kitOf(), kitOf({ editing: true }), { ...FULL, owner: true, editing: true }]) {
      const { container, unmount } = draw(kit);
      openTies(container);
      for (const w of LOOK_WORDS) expectAbsentWithAnchor(container.textContent, w, 'Alda');
      unmount();
    }
    expect(PART_KINDS.tie.fields.length).toBeGreaterThan(0);
    for (const [k] of PART_KINDS.tie.fields) expectAbsentWithAnchor(['physical', 'personality', 'presentation', 'speech', 'tell'], k, 'tell');
  });
});

describe('G-T5: a part\'s marks never leave with its words', () => {
  it('a tie whose description and tension are all deleted keeps its eye; its words leave', () => {
    const gone = (part, field) => (part === TIES[0] ? { part, field, html: '<p> </p>' } : null);
    const { container } = draw(kitOf({ editing: true, editOf: gone, isEdited: (p) => p === TIES[0] }));
    openTies(container);
    expectAbsentWithAnchor(container.textContent, 'Alda and Bran both want the ford toll.', 'Alda Reeve');
    expectAbsentWithAnchor(container.textContent, 'Bran has started keeping his own count of carts.', 'Alda Reeve');
    // the lines leave whole (Y-10 (e)): the tie's open fold holds no line at all
    // RE-AIMED by the chair's name (2026-12-22, LISTS 2, row 46): the ties stand by kind and name, so the entry is found by its own name,
    // its two people (Alda Reeve stands in two ties)
    const own = [...container.querySelectorAll('.lk-relationships-tie')].find((el) => el.textContent.includes('Alda Reeve') && el.textContent.includes('Bran Smith'));
    expect(own, 'the tie of Alda Reeve and Bran Smith stands on the page').toBeTruthy();
    const fold = own.querySelector('.lk-relationships-fold');
    expect(fold, 'and its fold').not.toBeNull();
    expect(fold.querySelectorAll('p').length).toBe(0);
    expect(container.querySelector('[aria-label="Hide Alda Reeve and Bran Smith"]')).not.toBeNull();
  });
});

/** Every source file under a directory. */
function sources(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return sources(p);
    return /\.(jsx?|mjs|tsx?)$/.test(name) ? [p] : [];
  });
}

describe('G-T7: the words read one way: every place that prints a tie\'s words reads through the kit', () => {
  it('the census of the places that print a tie\'s description or tension: each through the kit; and the tie\'s quill drawn', () => {
    // a printing line is a line of markup that reads a tie's description or tension
    const printing = /^(?=.*<)(?=.*\b(rel|tie)\.(description|tension)\b)/;
    const places = sources(join(ROOT, 'src', 'components'))
      .flatMap((p) => readFileSync(p, 'utf8').split('\n').filter((l) => printing.test(l))
        .map((l) => ({ file: relative(ROOT, p).split('\\').join('/'), kit: /<(FieldWords|TieFieldWords)\b/.test(l) })));
    expect(places.map((p) => p.file).sort()).toEqual(['src/components/new/npcComponents.jsx', 'src/components/new/npcComponents.jsx',
      'src/components/new/tabs/RelationshipsTab.jsx', 'src/components/new/tabs/RelationshipsTab.jsx']);
    expect(places.filter((p) => !p.kit)).toEqual([]);
    const { container } = draw(kitOf({ editing: true }));
    expect(container.querySelectorAll('[data-mark="quill"]').length).toBe(QUILLED.length);
  });

  const rel = town.relationships[0];
  const card = (props = {}) => <NPCRelCard2 rel={rel} settlement={town} {...props} />;
  const opened = (el) => { const r = render(el); fireEvent.click(r.container.querySelector('button[aria-expanded]')); return r; };
  it('the search\'s tie card prints the maker\'s words in its own frame; words all deleted leave the frame out', () => {
    const edits = { description: 'Alda lets Bran win the small tolls.', tension: '<p> </p>' };
    const kit = kitOf({ editOf: (part, field) => (part === TIES[0] && edits[field[0]] ? { part, field, html: edits[field[0]] } : null) });
    const { container } = opened(<EditKitContext.Provider value={kit}>{card()}</EditKitContext.Provider>);
    expect(container.textContent).toContain('Alda lets Bran win the small tolls.');
    expect(container.textContent).not.toContain('Alda and Bran both want the ford toll.'); // anchored: the same text is found to hold the maker's words on the line above
    expect(container.textContent).not.toContain('Bran has started keeping his own count of carts.'); // anchored: the same text is found to hold the maker's words on the line above
    // the tension's frame (its box) leaves with its words: the open body holds the description's paragraph alone
    const body = container.querySelector('button[aria-expanded]').parentElement.nextElementSibling;
    expect(body.children.length).toBe(1);
  });
  it('on a reader\'s page, with no provider and with one not the maker\'s, the card\'s markup equals the card with the kit away', async () => {
    const shown = [opened(card()).container.innerHTML, opened(card({ reader: true, settlement: null })).container.innerHTML,
      opened(<EditKitContext.Provider value={{ ...FULL, owner: false, editing: true }}>{card()}</EditKitContext.Provider>).container.innerHTML];
    cleanup();
    vi.resetModules();
    vi.doMock('../../src/components/editKit/PartMarks.jsx', () => ({
      default: () => null, FieldWords: ({ children = null }) => <>{children}</>, useFieldStands: () => () => true,
    }));
    vi.doMock('../../src/components/new/tabs/personFieldWords.jsx', () => ({
      ConstraintWords: ({ lead, children }) => <>{lead}{children}</>,
      TieFieldWords: ({ frame, children }) => <>{frame(children)}</>,
    }));
    const { NPCRelCard2: Bare } = await import('../../src/components/new/npcComponents.jsx');
    const bare = (props = {}) => opened(<Bare rel={rel} settlement={town} {...props} />).container.innerHTML;
    const expected = [bare(), bare({ reader: true, settlement: null }), bare()];
    vi.doUnmock('../../src/components/editKit/PartMarks.jsx');
    vi.doUnmock('../../src/components/new/tabs/personFieldWords.jsx');
    expect(shown).toEqual(expected);
    expect(shown[0]).toContain('Alda and Bran both want the ford toll.');
  });
});
