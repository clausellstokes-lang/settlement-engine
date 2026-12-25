/** @vitest-environment jsdom */
/**
 * editTabsPower.test.jsx: EDIT TABS 1's GUARANTEES ON THE POWER TAB (security class by guarantee; the start file's G-T1 to G-T4).
 *   G-T1: with the kit inert the tab carries no trace of the kit, and its markup equals the tab with the kit's parts taken away.
 *   G-T2: in Edit mode every power of the roster carries its eye by the veil's own address, on its lead line, first in it; no
 *     quill anywhere and no kind of a power (its name stands everywhere, its description holds the catalogue's sentence and the
 *     town's own in one field, its share is worked out); every conflict between two powers carries its eye and its quill on its lead
 *     line (from the Relationships tab, 2026-12-25); nothing else carries a mark.
 *   G-T3: every press goes through the kit's one door; nothing else is written; no fold moves.
 *   G-T4: nothing of how a person looks, talks or fidgets is printed.
 *   (G-T5 and G-T7 hold by having no field: no words of a power can be edited, so none can be deleted or read two ways.)
 */
import React from 'react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));

import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import { PART_KINDS, partAt } from '../../src/domain/editKit/partFields.js';
import { CARD_KINDS } from '../../src/domain/display/galleryVeil.js';
import { useStore } from '../../src/store/index.js';
import { PowerTab } from '../../src/components/new/tabs/PowerTab.jsx';
import { editTabsTown, LOOK_WORDS } from '../fixtures/editTabsTown.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const town = editTabsTown();
const POWERS = town.powerStructure.factions.map((f) => `card:faction:${CARD_KINDS.faction.idOf(f)}`);
/** The powers whose description a quill opens (QUILLS 1, row 9 of the one table). */
const DESCRIBED = town.powerStructure.factions.flatMap((f, i) => (typeof f.desc === 'string' && f.desc.trim() ? [POWERS[i]] : []));
/** The conflicts between the powers, each with its eye and its quill (QUILLS 1). */
const CONFLICTS = town.conflicts.map((c) => `card:conflict:${CARD_KINDS.conflict.idOf(c)}`);
const kitOf = (over = {}) => ({ ...INERT_KIT, owner: true, hasPart: (a) => partAt(town, a) !== null, toggleHide: vi.fn(),
  openPart: vi.fn(), ...over });
const tab = (T, props = {}) => <T powerStructure={town.powerStructure} settlement={town} narrativeNote={null} {...props} />;
const draw = (kit, props = {}) => render(kit ? <EditKitContext.Provider value={kit}>{tab(PowerTab, props)}</EditKitContext.Provider> : tab(PowerTab, props));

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
      expect(kitTrace(container)).toEqual(NOTHING);
      expect(container.textContent).toContain('Guild');
      unmount();
    }
    for (const editing of [false, true]) {
      const { container, unmount } = draw({ ...FULL, owner: false, editing });
      expect(kitTrace(container)).toEqual(NOTHING);
      unmount();
    }
  });
  it('its markup equals the tab\'s markup with the kit\'s parts taken away (the tab before the hang)', async () => {
    const hung = draw(null).container.innerHTML;
    cleanup();
    vi.resetModules();
    vi.doMock('../../src/components/editKit/PartMarks.jsx', () => ({
      default: () => null, FieldWords: ({ children = null }) => <>{children}</>, SecretEye: () => null, useFieldStands: () => () => true,
    }));
    const { PowerTab: Bare } = await import('../../src/components/new/tabs/PowerTab.jsx');
    const bare = render(tab(Bare)).container.innerHTML;
    vi.doUnmock('../../src/components/editKit/PartMarks.jsx');
    expect(hung).toBe(bare);
  });
  it('NOT VACUOUS: the maker\'s own page draws the kit', () => {
    const t = kitTrace(draw({ ...FULL, owner: true, editing: true }).container);
    expect(t.parts).toBeGreaterThan(0);
    expect(t.marks).toBeGreaterThan(0);
  });
});

