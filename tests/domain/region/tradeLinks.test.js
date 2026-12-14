import { describe, it, expect } from 'vitest';
import { deriveTradeLinks } from '../../../src/domain/region/tradeLinks.js';

// §14 Phase 3b — good-level cross-settlement trade with the imported neighbour.
describe('deriveTradeLinks', () => {
  it('links our import to a matching neighbour export (inbound)', () => {
    const links = deriveTradeLinks([], ['Grain'], {
      name: 'Stonehaven', relationshipType: 'trade_partner', primaryExports: ['Grain'], primaryImports: [],
    });
    expect(links).toHaveLength(1);
    expect(links[0]).toMatchObject({ direction: 'import', partner: 'Stonehaven', viaNeighbour: true });
  });

  it('links our export to a matching neighbour import (outbound)', () => {
    const links = deriveTradeLinks(['Iron'], [], {
      name: 'Stonehaven', relationshipType: 'allied', primaryExports: [], primaryImports: ['Iron'],
    });
    expect(links).toHaveLength(1);
    expect(links[0]).toMatchObject({ direction: 'export', partner: 'Stonehaven' });
  });

  it('resolves both directions at once', () => {
    const links = deriveTradeLinks(['Iron'], ['Grain'], {
      name: 'Stonehaven', relationshipType: 'neutral', primaryExports: ['Grain'], primaryImports: ['Iron'],
    });
    expect(links.map((l) => l.direction).sort()).toEqual(['export', 'import']);
  });

  it('returns empty for a hostile relationship even with overlap', () => {
    expect(deriveTradeLinks(['Iron'], ['Grain'], {
      name: 'Foecastle', relationshipType: 'hostile', primaryExports: ['Grain'], primaryImports: ['Iron'],
    })).toEqual([]);
  });

  it('returns empty for a suppress economy mode', () => {
    expect(deriveTradeLinks(['Iron'], ['Grain'], {
      name: 'Foecastle', relationshipType: 'rival', dynamics: { economyMode: 'suppress' }, primaryExports: ['Grain'], primaryImports: ['Iron'],
    })).toEqual([]);
  });

  it('returns empty when there is no neighbour', () => {
    expect(deriveTradeLinks(['Iron'], ['Grain'], null)).toEqual([]);
  });

  it('returns empty when no goods overlap', () => {
    expect(deriveTradeLinks(['Iron'], ['Grain'], {
      name: 'Stonehaven', relationshipType: 'neutral', primaryExports: ['Silk bolts'], primaryImports: ['Exotic spices'],
    })).toEqual([]);
  });

  it('bridges a custom good to a neighbour category demand via satisfiesOf', () => {
    const links = deriveTradeLinks(['Dragonbone Greatswords'], [], {
      name: 'Stonehaven', relationshipType: 'trade_partner',
      primaryExports: [], primaryImports: ['Advanced weapons and armour (bulk contract)'],
    }, { satisfiesOf: (l) => (l === 'Dragonbone Greatswords' ? 'military' : null) });
    const link = links.find((l) => l.direction === 'export');
    expect(link).toBeTruthy();
    expect(link.viaCategory).toBe(true);
    expect(link.good).toBe('Dragonbone Greatswords');
  });

  it('bridges by the label’s own category when no satisfiesOf is given', () => {
    // RE-AIMED (ENGINE STEP 6 unit 2 (a1), the chair's signing of 04:14 UTC on 2026-12-13): the old pair ("Replacement arms
    // and basic equipment") is the good arms on both sides, keyed, so it joins by id (pinned in
    // tests/joins/listEntryGoodsKeyed.test.js); "Leather armour" is a good of its own and still joins by the bridge alone
    const links = deriveTradeLinks(['Quality weapons and armour'], [], {
      name: 'Stonehaven', relationshipType: 'neutral',
      primaryExports: [], primaryImports: ['Leather armour'],
    });
    expect(links.some((l) => l.direction === 'export' && l.viaCategory)).toBe(true);
  });

  it('THE BRIDGE READS THE LABEL, never the good\'s printed name, where the two read apart (N-76, 2026-12-13)', () => {
    // ENGINE STEP 15, (a5): the chair's ruling of 19:45 UTC on 2026-12-13 (N-76 point 4): the category bridge stays on the
    // label; the category is the demand a list's line words, not the good's. Two entries whose label and good's printed
    // name read apart (`data/u12-a5-category.md` on the engine's lane): "Weapon enchantment" reads military by its label,
    // its good Magic none; "Timber (local managed woodland cleared)" reads none by its label, its good Timber maritime.
    const nb = (/** @type {string[]} */ ex, /** @type {string[]} */ im) => ({ name: 'Stonehaven', relationshipType: 'neutral', primaryExports: ex, primaryImports: im });
    expect(deriveTradeLinks(['Weapon enchantment'], [], nb([], ['Quality weapons and armour']))).toEqual([
      { good: 'Weapon enchantment', goodId: 'category.military', direction: 'export', partner: 'Stonehaven', viaNeighbour: true, viaCategory: true },
    ]);
    expect(deriveTradeLinks([], ['Timber (local managed woodland cleared)'], nb(['Rope, oakum, and rigging supplies'], []))).toEqual([]);
  });

  it('does not double-count a good matched both canonically and by category', () => {
    // 'Iron' matches canonically; ensure only one export link for it.
    const links = deriveTradeLinks(['Iron'], [], {
      name: 'Stonehaven', relationshipType: 'neutral', primaryExports: [], primaryImports: ['Iron'],
    });
    expect(links.filter((l) => l.direction === 'export' && l.good.toLowerCase() === 'iron')).toHaveLength(1);
  });
});
