/** @vitest-environment jsdom */
/**
 * TRAIT CHOICES: WHAT A READER SEES of a person with several temperaments and several flaws: their words, in their order, where one word stood, and nothing
 * more. On the NPCs page as a maker and as a reader has it, in the public copy, in the print and in the Foundry journal; a hidden personality goes whole.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { NPCsTab } from '../../src/components/new/tabs/NPCsTab.jsx';

afterEach(cleanup);
const [TEMPERAMENTS, FLAWS] = ['honest, pious, stubborn as a mule', 'greedy, vain'];
const born = generateSettlementPipeline({ settType: 'village' }, null, { seed: 'trait-lines-printed', customContent: {} });
const at = born.npcs.findIndex((p) => p.id != null && p.personality?.dominant && p.personality?.flaw);
const { dominant: ONE, flaw: ONE_FLAW } = born.npcs[at].personality;
const several = { ...born, npcs: born.npcs.map((p, i) => (i === at ? { ...p, personality: { ...p.personality, dominant: TEMPERAMENTS, flaw: FLAWS } } : p)) };
/** The page's words, the lines of one word put where the lines of several stand. */
const asOne = (text) => text.replaceAll(TEMPERAMENTS, ONE).replaceAll(FLAWS, ONE_FLAW);
const pageOf = (s) => { const { container } = render(<NPCsTab npcs={s.npcs} settlement={s} narrativeNote={null} />); const text = container.textContent; cleanup(); return text; };

describe('several words where one stood', () => {
  test('the NPCs page, a maker\'s and a reader\'s: the words in their order, and nothing else on the page moves', () => {
    for (const read of [(s) => s, (s) => toPublicSafe(s)]) {
      const text = pageOf(read(several));
      expect(text).toContain(TEMPERAMENTS);
      expect(text).toContain(FLAWS);
      expect(asOne(text)).toBe(pageOf(read(born)));
    }
  });

  test('the public copy, the print: the same words whole, uncut', () => {
    const open = toPublicSafe(several).npcs.find((p) => p.name === several.npcs[at].name);
    expect(open.personality).toMatchObject({ dominant: TEMPERAMENTS, flaw: FLAWS });
    const printed = JSON.stringify(buildViewModel({ settlement: several }));
    expect(printed).toContain(TEMPERAMENTS);
    expect(printed).toContain(FLAWS);
  });

  test('a hidden personality leaves no word of either line', () => {
    const hers = (s) => JSON.stringify(s.npcs.find((p) => p.name === several.npcs[at].name));
    const veil = writeShareVeil({}, [{ address: 'class:npc:personality', hidden: true }]);
    const shut = projectShareVeil(toPublicSafe(several, { memberOverrides: veil }), veil);
    expect(hers(toPublicSafe(several))).toContain(TEMPERAMENTS);
    expect(hers(shut)).toContain(several.npcs[at].name);
    for (const words of [TEMPERAMENTS, FLAWS, 'stubborn as a mule']) expectAbsentWithAnchor(JSON.stringify(shut), words, several.npcs[at].name, words);
  });
});
