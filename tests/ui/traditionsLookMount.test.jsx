/** @vitest-environment jsdom */
/**
 * traditionsLookMount.test.jsx: THE TRADITIONS TAB IS DRAWN IN THE KIT'S DEVICES (LOOK WORLD A 2, 2026-12-15; the owner's
 * order of 2026-12-14, "get rid of the old look now in favor for the new look on all surfaces"). On each of its faces (the
 * maker's page, the player view, a shared page that prints the rows the owner's save drew, and a lit mirror's rows with
 * owner, outcome and provenance) the tab is a kit page: each tradition an entry (its name the lead-in, its motif the
 * clerk's word), and none of the old tab's own boxes (a bordered card, the motif's glyph stamp, an inline edge or ground).
 * The tab prints no section head (it printed none).
 *   C:dp-town-36 (founding traditions on the maker's page and the player view; the shared rows its save draws).
 */
import React from 'react';
import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import TOWNS from '../fixtures/surveyFinalTowns.json';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import TraditionsTab from '../../src/components/new/tabs/TraditionsTab.jsx';

afterEach(() => cleanup());

const MIRROR = [{
  id: 'tradition.x.0', name: 'The Long Watch', coreMotif: { element: 'stars', act: 'vigil' },
  window: { startWeekOfYear: 40, weeks: 1 }, scaleBand: 4, ownerKey: 'fac.the_watch',
  ownerLabel: 'The Watch', deityRef: null, expression: { trappings: [], epithet: '' },
  mutationLog: [{ year: 12, kind: 'scale-up', cause: 'the town grew' }],
  lastHeldYear: 14, lastOutcome: 'triumph', suppressedBy: null, adoptedFrom: null,
}];

/** Every element of the page that paints a box of its own: an inline edge or ground (the voice's own DM line excepted). */
const ownBoxes = (container) => [...container.querySelectorAll('[style]')].filter((el) => {
  if (el.closest('[data-testid="card-voice-dm"]')) return false;
  const s = el.getAttribute('style') || '';
  return /(^|;)\s*(background|border)[a-z-]*\s*:/i.test(s);
});

describe('the Traditions tab in the kit\'s devices, on every face', () => {
  /** @type {any} */ let town;
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    const row = TOWNS.find((t) => t.plan === 'C' && t.seed === 'dp-town-36');
    const b = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
    town = withPublicProse(b, composePublicProse(b));
  }, 180000);

  const FACES = {
    maker: () => ({ settlement: town }),
    playerView: () => ({ settlement: town, playerView: true }),
    shared: () => ({ settlement: town, publicDossier: true }),
    mirror: () => ({ settlement: { name: 'Karth', traditions: MIRROR } }),
  };

  it('NOT VACUOUS: every face prints traditions', () => {
    for (const [face, props] of Object.entries(FACES)) {
      const { container } = render(<TraditionsTab {...props()} />);
      // RE-AIMED (WORDS 2, group B): the opening line is cut; each face prints its traditions' entries
      expect(container.querySelectorAll('.lk-traditions-list > *').length, face).toBeGreaterThan(0);
      expect(container.querySelector('.lk-traditions-intro'), face).toBeNull();
      cleanup();
    }
  });

  for (const [face, props] of Object.entries(FACES)) {
    it(`${face}: a kit page whose traditions are entries, and no box of the old tab`, () => {
      const { container } = render(<TraditionsTab {...props()} />);
      expect(container.querySelector('article.lk-page.lk-traditions-page[data-testid="traditions-tab"]'), 'the kit page').toBeTruthy();
      const entries = container.querySelectorAll('section.lk-entry.lk-traditions-rite');
      /** @type {string[]} */ const words = [];
      expect(entries.length, 'each tradition an entry').toBeGreaterThan(0);
      for (const e of entries) {
        expect(e.querySelector('.lk-entry__name')?.textContent, 'its name the lead-in').toBeTruthy();
        // RE-AIMED (row 670): a motif the name already says is not said again; one it does not say is the clerk's word
        const motif = e.querySelector('.lk-word')?.textContent || '';
        for (const word of motif.split(' · ').filter(Boolean)) expect(e.querySelector('.lk-entry__name').textContent.toLowerCase()).not.toContain(word.toLowerCase()); // anchored: the name itself is asserted on the line above
        words.push(motif);
      }
      expect(words.filter(Boolean), 'the watch\'s stars and vigil stand as the clerk\'s word; this town\'s names say every motif they have').toEqual(face === 'mirror' ? ['Stars · Vigil'] : []);
      expect(container.querySelectorAll('[aria-hidden="true"]'), 'no glyph stamp').toHaveLength(0);
      // RE-AIMED (LAST LOOKS, point 7): the page begins with its one section heading, and has no other
      expect([...container.querySelectorAll('h1, h2, h3, h4')].map((h) => `${h.tagName} ${h.textContent}`), 'its one heading').toEqual(['H2 Traditions']);
      expect(ownBoxes(container).map((el) => el.getAttribute('style')), 'no box of the old tab').toEqual([]);
    });
  }
});
