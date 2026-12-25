/** @vitest-environment jsdom */
/**
 * LOOK PANELS 2, part 3 (the shared small parts): THE CARD IN THE NEW LOOK (the guard of the shared part's mount).
 *
 * The owner's order of 2026-12-14 and the look's laws: no filled box, no rounded corner, no shadow, no new colour. The
 * shared card (`primitives/Card.jsx`) is an entry: its words on the paper, ruled off from what follows by the root's
 * hairline; each variant's title in one of the page's own inks, read from the root. Every word, slot and attribute kept.
 */
import { describe, test, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import Card from '../../src/components/primitives/Card.jsx';

afterEach(cleanup);

const ROOT_INK = /^var\(--oc-(ink-deepest|ink-strong|ink-body|ink-secondary|rubric|entry|red)\)$/;

describe('the shared card is an entry in the new look', () => {
  for (const variant of ['default', 'suggestion', 'danger', 'info']) {
    test(`${variant}: no fill, no edge box, no corner, no shadow; one hairline under it; its title in a page ink`, () => {
      const v = render(<Card title="Provenance" kicker="Seed" variant={variant} actions={<button type="button">Hide</button>} data-testid="c">Body</Card>);
      const card = v.getByTestId('c');
      expect(['', 'none', 'transparent'], 'no filled box').toContain(card.style.background);
      expect(['', 'transparent', 'initial'], 'no filled box').toContain(card.style.backgroundColor);
      expect(['', '0', '0px'], 'no rounded corner').toContain(card.style.borderRadius);
      expect(['', 'none'], 'no shadow').toContain(card.style.boxShadow);
      expect(card.style.borderBottom).toBe('1px solid var(--oc-ink-hairline)');
      expect(card.style.borderTop, 'no edge box').toBe('');
      expect(v.getByRole('heading', { name: 'Provenance' }).style.color).toMatch(ROOT_INK);
      expect(v.getByText('Seed').style.color).toMatch(ROOT_INK);
      expect(card.textContent).toBe('SeedProvenanceHideBody');
    });
  }
});
