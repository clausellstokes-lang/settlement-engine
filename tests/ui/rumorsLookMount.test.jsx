/** @vitest-environment jsdom */
/**
 * rumorsLookMount.test.jsx: THE RUMORS AND NEWS TAB IS DRAWN IN THE KIT'S DEVICES (LOOK WORLD B 3, 2026-12-15; the owner's
 * order of 2026-12-14, "get rid of the old look now in favor for the new look on all surfaces"). On each of its faces (the
 * maker's page, the maker's player view, a reader's public page, the players' page) the tab is a kit page. On the maker's
 * page the town's own rumors stand under a section head the frame's list reads, each rumor an entry with the maker's fold;
 * the realm's word, where a campaign holds a rumor ledger, is two group labels with their counts, each rumor an entry, the
 * DM truth the kit's fold. On every face none of the old tab's own boxes (an inline box's edge or ground) and no drawn
 * icon. The paid door's teaser keeps its launch skin (the pill and the mark are their own parts, untouched). A reader's
 * face draws the teaser alone, as before.
 *   The two read-models are stood in by fixed rows here, so that every block is drawn; the tab's own gate and its own read
 * of the store are the file's, unchanged.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';

vi.mock('../../src/store/index.js', () => {
  const data = {};
  function useStore(selector) { return selector(data); }
  useStore.__set = (next) => Object.assign(data, next);
  useStore.__reset = () => {
    for (const k of Object.keys(data)) delete data[k];
    Object.assign(data, { auth: { tier: 'premium' }, isElevated: () => false, campaigns: [], savedSettlements: [] });
  };
  return { useStore };
});

/** The realm's rumors as the read-model hands them: one concerning the town, one from the wider realm. */
const REALM = [
  { id: 'r1', headline: 'Grain carts turned back at the ford', detail: 'The miller swears it was the toll-men.', significance: 'major',
    freshness: 'fresh', distance: 'two roads off', confidence: 'corroborated', agoTicks: 2, whereId: 'home', subjectIds: [] },
  { id: 'r2', headline: 'A new lord at Foehold', detail: null, significance: 'minor',
    freshness: 'old', distance: 'far off', confidence: 'unverified', agoTicks: 0, whereId: 'foe', subjectIds: ['foe'] },
];
const TRUTH = { trueHeadline: 'The ford flooded', provenance: { originId: 'mid', relayIds: ['home'] }, hopCount: 1,
  independentSources: 2, divergence: ['it was water, not men'] };

vi.mock('../../src/domain/display/settlementRumors.js', async (importOriginal) => {
  const real = await importOriginal();
  return {
    ...real,
    settlementRumors: ({ includeGroundTruth }) => REALM.map((r) => (includeGroundTruth ? { ...r, truth: TRUTH } : { ...r })),
  };
});

/** The town's own rumors as their words module hands them. */
const WORDS = [
  { id: 'w1', telling: 'They say the well is cursed.', heard: 'Heard at the market cross.', kind: 'A falsehood',
    so: 'The well is sound.', card: { tab: 'Services', name: 'The well' } },
  { id: 'w2', telling: 'The reeve keeps two ledgers.', heard: 'Heard in the tavern.', kind: 'True',
    so: 'He does.', card: { tab: 'People', name: 'The reeve' } },
];
vi.mock('../../src/domain/rumors/rumorWords.js', () => ({ townRumorWordsOf: () => WORDS }));

import { useStore } from '../../src/store/index.js';
import RumorsTab from '../../src/components/new/tabs/RumorsTab.jsx';
import { headsIn } from '../../src/components/organic/SectionList.jsx';

const FACES = {
  maker: { publicDossier: false, playerView: false },
  'maker player view': { publicDossier: false, playerView: true },
  reader: { publicDossier: true, playerView: false },
  players: { publicDossier: true, playerView: true },
};
const SAVES = [
  { id: 'home', settlement: { name: 'Homestead' } },
  { id: 'mid', settlement: { name: 'Midford' } },
  { id: 'foe', settlement: { name: 'Foehold' } },
];
const ledgerCampaign = () => ({ id: 'c-news', settlementIds: ['home', 'mid', 'foe'], worldState: { tick: 9, spatialLedgers: { rumorLedgers: { home: {} } } } });
const town = () => ({ id: 'home', name: 'Homestead' });

/** Every element of the page that paints a box of its own: an inline edge or ground. */
const ownBoxes = (container) => [...container.querySelectorAll('[style]')].filter((el) => {
  const s = el.getAttribute('style') || '';
  return /(^|;)\s*(background|border)[a-z-]*\s*:/i.test(s);
});
const heads = (container) => [...container.querySelectorAll('h2.lk-sechead__text')].map((h) => h.textContent);
const PAGE = 'article.lk-page.lk-rumors-page[data-testid="rumors-tab"]';

beforeEach(() => {
  useStore.__reset();
  useStore.__set({ campaigns: [ledgerCampaign()], savedSettlements: SAVES });
});
afterEach(() => cleanup());

