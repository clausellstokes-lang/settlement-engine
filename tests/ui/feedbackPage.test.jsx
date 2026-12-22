/** @vitest-environment jsdom */
/**
 * feedbackPage.test.jsx: K1, FEEDBACK AND SUPPORT IS A PAGE (POP-UPS 7, unit (5); the owner's order of 13:01:52 UTC on
 * 2026-12-20: the sign-in is the one pop-up the site keeps; the measure's move: "a page; torn edge off"). The footer's
 * "Feedback & support" is a link to the page `/feedback` as the footer's other links are; the page draws the panel's own
 * heading, fields and words in the page's flow: no corner layer, no dialog, no torn paper, no Close.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

const mocks = vi.hoisted(() => ({ state: { auth: { user: null }, generationId: null, lastSeed: null, generatedAt: null } }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.state);
  useStore.getState = () => mocks.state;
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: false, supabase: null }));

import FeedbackWidget from '../../src/components/FeedbackWidget.jsx';
import LegalRibbonRow from '../../src/components/footer/LegalRibbonRow.jsx';
import { resolveLocation, viewToPath } from '../../src/lib/routes.js';
import { t } from '../../src/copy/index.js';

afterEach(cleanup);

describe('K1: feedback and support, a page', () => {
  test('the address /feedback is the view feedback, and back', () => {
    expect(resolveLocation('/feedback').view).toBe('feedback');
    expect(viewToPath('feedback')).toBe('/feedback');
  });

  test('the page draws at once in the flow: its heading, its fields; no dialog, no fixed layer, no torn paper, no Close', () => {
    // RE-AIMED (this lane's merge of the mending lane, MEND 1 (F1)): the form is an account's, sent with its own address.
    mocks.state.auth = { user: { id: 'u1', email: 'keeper@example.com' } };
    const { container } = render(<FeedbackWidget />);
    mocks.state.auth = { user: null };
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('heading', { level: 1, name: 'Support' })).toBeTruthy();
    expect(screen.getByLabelText('Message')).toBeTruthy();
    expect(screen.queryByLabelText('Email')).toBeNull(); // anchored: the message field above
    expect(screen.getByRole('button', { name: 'Send' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /close/i })).toBeNull();
    expect(container.querySelector('[data-paper-pop]')).toBeNull();
    expect([...container.querySelectorAll('*')].some((el) => el.style.position === 'fixed')).toBe(false);
  });

  test("the footer's Feedback & support is a link to the page; a plain click navigates in place", () => {
    const onNavigate = vi.fn();
    render(<LegalRibbonRow isMobile={false} onNavigate={onNavigate} />);
    const link = screen.getByText(t('footer.contact')).closest('a');
    expect(link).toBeTruthy();
    expect(link.getAttribute('href')).toBe('/feedback');
    fireEvent.click(link);
    expect(onNavigate).toHaveBeenCalledWith('feedback');
  });
});
