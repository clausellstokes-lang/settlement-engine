/**
 * crisisLeversPrint.test.jsx: THE PRINT AND THE JOURNAL SAY OF A CRISIS'S LEVERS WHAT THE CRISIS PAGE SAYS (the twenty-fifth
 * chair's word of 00:22 UTC on 2026-12-22): where a crisis holds no cast at all (a town imported from a shared copy), neither the
 * Levers head nor its line; where it holds one, even an empty one, both, as before.
 */
import { describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { CRISIS_PAGE_COPY } from '../../src/domain/crisis/crisisPage.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { buildJournalPages } from '../../src/foundry/journalPages.js';
import { CrisisSections } from '../../src/pdf/sections/CrisisSections.jsx';

/** Every string of a print element, each component drawn. */
const strings = (node) => {
  if (node == null || typeof node === 'boolean') return [];
  if (typeof node === 'string' || typeof node === 'number') return [String(node)];
  if (Array.isArray(node)) return node.flatMap(strings);
  return typeof node.type === 'function' ? strings(node.type(node.props)) : strings(node.props?.children);
};
const SURFACES = {
  'the print': (s) => strings(CrisisSections({ settlement: s })).join('\n'),
  'the journal': (s) => buildJournalPages(buildViewModel({ settlement: s }), { settlement: s }).find((p) => p.name === 'Crisis').markdown,
};
const town = (change) => {
  const s = JSON.parse(JSON.stringify(generateSettlementPipeline({ settType: 'town', stressTypes: ['famine'] }, null, { seed: 'crisis-levers-print', customContent: {} })));
  for (const entry of [s.stress, s.stressors].flat()) if (entry) change(entry); // both homes of a crisis
  return s;
};

describe.each(Object.entries(SURFACES))('%s', (_name, textOf) => {
  it('no cast at all: neither the head nor the line, and the rest of the crisis stands', () => {
    const text = textOf(town((e) => { delete e.cast; }));
    expect(text).toContain(CRISIS_PAGE_COPY.cast);
    expect(text).toContain(CRISIS_PAGE_COPY.ifNothing);
    expect(text).not.toContain(CRISIS_PAGE_COPY.levers); // anchored: the crisis's other heads are found in this same text
    expect(text).not.toContain(CRISIS_PAGE_COPY.noLevers); // anchored: likewise
  });
  it('a cast held and empty: the head and the line, as before', () => {
    const text = textOf(town((e) => { e.cast = { ...e.cast, roles: [], stakes: [], levers: [] }; }));
    expect(text).toContain(CRISIS_PAGE_COPY.levers);
    expect(text).toContain(CRISIS_PAGE_COPY.noLevers);
  });
});
