/** @vitest-environment jsdom */
/**
 * warLookMount.test.jsx: THE WAR TAB IS DRAWN IN THE KIT'S DEVICES (LOOK WORLD B 2, 2026-12-15; the owner's order of
 * 2026-12-14, "get rid of the old look now in favor for the new look on all surfaces"). On each of its faces (the maker's
 * page, the maker's player view, a reader's public page, the players' page) the tab is a kit page: on the maker's page each
 * block of a town at war is a section head (`h2.lk-sechead__text`), each war, unit and treaty an entry, the DM truth the
 * kit's fold; on every face none of the old tab's own boxes (an inline box's edge or ground) and no drawn icon. The paid
 * door's teaser keeps its launch words and its launch skin (the pill and the mark are their own parts, untouched).
 *   A town at war (a column abroad under a cut courier line, a deployment, a treaty, a belief map) and a town at peace.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';

vi.mock('../../src/store/index.js', () => {
  const data = {};
  function useStore(selector) { return selector(data); }
  useStore.__set = (next) => Object.assign(data, next);
  useStore.__reset = () => {
    for (const k of Object.keys(data)) delete data[k];
    Object.assign(data, {
      auth: { tier: 'premium' }, isElevated: () => false,
      setPurchaseModalOpen: () => {}, setActivePricingMoment: () => {},
      campaigns: [], savedSettlements: [],
    });
  };
  return { useStore };
});

import { useStore } from '../../src/store/index.js';
import WarTab, { readWarPicture, warPictureFlags } from '../../src/components/new/tabs/WarTab.jsx';
import { CURRENT_TREATY_TICKS_PER_YEAR } from '../../src/domain/worldPulse/treatyClock.js';
import { headsIn, LIST_MIN } from '../../src/components/organic/SectionList.jsx';

const FACES = {
  maker: { publicDossier: false, playerView: false, saveId: 'home' },
  'maker player view': { publicDossier: false, playerView: true, saveId: 'home' },
  reader: { publicDossier: true, playerView: false, saveId: null },
  players: { publicDossier: true, playerView: true, saveId: null },
};

const SAVES = [
  { id: 'home', settlement: { name: 'Homestead' } },
  { id: 'mid', settlement: { name: 'Midford' } },
  { id: 'foe', settlement: { name: 'Foehold' } },
];

/** A canonized campaign: our column abroad (a cut courier line), the deployment, a treaty, a belief map. */
const warCampaign = () => ({
  id: 'c-war', settlementIds: ['home', 'mid', 'foe'],
  worldState: {
    tick: 8, canonizedAt: '2026-01-01T00:00:00.000Z',
    deployments: {
      home: {
        targetId: 'foe', sinceTick: 2, role: 'siege', maxStartStrength: 60, currentEffectiveStrength: 45,
        morale: 0.7, supplyIntegrity: 0.8, foodReserve: 0.8, equipmentCondition: 0.9,
        casusReasons: [{ type: 'grievance', score: 2 }],
      },
    },
    spatialLedgers: {
      armyTransit: {
        home: {
          armyId: 'home', role: 'march', originId: 'home', destId: 'foe', path: ['home', 'mid', 'foe'],
          departTick: 0, arrivalTick: 10, position01: 0.8, strength: 45, readiness: 0.6, supplyQuality: 1,
          funding: 0.5, beliefStaleness: 6, lastTick: 8,
        },
      },
      beliefMaps: {
        home: { seat: { foe: { strengthBand: 1, readiness: 0.8, allianceLabel: 'rival', faithLabel: null, confidence01: 0.6, lastUpdateTick: 4 } } },
      },
      treaties: { 'foe>home': {
        parties: ['foe', 'home'], victorId: 'foe', loserId: 'home', victorName: 'Foehold', loserName: 'Homestead',
        mintedTick: 2, believedMarginAtSignature: 0.4, budgetGranted: 3, budgetSpent: 2, complianceState: 'strained',
        treatyTicksPerYear: CURRENT_TREATY_TICKS_PER_YEAR,
        terms: [
          { type: 'tribute', family: 'economic', magnitude: 0.4, mintedTick: 2, expiresTick: 8 + (3 * CURRENT_TREATY_TICKS_PER_YEAR), weightSpent: 1, complianceState: 'strained', trueState: 'strained', burden01: 0.5, receipt: 't' },
        ],
        receipts: ['The Peace of Homestead.'],
      } },
    },
  },
});
const homeTown = () => ({
  id: 'home', name: 'Homestead',
  config: { faithProfile: { martial: { readiness01: 0.8, experience01: 0.3, footing: 0.6 } } },
});
/** A town no campaign holds: the tab's teaser alone. */
const peaceTown = () => ({ id: 'lone', name: 'Lonetop' });

