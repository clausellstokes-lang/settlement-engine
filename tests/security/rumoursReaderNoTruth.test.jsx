/** @vitest-environment jsdom */
/**
 * tests/security/rumoursReaderNoTruth.test.jsx: A READER IS SHOWN ONLY THE RUMOUR, NEVER ITS TRUTH (the owner's words of 2026-12-21,
 * about 20:55 UTC: "The dm view sees the dm truth. The player view shows only the rumor not the truth. Ever"; LIFT 2, unit O3).
 *
 * THE GUARANTEE. Every row of a stamp's `town:rumors` site carries its telling and where it is heard, and nothing else. On a
 * reader's faces (the players' view, the shared page) the Rumours tab draws a lifted rumour's telling and where it is heard and
 * no truth, kind or card of any rumour, and no "Off the record" (the label, once "DM truth"); a realm rumour's truth reaches no reader's face. The maker's own
 * page (the positive control) draws each truth.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

const TRUTH = { trueHeadline: 'ZQ the storm took the bridge.', provenance: { originId: 'r-9', relayIds: [] }, hopCount: 1, independentSources: 2, divergence: ['ZQ wrong turn'] };
const WORD = { id: 'w-1', headline: 'ZQ the river road is closed.', whereId: 'elsewhere', subjectIds: [], freshness: 'fresh', distance: 'two days',
  confidence: 'credible', agoTicks: 1, significance: 'minor' };
// the realm's read-model stood in by a row that ALWAYS carries its truth, so the tab's own gate is what is tested
vi.mock('../../src/domain/display/settlementRumors.js', async (orig) => {
  const real = /** @type {any} */ (await orig());
  return { ...real, settlementRumors: () => [{ ...WORD, truth: TRUTH }] };
});
const { default: RumorsTab } = await import('../../src/components/new/tabs/RumorsTab.jsx');
const { useStore } = await import('../../src/store/index.js');
const { composePublicProse } = await import('../../src/components/new/publicProseCompose.js');
const { publicProseOf } = await import('../../src/domain/display/publicProse.js');
const { townRumorWordsOf, rumorLiftable } = await import('../../src/domain/rumors/rumorWords.js');
const { writeShareVeil } = await import('../../src/domain/display/galleryVeil.js');

/** @type {any} */ let town;
/** @type {any[]} */ let words = [];
/** @type {any} */ let stamped;
beforeAll(async () => {
  const pipe = await import('../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  town = JSON.parse(JSON.stringify(pipe.generateSettlementPipeline(dens.birthConfig({ settType: 'town', culture: 'germanic' }), null, { seed: 'rr-germanic-town-5', customContent: {} })));
  words = townRumorWordsOf(town);
  const all = writeShareVeil({}, words.filter((w) => rumorLiftable(town, w.id)).map((w) => ({ address: `card:rumor:${w.id}`, hidden: false })));
  stamped = { ...town, publicProse: composePublicProse(town, { memberOverrides: all }) };
}, 120_000);
afterEach(cleanup);

/** Every truth, kind and card a rumour of the town holds, as the maker's page prints them. */
const secretsOf = () => words.flatMap((w) => [w.so, `${w.kind}. ${w.so}`, `${w.card.tab}: ${w.card.name}`]).filter((t) => typeof t === 'string' && t.length > 8);

describe('the stamp carries the rumour alone', () => {
  it('every row of town:rumors holds its telling and where it is heard, and no other key', () => {
    const rows = /** @type {any[]} */ (publicProseOf(stamped, 'town:rumors'));
    expect(rows.length).toBeGreaterThan(1);
    for (const r of rows) {
      expect(Object.keys(r).sort()).toEqual(['heard', 'telling']);
      expect(typeof r.telling === 'string' && typeof r.heard === 'string').toBe(true);
    }
  });
});

describe('a reader\'s faces draw no truth, kind or card, ever', () => {
  for (const [face, props] of /** @type {const} */ ([['the players\' view', { playerView: true }], ['the shared page', { publicDossier: true }]])) {
    it(`${face}: the lifted rumours drawn, no truth, kind or card of any rumour, neither label of it, no realm truth`, () => {
      useStore.setState({ campaigns: [{ id: 'c-1', settlementIds: ['zq-row'], worldState: { spatialLedgers: { rumorLedgers: {} } } }], savedSettlements: [] });
      const { container } = render(<RumorsTab settlement={stamped} saveId="zq-row" {...props} />);
      const text = container.textContent || '';
      const rows = /** @type {any[]} */ (publicProseOf(stamped, 'town:rumors'));
      expect(rows.length).toBeGreaterThan(0);
      for (const r of rows) expect(text, 'the positive control: the rumour is drawn').toContain(r.telling);
      for (const s of secretsOf()) expect(text.includes(s), s).toBe(false);
      for (const label of ['Off the record', 'DM truth']) expect(text).not.toContain(label); // anchored: the same text is found to hold each rumour's telling above
      expect(text).not.toContain(TRUTH.trueHeadline); // anchored: the same text is found to hold each rumour's telling above
      expect(text).not.toContain(TRUTH.divergence[0]); // anchored: the same text is found to hold each rumour's telling above
      expect(container.querySelectorAll('[data-dm-truth-label]')).toHaveLength(0);
    });
  }
  it('the positive control: the maker\'s own page draws each truth', () => {
    useStore.setState({ campaigns: [{ id: 'c-1', settlementIds: ['zq-row'], worldState: { spatialLedgers: { rumorLedgers: {} } } }], savedSettlements: [] });
    const { container } = render(<RumorsTab settlement={town} saveId="zq-row" />);
    const text = container.textContent || '';
    for (const w of words) expect(text).toContain(`${w.kind}. ${w.so}`);
    expect(text).toContain(TRUTH.trueHeadline);
  });
});
