/** @vitest-environment jsdom */
/**
 * editTabsInstitutions.test.jsx: EDIT TABS 2's GUARANTEES ON THE INSTITUTIONS TAB (security class by guarantee; G-T1 to G-T4).
 *   G-T1: with the kit inert the tab carries no trace of the kit, and its markup equals the tab with the kit's parts taken away.
 *   G-T2: in Edit mode every house of the roll (the fabric's included: each is a house of the town's own roster) carries its eye
 *     by the veil's own address, on its lead line, first in it; no quill anywhere and no kind of an institution (what is in an
 *     institution is never edited, Z-5 point 7); nothing else carries a mark.
 *   G-T3: every press goes through the kit's one door; nothing else is written; no fold moves.
 *   G-T4: nothing of how a person looks, talks or fidgets is printed.
 *   (G-T5 and G-T7 hold by having no field.)
 */
import React from 'react';
import { describe, it, expect, beforeAll, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));
window.matchMedia = window.matchMedia || vi.fn((query) => ({ media: query, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));

import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import { PART_KINDS, partAt, cardPartAddress } from '../../src/domain/editKit/partFields.js';
import { useStore } from '../../src/store/index.js';
import { loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { InstitutionsTab } from '../../src/components/new/tabs/InstitutionsTab.jsx';
import { housesAndFabricOf } from '../../src/components/new/tabs/institutionsView.js';
import { forgedTown } from '../helpers/editTabsNoMarks.jsx';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

let town; let HOUSES; let FIRST;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  town = await forgedTown('city', 'edit-tabs-ledgers-city-1');
  const { houses, fabric } = housesAndFabricOf(town, 'owner');
  HOUSES = [...houses, ...fabric].map((e) => cardPartAddress('institution', e.inst));
  FIRST = houses[0];
}, 180_000);
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const kitOf = (over = {}) => ({ ...INERT_KIT, owner: true, hasPart: (a) => partAt(town, a) !== null, toggleHide: vi.fn(),
  openPart: vi.fn(), ...over });
const tab = (T, props = {}) => <T settlement={town} {...props} />;
const draw = (kit, props = {}) => render(kit ? <EditKitContext.Provider value={kit}>{tab(InstitutionsTab, props)}</EditKitContext.Provider> : tab(InstitutionsTab, props));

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
      expect(container.textContent).toContain(FIRST.label);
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
    const { InstitutionsTab: Bare } = await import('../../src/components/new/tabs/InstitutionsTab.jsx');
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

describe('G-T2: every house carries its eye, first in its lead line, and nothing else carries a mark', () => {
  it('a census over the tab\'s parts', () => {
    expect(HOUSES.length).toBeGreaterThan(5);
    expect(HOUSES.every(Boolean)).toBe(true);
    const { container } = draw(kitOf({ editing: true }));
    const parts = [...container.querySelectorAll('[data-edit-kit-part]')].map((el) => el.getAttribute('data-edit-kit-part'));
    expect(parts.sort()).toEqual([...HOUSES].sort());
    expect(container.querySelectorAll('[data-mark="open-eye"]').length).toBe(HOUSES.length);
    expect(container.querySelectorAll('[data-mark="quill"]').length).toBe(0);
    for (const el of container.querySelectorAll('[data-edit-kit-part]')) {
      expect(el.closest('.lk-entry__lead')).not.toBeNull();
      expect(el.closest('.lk-entry__name').firstElementChild).toBe(el);
    }
    expect(container.querySelector(`[aria-label="Hide ${FIRST.label}"]`)).not.toBeNull();
  });
  it('out of Edit mode a hidden house\'s closed lid follows its name, last in the name', () => {
    const a = HOUSES[0];
    const { container } = draw(kitOf({ isHidden: (x) => x === a }));
    const els = container.querySelectorAll(`[data-edit-kit-part="${a}"]`);
    expect(els.length).toBeGreaterThan(0);
    for (const el of els) expect(el.closest('.lk-entry__name').lastElementChild).toBe(el);
    expect(container.querySelectorAll('[aria-label="Hidden from readers"]').length).toBe(HOUSES.filter((x) => x === a).length);
  });
  it('no kind of an institution: no field of a house can be edited', () => {
    expect(Object.values(PART_KINDS).some((k) => k.card === 'institution')).toBe(false);
    expect(partAt(town, HOUSES[0])).toBeNull();
  });
});

describe('G-T3: every press through the kit\'s one door, and no other write', () => {
  it('each eye hands its address to toggleHide; nothing else moves', () => {
    const spies = [vi.spyOn(Storage.prototype, 'setItem'), vi.spyOn(Storage.prototype, 'removeItem')];
    const before = Object.fromEntries(Object.entries(useStore.getState()).filter(([, v]) => typeof v !== 'function'));
    const kit = kitOf({ editing: true });
    const { container } = draw(kit);
    const folds = [...container.querySelectorAll('details')].map((d) => d.open);
    for (const b of container.querySelectorAll('.ek-mark')) fireEvent.click(b);
    expect(kit.toggleHide.mock.calls.map((c) => c[0]).sort()).toEqual([...HOUSES].sort());
    expect(kit.openPart).not.toHaveBeenCalled();
    for (const s of spies) expect(s).not.toHaveBeenCalled();
    const after = useStore.getState();
    for (const [k, v] of Object.entries(before)) expect(after[k]).toBe(v);
    expect([...container.querySelectorAll('details')].map((d) => d.open)).toEqual(folds);
  });
});

describe('G-T4: nothing of how a person looks, talks or fidgets', () => {
  it('no line of the tab prints a person\'s look, voice or tell, in or out of Edit mode', () => {
    const words = (town.npcs || []).flatMap((n) => [...Object.values(n?.physical || {}), n?.personality?.tell, n?.personality?.speech,
      ...Object.values(n?.presentation || {})]).filter((w) => typeof w === 'string' && w.trim().length >= 12);
    expect(words.length).toBeGreaterThan(0);
    for (const kit of [null, kitOf(), kitOf({ editing: true }), { ...FULL, owner: true, editing: true }]) {
      const { container, unmount } = draw(kit);
      for (const w of words) expectAbsentWithAnchor(container.textContent, w, town.institutions[0].name);
      unmount();
    }
  });
});
