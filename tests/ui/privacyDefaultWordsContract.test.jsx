/**
 * @vitest-environment jsdom
 *
 * tests/ui/privacyDefaultWordsContract.test.jsx — Account › Data says of each switch
 * what the switch does when nobody has touched it (P9, the sixteenth chair's
 * site-defects lane A, 2026-12-06).
 *
 * Measured on the e2e build, a free account, /account?section=data at 1440: the
 * section's lead said "Research is on by default" and the research row said "It's on
 * by default", beside a research switch drawn OFF. The stored default is off
 * (lib/consent.js, consent model v3: research is opt-in, §359.6); the words were left
 * from v2. The words follow the stored value, which is read here, not typed.
 */
import { describe, test, expect, afterEach, beforeEach } from 'vitest';
import { render, cleanup, screen } from '@testing-library/react';
import PrivacySettings from '../../src/components/PrivacySettings.jsx';
import { getConsent } from '../../src/lib/consent.js';

afterEach(cleanup);
beforeEach(() => { localStorage.clear(); });

describe('the Data section states each default as the switch holds it (P9)', () => {
  test('research is off when untouched, and no line says it is on by default', () => {
    expect(getConsent().research).toBe(false);
    const { container } = render(<PrivacySettings bare />);
    const research = screen.getByRole('switch', { name: /Forge research/i });
    expect(research.getAttribute('aria-checked')).toBe('false');
    // anchored: the section rendered (its research switch was found above).
    expect(container.textContent).not.toMatch(/research is on by default/i);
    // anchored: the same rendered section.
    expect(container.textContent).not.toMatch(/it's on by default/i);
  });

  test('the research row and the lead say off by default', () => {
    const { container } = render(<PrivacySettings bare />);
    // P6 and P11 (ruled by message): the lead and the row still say off by default.
    // RE-AIMED (NEW WORDS 13, rows 985 to 987): each switch says for itself how it starts; the lead keeps the one promise.
    expect(container.textContent).toContain('Whatever you choose here, your campaign text and notes are never part of usage or research data. You can change these settings at any time.');
    expect(container.textContent).toContain('under a pseudonym and without cookies. It is on until you turn it off.');
    expect(container.textContent).toContain('only as totals across many people. It is off until you turn it on.');
    expect(container.textContent).toMatch(/It is off until you turn it on\./);
  });
});
