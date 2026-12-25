/** @vitest-environment jsdom */
/**
 * dailyLifeLookMount.test.jsx: THE DAILY LIFE TAB IS DRAWN IN THE KIT'S DEVICES (LOOK WORLD A 2, 2026-12-15; the owner's
 * order of 2026-12-14, "get rid of the old look now in favor for the new look on all surfaces"). On each of its faces (the
 * maker's page, a reader's public page, the players' page) the tab is a kit page: the four facts a field list, the desk's
 * standing of living a paragraph in the kit's type, the page's own lines a reading column, the saved account another; and
 * none of the old tab's own boxes (an inline edge or ground: the facts' tiles, the lines' box, the owner's box). The tab
 * prints no section head (it printed none), so the frame's list lists nothing here.
 *   C:dp-town-36 (facts, the desk's line and the page's lines on every face).
 */
import React from 'react';
import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { render, cleanup, act } from '@testing-library/react';
import TOWNS from '../fixtures/surveyFinalTowns.json';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { useStore } from '../../src/store/index.js';
import { DailyLifeTab } from '../../src/components/new/tabs/DailyLifeTab.jsx';

afterEach(() => { cleanup(); act(() => { useStore.setState({ aiDailyLife: null }); }); });

const FACES = {
  maker: { publicDossier: false, playerView: false },
  reader: { publicDossier: true, playerView: false },
  players: { publicDossier: true, playerView: true },
};

const ACCOUNT = { dawn: 'The guard\'s dawn.', morning: 'The guard\'s morning.', midday: '', evening: 'The guard\'s evening.', night: '' };

/** Every element of the page that paints a box of its own: an inline edge or ground. */
const ownBoxes = (container) => [...container.querySelectorAll('[style]')].filter((el) => {
  const s = el.getAttribute('style') || '';
  return /(^|;)\s*(background|border)[a-z-]*\s*:/i.test(s);
});

describe('the Daily Life tab in the kit\'s devices, on every face', () => {
  /** @type {any} */ let town;
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    const row = TOWNS.find((t) => t.plan === 'C' && t.seed === 'dp-town-36');
    const b = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
    town = withPublicProse(b, composePublicProse(b));
  }, 180000);

  it('NOT VACUOUS: on the maker\'s page the town prints its facts, its lines and the saved account', () => {
    act(() => { useStore.setState({ aiDailyLife: ACCOUNT }); });
    const { container } = render(<DailyLifeTab settlement={town} {...FACES.maker} />);
    const text = container.textContent || '';
    expect(text).toContain('Food');
    expect(container.querySelectorAll('[data-testid="daily-life-engine"] p').length).toBeGreaterThan(0);
    expect(text).toContain('The guard\'s evening.');
  });

  for (const [face, props] of Object.entries(FACES)) {
    it(`${face}: a kit page whose facts are a field list, its lines reading columns, and no box of the old tab`, () => {
      if (face === 'maker') act(() => { useStore.setState({ aiDailyLife: ACCOUNT }); });
      const { container } = render(<DailyLifeTab settlement={town} {...props} />);
      expect(container.querySelector('article.lk-page.lk-dailylife-page'), 'the kit page').toBeTruthy();
      const labels = [...container.querySelectorAll('dl.lk-fields .lk-fields__label')].map((el) => el.textContent);
      // RE-AIMED 2026-12-22 (RUN 2, LISTS part 15, 229eb59153): the facts stand A to Z, so this town's crisis leads and Food security follows
      expect(labels, 'the facts a field list, A to Z, Food security among them (row 504)').toEqual(['Active crisis:', 'Culture:', 'Food security:', 'Trade route:']);
      expect(container.querySelector('[data-testid="daily-life-engine"].lk-prose'), 'the page\'s lines a reading column').toBeTruthy();
      if (face === 'maker') expect(container.querySelector('.lk-prose.lk-dailylife-account'), 'the saved account a reading column').toBeTruthy();
      // RE-AIMED (LAST LOOKS, point 7): the page begins with its one section heading, and has no other
      expect([...container.querySelectorAll('h1, h2, h3, h4')].map((h) => `${h.tagName} ${h.textContent}`), 'its one heading').toEqual(['H2 Daily life']);
      expect(ownBoxes(container).map((el) => el.getAttribute('style')), 'no box of the old tab').toEqual([]);
    });
  }
});
