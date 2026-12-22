/** @vitest-environment jsdom */
/**
 * sectionLabelsBritish.test.jsx: SPELLING 3, GROUP (K) of the chair's ruling on the count (01:49 UTC on 2026-12-20). THE
 * SECTION AND PAGE LABELS THAT ONLY PRINT TURN BRITISH; WHAT IS MATCHED STAYS.
 *   - The PDF: the chapter's title and its line in the contents, "Defence & Security"; the cover's line "Defence: ...";
 *     the rumours' chapter "Rumours in <town>", as the maker's tab already heads it. Nothing matches the old words after.
 *   - The maker's choice of what a share hides (`CurateMode.jsx`): the section the readers' veil names "Rumors & News"
 *     prints "Rumours"; the veil's own label, its id and every address stay as the veil's file holds them (that
 *     file is not edited, the ruling (K)).
 *   - the Foundry journal's page name "Defence" (row 1590) (matched by name, the readers'
 *     security cases among the matchers).
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

vi.mock('../../src/lib/analytics.js', async (o) => ({ ...(await o()), track: () => {} }));
vi.mock('../../src/lib/researchCapture.js', async (o) => ({ ...(await o()), captureFingerprint: () => {} }));
/** @type {{ el: any }} */ const CAUGHT = { el: null };
vi.mock('@react-pdf/renderer', async (o) => ({
  ...(await o()),
  pdf: (/** @type {any} */ el) => { CAUGHT.el = el; return { toBlob: async () => new Blob(['%PDF']) }; },
}));

import { generateSettlementPDF } from '../../src/utils/generateSettlementPDF.js';
import { normalizeSettlement } from '../../src/domain/normalizeSettlement.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { townRumorWordsOf } from '../../src/domain/rumors/rumorWords.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { buildJournalPages } from '../../src/foundry/journalPages.js';
import { curateModelFor } from '../../src/domain/display/galleryVeil.js';
import CurateMode from '../../src/components/gallery/CurateMode.jsx';

window.matchMedia = window.matchMedia || ((q) => ({ media: q, matches: false, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }));
afterEach(cleanup);

/** Every string a react(-pdf) subtree prints, function components executed. @param {any} node @param {string[]} acc @returns {string[]} */
const texts = (node, acc = []) => {
  if (node == null || typeof node === 'boolean') return acc;
  if (typeof node === 'string' || typeof node === 'number') { acc.push(String(node)); return acc; }
  if (Array.isArray(node)) { for (const n of node) texts(n, acc); return acc; }
  if (typeof node !== 'object') return acc;
  if (typeof node.type === 'function') return texts(node.type(node.props), acc);
  for (const [k, v] of Object.entries(node.props || {})) if (k !== 'children' && typeof v === 'string') acc.push(v);
  return texts(node.props?.children, acc);
};

/** @type {any[]} */ const towns = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const [seed, settType] of [['pm1-lines-town', 'town'], ['pm1-lines-city', 'city']]) {
    towns.push(normalizeSettlement(generateSettlementPipeline(birthConfig({ settType }), null, { seed, customContent: {} })));
  }
  URL.createObjectURL = () => 'blob:k';
  URL.revokeObjectURL = () => {};
}, 180_000);

describe('SPELLING 3 (K): the labels that only print turn British; the matched ones stay', () => {
  // RE-AIMED 2026-12-22 (RUN 2, row 1466): the chapter "Defence & Security" is "Defence", as the settlement's own tab is
  test('the PDF: "Defence", "Defence: ...", "Rumours in <town>"; no old word left', async () => {
    let rumours = 0; let cover = 0;
    for (const s of towns) {
      CAUGHT.el = null;
      await generateSettlementPDF(s, { phase: 'canon', variant: 'canon_dossier', eventLog: [], faithUnlocked: true });
      const said = texts(CAUGHT.el);
      expect(said.filter((t) => t === 'Defence').length, s.name).toBeGreaterThanOrEqual(2); // the contents and the chapter
      // the titles alone; a supply chain's need label "Defense & Security" (a data label the engine bundle holds) is left
      expect(said.filter((t) => t === 'Defense & Security' || t === 'Defence & Security' || t === 'Defense' || /^Defense: |^Rumors in /.test(t)), s.name).toEqual([]);
      cover += said.filter((t) => /^Defence: /.test(t)).length;
      if (townRumorWordsOf(s).length) { rumours++; expect(said.filter((t) => t === `Rumours in ${s.name}`).length, s.name).toBeGreaterThanOrEqual(2); }
    }
    expect(cover, 'not vacuous: a cover prints its defence line').toBeGreaterThan(0);
    expect(rumours, 'not vacuous: a town holds rumours').toBeGreaterThan(0);
  }, 180_000);

  test('the Foundry page is named as the page (row 1590)', () => {
    const s = towns[0];
    const names = buildJournalPages(buildViewModel({ settlement: s }), { settlement: s }).map((p) => p.name);
    expect(names).toContain('Defence');
  });

  test('the share\'s choice: the section prints "Rumours"; the veil keeps its label and its addresses', () => {
    const s = towns[0];
    const model = curateModelFor(s, []);
    const sec = model.sections.find((x) => x.id === 'rumors');
    expect(sec?.label).toBe('Rumors & News'); // the veil's own word, as its file holds it
    expect(sec?.groupings.map((g) => g.address)).toContain('block:rumors.dmTruth');
    const { container } = render(<CurateMode payload={s} deltas={[]} onDone={() => {}} onCancel={() => {}} />);
    const heads = [...container.querySelectorAll('h4')].map((h) => (h.textContent || '').trim());
    expect(heads).toContain('Rumours');
    expect(heads).not.toContain('Rumors & News'); // anchored: the same heads are found to hold "Rumours" on the line above
    expect([...container.querySelectorAll('section')].map((x) => x.getAttribute('aria-label'))).toContain('Rumours');
  });
});
