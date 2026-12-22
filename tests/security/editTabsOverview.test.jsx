/** @vitest-environment jsdom */
/**
 * editTabsOverview.test.jsx: EDIT TABS 1's GUARANTEES ON THE OVERVIEW TAB (security class by guarantee; the start file's G-T1 to
 * G-T5, rule (m) and G-T7).
 *   G-T1: with the kit inert the tab carries no trace of the kit, and its markup equals the tab with the kit's parts taken away.
 *   G-T2: in Edit mode each tension with an address of its own carries its eye and its quill, each conflict its eye, the arrival
 *     scene and the origin their quill in their section's head; a bare-sentence tension nothing; nothing else carries a mark.
 *   G-T3: every press goes through the kit's one door; nothing else is written; no fold moves.
 *   G-T4: nothing of how a person looks, talks or fidgets is printed.
 *   G-T5: a part whose words are all deleted keeps its marks; its lines leave whole.
 *   G-T7: a tension's sentence is printed on the History tab and here, both through the kit: one edit reads one way on both.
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
import { OverviewTab } from '../../src/components/new/tabs/OverviewTab.jsx';
import { HistoryTab } from '../../src/components/new/tabs/HistoryTab.jsx';
import { editTabsTown, LOOK_WORDS } from '../fixtures/editTabsTown.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const town = editTabsTown();
const TENSION = `card:tension:${CARD_KINDS.tension.idOf(town.history.currentTensions[0])}`;
const CONFLICT = `card:conflict:${CARD_KINDS.conflict.idOf(town.conflicts[0])}`;
const ARRIVAL = 'part:overview.arrival';
const ORIGIN = 'part:overview.origin';
const kitOf = (over = {}) => ({ ...INERT_KIT, owner: true, hasPart: (a) => partAt(town, a) !== null, toggleHide: vi.fn(),
  openPart: vi.fn(), ...over });
const tab = (T, props = {}) => <T settlement={town} narrativeNote={null} {...props} />;
const draw = (kit, props = {}) => render(kit ? <EditKitContext.Provider value={kit}>{tab(OverviewTab, props)}</EditKitContext.Provider> : tab(OverviewTab, props));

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
const editsOf = (list) => ({ isEdited: (p) => list.some((e) => e.part === p),
  editOf: (part, field) => list.find((e) => e.part === part && e.field.join('.') === field.join('.')) || null });

describe('G-T1: nothing of the kit unless the maker\'s own page turned it on', () => {
  it('with no provider, on a reader\'s and a players\' page, and with a provider not the maker\'s: no trace', () => {
    for (const props of [{}, { publicDossier: true }, { playerView: true }]) {
      const { container, unmount } = draw(null, props);
      expect(kitTrace(container)).toEqual(NOTHING);
      expect(container.textContent).toContain('The ford road drops between two tollhouses');
      unmount();
    }
    for (const editing of [false, true]) {
      const { container, unmount } = draw({ ...FULL, owner: false, editing });
      expect(kitTrace(container)).toEqual(NOTHING);
      expectAbsentWithAnchor(container.textContent, 'Maker words', 'The ford road drops between two tollhouses');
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
    const { OverviewTab: Bare } = await import('../../src/components/new/tabs/OverviewTab.jsx');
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

describe('G-T2: the census of the tab\'s parts', () => {
  it('each part its marks, and nothing else (QUILLS 1: a quarrel\'s quill, a single text\'s eye)', () => {
    const { container } = draw(kitOf({ editing: true }));
    const marksOf = (a) => [...container.querySelectorAll(`[data-edit-kit-part="${a}"] [data-mark]`)].map((m) => m.getAttribute('data-mark'));
    const parts = [...container.querySelectorAll('[data-edit-kit-part]')].map((el) => el.getAttribute('data-edit-kit-part'));
    expect(parts.sort()).toEqual([ARRIVAL, CONFLICT, ORIGIN, TENSION].sort());
    expect(marksOf(TENSION)).toEqual(['open-eye', 'quill']);
    for (const a of [CONFLICT, ARRIVAL, ORIGIN]) expect(marksOf(a), a).toEqual(['open-eye', 'quill']);
    // the single parts' marks in their section's head; a card's first in its line
    expect(container.querySelector(`[data-edit-kit-part="${ARRIVAL}"]`).closest('#overview-place')).not.toBeNull();
    expect(container.querySelector(`[data-edit-kit-part="${ORIGIN}"]`).closest('#overview-origin')).not.toBeNull();
    for (const a of [TENSION, CONFLICT]) {
      const el = container.querySelector(`[data-edit-kit-part="${a}"]`);
      expect(el.closest('.lk-entry__name').firstElementChild).toBe(el);
    }
    expect(container.querySelector('[aria-label="Edit the arrival scene"]')).not.toBeNull();
    expect(container.querySelector('[aria-label="Hide Council against Guild"]')).not.toBeNull();
    // the bare-sentence tension stands, with no mark
    expect(container.textContent).toContain('An old grudge between the drover families.');
  });
  it('the kinds: two single parts on the record; their fields the stored words', () => {
    expect(PART_KINDS.arrival).toEqual({ address: ARRIVAL, home: [], heading: 'Arrival scene', fields: [['arrivalScene', null]] });
    expect(PART_KINDS.origin).toEqual({ address: ORIGIN, home: [], heading: 'Settlement Origin', fields: [['settlementReason', null]] });
    expect(partFields(town, ARRIVAL).map((f) => f.field.join('.'))).toEqual(['arrivalScene']);
    expect(partFields(town, ORIGIN).map((f) => f.field.join('.'))).toEqual(['settlementReason.0', 'settlementReason.1']);
    expect(Object.values(PART_KINDS).filter((k) => k.card === 'conflict').map((k) => k.fields.map(([f]) => f))).toEqual([['issue', 'stakes', 'plotHooks']]);
  });
});

describe('G-T3: every press through the kit\'s one door, and no other write', () => {
  it('each eye to toggleHide, each quill to openPart; nothing else moves', () => {
    const spies = [vi.spyOn(Storage.prototype, 'setItem'), vi.spyOn(Storage.prototype, 'removeItem')];
    const before = Object.fromEntries(Object.entries(useStore.getState()).filter(([, v]) => typeof v !== 'function'));
    const kit = kitOf({ editing: true });
    const { container } = draw(kit);
    const folds = [...container.querySelectorAll('details')].map((d) => d.open);
    for (const b of container.querySelectorAll('.ek-mark')) fireEvent.click(b);
    expect(kit.toggleHide.mock.calls.map((c) => c[0]).sort()).toEqual([CONFLICT, TENSION, 'block:overview.arrival', 'block:overview.origin'].sort());
    expect(kit.openPart.mock.calls.map((c) => c[0]).sort()).toEqual([ARRIVAL, CONFLICT, ORIGIN, TENSION].sort());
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
      for (const w of LOOK_WORDS) expectAbsentWithAnchor(container.textContent, w, town.name);
      unmount();
    }
  });
});

describe('G-T5: a part\'s marks never leave with its words', () => {
  it('the arrival scene, an origin line and the tension all deleted: the marks stand, the lines leave whole', () => {
    const gone = [{ part: ARRIVAL, field: ['arrivalScene'], html: '<p> </p>' }, { part: ORIGIN, field: ['settlementReason', 0], html: '' },
      { part: TENSION, field: ['description'], html: '<p> </p>' }];
    const { container } = draw(kitOf({ editing: true, ...editsOf(gone) }));
    expect(container.querySelector('[data-testid="overview-place-arrival"]')).toBeNull();
    expect(container.textContent).not.toContain('A ford on the salt road.'); // anchored: the same text is found to hold the kept origin line on the line below
    expect(container.textContent).toContain('The drovers stopped here and stayed.');
    // RE-AIMED (merge 16, the chair's word of 10:20 UTC): C7 (bc20ce6939a9) removed the fold; it read closest('details')
    expect(container.querySelector('#overview-origin').closest('.lk-secfold').querySelectorAll('blockquote p').length).toBe(1);
    expect(container.textContent).not.toContain('The ferrymen and the toll-keeper both claim the ford.'); // anchored: the same text is found to hold the kept origin line above
    for (const a of [ARRIVAL, ORIGIN, TENSION]) expect(container.querySelector(`[data-edit-kit-part="${a}"] [data-mark="quill"]`)).not.toBeNull();
  });
});

describe('G-T7: a tension\'s sentence reads one way on the History tab and here', () => {
  it('one edit of the tension\'s description is drawn on both tabs, cleaned', () => {
    const kit = kitOf(editsOf([{ part: TENSION, field: ['description'], html: 'The toll-keeper has <b>won</b>.<script>x</script>' }]));
    for (const T of [OverviewTab, HistoryTab]) {
      const { container, unmount } = render(<EditKitContext.Provider value={kit}>{tab(T)}</EditKitContext.Provider>);
      expect(container.textContent).toContain('The toll-keeper has won.');
      expect(container.textContent).not.toContain('The ferrymen and the toll-keeper both claim the ford.'); // anchored: the same text is found to hold the maker's words on the line above
      expect(container.querySelector('script')).toBeNull();
      unmount();
    }
  });
});

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
/** Every source file under a directory. */
function sources(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return sources(p);
    return /\.(jsx?|mjs|tsx?)$/.test(name) ? [p] : [];
  });
}
/**
 * THE CENSUS'S CLASSES (G-T7): each file under src/components that reads the arrival scene, the origin or a tension's printed sentence.
 * `kit`: prints them through the kit's FieldWords. The rest print nothing a page the maker stands on in Edit mode shows, or are named.
 */
