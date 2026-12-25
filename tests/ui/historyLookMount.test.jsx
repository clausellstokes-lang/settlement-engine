/** @vitest-environment jsdom */
/**
 * historyLookMount.test.jsx: THE HISTORY TAB IS DRAWN IN THE KIT'S DEVICES (LOOK WORLD A 1, 2026-12-14; the owner's order
 * of 2026-12-14, "get rid of the old look now in favor for the new look on all surfaces"). On each of its faces (the
 * maker's page, a reader's public page, the players' page) the tab is a kit page: each block a section head the frame's
 * list reads (`h2.lk-sechead__text` with its address), each tension and each event an entry, the founding a field list,
 * the strip the kit's timeline; and none of the old tab's own boxes (a card that is itself a button, a painted band, an
 * inline box's edge or ground).
 *   C:dp-hamlet-26 (tensions, a founding and events with a strip).
 */
import React from 'react';
import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import TOWNS from '../fixtures/surveyFinalTowns.json';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { HistoryTab } from '../../src/components/new/tabs/HistoryTab.jsx';

afterEach(() => cleanup());

const FACES = {
  maker: { publicDossier: false, playerView: false, onReroll: () => {} },
  reader: { publicDossier: true, playerView: false, onReroll: null },
  players: { publicDossier: true, playerView: true, onReroll: null },
};

/** Every element of the page that paints a box of its own: an inline edge or ground (the voice's own DM line excepted). */
const ownBoxes = (container) => [...container.querySelectorAll('[style]')].filter((el) => {
  if (el.closest('[data-testid="card-voice-dm"]')) return false;
  const s = el.getAttribute('style') || '';
  return /(^|;)\s*(background|border)[a-z-]*\s*:/i.test(s);
});

describe('the History tab in the kit\'s devices, on every face', () => {
  /** @type {any} */ let town;
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    const row = TOWNS.find((t) => t.plan === 'C' && t.seed === 'dp-hamlet-26');
    const b = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
    town = withPublicProse(b, composePublicProse(b));
  }, 180000);

  it('NOT VACUOUS: the town holds tensions, a founding and events with a strip', () => {
    expect(town.history.currentTensions.length).toBeGreaterThan(0);
    expect(town.history.founding).toBeTruthy();
    expect(town.history.historicalEvents.length).toBeGreaterThan(0);
    expect(town.history.eventsTimeline.length).toBeGreaterThan(0);
  });

  for (const [face, props] of Object.entries(FACES)) {
    it(`${face}: a kit page whose blocks are section heads the list reads, its rows entries, and no box of the old tab`, () => {
      const { container } = render(<HistoryTab settlement={town} narrativeNote={null} {...props} />);
      expect(container.querySelector('article.lk-page.lk-history-page'), 'the kit page').toBeTruthy();
      const heads = [...container.querySelectorAll('h2.lk-sechead__text')].map((h) => h.id);
      // RE-AIMED (LAST LOOKS, point 7): the settlement's age is the first section's heading; it is no stop of the list, so it has no id
      expect(heads).toEqual(['', 'history-tensions', 'history-founding', 'history-events']);
      expect(container.querySelectorAll('.lk-entry.lk-history-tension')).toHaveLength(town.history.currentTensions.length);
      expect(container.querySelectorAll('.lk-entry.lk-history-annal')).toHaveLength(town.history.historicalEvents.length);
      expect(container.querySelector('dl.lk-fields'), 'the founding a field list').toBeTruthy();
      expect(container.querySelector('[data-testid="history-timeline"] .lk-timeline'), 'the strip the kit\'s timeline').toBeTruthy();
      expect(container.querySelectorAll('[role="button"]'), 'no card is itself a button').toHaveLength(0);
      expect(ownBoxes(container).map((el) => el.getAttribute('style')), 'no box of the old tab').toEqual([]);
    });
  }
});
