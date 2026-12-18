/** @vitest-environment jsdom */
/**
 * editTabsRelationships.test.jsx: EDIT TABS 1's GUARANTEES ON THE RELATIONSHIPS TAB (security class by guarantee; the start file's
 * G-T1 to G-T5, the chair's rule (m) and G-T7).
 *   G-T1: with the kit inert the tab carries no trace of the kit, and its markup equals the tab with the kit's parts taken away.
 *   G-T2: in Edit mode every tie and every conflict carries its eye by its veil address, on its lead line; nothing else carries a
 *     mark; no quill anywhere while a tie's quill waits (G-T7 below); a conflict never takes one.
 *   G-T3: every press of a mark goes through the kit's one door; nothing else is written; no fold or filter moves.
 *   G-T4: nothing of how a person looks, talks or fidgets is printed, in or out of Edit mode.
 *   G-T5: a tie whose words are all deleted keeps its marks.
 *   G-T7: a tie's description and line of tension are printed in more than one place; while any such place prints them outside
 *     the kit, no tie draws a quill.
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
import { editTabsTown, LOOK_WORDS } from '../fixtures/editTabsTown.js';

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const town = editTabsTown();
const TIES = town.relationships.map((t) => `card:relationship:${CARD_KINDS.relationship.idOf(t)}`);
const CONFLICTS = town.conflicts.map((c) => `card:conflict:${CARD_KINDS.conflict.idOf(c)}`);
const ALL = [...TIES, ...CONFLICTS];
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
      expect(container.textContent).not.toContain('Maker words');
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

describe('G-T2: every tie and conflict carries its eye, and nothing else carries a mark', () => {
  it('a census over the tab\'s parts', () => {
    const { container } = draw(kitOf({ editing: true }));
    const parts = [...container.querySelectorAll('[data-edit-kit-part]')].map((el) => el.getAttribute('data-edit-kit-part'));
    expect(parts.sort()).toEqual([...ALL].sort());
    for (const a of ALL) expect(container.querySelector(`[data-edit-kit-part="${a}"] [data-mark="open-eye"]`)).not.toBeNull();
    expect(container.querySelectorAll('[data-mark="open-eye"]').length).toBe(ALL.length);
    expect(container.querySelectorAll('[data-mark="quill"]').length).toBe(0);
    for (const el of container.querySelectorAll('[data-edit-kit-part]')) expect(el.closest('.lk-entry__lead')).not.toBeNull();
    expect(container.querySelector('[aria-label="Hide Alda Reeve and Bran Smith"]')).not.toBeNull();
    expect(container.querySelector('[aria-label="Hide Council vs Guild"]')).not.toBeNull();
  });
  it('the kind: a tie is a card of the veil\'s `relationship` in the town\'s ties; its fields its two stored sentences; no conflict kind', () => {
    expect(PART_KINDS.tie).toEqual({ card: 'relationship', lists: [['relationships']], heading: 'NPC Relationships',
      fields: [['description', null], ['tension', null]] });
    expect(partFields(town, TIES[0]).map((f) => f.field.join('.'))).toEqual(['description', 'tension']);
    expect(partFields(town, TIES[2])).toEqual([]);
    expect(Object.values(PART_KINDS).some((k) => k.card === 'conflict')).toBe(false);
    expect(partAt(town, CONFLICTS[0])).toBeNull();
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
    expect(kit.openPart).not.toHaveBeenCalled();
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
      for (const w of LOOK_WORDS) expect(container.textContent).not.toContain(w);
      unmount();
    }
    for (const [k] of PART_KINDS.tie.fields) expect(['physical', 'personality', 'presentation', 'speech', 'tell']).not.toContain(k);
  });
});

describe('G-T5: a part\'s marks never leave with its words', () => {
  it('a tie whose description and tension are all deleted keeps its eye; its words leave', () => {
    const gone = (part, field) => (part === TIES[0] ? { part, field, html: '<p> </p>' } : null);
    const { container } = draw(kitOf({ editing: true, editOf: gone, isEdited: (p) => p === TIES[0] }));
    openTies(container);
    expect(container.textContent).not.toContain('Alda and Bran both want the ford toll.');
    expect(container.textContent).not.toContain('Bran has started keeping his own count of carts.');
    // the lines leave whole (Y-10 (e)): the tie's open fold holds no line at all
    expect(container.querySelector('.lk-relationships-fold').querySelectorAll('p').length).toBe(0);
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

describe('G-T7: the words read one way: a tie\'s quill waits while a place prints its words outside the kit', () => {
  it('the census of the places that print a tie\'s description or tension, and the quill held while one is outside the kit', () => {
    // a printing line is a line of markup that reads a tie's description or tension
    const printing = /^(?=.*<)(?=.*\b(rel|tie)\.(description|tension)\b)/;
    const places = sources(join(ROOT, 'src', 'components'))
      .flatMap((p) => readFileSync(p, 'utf8').split('\n').filter((l) => printing.test(l))
        .map((l) => ({ file: relative(ROOT, p).split('\\').join('/'), kit: /<FieldWords\b/.test(l) })));
    expect([...new Set(places.map((p) => p.file))].sort()).toEqual(['src/components/new/npcComponents.jsx', 'src/components/new/tabs/RelationshipsTab.jsx']);
    const outside = places.filter((p) => !p.kit);
    expect(outside.map((p) => p.file)).toEqual(['src/components/new/npcComponents.jsx', 'src/components/new/npcComponents.jsx']);
    // while a place prints them outside the kit, no tie draws a quill
    const { container } = draw(kitOf({ editing: true }));
    expect(container.querySelectorAll('[data-mark="quill"]').length).toBe(0);
  });
});
