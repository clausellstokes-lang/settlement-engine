/** @vitest-environment jsdom */

/**
 * tests/ui/surveyorSignedOutWords.test.jsx: a Surveyor request refused for its session (row 1823) prints the site's own
 * signed-out notice (components/SessionEvictedBanner.jsx), word for word. The notice is rendered, so the two cannot part.
 */
import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

vi.mock('../../src/store/index.js', () => ({ useStore: (sel) => sel({ sessionEvicted: true }) }));
vi.mock('../../src/components/SiteNotices.jsx', () => ({ useNoticeLight: () => false }));

import SessionEvictedBanner from '../../src/components/SessionEvictedBanner.jsx';
import { SIGNED_OUT_SENTENCE } from '../../src/lib/surveyorRefusal.js';

afterEach(() => cleanup());

test('the Surveyor says a refused session in the notice\'s own words', () => {
  render(<SessionEvictedBanner />);
  expect(screen.getByRole('alert').querySelector('span').textContent).toBe(SIGNED_OUT_SENTENCE);
});
