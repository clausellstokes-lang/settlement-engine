/**
 * @vitest-environment jsdom
 *
 * tests/ui/privacyDefaultWordsContract.test.jsx — Account › Data says of each switch
 * what the switch does when nobody has touched it (P9, the sixteenth chair's
 * site-defects lane A, 2026-12-06).
 *
 * RE-POINTED (consent model v4, the owner's word of 2026-12-25): for an account that has not chosen all three switches
 * are on, and each row says "It is on until you turn it off." Under v3 research and market were off and said so. The
 * words follow the stored value, which is read here, not typed.
 */
import { describe, test, expect, afterEach, beforeEach } from 'vitest';
import { render, cleanup, screen } from '@testing-library/react';
import PrivacySettings from '../../src/components/PrivacySettings.jsx';
import { consentShown, setConsentAccount } from '../../src/lib/consent.js';
import { isOn } from '../helpers/onOff.js';

afterEach(() => { cleanup(); setConsentAccount(null); });
beforeEach(() => { localStorage.clear(); setConsentAccount(() => 'user-1'); });

describe('the Data section states each default as the switch holds it (P9)', () => {
  test.each([['essential', 'Product analytics'], ['research', 'Forge research'], ['market', 'Market research']])('%s is on when untouched, and its row says so', (key, name) => {
    expect(consentShown()[key]).toBe(true);
    render(<PrivacySettings bare />);
    expect(isOn(name)).toBe(true);
    const words = screen.getByRole('group', { name }).previousElementSibling;
    expect(words.textContent).toMatch(/It is on until you turn it off\.$/);
  });

  test('no row says off, and the lead keeps its one promise', () => {
    const { container } = render(<PrivacySettings bare />);
    expect(container.textContent).toContain('Whatever you choose here, usage and research data hold none of your campaign text or notes. You can change these settings at any time.');
    expect(container.textContent.match(/It is on until you turn it off\./g)).toHaveLength(3);
    // anchored: the section rendered with its three rows, just above.
    expect(container.textContent).not.toMatch(/off until you turn it on/i);
  });
});
