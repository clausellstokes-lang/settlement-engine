/**
 * @vitest-environment jsdom
 *
 * tests/ui/accountSubscriptionNameContract.test.jsx — the Account page names its
 * subscription section one way (section g of the words-by-page digest, the sixteenth
 * chair's site-defects lane A, 2026-12-06).
 *
 * Measured on the e2e build, a paid account, /account?section=subscription at 1440:
 * the section list said "Subscription" and the section's own heading said
 * "Subscription & Credits". One thing, one name: the heading takes the list's word,
 * which the Account page's help already uses ("the Subscription panel").
 */
import { describe, test, expect } from 'vitest';
import { t } from '../../src/copy/index.js';
import { ACCOUNT_SECTIONS } from '../../src/components/account/AccountNav.jsx';

describe('the subscription section has one name on the Account page (section g)', () => {
  test('its heading is the word the section list prints', () => {
    const listed = ACCOUNT_SECTIONS.find((s) => s.id === 'subscription').label;
    expect(listed).toBe('Subscription');
    expect(t('account.subscriptionHeading')).toBe(listed);
  });
});