describe('the Rumors and News tab in the kit\'s devices, on every face', () => {
  it('NOT VACUOUS: the maker\'s page of a town with a rumor ledger holds the town\'s rumors and both of the realm\'s groups', () => {
    const { container } = render(<RumorsTab settlement={town()} saveId="home" {...FACES.maker} />);
    for (const w of WORDS) expect(container.textContent).toContain(w.telling);
    for (const r of REALM) expect(container.textContent).toContain(r.headline);
    expect(container.textContent).toContain(TRUTH.trueHeadline);
  });

  it('maker, a rumor ledger: a kit page; the town\'s rumors under a section head, each an entry with the kit\'s fold; the realm\'s two groups with their counts, each rumor an entry, its DM truth the kit\'s fold; no box of the old tab', () => {
    const { container } = render(<RumorsTab settlement={town()} saveId="home" {...FACES.maker} />);
    expect(container.querySelector(PAGE), 'the kit page').toBeTruthy();
    // SPELLING 1 (the owner, 2026-12-19, "Do British spelling everywhere"; the chair's ruling of 17:09 UTC): the word moved to its British form.
    expect(heads(container)).toEqual(['Rumours in Homestead']);
    expect(container.querySelectorAll('[data-testid="town-rumors"] .lk-entry[data-testid="town-rumor"]'), 'each of the town\'s rumors an entry').toHaveLength(WORDS.length);
    // RE-AIMED (O1, the owner's words of 2026-12-21: "Remember there are no collapsible in the dossier."): was the maker's fold the kit's (details.lk-fold); now each truth open under its quiet label
    expect(container.querySelectorAll('[data-testid="town-rumor"] [data-dm-truth-label]'), 'the maker\'s truth open').toHaveLength(WORDS.length);
    const groups = [...container.querySelectorAll('h3.lk-group')].map((g) => g.textContent);
    expect(groups, 'the realm\'s two groups, each with its count').toEqual(['Concerning this settlement(1)', 'Word from the wider realm(1)']);
    expect(container.querySelectorAll('.lk-rumors-realm .lk-entry'), 'each of the realm\'s rumors an entry').toHaveLength(REALM.length);
    // RE-AIMED (O1, the owner's words of 2026-12-21: "Remember there are no collapsible in the dossier."): was the DM truth the kit's fold; now open under its quiet label
    expect(container.querySelectorAll('.lk-rumors-realm .lk-entry [data-dm-truth-label]'), 'the DM truth open').toHaveLength(REALM.length);
    expect(container.querySelectorAll('.lk-rumors-realm .lk-entry--crisis'), 'the major rumor carries the one rubric rule').toHaveLength(1);
    expect(container.querySelectorAll('svg'), 'no drawn icon').toHaveLength(0);
    expect(ownBoxes(container).map((el) => el.getAttribute('style')), 'no box of the old tab').toEqual([]);
  });

  it('maker: the section head carries its address by the frame\'s own door', () => {
    const { container } = render(<RumorsTab settlement={town()} saveId="home" {...FACES.maker} />);
    const listed = headsIn(container.querySelector('[data-testid="rumors-tab"]'));
    expect(listed.map((h) => h.id)).toEqual(['rumors-town']);
    expect(listed.map((h) => h.words)).toEqual(heads(container));
  });

  it('maker, a town no campaign holds: the town\'s rumors and the teaser on a kit page, the launch skin kept, no box of the old tab', () => {
    useStore.__set({ campaigns: [] });
    const { container } = render(<RumorsTab settlement={town()} saveId="home" {...FACES.maker} />);
    expect(container.querySelector(PAGE), 'the kit page').toBeTruthy();
    expect(heads(container)).toEqual(['Rumours in Homestead']);
    // RE-AIMED (the owner's words of 2026-12-21, "Remove under development from rumors tab"; LIFT 2, unit U): no teaser and no mark while the Realm is closed. Was: the launch skin's mark drawn.
    expect(container.querySelector('[data-testid="rumors-teaser"], [data-under-development-mark]'), 'no teaser, no mark').toBeNull();
    expect(container.querySelectorAll('svg'), 'no drawn icon').toHaveLength(0);
    expect(ownBoxes(container).map((el) => el.getAttribute('style')), 'no box of the old tab').toEqual([]);
  });

  for (const [face, props] of Object.entries(FACES)) {
    if (face === 'maker') continue;
    it(`${face}: the teaser alone on a kit page, as before; no rumor, no head, no box of the old tab`, () => {
      const { container } = render(<RumorsTab settlement={town()} saveId="home" {...props} />);
      expect(container.querySelector(PAGE), 'the kit page').toBeTruthy();
      // RE-AIMED (the owner's words of 2026-12-21, "Remove under development from rumors tab"; LIFT 2, unit U): no teaser and no mark while the Realm is closed. Was: the launch skin's mark drawn.
      expect(container.querySelector('[data-testid="rumors-teaser"], [data-under-development-mark]'), 'no teaser, no mark').toBeNull();
      expect(container.querySelector('[data-testid="town-rumors"]')).toBeNull();
      expect(heads(container)).toEqual([]);
      // RE-AIMED (the owner's words of 2026-12-21, "No rumours at present."; LIFT 1, unit E): the face gains that one line before the teaser. Was: the mark alone.
      // RE-AIMED (the owner's words of 2026-12-21, "Remove under development from rumors tab"; LIFT 2, unit U): the line alone. Was: 'No rumours at present.Under development'.
      expect(container.textContent).toBe('No rumours at present.');
      expect(container.querySelectorAll('svg'), 'no drawn icon').toHaveLength(0);
      expect(ownBoxes(container).map((el) => el.getAttribute('style')), 'no box of the old tab').toEqual([]);
    });
  }
});
