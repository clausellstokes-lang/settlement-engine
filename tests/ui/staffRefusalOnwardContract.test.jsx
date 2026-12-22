/**
 * @vitest-environment jsdom
 *
 * tests/ui/staffRefusalOnwardContract.test.jsx — the staff-only refusal gives one way
 * onward (P27, the sixteenth chair's site-defects lane A, 2026-12-06).
 *
 * Measured on the e2e build, a free account, /admin at 1440 and 390: "NOT THIS
 * ACCOUNT" and its sentence, and nothing else to do; the visitor's only ways out were
 * the header and Back. The chair's ruling: one link onward, in words the product
 * already prints. The words are the Create page's own call, "Forge a settlement"
 * (copy/en.js landing rungs), and the link goes to the Create page. It sells nothing,
 * and it is the same for every visitor, so the page is still no oracle for whether an
 * account is staff (tests/components/staffOnlyRoute.test.jsx keeps both of those).
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, cleanup, screen, fireEvent } from '@testing-library/react';

import { navigatePath } from '../../src/hooks/useRoute.js';
vi.mock('../../src/hooks/useRoute.js', () => ({ navigate: vi.fn(), navigatePath: vi.fn() }));

import StaffOnlyPage from '../../src/components/StaffOnlyPage.jsx';

afterEach(() => { cleanup(); vi.clearAllMocks(); });

// RE-AIMED (the second pass, rows 1017 and 1022): the page not found's sheet and its one gold press, to the home page; it was
// one underlined link, "Forge a settlement", 700 px from its sentence.
describe('the staff-only refusal (P27)', () => {
  test('it ends in one press onward, to the home page, in the words the product prints', () => {
    render(<StaffOnlyPage />);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Admin panel');
    expect(screen.getByRole('alert').textContent).toContain('Only the SettlementForge team can open this page.');
    expect(screen.queryAllByRole('link')).toEqual([]); // anchored: the heading and the press of the same page
    const presses = screen.getAllByRole('button');
    expect(presses.map((b) => b.textContent)).toEqual(['Go to the home page']);
    expect(presses[0].style.getPropertyValue('--blot-ink')).toBe('var(--oc-btn-blotgold)');
    fireEvent.click(presses[0]);
    expect(navigatePath).toHaveBeenCalledWith('/home');
  });
});
