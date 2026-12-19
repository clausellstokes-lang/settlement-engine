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

import { navigate } from '../../src/hooks/useRoute.js';
vi.mock('../../src/hooks/useRoute.js', () => ({ navigate: vi.fn(), navigatePath: vi.fn() }));

import StaffOnlyPage from '../../src/components/StaffOnlyPage.jsx';

afterEach(() => { cleanup(); vi.clearAllMocks(); });

describe('the staff-only refusal (P27)', () => {
  test('it ends in one link onward, to Create, in the words the product prints', () => {
    render(<StaffOnlyPage />);
    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(1);
    const [onward] = links;
    expect(onward.textContent).toBe('Forge a settlement');
    // RE-AIMED (CURES AFTER 7): STRICT L 1 unit (F): the Forge page's address is /forge (/create its alias)
    expect(onward.getAttribute('href')).toBe('/forge');
    expect(onward.style.color).toBe('inherit');
    expect(onward.style.textDecoration).toContain('underline');
    fireEvent.click(onward);
    expect(navigate).toHaveBeenCalledWith('generate');
  });
});
