/** @vitest-environment jsdom */
/**
 * tests/design/compendiumTierWord.test.jsx — P38 of the sixteenth chair's site defects
 * (section C): the Compendium names the smallest size as every other page does.
 *
 * Measured before the cure (signed out, 1440 and 390): the Compendium printed "Thorp"
 * (the Tiers table, an institution's "Size:" line, the entry page and its head, the
 * A–Z index, the global search) where Create, the Gallery and the Guide print "Thorpe".
 * "Thorpe" is the reader-facing label by the house ruling of 2026-09-19
 * (config/tierFacts.js SIZE_LABEL). The cure reads that label where the Compendium
 * DRAWS the word; the stored token `thorp`, the entry address /compendium/tier-thorp
 * and the generated artifact (pinned byte for byte) do not move.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';

import { TiersTab, InstitutionsTab } from '../../src/components/compendium/CatalogTabs.jsx';
import { AtoZIndex } from '../../src/components/compendium/CompendiumDashboard.jsx';
import { COMPENDIUM_INDEX } from '../../src/domain/compendium/searchIndex.js';
import { SIZE_LABEL } from '../../src/config/tierFacts.js';

const BARE = /\bThorp\b/;

describe('P38: the Compendium says "Thorpe"', () => {
  afterEach(() => cleanup());

  it('the Tiers table names the smallest size "Thorpe"', () => {
    const { container } = render(<TiersTab />);
    expect(container.querySelector('#tier-thorp').textContent.startsWith(SIZE_LABEL.thorp)).toBe(true);
    // anchored: the row is shown to start with Thorpe on the line above
    expect(container.textContent).not.toMatch(BARE);
  });

  it('the tier entry reads "Thorpe" at its unchanged address', () => {
    const entry = COMPENDIUM_INDEX.find((e) => e.category === 'Size' && e.anchor === 'tier-thorp');
    expect(entry).toMatchObject({ id: 'tier-thorp', term: 'Thorpe' });
  });

  it('the A–Z index and the institution cards print no bare "Thorp"', () => {
    const az = render(<AtoZIndex onNavigate={() => {}} />);
    expect(az.container.textContent).toContain('Thorpe');
    // anchored: the index is shown to contain Thorpe on the line above
    expect(az.container.textContent).not.toMatch(BARE);
    cleanup();
    const inst = render(<InstitutionsTab config={{}} search="" />);
    // The size is printed once, on the row, under the roll's head "Size" since SITE-PAGE COMPENDIUM 4 (its
    // label "Size" kept for a screen reader, hidden from the eye; the colon was the old card line's):
    // a row's "Size" reads "Thorpe".
    const sizes = [...inst.container.querySelectorAll('summary .cx-fact[data-inst-fact="Size"]')].map((d) => d.textContent);
    expect(sizes).toContain('. Size: Thorpe');
    // anchored: the rows are shown to print Size beside Thorpe on the line above
    expect(inst.container.textContent).not.toMatch(BARE);
  });
});
