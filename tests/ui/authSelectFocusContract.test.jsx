/**
 * @vitest-environment jsdom
 *
 * tests/ui/authSelectFocusContract.test.jsx — the security-question selects at sign-up
 * leave the house focus mark in place (the sixteenth chair's site-defects lane A,
 * 2026-12-06; SITE-DEFECTS A's note 4, P2's rule carried to the select).
 *
 * The house draws ONE focus mark for every control: `*:focus-visible` in
 * src/styles/a11y.css. P2 found the auth Input setting `outline: none` inline, which
 * beats that stylesheet, so the Email address and Password fields took keyboard focus
 * with no mark. The auth Select, which draws the two security-question pickers on
 * /register, carried the same inline rule. Those pickers do not render on the build
 * with no backend, so this proves it at the component: it renders the sign-up's own
 * question fields, gives a picker focus, and reads the style that would beat the ring.
 * jsdom applies no stylesheet; the ring itself is a11y.css's and is pinned there.
 */
import { describe, test, expect, afterEach } from 'vitest';
import { render, cleanup, screen } from '@testing-library/react';
import { t } from '../../src/copy/index.js';
import SecurityQuestionsFields from '../../src/components/auth/SecurityQuestionsFields.jsx';

afterEach(cleanup);

const noop = () => {};

describe('the sign-up question pickers leave the house focus ring in place', () => {
  test('each question picker takes focus with no inline outline of its own', () => {
    render(
      <SecurityQuestionsFields q1="" a1="" q2="" a2="" setQ1={noop} setA1={noop} setQ2={noop} setA2={noop} />,
    );
    for (const key of ['auth.security.question1', 'auth.security.question2']) {
      const picker = screen.getByRole('combobox', { name: t(key) });
      picker.focus();
      expect(document.activeElement, key).toBe(picker);
      expect(picker.style.outline, key).toBe('');
      expect(picker.style.outlineStyle, key).toBe('');
    }
  });
});