/** Every element of the page that paints a box of its own: an inline edge or ground. */
const ownBoxes = (container) => [...container.querySelectorAll('[style]')].filter((el) => {
  const s = el.getAttribute('style') || '';
  return /(^|;)\s*(background|border)[a-z-]*\s*:/i.test(s);
});
const heads = (container) => [...container.querySelectorAll('h2.lk-sechead__text')].map((h) => h.textContent);

beforeEach(() => {
  useStore.__reset();
  useStore.__set({ campaigns: [warCampaign()], savedSettlements: SAVES });
});
afterEach(() => cleanup());

describe('the War tab in the kit\'s devices, on every face', () => {
  it('NOT VACUOUS: the town at war carries every block the maker\'s page draws', () => {
    const war = readWarPicture({ settlement: homeTown(), sid: 'home', campaigns: [warCampaign()], nameFor: String, includeGroundTruth: true });
    const flags = warPictureFlags(war);
    expect(flags.hasWar && flags.hasTreaties && flags.hasMuster).toBe(true);
    expect(!!war.unit && war.wars.length > 0 && war.beliefs.length > 0).toBe(true);
  });

  it('maker, a town at war: a kit page whose blocks are section heads, its wars, unit and treaty entries, the DM truth the kit\'s fold, and no box of the old tab', () => {
    const { container } = render(<WarTab settlement={homeTown()} {...FACES.maker} />);
    expect(container.querySelector('article.lk-page.lk-war-page[data-testid="war-tab"]'), 'the kit page').toBeTruthy();
    expect(heads(container)).toEqual(['War', 'The war', 'Muster and condition', 'Units abroad, as this town believes', 'Treaty',
      'What this town believes of its neighbours']);
    // RE-AIMED (the owner's words of 2026-12-25: "replace anything that says DM secret only or such immersion breaking language"): the head began with "DM ·"; the clerk's line stands under it
    expect(container.querySelector('[data-testid="war-beliefs"] > p')?.textContent).toBe('The clerk’s own inference, kept out of the record.');
    expect(container.querySelectorAll('[data-testid="war-wars"] .lk-entry'), 'each war an entry').toHaveLength(1);
    expect(container.querySelector('.lk-entry[data-testid="war-unit"]'), 'the unit an entry').toBeTruthy();
    expect(container.querySelectorAll('[data-testid="treaty-block"] .lk-entry'), 'each treaty an entry').toHaveLength(1);
    expect(container.querySelector('.lk-fold.lk-fold--open:not(details) [data-testid="war-unit-truth"]'), 'the DM truth the kit\'s fold, opened (no folds: the owner\'s words of 2026-12-21)').toBeTruthy();
    expect(container.querySelectorAll('svg'), 'no drawn icon').toHaveLength(0);
    expect(ownBoxes(container).map((el) => el.getAttribute('style')), 'no box of the old tab').toEqual([]);
  });

  it('maker, a town at war: each section head carries its address by the frame\'s own door, so the frame lists the six (R9, T-34 point 3 (e))', () => {
    const { container } = render(<WarTab settlement={homeTown()} {...FACES.maker} />);
    const listed = headsIn(container.querySelector('[data-testid="war-tab"]'));
    expect(listed.map((h) => h.id)).toEqual(['war-standing', 'war-wars', 'war-muster', 'war-units', 'war-treaties', 'war-beliefs']);
    expect(listed.map((h) => h.words)).toEqual(heads(container));
    expect(listed.length).toBeGreaterThanOrEqual(LIST_MIN);
  });

  for (const [face, props] of Object.entries(FACES)) {
    for (const [kind, town] of [['a town at war', homeTown], ['a town at peace', peaceTown]]) {
      if (face === 'maker' && kind === 'a town at war') continue;
      it(`${face}, ${kind}: the teaser on a kit page, its launch words kept, and no box of the old tab`, () => {
        const { container } = render(<WarTab settlement={town()} {...props} saveId={town === peaceTown ? null : props.saveId} />);
        expect(container.querySelector('article.lk-page.lk-war-page[data-testid="war-tab"]'), 'the kit page').toBeTruthy();
        expect(container.querySelector('[data-testid="war-teaser"]'), 'the teaser').toBeTruthy();
        expect(container.querySelector('[data-testid="war-teaser"] [data-under-development-mark]'), 'the launch skin\'s mark').toBeTruthy();
        expect(heads(container)).toEqual([]);
        expect(container.querySelectorAll('svg'), 'no drawn icon').toHaveLength(0);
        expect(ownBoxes(container).map((el) => el.getAttribute('style')), 'no box of the old tab').toEqual([]);
      });
    }
  }
});
