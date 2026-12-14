/** @vitest-environment jsdom */
/**
 * tests/design/compendiumTierEntryAnchor.test.jsx — P19 of the sixteenth chair's site
 * defects (section C): the entry address of a tier lands on that tier.
 *
 * Measured before the cure at /compendium/tier-village, signed out, 1440: the page
 * opened on the Tiers & Routes section scrolled to the table's opening line, because
 * every tier entry carried the section's anchor ("tiers"). Each tier row now carries
 * its own anchor, as each institution does, and the tier entries (the per-entry
 * address and the A–Z index) point at it. The entry addresses themselves do not move.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';

import { TiersTab } from '../../src/components/compendium/CatalogTabs.jsx';
import { COMPENDIUM_INDEX } from '../../src/domain/compendium/searchIndex.js';

const TIER_ENTRIES = COMPENDIUM_INDEX.filter((e) => e.category === 'Tier');

describe('P19: a tier entry lands on its own row', () => {
  afterEach(() => cleanup());

  it('every tier entry anchors to the row that names it', () => {
    expect(TIER_ENTRIES.length).toBe(6);
    const { container } = render(<TiersTab />);
    for (const entry of TIER_ENTRIES) {
      const el = container.querySelector(`[id="${entry.anchor}"]`);
      expect(el, entry.id).toBeTruthy();
      expect(el.textContent, entry.id).toContain(entry.term);
      for (const other of TIER_ENTRIES) {
        // anchored: the row is found and shown to contain its own term above
        if (other !== entry) expect(el.textContent, `${entry.id} names only its own tier`).not.toContain(`${other.term}\n`);
      }
    }
  });

  it('the Village entry is the Village row, not the table', () => {
    const village = TIER_ENTRIES.find((e) => e.id === 'tier-village');
    const { container } = render(<TiersTab />);
    const el = container.querySelector(`[id="${village.anchor}"]`);
    expect(el.textContent.startsWith('Village')).toBe(true);
  });
});
