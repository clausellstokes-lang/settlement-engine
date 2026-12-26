/** @vitest-environment jsdom */
/**
 * ITEM 3′ (COHERENCE-AGREE-4, the chair's ruling of 2026-11-12): a chain card on the Economics tab prints its
 * table's outputs under "Outputs" where the chain works. A chain that stands still and that the exporter refuses (impaired, or its
 * primary input depleted: `domain/chainYield.js :: chainYieldRefused`, the exporter's own predicate) prints the
 * same outputs under "Normally yields": what it makes when whole, not what it makes now.
 */
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { EconomicsTab } from '../../src/components/new/tabs/EconomicsTab.jsx';
import { NORMALLY_YIELDS, chainYieldRefused } from '../../src/domain/chainYield.js';
import { chainsOnPage } from '../../src/domain/display/chainsOnPage.js';
import { chainLineShown } from '../../src/domain/display/supplyShown.js';
import { chainAsShown } from '../../src/domain/display/chainStateShown.js';
import { chainOutputsOnCard } from '../../src/domain/display/economicsCrisisMarks.js'; import { chainCardUnderCrisis } from '../../src/domain/display/chainUnderCrisis.js';

const TIERS = ['village', 'town', 'city', 'metropolis'];
// 36 joined 2026-12-26: the one card of the first 24 that stood still named barrels and planks where neither a cooper nor a sawmill stands, and names nothing now
// and one besieged town, 2026-12-26: a chain stands still only where every service it names does, and none of the calm ones has such a card
const SEEDS = [...[...Array.from({ length: 24 }, (_, i) => i), 36].map((i) => ({ seed: `yield-label-${i}`, config: { settType: TIERS[i % TIERS.length] } })),
  { seed: 'yield-label-besieged', config: { settType: 'town', selectedStresses: ['under_siege'], selectedStressesRandom: false } }];
const countOf = (hay, needle) => hay.split(needle).length - 1;

const ROWS = [];
beforeAll(() => {
  for (const { seed, config } of SEEDS) {
    const s = generateSettlementPipeline(config, null, { seed, customContent: {} });
    const { container } = render(<EconomicsTab economicState={s.economicState} settlement={s} />);
    // the Economic Flows section opens by default only when a chain is impaired: open it where it is shut
    const toggle = [...container.querySelectorAll('[aria-expanded]')].find((b) => /Supply chains/i.test(b.textContent || ''));
    if (toggle && toggle.getAttribute('aria-expanded') === 'false') fireEvent.click(toggle);
    // W2-C-LEAVES-13, re-keyed by identity: a card prints a header over the outputs it bears out (tradeListDisplay.js ::
    // chainOutputsShown, W2-C-LEAVES-6 item 7; no maker row, no output, W2-C-LEAVES-12); a card with none prints neither
    // RE-KEYED BY IDENTITY (DEBT-1, 2026-11-17): the card reads the chain AS SHOWN (EconomicsTab.jsx :: EconomicFlowsSection:
    // `chainCardUnderCrisis(town, c, chainAsShown(c, town))`, then `chainOutputsOnCard`), and BAR5-CHAINS's half-way gap
    // (chainStateShown.js :: outputsShown) withholds the outputs a missing input leaves: four towns of the sample
    // (yield-label-2, -9, -17, -20: the leather and cloth chains) print a card with no outputs and so no header. The count
    // reads the outputs the card prints, as the card reads them; the claim (one word per card, by the card's refusal) holds.
    // re-aimed 2026-12-24: a card that works on used-up ground makes its goods, so only one that stands still says "Normally yields"
    // the chains a page prints, as it prints them: a worked-out harvest has no card (the slips list, 102)
    const chains = chainsOnPage(s).map((c) => ({ card: chainCardUnderCrisis(s, c, chainAsShown(c, s)), still: chainLineShown(s, c).state === 'stopped' }))
      .filter((c) => chainOutputsOnCard(c.card, s).length > 0);
    const refuses = (c) => c.still && chainYieldRefused(c.card);
    ROWS.push({ seed, text: container.textContent || '', atWork: chains.filter((c) => !c.still && chainYieldRefused(c.card)).length, refused: chains.filter(refuses).length, whole: chains.filter((c) => !refuses(c)).length, services: (s.economicState.institutionalServices || []).filter((x) => x.output).length }); // row 593: a service's output is labelled too
    cleanup();
  }
}, 600000);
afterEach(cleanup);

describe('item 3′: the chain card labels a refused chain\'s outputs as what it normally yields', () => {
  test('one "Normally yields" per refused chain, one "Outputs" per chain that yields', () => {
    const offenders = ROWS.filter((r) => countOf(r.text, NORMALLY_YIELDS) !== r.refused || countOf(r.text, 'Outputs') !== r.whole + r.services)
      .map((r) => `${r.seed}: yields ${countOf(r.text, NORMALLY_YIELDS)}/${r.refused}, outputs ${countOf(r.text, 'Outputs')}/${r.whole + r.services}`);
    expect(ROWS.reduce((n, r) => n + r.refused, 0), 'no chain that stands still in the sample').toBeGreaterThan(0);
    expect(ROWS.reduce((n, r) => n + r.atWork, 0), 'no chain at work on used-up ground in the sample').toBeGreaterThan(5);
    expect(offenders).toEqual([]);
  });
});
