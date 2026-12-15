/** @vitest-environment jsdom */
/**
 * faithLookMount.test.jsx: THE FAITH TAB IS DRAWN IN THE KIT'S DEVICES (LOOK WORLD B 1, 2026-12-15; the owner's order of
 * 2026-12-14, "get rid of the old look now in favor for the new look on all surfaces"). On each of its faces (the maker's
 * page, the maker's player view, a reader's public page, the players' page) the tab is a kit page: each block a section
 * head the frame's list reads (`h2.lk-sechead__text` with its address), each creed an entry, the faith's measures the
 * kit's ratings; and none of the old tab's own boxes (an inline box's edge or ground, a drawn icon). The faith's panel
 * (FaithSection.jsx) is the same kit part on the session's screen, its other mount (the maker's own page).
 *   An active town (a patron with its live profile) and a town with no faith of its own (the faith line).
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';

vi.mock('../../src/store/index.js', () => {
  const data = {};
  function useStore(selector) { return selector(data); }
  useStore.__reset = () => {
    for (const k of Object.keys(data)) delete data[k];
    Object.assign(data, {
      auth: { tier: 'anon' }, isElevated: () => false,
      setPurchaseModalOpen: () => {}, setActivePricingMoment: () => {},
      phase: 'draft', systemState: null, eventLog: [],
      campaigns: [], savedSettlements: [],
    });
  };
  return { useStore };
});

import { useStore } from '../../src/store/index.js';
import FaithTab from '../../src/components/new/tabs/FaithTab.jsx';
import SessionMode from '../../src/components/session/SessionMode.jsx';
import { faithPanelModel } from '../../src/components/settlement/faithPanelModel.js';

const FACES = {
  maker: { publicDossier: false, playerView: false, saveId: 'home' },
  'maker player view': { publicDossier: false, playerView: true, saveId: 'home' },
  reader: { publicDossier: true, playerView: false, saveId: null },
  players: { publicDossier: true, playerView: true, saveId: null },
};

/** A patron with its live profile: ranks, piety with its bars and causes, the unaffiliated, cults and a field. */
const activeTown = () => ({
  name: 'Sunhold',
  config: {
    primaryDeitySnapshot: {
      name: 'Sunlord Aurelian', rankAxis: 'major', alignmentAxis: 'good', lawAxis: 'lawful', domain: 'sun',
      characterAxes: ['TEMPER:vice:defining'], boonChannel: 'harvest', boonStrength: 'firm',
    },
    cultDeitySnapshots: [{ name: 'The Grey Lady', domain: 'death' }],
    faithProfile: {
      deities: [
        { name: 'Sunlord Aurelian', share: 62, standing: 'ascendant', legitimacy: 0.8, isPatron: true, niche: 'warlike:good' },
        { name: 'The Grey Lady', share: 21, standing: 'rising', legitimacy: 0.3, isPatron: false, niche: 'quiet:neutral' },
      ],
      unaffiliated: 17,
      contested: true,
      piety: {
        local01: 0.6, structuralTarget: 0.3, composite: 1.2, localMult: 1.2, realmMult: 1,
        causes: [{ source: 'religious_authority', value: 0.7 }, { source: 'institutions', value: 0.4 }, { source: 'conduct_drift', value: 0.3 }],
      },
      field: { channels: { harvest: 0.5 } },
      patronFall: { cause: 'displaced' },
    },
  },
});

/** A town with no faith of its own: the faith line alone. */
const quietTown = () => ({ name: 'Quietford', config: {} });

/** Every element of the page that paints a box of its own: an inline edge or ground. */
const ownBoxes = (container) => [...container.querySelectorAll('[style]')].filter((el) => {
  const s = el.getAttribute('style') || '';
  return /(^|;)\s*(background|border)[a-z-]*\s*:/i.test(s);
});

beforeEach(() => useStore.__reset());
afterEach(() => cleanup());

describe('the Faith tab in the kit\'s devices, on every face', () => {
  it('NOT VACUOUS: the active town carries a live panel with standings, piety bars, causes and field rows', () => {
    const m = faithPanelModel(activeTown());
    expect(m.hasEmbed && m.live).toBe(true);
    expect(m.ranks.length).toBe(2);
    expect(m.piety.bars.length).toBe(2);
    expect(m.piety.sentences.length).toBeGreaterThan(0);
    expect(m.deepening.fieldRows.length).toBeGreaterThan(0);
    expect(faithPanelModel(quietTown()).hasEmbed).toBe(false);
  });

  for (const [face, props] of Object.entries(FACES)) {
    it(`${face}, an active town: a kit page whose blocks are section heads the list reads, its creeds entries, its measures ratings, and no box of the old tab`, () => {
      const { container } = render(<FaithTab settlement={activeTown()} {...props} />);
      expect(container.querySelector('article.lk-page.lk-faith-page[data-testid="faith-tab"]'), 'the kit page').toBeTruthy();
      const heads = [...container.querySelectorAll('h2.lk-sechead__text')].map((h) => h.id);
      expect(heads).toEqual(['faith-panel', 'faith-influence']);
      expect(container.querySelectorAll('.lk-entry[data-testid="faith-niche-row"]')).toHaveLength(2);
      expect(container.querySelector('[data-testid="faith-piety"] table.lk-situation'), 'the piety bars a situation register').toBeTruthy();
      expect(container.querySelectorAll('.lk-rating').length).toBeGreaterThan(2);
      expect(container.querySelectorAll('svg'), 'no drawn icon').toHaveLength(0);
      expect(ownBoxes(container).map((el) => el.getAttribute('style')), 'no box of the old tab').toEqual([]);
    });

    it(`${face}, a town with no faith of its own: the faith line under the kit's head, and no box of the old tab`, () => {
      const { container } = render(<FaithTab settlement={quietTown()} {...props} />);
      expect(container.querySelector('article.lk-page.lk-faith-page')).toBeTruthy();
      expect([...container.querySelectorAll('h2.lk-sechead__text')].map((h) => h.id)).toEqual(['faith-panel']);
      expect(container.querySelector('[data-testid="faith-teaser"] [data-testid="faith-line"]')).toBeTruthy();
      expect(container.querySelectorAll('svg'), 'no drawn icon').toHaveLength(0);
      expect(ownBoxes(container).map((el) => el.getAttribute('style')), 'no box of the old tab').toEqual([]);
    });
  }

  for (const [kind, town] of [['an active town', activeTown], ['a town with no faith of its own', quietTown]]) {
    it(`the session screen, ${kind}: the faith's panel is the same kit part, and no box of the old panel`, () => {
      const { container } = render(<SessionMode settlement={town()} onClose={() => {}} />);
      const block = container.querySelector('#sf-session-faith');
      expect(block, 'the session screen prints its faith section').toBeTruthy();
      const panel = block.querySelector('section.lk-page.lk-faith-panel');
      expect(panel, 'the kit\'s panel').toBeTruthy();
      expect(panel.querySelector('h2.lk-sechead__text#faith-panel')).toBeTruthy();
      expect(panel.querySelectorAll('svg'), 'no drawn icon').toHaveLength(0);
      expect(ownBoxes(panel).map((el) => el.getAttribute('style')), 'no box of the old panel').toEqual([]);
    });
  }
});
