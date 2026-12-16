/** @vitest-environment jsdom */
/**
 * tests/copy/smallestSizeOneWord.test.jsx: THE SMALLEST SIZE'S ONE WORD (the first screens'
 * reader's paragraph ROW 8 GROWS; the chair's N-136 point 2 (i)).
 *
 * THE GUARANTEE: the smallest size reads as "Thorpe" on every surface a reader sees, through
 * the one reader of a size's word (src/components/new/design.js TIER_LABELS, held equal to
 * config/tierFacts.js SIZE_LABEL by tests/copy/tierWord.census.test.js), never by casing the
 * stored id ("thorp" can only case to "Thorp").
 *
 * Found: the Gallery's collections ("MORE COLLECTIONS", each tier's page) printed "Thorp
 * Settlements" and "Every public thorp" beside "Thorpe" in the Gallery's own size filter; the
 * Library's ledger printed a saved settlement's size by casing the stored id, desk and phone.
 * The address (/gallery/tier/thorp) and the stored id are untouched.
 */
import { describe, it, expect, afterEach, beforeAll, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const H = vi.hoisted(() => ({ mobile: false }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => H.mobile, getIsMobile: () => H.mobile }));

import { TIER_LABELS } from '../../src/components/new/design.js';
import { SIZE_LABEL } from '../../src/config/tierFacts.js';
import { GALLERY_HUBS } from '../../src/lib/galleryHubs.js';
import { SettlementCard } from '../../src/components/settlements/SettlementCard.jsx';
import { useStore } from '../../src/store/index.js';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';

// The card reads campaign actions during render; production renders it only behind the
// runtime preload (tests/components/settlementCardRealmName.test.jsx), so this does too.
beforeAll(async () => { await preloadCampaignRuntimeForStore(useStore); });
afterEach(() => cleanup());

describe('the one word for the smallest size', () => {
  it('the one reader and the tier facts agree on it', () => {
    expect(TIER_LABELS.thorp).toBe('Thorpe');
    expect(SIZE_LABEL.thorp).toBe(TIER_LABELS.thorp);
  });
});

describe('the Gallery\'s collections name each size by the one reader', () => {
  const tierHubs = GALLERY_HUBS.filter((h) => h.id.startsWith('tier-'));

  it('every size has its collection, at its own address', () => {
    expect(tierHubs.map((h) => h.path)).toEqual(Object.keys(TIER_LABELS).map((k) => `/gallery/tier/${k}`));
  });

  // The size's plural, the collection's title (STRICT D, D90).
  const PLURAL = { Thorpe: 'Thorpes', Hamlet: 'Hamlets', Village: 'Villages', Town: 'Towns', City: 'Cities', Metropolis: 'Metropolises' };
  it('each collection\'s title and line read the size\'s one word, never the cased id', () => {
    for (const hub of tierHubs) {
      const id = hub.id.slice('tier-'.length);
      const word = TIER_LABELS[id];
      expect(hub.title, hub.id).toBe(PLURAL[word]); // RE-AIMED (STRICT D, D90): was `${word} Settlements`
      expect(hub.link, hub.id).toBe(word);
      expect(hub.blurb, hub.id).toBe(
        `D&D settlements of ${word.toLowerCase()} size, shared by their DMs.`, // RE-AIMED (STRICT D, the chair's ruling of 08:59 UTC), D93
      );
    }
    const thorpe = tierHubs.find((h) => h.id === 'tier-thorp');
    expectAbsentWithAnchor(thorpe.link.split(' '), 'Thorp', 'Thorpe'); // RE-AIMED (STRICT D, D90): the size's word stands in the link; the title is its plural
    expectAbsentWithAnchor(thorpe.blurb.split(/[ :,.]+/), 'thorp', 'thorpe');
  });
});

describe('the Library\'s ledger names a saved settlement\'s size by the one reader', () => {
  const props = {
    allModifiers: new Map(), onView: vi.fn(), deleteId: null, setDeleteId: vi.fn(), deleteConfirmed: vi.fn(),
    addToCampaign: vi.fn(), removeFromCampaign: vi.fn(), onCanonize: vi.fn(), campaigns: [], currentCampaignId: null,
  };
  const save = (tier) => ({
    id: `s-${tier}`, name: 'Aberwick', tier, timestamp: Date.now(), campaignState: { phase: 'draft' },
    settlement: { economicState: { prosperity: 'Comfortable' }, config: { monsterThreat: 'safe', tradeRouteAccess: 'road' },
      powerStructure: { factions: [{ faction: 'Council', power: 100 }] } },
  });
  /** What each of the row's own spans prints (a row's cells run together in its whole text). */
  const words = (container) => [...container.querySelectorAll('span')].map((el) => el.textContent);

  for (const mobile of [false, true]) {
    it(`a saved thorp reads "Thorpe" and a metropolis "Metropolis" (${mobile ? 'phone' : 'desk'})`, () => {
      H.mobile = mobile;
      const thorp = render(<table><tbody><SettlementCard s={save('thorp')} {...props} /></tbody></table>);
      expect(thorp.container.querySelector('h3')?.textContent, 'anchor: the row rendered').toBe('Aberwick');
      expectAbsentWithAnchor(words(thorp.container), 'Thorp', 'Thorpe');
      cleanup();
      const metro = render(<table><tbody><SettlementCard s={save('metropolis')} {...props} /></tbody></table>);
      expect(words(metro.container)).toContain('Metropolis');
      H.mobile = false;
    });
  }
});
