/** @vitest-environment jsdom */
/**
 * tests/components/rumorsTabNoFold.test.jsx: NO FOLD ON THE RUMOURS TAB (the owner's words of 2026-12-21, about 20:55 UTC: "Remember
 * there are no collapsible in the dossier."; LIFT 2, unit O1).
 *
 * Guaranteed: on the maker's own page what is so of each rumour stands open under it, the town's own and the realm's alike, its
 * label a quiet label and never a toggle: no details, no summary, no button in a rumour. The same words, in order. The label is the
 * clerk's, "Off the record" (the owner's words of 2026-12-25: "replace anything that says DM secret only or such immersion breaking language";
 * it was "DM truth").
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

const TRUTH = { trueHeadline: 'A storm took the bridge.', provenance: { originId: 'r-9', relayIds: [] }, hopCount: 1, independentSources: 2, divergence: [] };
const WORD = { id: 'w-1', headline: 'The river road is closed.', whereId: 'elsewhere', subjectIds: [], freshness: 'fresh', distance: 'two days',
  confidence: 'credible', agoTicks: 1, significance: 'minor' };
vi.mock('../../src/domain/display/settlementRumors.js', async (orig) => {
  const real = /** @type {any} */ (await orig());
  return { ...real, settlementRumors: ({ includeGroundTruth }) => [{ ...WORD, ...(includeGroundTruth ? { truth: TRUTH } : {}) }] };
});
const { default: RumorsTab } = await import('../../src/components/new/tabs/RumorsTab.jsx');
const { useStore } = await import('../../src/store/index.js');
const { townRumorWordsOf } = await import('../../src/domain/rumors/rumorWords.js');

/** @type {any} */ let town;
beforeAll(async () => {
  const pipe = await import('../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  town = JSON.parse(JSON.stringify(pipe.generateSettlementPipeline(dens.birthConfig({ settType: 'town', culture: 'germanic' }), null, { seed: 'rr-germanic-town-5', customContent: {} })));
}, 120_000);
afterEach(cleanup);

describe('the maker\'s own page: every truth open, no toggle', () => {
  test('the town\'s rumours and the realm\'s: no details, no summary; each truth stands under its rumour after a quiet "Off the record"', () => {
    useStore.setState({ campaigns: [{ id: 'c-1', settlementIds: [String(town.id ?? 'zq')], worldState: { spatialLedgers: { rumorLedgers: {} } } }], savedSettlements: [] });
    const { container } = render(<RumorsTab settlement={town} saveId={String(town.id ?? 'zq')} />);
    const tab = screen.getByTestId('rumors-tab');
    expect(tab.querySelectorAll('details, summary')).toHaveLength(0);
    const words = townRumorWordsOf(town);
    const cards = screen.getAllByTestId('town-rumor');
    expect(cards).toHaveLength(words.length);
    cards.forEach((card, i) => {
      const label = /** @type {HTMLElement} */ (card.querySelector('[data-dm-truth-label]'));
      expect(label.textContent).toBe('Off the record');
      expect(label.closest('button, summary, [role="button"]')).toBe(null);
      const text = card.textContent || '';
      expect(text.indexOf('Off the record')).toBeLessThan(text.indexOf(`${words[i].kind}. ${words[i].so}`));
      expect(text).toContain(`${words[i].card.tab}: ${words[i].card.name}`);
    });
    expect(container.textContent).toContain(TRUTH.trueHeadline);
    expect(tab.querySelectorAll('[data-dm-truth-label]')).toHaveLength(words.length + 1);
  });
});