describe('G-T2: every power carries its eye, first in its lead line, a described one its quill, every conflict both, and nothing else carries a mark', () => {
  it('a census over the tab\'s parts', () => {
    const { container } = draw(kitOf({ editing: true }));
    const parts = [...container.querySelectorAll('[data-edit-kit-part]')].map((el) => el.getAttribute('data-edit-kit-part'));
    expect(parts.sort()).toEqual([...POWERS, ...CONFLICTS].sort());
    expect(container.querySelectorAll('[data-mark="open-eye"]').length).toBe(POWERS.length + CONFLICTS.length);
    expect(DESCRIBED.length).toBeGreaterThan(0);
    expect(CONFLICTS.length).toBeGreaterThan(0);
    expect([...container.querySelectorAll('[data-mark="quill"]')].map((el) => el.closest('[data-edit-kit-part]').getAttribute('data-edit-kit-part')).sort()).toEqual([...DESCRIBED, ...CONFLICTS].sort());
    for (const a of POWERS) {
      const el = container.querySelector(`[data-edit-kit-part="${a}"]`);
      expect(el.closest('.lk-entry__lead')).not.toBeNull();
      expect(el.closest('.lk-entry__name').firstElementChild).toBe(el);
    }
    expect(container.querySelector('[aria-label="Hide Guild"]')).not.toBeNull();
    for (const a of CONFLICTS) expect(container.querySelector(`[data-edit-kit-part="${a}"]`).closest('.lk-entry__lead')).not.toBeNull();
    // the conflict named by its own head as the page prints it (the chair's word of 21:16 UTC, point 5)
    expect(container.querySelector('[aria-label="Hide Moderate tension Council against Guild · Who sets the ford toll"]')).not.toBeNull();
  });
  it('out of Edit mode a hidden power\'s closed lid follows its line', () => {
    const { container } = draw(kitOf({ isHidden: (a) => a === POWERS[1] }));
    const el = container.querySelector(`[data-edit-kit-part="${POWERS[1]}"]`);
    expect(el.closest('.lk-entry__parts')).not.toBeNull();
    expect(container.querySelectorAll('[aria-label="Hidden from readers"]').length).toBe(1);
  });
  it('a power\'s kind: its description can be edited and nothing else of it', () => {
    expect(Object.values(PART_KINDS).filter((k) => k.card === 'faction').map((k) => k.fields)).toEqual([[['desc', null]]]);
    expect(partAt(town, POWERS[0])?.kind).toBe('power');
    expect(Object.values(PART_KINDS).filter((k) => k.card === 'conflict').map((k) => k.fields.map(([f]) => f))).toEqual([['issue', 'stakes', 'plotHooks']]);
    expect(partAt(town, CONFLICTS[0])?.kind).toBe('quarrel');
  });
});

describe('G-T3: every press through the kit\'s one door, and no other write', () => {
  it('each eye hands its address to toggleHide, each quill its own to openPart; nothing else moves', () => {
    const spies = [vi.spyOn(Storage.prototype, 'setItem'), vi.spyOn(Storage.prototype, 'removeItem')];
    const before = Object.fromEntries(Object.entries(useStore.getState()).filter(([, v]) => typeof v !== 'function'));
    const kit = kitOf({ editing: true });
    const { container } = draw(kit);
    const folds = [...container.querySelectorAll('details')].map((d) => d.open);
    for (const b of container.querySelectorAll('.ek-mark')) fireEvent.click(b);
    expect(kit.toggleHide.mock.calls.map((c) => c[0]).sort()).toEqual([...POWERS, ...CONFLICTS].sort());
    expect(kit.openPart.mock.calls.map((c) => c[0]).sort()).toEqual([...DESCRIBED, ...CONFLICTS].sort());
    for (const s of spies) expect(s).not.toHaveBeenCalled();
    const after = useStore.getState();
    for (const [k, v] of Object.entries(before)) expect(after[k]).toBe(v);
    expect([...container.querySelectorAll('details')].map((d) => d.open)).toEqual(folds);
  });
});

describe('G-T4: nothing of how a person looks, talks or fidgets', () => {
  it('no line of the tab prints one, in or out of Edit mode', () => {
    for (const kit of [null, kitOf(), kitOf({ editing: true }), { ...FULL, owner: true, editing: true }]) {
      const { container, unmount } = draw(kit);
      for (const w of LOOK_WORDS) expectAbsentWithAnchor(container.textContent, w, town.powerStructure.factions[0].faction);
      unmount();
    }
  });
});
