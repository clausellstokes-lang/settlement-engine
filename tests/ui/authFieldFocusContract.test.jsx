/**
 * @vitest-environment jsdom
 *
 * tests/ui/authFieldFocusContract.test.jsx — the sign-in family's typed fields draw
 * the house's focus mark (P2, the sixteenth chair's site-defects lane A, 2026-12-06).
 *
 * The house draws ONE focus mark for every control: `*:focus-visible` in
 * src/styles/a11y.css (a 3px ring in --sf-focus), and that stylesheet's own header
 * says a component must not override it with `outline: none`. (A field you write in has taken the thick
 * line of its own there instead of the ring since the owner's order of 2026-12-23; an inline outline would
 * still beat it.) The auth primitives'
 * Input carried exactly that inline, and an inline declaration beats the stylesheet,
 * so the Email address and Password fields on /signin (and every field of the family
 * that renders through this primitive) took keyboard focus with no mark at all:
 * measured on the e2e build at 1440 and 390, focus-visible true, outline-style none,
 * border unchanged.
 *
 * jsdom applies no stylesheet, so this pins the half that can be read here: the
 * field's own inline style leaves `outline` unset, which is what lets the global
 * ring through. The ring itself is the a11y stylesheet's and is pinned there.
 */
import { describe, test, expect, afterEach } from 'vitest';
import { render, cleanup, screen } from '@testing-library/react';
import { Input } from '../../src/components/auth/authUI.jsx';

afterEach(cleanup);

describe('the sign-in family fields leave the house focus ring in place (P2)', () => {
  function fieldOf(type, label) {
    render(<Input type={type} placeholder={label} label={label} value="" onChange={() => {}} />);
    const field = screen.getAllByLabelText(label).find((el) => el.tagName === 'INPUT');
    expect(field).toBeTruthy();
    expect(field.style.outline).toBe('');
    expect(field.style.outlineStyle).toBe('');
  }
  test('the email field sets no inline outline of its own', () => fieldOf('email', 'Email address'));
  test('the password field sets no inline outline of its own', () => fieldOf('password', 'Password'));
});
