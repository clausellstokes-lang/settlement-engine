/** @vitest-environment jsdom */
/**
 * editTabsNpcs.test.jsx: EDIT TABS 1's GUARANTEES ON THE NPCs TAB (security class by guarantee; the start file's G-T1 to G-T5).
 *   G-T1: with the kit inert the tab draws no eye, no quill, no mark, no word, no tooltip and no accessible name of the kit, and
 *     its markup equals the tab's markup with the kit's parts taken away (the tab as it stood before the hang): no shared page
 *     and no "Preview as reader" can show one.
 *   G-T2: in Edit mode every person carries its eye by its veil address, and its quill where it holds words the maker may change
 *     (the constraint, the one field whose words stand in one place: rule (m)); nothing else on the tab carries a mark (a census
 *     over the tab's parts against the kind, not a sample).
 *   G-T3: every press of a mark goes through the kit's one door (`toggleHide` for an eye, `openPart` for a quill); no press
 *     writes the store's town, a hide or an edit by another road, or browser storage.
 *   G-T4: nothing of how a person looks, talks or fidgets: no field of the kind, and no line of the tab, in Edit mode or out.
 *   G-T5: a part's marks never leave with its words: a person whose fields' words are all deleted keeps its eye and quill.
 */
import React from 'react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));

import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import { PART_KINDS, partAt, partFields, cardPartAddress } from '../../src/domain/editKit/partFields.js';
import { galleryMemberKey } from '../../src/domain/display/publicSafe.js';
import { useStore } from '../../src/store/index.js';
import { NPCsTab } from '../../src/components/new/tabs/NPCsTab.jsx';
import { editTabsTown, LOOK_WORDS } from '../fixtures/editTabsTown.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const town = editTabsTown();
const tab = (props = {}) => <NPCsTab npcs={town.npcs} settlement={town} narrativeNote={null} {...props} />;
const ADDRESSES = town.npcs.map((n) => `card:npc:${galleryMemberKey(n)}`);
/** The people with words of their own the maker may change (the constraint): the quill's census. */
const QUILLED = town.npcs.filter((n) => typeof n.activeConstraint === 'string' && n.activeConstraint).map((n) => `card:npc:${galleryMemberKey(n)}`);
const kitOf = (over = {}) => ({ ...INERT_KIT, owner: true, hasPart: (a) => partAt(town, a) !== null, toggleHide: vi.fn(),
  openPart: vi.fn(), ...over });
const draw = (kit, props) => render(kit ? <EditKitContext.Provider value={kit}>{tab(props)}</EditKitContext.Provider> : tab(props));

const SAYS = /hidden from readers|edited|readers see|hide |show |edit |could not/i;
/** Everything of the kit a page could show or say. */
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
/** A kit that would show everything, were it on. */
const FULL = { ...INERT_KIT, isHidden: () => true, isEdited: () => true, hasPart: () => true, failedEye: () => 'hide',
  editOf: (part, field) => ({ part, field, html: '<b>Maker words</b>', font: 'lora', size: 'body', ink: 'ink' }) };

describe('G-T1: nothing of the kit unless the maker\'s own page turned it on', () => {
  it('with no provider, and with a provider not the maker\'s, the tab carries no trace of the kit', () => {
    for (const props of [{}, { publicDossier: true }, { playerView: true }]) {
      const { container, unmount } = draw(null, props);
      expect(kitTrace(container)).toEqual(NOTHING);
      expect(container.textContent).toContain('Alda Reeve');
      unmount();
    }
    for (const editing of [false, true]) {
      const { container, unmount } = draw({ ...FULL, owner: false, editing });
      expect(kitTrace(container)).toEqual(NOTHING);
      expectAbsentWithAnchor(container.textContent, 'Maker words', 'Alda Reeve');
      unmount();
    }
  });
  it('its markup equals the tab\'s markup with the kit\'s parts taken away (the tab before the hang)', async () => {
    const hung = draw(null).container.innerHTML;
    cleanup();
    vi.resetModules();
    vi.doMock('../../src/components/editKit/PartMarks.jsx', () => ({
      default: () => null,
      FieldWords: ({ children = null }) => <>{children}</>,
      SecretEye: () => null,
      useFieldStands: () => () => true,
    }));
    const { NPCsTab: Bare } = await import('../../src/components/new/tabs/NPCsTab.jsx');
    const bare = render(<Bare npcs={town.npcs} settlement={town} narrativeNote={null} />).container.innerHTML;
    vi.doUnmock('../../src/components/editKit/PartMarks.jsx');
    expect(hung).toBe(bare);
  });
  it('NOT VACUOUS: the same tab on the maker\'s own page does draw the kit', () => {
    const t = kitTrace(draw({ ...FULL, owner: true, editing: true }).container);
    expect(t.parts).toBeGreaterThan(0);
    expect(t.marks).toBeGreaterThan(0);
  });
});

