/**
 * tests/domain/compendiumSearchDrift.test.js — Compendium-completion Wave H walker.
 *
 * The index's own words were not shown to the reader, so the W6 prose-drift walker
 * never scanned them — and the phantom 'Affluent' prosperity rung + the pre-correction
 * tier populations survived there. This walker closes that surface:
 *   1. No index entry resurrects the retired 'Affluent' rung.
 *   2. Tier keywords carry the engine's CD.tiers populations, not the old stale bands.
 *   3. Every W6 band ladder is reachable through the search box (they were unindexed).
 */
import { describe, test, expect } from 'vitest';

import { COMPENDIUM_INDEX, searchCompendium } from '../../src/domain/compendium/searchIndex.js';
import { sizePeople } from '../../src/domain/compendium/sectionLists.js';
import { COMPENDIUM_DATA as CD } from '../../src/domain/compendium/generated/compendiumData.generated.js';

describe('compendium search — no retired vocabulary drift (Wave H)', () => {
  test('no index entry surfaces the retired "Affluent" prosperity rung', () => {
    for (const e of COMPENDIUM_INDEX) {
      const hay = `${e.term} ${e.text}`.toLowerCase();
      expect(hay.includes('affluent'), `entry "${e.term}" resurrects the phantom 'affluent' rung`).toBe(false);
    }
  });

  test('a size\'s text carries the engine populations, not the old stale bands', () => {
    const tierEntries = COMPENDIUM_INDEX.filter((e) => e.category === 'Size');
    expect(tierEntries.length).toBe(CD.tiers.length);
    for (const t of CD.tiers) {
      // Found by its own row (P19), not by the printed word: the reader sees SIZE_LABEL (P38).
      const e = tierEntries.find((x) => x.anchor === `tier-${t.id}`);
      expect(e, `tier "${t.label}" indexed`).toBeTruthy();
      // The metropolis is open (X-46 car 1b, the owner 2026-11-04: "it should not have a cap"):
      // its text is `${min}+`, and its `max` (the roll's body) never reads as a ceiling.
      const band = sizePeople(t);
      expect(band.replace(/,/g, '').startsWith(String(t.min)), 'the band begins at the engine\'s least').toBe(true);
      expect(e.text.includes(band), `tier "${t.label}" text missing ${band}`).toBe(true);
    }
    const allKw = COMPENDIUM_INDEX.map((e) => e.text).join(' ');
    for (const stale of ['20-80', '900-4000', '4000-25000', '20–80', '900–4,000', '4,000–25,000']) {
      expect(allKw.includes(stale), `stale tier band ${stale} still in the search index`).toBe(false);
    }
  });

  test('every W6 band ladder is reachable through search', () => {
    for (const l of CD.bandLadders) {
      const hit = searchCompendium(l.concept).some((r) => r.term === l.concept);
      expect(hit, `ladder "${l.concept}" is not searchable`).toBe(true);
    }
  });
});
