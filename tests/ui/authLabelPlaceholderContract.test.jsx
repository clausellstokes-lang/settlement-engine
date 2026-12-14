/**
 * @vitest-environment jsdom
 *
 * tests/ui/authLabelPlaceholderContract.test.jsx — no field in the sign-in family
 * repeats its label as its placeholder (section g of the words-by-page digest, the
 * sixteenth chair's site-defects lane A, 2026-12-06).
 *
 * Measured on the e2e build, signed out, /signin and /register at 1440: "Email
 * address" over a box reading "Email address", "Password" over "Password", "Confirm
 * password" over "Confirm password". The chair's ruling: a placeholder that repeats
 * its label goes. The visible label names the field (aria-labelledby), so nothing
 * is lost to a screen reader.
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, cleanup, screen } from '@testing-library/react';

vi.mock('../../src/hooks/useRoute.js', () => ({ navigate: vi.fn(), navigatePath: vi.fn() }));

import AuthPanel from '../../src/components/auth/AuthPanel.jsx';

afterEach(() => { cleanup(); vi.clearAllMocks(); });

function fields(mode) {
  render(<AuthPanel initialMode={mode} showTabs={false} />);
  return ['Email address', 'Password', 'Confirm password']
    .filter((label) => mode === 'signup' || label !== 'Confirm password')
    .map((label) => ({ label, input: screen.getByLabelText(label, { selector: 'input' }) }));
}

describe('a label is not said again as its placeholder (section g)', () => {
  function namedOnce(mode) {
    const found = fields(mode);
    expect(found.length).toBeGreaterThan(1);
    for (const { label, input } of found) {
      expect(input.getAttribute('placeholder'), `${label} repeats its label`).toBeNull();
    }
  }
  test('the signin form names each field once', () => namedOnce('signin'));
  test('the signup form names each field once', () => namedOnce('signup'));
});
