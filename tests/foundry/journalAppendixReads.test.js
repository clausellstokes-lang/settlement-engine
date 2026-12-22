/** journalAppendixReads.test.js: the journal's page of a narrated settlement reads as its Guidance page does, with no program code (row 703). */
import { describe, it, expect } from 'vitest';
import { buildJournalPages } from '../../src/foundry/journalPages.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

const town = generateSettlementPipeline({ settType: 'village', culture: 'germanic' }, null, { seed: 'nw8-appendix', customContent: {} });
const NARRATED = {
  thesis: 'A village that minds its well.', identityMarkers: ['Wet rope at the well head.'],
  dmCompass: { hooks: ['The rope is cut.'], redFlags: ['Nobody drinks first.'], twist: 'The well was never theirs.' },
  frictionPoints: [{ who: 'Ada and Bran', what: 'He moved her fence.' }],
  connectionsMap: [{ from: 'Ada', nature: 'owes', via: 'the mill', to: 'Bran' }],
};
const pages = (ai) => {
  const vm = buildViewModel({ settlement: town, aiSettlement: ai ? { ...town, ...ai } : null, narrativeMode: !!ai });
  return buildJournalPages(vm, { settlement: town });
};
const textOf = (list) => JSON.stringify(list);

describe('the AI Appendix of the Foundry module', () => {
  it('a narrated settlement: the page\'s three headings with their lines, each grievance, each connection', () => {
    const all = pages(NARRATED);
    // RE-AIMED 2026-12-22 (RUN 2, row 703): the page "AI Appendix" is "Guidance", as the settlement's own page is
    const page = all.find((p) => p.name === 'Guidance');
    const said = String(page?.markdown ?? page?.content ?? page?.text?.markdown ?? textOf(page));
    for (const words of ['Narrated', 'Adventure hooks', 'The rope is cut.', 'Red flags', 'Nobody drinks first.', 'If the session is dragging',
      'The well was never theirs.', '**Ada and Bran**: He moved her fence.', '**Ada** *owes* via the mill → **Bran**']) expect(said).toContain(words);
    expect(said).not.toMatch(/[{}[\]]|Thesis|DM compass/); // anchored: the page's own headings and lines are asserted on this same text above
  });
  it('a simulated settlement has no such page', () => {
    expect(pages(null).some((p) => /Appendix|Guidance/.test(p.name || p.title || ''))).toBe(false);
  });
});
