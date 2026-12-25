/**
 * compendiumSearch.test.js — contract over P139 / CP-4 global search.
 *
 * Pins:
 *   • empty / whitespace query → no results
 *   • exact term match ranks first
 *   • prefix + word-boundary + substring + keyword matching all work
 *   • case-insensitivity
 *   • multi-word queries resolve (exact term + out-of-order tokens)
 *   • limit is honored
 *   • every result is a valid navigation target (known tab + anchor)
 *   • index integrity (unique ids, valid tabs)
 */

import { COMPENDIUM_SECTIONS } from '../../src/lib/compendiumSections.js';
import { describe, it, expect } from 'vitest';
import {
  searchCompendium,
  COMPENDIUM_INDEX,
  COMPENDIUM_TABS,
} from '../../src/domain/compendium/searchIndex.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';


describe('searchCompendium', () => {
  it('returns [] for empty or whitespace queries', () => {
    expect(searchCompendium('')).toEqual([]);
    expect(searchCompendium('   ')).toEqual([]);
    expect(searchCompendium(null)).toEqual([]);
    expect(searchCompendium(undefined)).toEqual([]);
  });

  it('ranks an exact term match first', () => {
    const res = searchCompendium('Balanced');
    expect(res.length).toBeGreaterThan(0);
    expect(res[0].term).toBe('Balanced');
    expect(res[0].tab).toBe('power');
  });

  it('is case-insensitive', () => {
    const lower = searchCompendium('balanced');
    const upper = searchCompendium('BALANCED');
    expect(lower[0].term).toBe('Balanced');
    expect(upper[0].term).toBe('Balanced');
  });

  it('matches by prefix and ranks the shortest (most specific) term first', () => {
    const res = searchCompendium('mage');
    const terms = res.map(r => r.term);
    expect(terms).toContain('Mage city');
    expect(terms).toContain('Mage theocracy');
    // shortest term among equal-scoring prefix hits leads
    expect(res[0].term).toBe('Mage city');
  });

  it('matches multi-word terms exactly', () => {
    const res = searchCompendium('mage city');
    expect(res[0].term).toBe('Mage city');
    expect(res[0].tab).toBe('power');
  });

  it('matches relationship types from the shared data', () => {
    const res = searchCompendium('cold war');
    expect(res[0].term).toBe('Cold war');
    expect(res[0].tab).toBe('neighbour');
  });

  it('matches tiers, routes and threats on the tiers tab', () => {
    expect(searchCompendium('metropolis')[0].term).toBe('Metropolis');
    expect(searchCompendium('port')[0].term).toBe('Port');
    // The threat vocabulary was corrected to the engine's real display names
    // (Safe Heartland / Active Frontier / Embattled Region); 'Frontier' alone was a
    // phantom-adjacent label. A search for 'frontier' still routes to the real arm.
    const frontier = searchCompendium('frontier').map(r => r.term);
    // RE-AIMED (CURES AFTER 19, row 7; the chair's ruling of 17:46 UTC on 2026-12-16, strict e 2): the threat names are in Create's words, sentence case.
    expect(frontier).toContain('Active frontier');
  });

  it('matches on an entry\'s own text, not just the term', () => {
    // "siege" is in the crisis's name AND in the text of Besieged holdout
    const res = searchCompendium('siege', { limit: 50 });
    const terms = res.map(r => r.term);
    expect(res[0].term).toBe('Under siege');
    expect(terms).toContain('Besieged holdout');
  });

  it('honors the limit option', () => {
    const res = searchCompendium('a', { limit: 3 });
    expect(res.length).toBeLessThanOrEqual(3);
  });

  it('every result is a valid navigation target', () => {
    const res = searchCompendium('magic', { limit: 20 });
    expect(res.length).toBeGreaterThan(0);
    for (const r of res) {
      expect(COMPENDIUM_TABS).toContain(r.tab);
      expect(typeof r.anchor).toBe('string');
      expect(r.anchor.length).toBeGreaterThan(0);
      expect(typeof r.term).toBe('string');
      expect(typeof r.id).toBe('string');
    }
  });
});

