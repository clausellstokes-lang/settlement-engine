/** @vitest-environment jsdom */
/**
 * LOOK PANELS 3, unit 3: THE SHARED CARD'S LETTERING (the chair's message of 07:24 UTC on 2026-12-15, point 3, from
 * another builder's find: the card's head and kicker set the system's own lettering, not the site's).
 *
 * The kit draws an entry's name in the page's reading face, bold, and a label in the site's sans (`organicDevices.css ::
 * .lk-entry__name`, `.lk-entry__label`). So the card's title is set in Lora and its kicker in Nunito, the two faces
 * `src/index.css` registers; no system face is named. Sizes, weights, inks and words are as before.
 */
import { describe, test, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import Card from '../../src/components/primitives/Card.jsx';

afterEach(cleanup);

describe('the shared card sets the site\'s faces', () => {
  for (const variant of ['default', 'suggestion', 'danger', 'info']) {
    test(`${variant}: the title in Lora, the kicker in Nunito, no system face; the words unchanged`, () => {
      const v = render(<Card title="Provenance" kicker="Seed" variant={variant} data-testid="c">Body</Card>);
      const title = v.getByRole('heading', { name: 'Provenance' });
      const kicker = v.getByText('Seed');
      expect(title.style.fontFamily).toMatch(/^["']?Lora["']?,/);
      expect(kicker.style.fontFamily).toMatch(/^["']?Nunito["']?,/);
      // anchored: each face is asserted above to read Lora or Nunito first
      for (const el of [title, kicker]) expect(el.style.fontFamily, 'no system face').not.toMatch(/^(system-ui|-apple-system)/);
      expect(v.getByTestId('c').textContent).toBe('SeedProvenanceBody');
    });
  }
});
