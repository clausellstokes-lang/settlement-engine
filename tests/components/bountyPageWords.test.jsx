/** @vitest-environment jsdom */
/**
 * bountyPageWords.test.jsx — THE BOUNTY PAGE ASKS FOR NO SEED (point 129, decision SEED-3).
 *
 * The seed is engineering, shown to no one, so a reporter has none to give. The page asks
 * for what the reporter was looking at, sent from the feedback button inside that town,
 * and promises nothing about what the button attaches.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';

import BountyPage from '../../src/components/legal/BountyPage.jsx';

afterEach(cleanup);

describe('the Bounty page asks for no seed', () => {
  it('says the decided sentence, and nowhere asks for a seed', () => {
    const { container } = render(<BountyPage />);
    const text = container.textContent.replace(/\s+/g, ' ');
    expect(text).toContain('Tell us what you were looking at, and send it from the feedback button inside that town.');
    expect(text).not.toMatch(/\bseed\b/i);  // anchored: the decided sentence is asserted present in the same text just above
  });
});