describe('COMPENDIUM_INDEX integrity', () => {
  it('has unique entry ids', () => {
    const ids = COMPENDIUM_INDEX.map(e => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('only references known tabs', () => {
    for (const e of COMPENDIUM_INDEX) {
      expect(COMPENDIUM_TABS).toContain(e.tab);
    }
  });

  it('includes the 17 archetypes and the 13 turns their priorities can take', () => {
    expect(COMPENDIUM_INDEX.filter(e => e.category === 'Archetype').length).toBe(17);
    expect(COMPENDIUM_INDEX.filter(e => e.category === 'When priorities combine').length).toBe(13);
  });

  it('is frozen (immutable)', () => {
    expect(Object.isFrozen(COMPENDIUM_INDEX)).toBe(true);
    expect(Object.isFrozen(COMPENDIUM_INDEX[0])).toBe(true);
  });

  // Owner order 2026-09-16: the Map Lenses and Facets pages left the Compendium (neither
  // the settlement-map lenses nor building interiors ship). No destination tab, index
  // entry, or per-entry id may route a reader, a sitemap row, or a prerender to them.
  // Read beside a section that is found: Neighbours (the Calamity section, the anchor before, is hidden since 2026-12-25).
  it('routes nothing to the removed Map Lenses and Facets pages', () => {
    expectAbsentWithAnchor(COMPENDIUM_TABS, 'lenses', 'neighbour', 'COMPENDIUM_TABS');
    expectAbsentWithAnchor(COMPENDIUM_TABS, 'facets', 'neighbour', 'COMPENDIUM_TABS');
    const tabs = COMPENDIUM_INDEX.map((e) => e.tab);
    expectAbsentWithAnchor(tabs, 'lenses', 'neighbour', 'index entry tabs');
    expectAbsentWithAnchor(tabs, 'facets', 'neighbour', 'index entry tabs');
    const categories = COMPENDIUM_INDEX.map((e) => e.category);
    expectAbsentWithAnchor(categories, 'Map Lens', 'Relationship', 'index entry categories');
    const idPrefixes = COMPENDIUM_INDEX.map((e) => e.id.split('-')[0]);
    expectAbsentWithAnchor(idPrefixes, 'lens', 'rel', 'index entry id prefixes');
  });
});

// ── COMPENDIUM_TABS ⇔ the Compendium's sections (domain-region-dossier-guidance-5) ──
describe('COMPENDIUM_TABS stays in lockstep with the Compendium sections', () => {
  // The index's valid-destination set drifted from the panel (the Living World tab was
  // in the panel but absent here, so the global search could never route to it). This
  // pins the two together. The owner's word of 2026-11-10 replaced the panel's TABS
  // row with section pages, so the one list of sections is lib/compendiumSections.js
  // (a pure module, imported directly — no source scan of the panel is needed any more);
  // My Custom Content is per-reader and is not an index destination.
  it('the catalog sections and COMPENDIUM_TABS are the same set (both directions)', () => {
    const sections = COMPENDIUM_SECTIONS.map((s) => s.tab).filter((t) => t !== 'custom');
    expect(sections.length).toBe(11);
    expect([...COMPENDIUM_TABS].sort()).toEqual([...sections].sort());
  });

  it('the Living World tab is present and searchable (the drift the finding named)', () => {
    expect(COMPENDIUM_TABS).toContain('living');
    const living = COMPENDIUM_INDEX.filter((e) => e.tab === 'living');
    expect(living.length).toBeGreaterThan(0);
    // a system the page prints resolves to a Living World destination among its results.
    const res = searchCompendium('momentum');
    expect(res.some((r) => r.tab === 'living')).toBe(true);
  });
});