describe('G-T2: in Edit mode every person carries its eye, its quill where it has a field, and nothing else carries a mark', () => {
  it('a census over the tab\'s parts against the kind', () => {
    const { container } = draw(kitOf({ editing: true }));
    const parts = [...container.querySelectorAll('[data-edit-kit-part]')].map((el) => el.getAttribute('data-edit-kit-part'));
    // the persons' own marks, and each secret's own eye (editTabsNpcsSecretEye.test.jsx)
    expect(parts.filter((a) => a.startsWith('card:')).sort()).toEqual([...ADDRESSES].sort());
    expect(parts.filter((a) => !a.startsWith('card:')).sort()).toEqual(town.npcs.map((n) => `field:npc:${galleryMemberKey(n)}:secret`).sort());
    for (const a of ADDRESSES) {
      const marks = container.querySelector(`[data-edit-kit-part="${a}"]`);
      expect(marks.querySelectorAll('[data-mark="open-eye"]').length).toBe(1);
      expect(marks.querySelectorAll('[data-mark="quill"]').length).toBe(QUILLED.includes(a) ? 1 : 0);
    }
    expect(container.querySelectorAll('[data-edit-kit-part^="card:"] [data-mark="open-eye"]').length).toBe(town.npcs.length);
    expect(container.querySelectorAll('[data-mark="quill"]').length).toBe(QUILLED.length);
    expect(QUILLED.length).toBe(3);
    expect(container.querySelector('[aria-label="Edit Cora Vane"]')).toBeNull();
    expect(container.querySelector('[aria-label="Hide Alda Reeve"]')).not.toBeNull();
    expect(container.querySelector('[aria-label="Edit Alda Reeve"]')).not.toBeNull();
    // each person's marks stand on its lead's line (the fold's head), never in its opened lines
    for (const el of container.querySelectorAll('[data-edit-kit-part^="card:"]')) expect(el.closest('.lk-entry__lead')).not.toBeNull();
  });
  it('the kind: a person is a card of the veil\'s `npc`, found in the town\'s roster alone; its one field the constraint', () => {
    expect(PART_KINDS.person).toEqual({ card: 'npc', lists: [['npcs']], heading: 'NPCs',
      fields: [['activeConstraint', 'Constraint']] });
    expect(cardPartAddress('npc', town.npcs[3])).toBe('card:npc:npc.dunn_hollow');
    expect(partFields(town, ADDRESSES[0]).map((f) => f.field.join('.'))).toEqual(['activeConstraint']);
    expect(partFields(town, ADDRESSES[2])).toEqual([]);
  });
  it('RULE (m): no quill on the name or the title, which stand in other places on the page; none on what the town editor picks', () => {
    const keys = PART_KINDS.person.fields.map(([k]) => k);
    for (const k of ['name', 'title', 'role', 'personality', 'goal', 'goals', 'secret', 'structuralPosition', 'whereabouts']) expectAbsentWithAnchor(keys, k, 'activeConstraint');
    const everything = (part, field) => ({ part, field, html: 'Maker words' });
    const { container } = draw(kitOf({ editOf: everything }));
    expect([...container.querySelectorAll('.lk-entry__name')].map((n) => n.textContent)).toEqual(['Alda Reeve', 'Bran Smith', 'Cora Vane', 'Dunn Hollow']);
    expect([...container.querySelectorAll('.lk-people-title')].map((n) => n.textContent)).toEqual(['Reeve of the Ford', 'Master Smith', 'Ferryman']);
    expect(container.textContent).toContain('Alda Reeve keeps a second ledger.');
    expect(container.querySelectorAll('.ek-words').length).toBe(QUILLED.length);
  });
  it('a person the town\'s roster does not hold once takes no quill; its eye stands', () => {
    const twice = { ...town, npcs: [...town.npcs, { ...town.npcs[0] }] };
    expect(partAt(twice, ADDRESSES[0])).toBeNull();
    const { container } = render(<EditKitContext.Provider value={kitOf({ editing: true, hasPart: (a) => partAt(twice, a) !== null })}>
      <NPCsTab npcs={[town.npcs[0]]} settlement={twice} narrativeNote={null} /></EditKitContext.Provider>);
    expect(container.querySelector('[aria-label="Hide Alda Reeve"]')).not.toBeNull();
    expect(container.querySelector('[aria-label="Edit Alda Reeve"]')).toBeNull();
  });
});

