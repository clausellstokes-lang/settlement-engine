/** @vitest-environment jsdom */
/**
 * editTabsNpcsWordsOneWay.test.jsx: EDIT TABS 1's G-T7 ON THE PERSON (the chair's word of 20:22 UTC on 2026-12-18): THE WORDS READ
 * ONE WAY. A field that carries a quill is printed through the kit in every place a page the maker can stand on in Edit mode prints
 * it. For a person's constraint (`activeConstraint`):
 *   - the census: every place under `src/components/` that prints a person's constraint goes through the kit, or is named here with
 *     why it need not; a new place reds this case until it is classed;
 *   - the dossier search's card (`NPCInlineCard`): on the maker's page the maker's words, words all deleted leave the lead out too;
 *     on a reader's page and with the kit away its markup is unchanged.
 */
import React from 'react';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));

import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import { partAt } from '../../src/domain/editKit/partFields.js';
import { galleryMemberKey } from '../../src/domain/display/publicSafe.js';
import { NPCInlineCard } from '../../src/components/new/npcComponents.jsx';
import { editTabsTown } from '../fixtures/editTabsTown.js';

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const town = editTabsTown();
const bran = town.npcs[1];
const BRAN = `card:npc:${galleryMemberKey(bran)}`;
const kitOf = (over = {}) => ({ ...INERT_KIT, owner: true, hasPart: (a) => partAt(town, a) !== null, ...over });
const card = (props = {}) => <NPCInlineCard npc={bran} settlement={town} pinnedIds={new Set()} {...props} />;
/** Draw and open the card (its opened lines carry the constraint). */
const opened = (el) => { const r = render(el); fireEvent.click(r.container.querySelector('button[aria-expanded]')); return r; };

/** Every source file under a directory (the sample towns' data files are data, never a printing place). */
function sources(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return sources(p);
    return /\.(jsx?|mjs|tsx?)$/.test(name) ? [p] : [];
  });
}

/**
 * THE CENSUS'S CLASSES: each file under src/components that reads a person's constraint, and how its printing goes. `kit`: every
 * line that prints the words is inside the kit's `FieldWords` (or this lane's `ConstraintWords`, which is the kit's `FieldWords`).
 */
const PLACES = Object.freeze({
  'src/components/new/tabs/NPCsTab.jsx': 'kit',
  'src/components/new/npcComponents.jsx': 'kit',
  // this lane's helper: it prints nothing of its own, and hands the words to the kit's FieldWords
  'src/components/new/tabs/personFieldWords.jsx': 'helper',
  // the maker's own editing page (REMOVING 1, (z)): it writes the words in place, its line opening with the older words where any stand
  'src/components/townPages/TownPersonPage.jsx': 'line',
  // "What changes" on the maker's own change pages: whether the line moved, told as the word "Constraint"; it prints none of it (WHAT CHANGES, 2026-12-25)
  'src/components/townPages/followsTold.js': 'helper',
  // it finds those older words and takes them off the row at Save; it prints nothing
  'src/components/townPages/olderWords.js': 'helper',
  // the maker's own Chronicle: it hands what they changed to the entry, and prints nothing of its own
  'src/components/changeLog/changeFacts.js': 'helper',
  // the words Edit mode opens a field with, as the page prints them: a town whose house of worship is no church says no church here (2026-12-25)
  'src/components/editKit/printedWords.js': 'helper',
});

describe('G-T7: the census of the places that print a person\'s constraint', () => {
  it('every such place under src/components is classed, and each prints through the kit', () => {
    const found = sources(join(ROOT, 'src', 'components'))
      .filter((p) => readFileSync(p, 'utf8').includes('activeConstraint'))
      .map((p) => relative(ROOT, p).split('\\').join('/'));
    expect(found.sort()).toEqual(Object.keys(PLACES).sort());
    for (const file of found.filter((f) => PLACES[f] === 'kit')) {
      const lines = readFileSync(join(ROOT, file), 'utf8').split('\n');
      // (SLIPS POWER, 2026-12-25: `onImports` is the person as the page shows them, the constraint read beside the rest of the record)
      // a printing line hands the words to the page, since 2026-12-25 through the town's own word for its house of worship: `text={npc.activeConstraint}` or `{npc.activeConstraint}` as a child
      const printing = lines.filter((l) => /text=\{(?:(?:churchLineShown|constraintShown)\()?(?:npc|onImports)\.activeConstraint\b|>\{npc\.activeConstraint\}</.test(l));
      expect(printing.length).toBeGreaterThan(0);
      for (const l of printing) expect(l).toMatch(/<(FieldWords|ConstraintWords)\b/);
    }
  });
});

describe('G-T7: the dossier search\'s card prints the maker\'s words for the constraint', () => {
  it('on the maker\'s page, in Edit mode and out, the maker\'s words stand in place of the generated', () => {
    for (const editing of [true, false]) {
      const kit = kitOf({ editing, editOf: (part, field) => (part === BRAN && field.join('.') === 'activeConstraint'
        ? { part, field, html: 'Bran owes the ferrymen.' } : null) });
      const { container, unmount } = opened(<EditKitContext.Provider value={kit}>{card()}</EditKitContext.Provider>);
      expect(container.textContent).toContain('Constraint: Bran owes the ferrymen.');
      expect(container.textContent).not.toContain('Bran Smith cannot leave the market for long.'); // anchored: the same text is found to hold the maker's words on the line above
      unmount();
    }
  });
  it('words all deleted leave the line\'s words out, lead and all', () => {
    const kit = kitOf({ editing: true, editOf: (part, field) => (part === BRAN && field.join('.') === 'activeConstraint'
      ? { part, field, html: '<p> </p>' } : null) });
    const { container } = opened(<EditKitContext.Provider value={kit}>{card()}</EditKitContext.Provider>);
    expect(container.textContent).toContain('Master Smith');
    expect(container.textContent).not.toContain('Constraint'); // anchored: the same text is found to hold "Master Smith" above
    expect(container.textContent).not.toContain('Bran Smith cannot leave the market for long.'); // anchored: the same text is found to hold "Master Smith" above
  });
  it('on a reader\'s page, with no provider and with one not the maker\'s, the markup equals the card with the kit away', async () => {
    const shown = [opened(card()).container.innerHTML, opened(card({ reader: true, settlement: null })).container.innerHTML,
      opened(<EditKitContext.Provider value={{ ...kitOf({ editing: true, editOf: () => ({ html: 'x' }) }), owner: false }}>{card()}</EditKitContext.Provider>).container.innerHTML];
    cleanup();
    vi.resetModules();
    vi.doMock('../../src/components/editKit/PartMarks.jsx', () => ({
      default: () => null,
      FieldWords: ({ children = null }) => <>{children}</>,
      useFieldStands: () => () => true,
    }));
    // the card as it stood before the hang: its lead and its generated words, side by side
    vi.doMock('../../src/components/new/tabs/personFieldWords.jsx', () => ({ ConstraintWords: ({ lead, children }) => <>{lead}{children}</> }));
    const { NPCInlineCard: Bare } = await import('../../src/components/new/npcComponents.jsx');
    const bare = (props = {}) => opened(<Bare npc={bran} settlement={town} pinnedIds={new Set()} {...props} />).container.innerHTML;
    const expected = [bare(), bare({ reader: true, settlement: null }), bare()];
    vi.doUnmock('../../src/components/editKit/PartMarks.jsx');
    vi.doUnmock('../../src/components/new/tabs/personFieldWords.jsx');
    expect(shown).toEqual(expected);
    expect(shown[0]).toContain('Bran Smith cannot leave the market for long.');
  });
});
