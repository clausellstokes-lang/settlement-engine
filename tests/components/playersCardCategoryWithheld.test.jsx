/**
 * @vitest-environment jsdom
 *
 * playersCardCategoryWithheld.test.jsx — ON A PLAYERS' PAGE NO PRINTED LABEL TELLS THE CATEGORY OF A PERSON WHOSE ROLE
 * THE SAME PAGE WITHHOLDS (AR-4, the fifteenth chair's ruling of 2026-12-04; builder PAGE-CURE).
 *
 * The veil's floor keeps a card's `category`; the PRINT asks `display/cardCategoryShown.js :: cardCategoryShownOf`, so a
 * card that carries no role on the page prints no category: no archetype line under the name, no category colour on the
 * card or on the Summary's Key Figures stripe. A card whose role the page shows keeps its category, so the owner's page
 * (every born card carries a role) reads as before.
 *
 * The page is built as the party link builds it (`lib/gallery.js`): `projectShareVeil(toPublicSafe(the saved record),
 * the default veil)`, the saved record stamped as the save stamps it.
 *
 * THE ARMS:
 *   1. RED FIRST, five births at the Create page's dials (a thorp, a city, a metropolis, a hamlet, a town) whose players'
 *      page holds a person with no role: the People tab prints no category archetype for any card.
 *   2. THE READER: a card with no role shows no category; a card with a role shows its own; the owner's cards all show
 *      theirs (every born card carries a role).
 *
 * @enforced-by this test
 */
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import React from 'react';
import { cleanup, render } from '@testing-library/react';
import { NPCsTab } from '../../src/components/new/tabs/NPCsTab.jsx';
import { NPCInlineCard } from '../../src/components/new/npcComponents.jsx';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { cardCategoryShownOf } from '../../src/domain/display/cardCategoryShown.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

afterEach(cleanup);
beforeAll(async () => { await loadGenerationLawPayloads(); }, 120_000);

/** @param {string} seed @param {string} tier */
const born = (seed, tier) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier, _randomizePriorities: true }), null, { seed, customContent: {} });
/** The party link's page of a saved record. */
const partyPageOf = (owner) => projectShareVeil(toPublicSafe(withPublicProse(owner, composePublicProse(owner))), writeShareVeil({}, []));

const NAMED = Object.freeze([
  ['pagecure-create-0', 'thorp'], ['pagecure-create-4', 'city'], ['pagecure-create-5', 'metropolis'],
  ['pagecure-create-15', 'hamlet'], ['pagecure-create-17', 'town'],
]);
const ARCHETYPE_LINE = /\b(Ruler|Heir|Military|Merchant|Religious|Criminal|Arcane|Civic|Healer|Labor resource|Diplomat outsider|Dissident) archetype\b/i;

describe('1. the players\' People tab prints no category for a person whose role it withholds', () => {
  for (const [seed, tier] of NAMED) {
    it(`${seed} (${tier})`, () => {
      const page = partyPageOf(born(seed, tier));
      const withheld = (page.npcs || []).filter((c) => !c.role && typeof c.category === 'string' && c.category);
      expect(withheld.length, 'anchored: the page holds a person with no role').toBeGreaterThan(0);
      const { container } = render(<NPCsTab npcs={page.npcs} settlement={page} narrativeNote={null} pinnedIds={new Set()} publicDossier />);
      const text = container.textContent || '';
      for (const card of withheld) expect(text.includes(String(card.name)), `anchored: ${card.name} is listed`).toBe(true);
      expect(text.match(ARCHETYPE_LINE)?.[0] ?? null).toBeNull();
    }, 60_000);
  }
});

describe('2. the reader', () => {
  it('no role: no category; a role: its own category', () => {
    expect(cardCategoryShownOf({ name: 'A', category: 'criminal' })).toBeNull();
    expect(cardCategoryShownOf({ name: 'A', role: '', category: 'criminal' })).toBeNull();
    expect(cardCategoryShownOf({ name: 'A', role: null, category: 'criminal' })).toBeNull();
    expect(cardCategoryShownOf({ name: 'A', role: 'the house boss', category: 'criminal' })).toBe('criminal');
    expect(cardCategoryShownOf(null)).toBeNull();
  });
  it('every card the owner holds shows its own category (the owner\'s page unmoved)', () => {
    const failures = collectSeedFailures(NAMED, ([seed, tier]) => {
      const owner = born(seed, tier);
      const moved = (owner.npcs || []).filter((card) => cardCategoryShownOf(card) !== (card.category || null)).map((card) => card.name);
      expect(moved, seed).toEqual([]);
    });
    expectNoSeedFailures(failures, 'every owner card shows its own category');
  }, 60_000);
});

/**
 * AR-17 (the fifteenth chair's ruling of 2026-12-04): a players' card carries no sex, so where its title's pool holds no
 * sex-neutral form the gendered honorific is withheld, and the card's role row prints the card's own role word, as
 * production's players' card printed it; never the man's half.
 */
describe('AR-17 · a players\' card with no sex in hand', () => {
  const card = { id: 'npc.ar17', name: 'Asha Rao', title: 'the monarch', role: 'the monarch', category: 'noble',
    institution: { kind: 'house', key: 'Royal Court', title: 'the monarch', veiled: false } };
  const place = { name: 'Kashipur', config: { culture: 'south_asian' }, npcs: [card], institutions: [{ name: 'Royal Court' }], powerStructure: { factions: [] } };
  it('a pool with no neutral form: no gendered honorific, the role word stands', () => {
    const { container } = render(<NPCInlineCard npc={card} settlement={place} pinnedIds={new Set()} />);
    const text = container.textContent || '';
    expect(text, 'anchored: the card is rendered').toContain('Asha Rao');
    expect(text).not.toMatch(/Maharaja|Maharani/);
    expect(container.querySelector('[data-testid="npc-role"]')?.textContent).toBe('the monarch');
  });
  it('the owner\'s card, with the sex in hand, keeps her form', () => {
    const { container } = render(<NPCInlineCard npc={{ ...card, gender: 'female' }} settlement={place} pinnedIds={new Set()} />);
    expect(container.querySelector('[data-testid="npc-role"]')?.textContent).toBe('Maharani');
  });
});
