/** @vitest-environment jsdom */
/**
 * tieFaceServed.test.jsx: THE FACE OF A TIE (rows 647, 649, 654, 660, 711): its words are changed where they are printed and the
 * record keeps its own, so a tie the maker hid stays hidden and one left shown stays shown, on the served page and in the print;
 * and THE RUMOURS (rows 690, 691, 694): what is so stands on the maker's page alone.
 */
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { isHideableTie } from '../../src/domain/display/galleryVeil.js';
import { playersRecordAtRest } from '../../src/domain/display/playersRecordAtRest.js';
import { PUBLIC_PROSE_LAW, PUBLIC_PROSE_VERSION } from '../../src/domain/display/publicProse.js';
import { tieKindShown } from '../../src/domain/relationships/cardTies.js';
import { townRumorWordsOf } from '../../src/domain/rumors/rumorWords.js';
import { RelationshipsTab } from '../../src/components/new/tabs/RelationshipsTab.jsx';
import RumorsTab from '../../src/components/new/tabs/RumorsTab.jsx';
import { Relationships } from '../../src/pdf/sections/Relationships.jsx';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';

afterEach(cleanup);
let town; let shown; let hidden; let served;
const pair = (tie, text) => text.includes(tie.npc1Name) && text.includes(tie.npc2Name) && text.includes(tie.description);
beforeAll(() => {
  town = JSON.parse(JSON.stringify(generateSettlementPipeline({ settType: 'town', culture: 'germanic' }, null, { seed: 'nw8-tie-face', customContent: {} })));
  // a tie of debt or of leverage is the kind a maker's page hides from readers; every other tie stands
  shown = town.relationships.find((t) => !isHideableTie(t) && t.description);
  hidden = town.relationships.find((t) => isHideableTie(t) && t.description);
  served = JSON.parse(JSON.stringify(playersRecordAtRest(town)));
}, 60000);

/** The words of a print section's element tree. */
const words = (node) => {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(words).join('');
  return typeof node.type === 'function' ? words(node.type(node.props)) : `${words(node.props?.children)}\n`;
};

describe('a tie on the served page and in the print', () => {
  test('NOT VACUOUS: the maker\'s own page prints both, and the record keeps its stored words', () => {
    const before = JSON.stringify(town);
    const text = render(<RelationshipsTab settlement={town} />).container.textContent;
    expect([pair(shown, text), pair(hidden, text)]).toEqual([true, true]);
    expect(JSON.stringify(town)).toBe(before);
  });
  test('hidden stays hidden, shown stays shown', () => {
    const page = render(<RelationshipsTab settlement={served} publicDossier />).container.textContent;
    const print = words(Relationships({ settlement: served, vm: buildViewModel({ settlement: served }) }));
    for (const text of [page, print]) {
      expect(text).toContain(shown.npc1Name);
      expect(text).not.toContain(hidden.description); // anchored: the shown tie's own name is on the same render
    }
    expect(served.relationships.some((t) => t.typeName === shown.typeName)).toBe(true);
    // THE WORDING PASS 2026-12-25: a kind of tie prints its own plain name (cardTies.js :: tieKindShown); the record keeps the stored one
    const kind = tieKindShown(shown.typeName);
    expect([shown.typeName, kind]).toEqual(['Pragmatic Alliance', 'Allies out of need']);
    // 2026-12-26: the ties stand sorted by their kind, the kind in the margin of the first, the two people beside it
    const [margin, tie] = [print.indexOf(kind), print.indexOf(shown.npc1Name)];
    expect([margin > -1, tie > margin, print.indexOf(shown.npc2Name) > -1]).toEqual([true, true, true]);
  });
});

describe('what is so of a rumour', () => {
  test('the maker reads it; a reader reads the rumour and where it is heard, and nothing of whether it is true', () => {
    const rows = townRumorWordsOf(town);
    expect(rows.length).toBeGreaterThan(1);
    const mine = render(<RumorsTab settlement={town} saveId="s" />).container.textContent;
    for (const r of rows) expect(mine).toContain(r.so);
    cleanup();
    const stamped = { ...served, publicProse: { v: PUBLIC_PROSE_VERSION, law: PUBLIC_PROSE_LAW, blocks: { 'town:rumors': rows.map((r) => ({ telling: r.telling, heard: r.heard, so: r.so, kind: r.kind })) } } };
    for (const face of [{ publicDossier: true }, { playerView: true }]) {
      const text = render(<RumorsTab settlement={stamped} saveId="s" {...face} />).container.textContent;
      for (const r of rows) { expect(text).toContain(r.telling); expect(text).not.toContain(r.so); } // anchored: the telling on the same line
      expect(text).not.toMatch(/\b(True|False|Half right)\.|DM truth|Off the record/); // anchored: every telling is on this render. The label's old words and its new ones
      cleanup();
    }
  });
});
