/** @vitest-environment jsdom */
/**
 * editTabsRumors.test.jsx: EDIT TABS 2, unit (6): THE RUMORS TAB TAKES NO MARK OF THE KIT (security class by guarantee;
 * G-T1 to G-T4 held as none by the shared cases of `tests/helpers/editTabsNoMarks.jsx`, which say why). No card of the veil
 * stands on it as its own part, and its words have no place the maker may change: every rumor is composed from the town; its truth is a section the share holds back to start with.
 */
import React from 'react';
import { vi, describe, it, expect, beforeAll, afterEach } from 'vitest';
import { render, cleanup, screen } from '@testing-library/react';

// THE CHAIR'S NAMED CHANGE (under the owner's words of 2026-12-21, "So remove the rumors and news section from share"; LIFT 2's S):
// the Rumours tab may hold one line of the kit, its hook that reads the maker and Edit; with a saved row, every face but the maker
// in Edit at a desk's width draws exactly the tab with no kit, and that one face draws it plus the lift's eye rows and nothing else.
const W = vi.hoisted(() => ({ phone: false }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: (/** @type {number} */ bp) => W.phone && bp === 601 }));

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));
window.matchMedia = window.matchMedia || vi.fn((query) => ({ media: query, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));

import RumorsTab from '../../src/components/new/tabs/RumorsTab.jsx';
import { noMarksCases } from '../helpers/editTabsNoMarks.jsx';
import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import { useStore } from '../../src/store/index.js';
import { townRumorWordsOf, rumorLiftable } from '../../src/domain/rumors/rumorWords.js';

noMarksCases({
  name: 'Rumors',
  files: ['src/components/new/tabs/RumorsTab.jsx'],
  recordKeys: ['rumors'],
  tier: 'city', seed: 'edit-tabs-ledgers-city-1',
  control: /\S[\s\S]{40,}/,
  draw: (s, props) => <RumorsTab settlement={s} {...props} />,
  kitImport: "import { useEditKit } from '../../editKit/EditKitContext.jsx';",
});

describe('Rumors, with a saved row: the lift\'s eye on the maker\'s face in Edit at a desk\'s width alone', () => {
  /** @type {any} */ let town;
  /** @type {string[]} */ let tellings = [];
  beforeAll(async () => {
    const pipe = await import('../../src/generators/generateSettlementPipeline.js');
    const dens = await import('../../src/domain/density/densityCreateBoundary.js');
    await dens.loadGenerationLawPayloads();
    town = pipe.generateSettlementPipeline(dens.birthConfig({ settType: 'town', culture: 'germanic' }), null, { seed: 'rr-germanic-town-5', customContent: {} });
    tellings = townRumorWordsOf(town).filter((w) => rumorLiftable(town, w.id)).map((w) => w.telling);
  }, 180_000);
  afterEach(() => { cleanup(); W.phone = false; });
  const ROW = { id: 'zq-row', gallery_member_overrides: null, gallery_share_dm: false, is_public: true, public_slug: 'zq-slug', visibility: 'public', unlisted_slug: null };
  const KIT = { ...INERT_KIT, owner: true, editing: true };
  /** @param {any} kit @param {Record<string, unknown>} props */
  const drawn = (kit, props) => {
    // READER 2's fault (the chair's ruling): the lift reads the save's own stored record, which a saved row holds
    useStore.setState({ savedSettlements: [{ ...ROW, settlement: town }], campaigns: [] });
    const el = <RumorsTab settlement={town} saveId="zq-row" {...props} />;
    return render(kit ? <EditKitContext.Provider value={kit}>{el}</EditKitContext.Provider> : el).container;
  };
  const settle = () => new Promise((r) => setTimeout(r, 300));
  for (const [name, kit, props, phone] of /** @type {const} */ ([
    ['a reader\'s shared page, the maker in Edit', KIT, { publicDossier: true }, false],
    ['the player view, the maker in Edit', KIT, { playerView: true }, false],
    ['the maker in Edit at a phone\'s width', KIT, {}, true],
    ['the maker out of Edit', { ...KIT, editing: false }, {}, false],
    ['not the maker, in Edit', { ...KIT, owner: false }, {}, false],
  ])) {
    it(`${name}: the markup equals the tab with no kit, exactly`, async () => {
      W.phone = phone;
      const bare = drawn(null, props).innerHTML;
      cleanup();
      const box = drawn(kit, props);
      await settle();
      expect(box.innerHTML).toBe(bare);
    });
  }
  it('the maker in Edit at a desk\'s width: the tab with no kit, plus the lift\'s eye rows, and nothing else', async () => {
    expect(tellings.length).toBeGreaterThan(1);
    const bare = drawn(null, {}).innerHTML;
    cleanup();
    const box = drawn(KIT, {});
    expect(await screen.findAllByRole('button', { name: /^Show / })).toHaveLength(tellings.length);
    // RE-AIMED (O2, the owner's words of 2026-12-21: "Also remove the hide section in the picture. Each hide button should be the eye outline."), the chair's order O2: was one section of eye rows ([data-rumours-lift]); now one eye in each liftable rumour's
    // own entry, and nothing else: the markup equals the no-kit markup with each eye taken out
    const eyes = [...box.querySelectorAll('[data-rumour-eye]')];
    expect(eyes.map((e) => e.closest('[data-testid="town-rumor"]')?.querySelector('.lk-entry__name')?.textContent)).toEqual(tellings);
    expect(box.querySelectorAll('button')).toHaveLength(tellings.length);
    for (const e of eyes) e.remove();
    expect(box.innerHTML).toBe(bare);
  });
});