const PLACES = Object.freeze({
  'src/components/new/tabs/OverviewTab.jsx': 'kit',
  // the History tab prints a tension's sentence through its read (historyView.js), inside the kit's FieldWords (checked below)
  'src/components/new/tabs/historyView.js': 'the History tab\'s read; prints nothing of its own',
  'src/components/dossier/proseFieldLabels.js': 'the fields\' labels alone',
  'src/components/dossier/WorkbenchProseEditor.jsx': 'the paid workbench\'s editor of the record itself (it writes the record; named)',
  'src/components/settlement/VersionDiffView.jsx': 'the versions\' comparison of saved records (the maker\'s words are no version)',
  'src/components/new/SummaryTab.jsx': 'the old Summary tab, mounted nowhere',
  'src/components/editKit/printedWords.js': 'the editing page\'s own fields, as the pages print them; drawn in the maker\'s editing page alone',
});
describe('G-T7: the census of the places that print the arrival scene, the origin or a tension\'s sentence', () => {
  it('every such place under src/components is classed; the two tabs print them through the kit', () => {
    const reads = /arrivalScene|settlementReason|tensionDescriptionShown\(/;
    const found = sources(join(ROOT, 'src', 'components')).filter((p) => !p.includes(join('organic', 'samples')))
      .filter((p) => reads.test(readFileSync(p, 'utf8'))).map((p) => relative(ROOT, p).split('\\').join('/'));
    expect(found.sort()).toEqual(Object.keys(PLACES).sort());
    const overview = readFileSync(join(ROOT, 'src/components/new/tabs/OverviewTab.jsx'), 'utf8');
    expect(overview).toMatch(/<FieldWords part=\{ARRIVAL\} field=\{\['arrivalScene'\]\}>/);
    expect(overview).toMatch(/<FieldWords key=\{j\} part=\{ORIGIN\} field=\{\['settlementReason', j\]\}>/);
    expect(overview).toMatch(/<FieldWords part=\{address\} field=\{desc\}><OverviewMentions text=\{tensionDescriptionShown\(r,t\)\} \/><\/FieldWords>/);
    expect(readFileSync(join(ROOT, 'src/components/new/tabs/HistoryTab.jsx'), 'utf8')).toMatch(/<FieldWords part=\{address\} field=\{desc\}><HistoryMentions text=\{v\.text\}\/><\/FieldWords>/);
  });
});
