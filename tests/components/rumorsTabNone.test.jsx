/** @vitest-environment jsdom */
/**
 * tests/components/rumorsTabNone.test.jsx: NO RUMOURS AT PRESENT (the owner's words of 2026-12-21, "when there are no rumors
 * shown, just like when there are no crisis, it should say something on the page").
 *
 * As the crisis page with no crisis, the Rumours tab draws one line in the body's own type and ink, no head: on a reader's
 * face when no rumour is lifted, and on the maker's own page when the town has no rumours of its own. On a reader's face
 * the line is the same, drawn the same way, whether the town holds no rumour or holds rumours none of which is lifted.
 */
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import RumorsTab from '../../src/components/new/tabs/RumorsTab.jsx';
import { TOWN_PAGE_WORDS } from '../../src/copy/townPages.js';
import { PUBLIC_PROSE_VERSION, PUBLIC_PROSE_LAW } from '../../src/domain/display/publicProse.js';
import { townRumorWordsOf } from '../../src/domain/rumors/rumorWords.js';

const LINE = 'No rumours at present.';
/** @type {any} */ let town;
beforeAll(async () => {
  const pipe = await import('../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  town = pipe.generateSettlementPipeline(dens.birthConfig({ settType: 'town', culture: 'germanic' }), null, { seed: 'rr-germanic-town-5', customContent: {} });
}, 120_000);
afterEach(cleanup);

const none = () => screen.queryAllByText(LINE);
/** The line as drawn: its tag, class and words. @returns {string} */
const drawn = () => { const n = none(); expect(n).toHaveLength(1); return n[0].outerHTML; };
const EMPTY = { id: 'r-0', name: 'Ashby', tier: 'town' };

describe('no rumours at present', () => {
  test('the words stand beside the crisis page\'s own', () => {
    expect(TOWN_PAGE_WORDS.noRumours).toBe(LINE);
  });
  for (const face of [{ publicDossier: true }, { playerView: true }]) {
    test(`${JSON.stringify(face)}: one line, the body's own, the same for a town with none and a town with rumours none lifted`, () => {
      render(<RumorsTab settlement={EMPTY} saveId="r-0" {...face} />);
      const a = drawn();
      expect(none()[0].tagName).toBe('P');
      expect(none()[0].className).toBe('lk-rumors-line');
      cleanup();
      expect(townRumorWordsOf(town).length).toBeGreaterThan(0);
      const held = { ...town, publicProse: { v: PUBLIC_PROSE_VERSION, law: PUBLIC_PROSE_LAW, blocks: {} } };
      render(<RumorsTab settlement={held} saveId="r-1" {...face} />);
      expect(drawn()).toBe(a);
      expect(screen.queryByTestId('town-rumors')).toBe(null);
    });
    test(`${JSON.stringify(face)}: a lifted rumour, and the line is not drawn`, () => {
      const held = { ...EMPTY, publicProse: { v: PUBLIC_PROSE_VERSION, law: PUBLIC_PROSE_LAW, blocks: { 'town:rumors': [{ telling: 'Two houses quarrel.', heard: 'Heard in the market.' }] } } };
      render(<RumorsTab settlement={held} saveId="r-0" {...face} />);
      expect(none()).toEqual([]);
    });
  }
  test('the maker\'s own page: a town with no rumours draws the line; a town with rumours does not', () => {
    render(<RumorsTab settlement={EMPTY} saveId="r-0" />);
    expect(none()[0].className).toBe('lk-rumors-line');
    cleanup();
    render(<RumorsTab settlement={town} saveId="r-1" />);
    expect(none()).toEqual([]);
  });
});