describe('G-T3: every press through the kit\'s one door, and no other write', () => {
  it('a census of the tab\'s writes: each eye hands its address to toggleHide, each quill to openPart; nothing else moves', () => {
    const spies = [vi.spyOn(Storage.prototype, 'setItem'), vi.spyOn(Storage.prototype, 'removeItem')];
    const before = useStore.getState();
    const keys = Object.fromEntries(Object.entries(before).filter(([, v]) => typeof v !== 'function'));
    const kit = kitOf({ editing: true });
    const { container } = draw(kit);
    const folds = [...container.querySelectorAll('details')];
    for (const b of container.querySelectorAll('.ek-mark')) fireEvent.click(b);
    expect(kit.toggleHide.mock.calls.map((c) => c[0]).sort()).toEqual([...ADDRESSES].sort());
    expect(kit.openPart.mock.calls.map((c) => c[0]).sort()).toEqual([...QUILLED].sort());
    for (const s of spies) expect(s).not.toHaveBeenCalled();
    const after = useStore.getState();
    for (const [k, v] of Object.entries(keys)) expect(after[k]).toBe(v);
    // a press on a mark never opens or shuts the person's fold
    expect(folds.every((d) => !d.open)).toBe(true);
  });
});

describe('G-T4: nothing of how a person looks, talks or fidgets', () => {
  it('no field of the kind is of the look, the voice or the tell', () => {
    const keys = PART_KINDS.person.fields.map(([k]) => k);
    for (const k of ['physical', 'personality', 'presentation', 'speech', 'tell', 'build', 'clothes', 'feature', 'impression', 'appearance']) {
      expectAbsentWithAnchor(keys, k, 'activeConstraint');
    }
    for (const n of town.npcs) for (const f of partFields(town, `card:npc:${galleryMemberKey(n)}`)) {
      expect(f.words).toMatch(/\S/);
      for (const w of LOOK_WORDS) expect(f.words).not.toContain(w); // anchored: the same words are found non-empty on the line above
    }
  });
  it('no line of the tab prints one, out of Edit mode, in it, and on a reader\'s page', () => {
    for (const kit of [null, kitOf(), kitOf({ editing: true }), { ...FULL, owner: true, editing: true }]) {
      const { container, unmount } = draw(kit);
      for (const w of LOOK_WORDS) expectAbsentWithAnchor(container.textContent, w, 'Alda Reeve');
      unmount();
    }
  });
});

describe('G-T5: a part\'s marks never leave with its words', () => {
  it('a person whose constraint is all deleted keeps its eye and quill; the words and their lead leave', () => {
    const gone = (part, field) => (part === ADDRESSES[0] ? { part, field, html: '<p> </p>' } : null);
    const { container } = draw(kitOf({ editing: true, editOf: gone, isEdited: (p) => p === ADDRESSES[0] }));
    expectAbsentWithAnchor(container.textContent, 'Alda Reeve cannot leave the market for long.', 'Alda Reeve');
    expect(container.querySelector('[aria-label="Hide Alda Reeve"]')).not.toBeNull();
    expect(container.querySelector('[aria-label="Edit Alda Reeve. Edited by you."]')).not.toBeNull();
    // the other people's constraint lines keep their lead; Alda's alone left with its words (Cora has none)
    expect([...container.querySelectorAll('.lk-entry__label')].filter((l) => l.textContent.startsWith('Constraint')).length).toBe(2);
  });
  it('out of Edit mode the maker\'s words stand in place, cleaned, and the gold quill follows them', () => {
    const edits = [{ part: ADDRESSES[1], field: ['activeConstraint'], html: 'Bran owes the <b>Ford</b><script>x</script>' }];
    const { container } = draw(kitOf({ isEdited: (p) => edits.some((e) => e.part === p),
      editOf: (part, field) => edits.find((e) => e.part === part && e.field.join('.') === field.join('.')) || null }));
    expect(container.textContent).toContain('Bran owes the Ford');
    expect(container.textContent).not.toContain('Bran Smith cannot leave the market for long.'); // anchored: the same text is found to hold the maker's words on the line above
    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelectorAll('[aria-label="Edited by you"]').length).toBe(1);
  });
});
