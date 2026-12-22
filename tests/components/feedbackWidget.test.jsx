/** @vitest-environment jsdom */
/**
 * feedbackWidget.test.jsx — the consolidated feedback surface (order W2-a-REVISED).
 *
 * The floating Feedback button was retired; the panel is now opened from the
 * footer's 'Feedback & support' control, which dispatches an app-wide
 * 'sf:open-feedback' event. These tests pin:
 *   · no floating button — nothing renders until the event opens the panel;
 *   · the panel opens on its heading and its note field, with no lead line (PLAIN REST 1, row 402);
 *   · a signed-in submission discloses the account attach AND posts the account's
 *     unique id (auth.user.id → support_messages.user_id) server-honest;
 *   · signed out there is no form: the mail address and the sign-in link (MEND 1 (F1)).
 */
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const mocks = vi.hoisted(() => ({
  state: { auth: { user: null }, generationId: null, lastSeed: null, generatedAt: null },
  insert: vi.fn(() => Promise.resolve({ error: null })),
  configured: true,
}));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.state);
  useStore.getState = () => mocks.state;
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({
  get isConfigured() { return mocks.configured; },
  supabase: { from: () => ({ insert: mocks.insert }) },
}));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));

import FeedbackWidget from '../../src/components/FeedbackWidget.jsx';
import { VIEW_GROUNDS } from '../../src/config/pageBackgrounds.js';
import { SUPPORT_EMAIL } from '../../src/copy/support.js';

afterEach(() => {
  cleanup();
  mocks.insert.mockClear();
  mocks.state.auth = { user: null };
  mocks.configured = true;
});

// RE-AIMED (POP-UPS 7, K1): the panel is the page /feedback, drawn at once: no 'sf:open-feedback' event opens it and no
// dialog stands; each case reads the page's heading where it read the dialog.
const pageShown = () => screen.findByRole('heading', { level: 1, name: 'Support' });

describe('FeedbackWidget — the feedback page (K1; was the footer-triggered panel, W2-a-REVISED)', () => {
  test('no floating button and no dialog: the page draws at once', async () => {
    render(<FeedbackWidget />);
    expect(screen.queryByRole('dialog')).toBeNull();
    // The old floating "Feedback" trigger button is gone.
    expect(screen.queryByRole('button', { name: /^feedback$/i })).toBeNull();
    expect(await pageShown()).toBeTruthy();
  });

  test('the page opens on its heading and its note field, no lead line', async () => {
    mocks.state.auth = { user: { id: 'acct-123', email: 'keeper@example.com' } };
    render(<FeedbackWidget />);
    expect(await pageShown()).toBeTruthy();
    expect(screen.getByText('Support')).toBeTruthy();
    // anchored: the dialog and its heading are proven above; the lead's matter stands in the Guide (ruling n).
    expect(screen.getByLabelText('Message')).toBeTruthy();
    expect(screen.queryByText('Tell us what you found, or ask a question.')).toBeNull();
  });

  test('signed out: no form, for the server takes a message from an account alone; the mail address and the sign-in link stand (MEND 1 (F1))', async () => {
    const { container } = render(<FeedbackWidget />);
    await pageShown();
    expect(container.querySelectorAll('input, textarea, form').length).toBe(0);
    expect(screen.queryByRole('button', { name: /^send/i })).toBeNull();
    expect(screen.getByRole('link', { name: SUPPORT_EMAIL }).getAttribute('href')).toBe(`mailto:${SUPPORT_EMAIL}`);
    const link = screen.getByRole('link', { name: 'Sign in' });
    expect(link.getAttribute('href')).toBe('/signin');
    expect(link.parentElement.textContent).toBe('Sign in to send a message here.');
    expect(container.textContent).not.toMatch(/Sent with/); // anchored: the page's two lines are read above
    fireEvent.click(link);
    expect(window.location.pathname).toBe('/signin');
    expect(mocks.insert).not.toHaveBeenCalled();
  });

  test('signed-in: discloses the account attach and posts user_id server-honest', async () => {
    mocks.state.auth = { user: { id: 'acct-123', email: 'keeper@example.com' } };
    render(<FeedbackWidget />);
    await pageShown();
    // The disclosure microcopy (same voice as the settlement-reference line).
    expect(screen.getByText("Sent with your account’s ID and email address.")).toBeTruthy();
    // No email field — the account email is used implicitly.
    expect(screen.queryByLabelText('Email')).toBeNull();
    // Submit and confirm the payload carries the account's unique id.
    fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'Great tool' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));
    await waitFor(() => expect(mocks.insert).toHaveBeenCalledTimes(1));
    expect(mocks.insert.mock.calls[0][0]).toMatchObject({
      user_id: 'acct-123',
      email: 'keeper@example.com',
    });
    expect(await screen.findByText('Message sent. Support answers in Account, under “Support”, and an email tells you when it has.')).toBeTruthy();
  });

  // Row 1011: this page shows no settlement; the reference is to the one that was open before.
  test('the reference line names the settlement last opened', async () => {
    mocks.state.auth = { user: { id: 'acct-123', email: 'keeper@example.com' } };
    mocks.state.generationId = 'gen-1';
    render(<FeedbackWidget />);
    await pageShown();
    mocks.state.generationId = null;
    expect(screen.getByText('Sent with a reference to the settlement you last opened.')).toBeTruthy();
  });

  // Row 1010: opened at its own address no other page has loaded the site's paper, so this one asks for it itself.
  test('the page asks for the paper its own row of the grounds names', () => {
    const src = readFileSync('src/components/FeedbackWidget.jsx', 'utf8');
    const sheets = [...src.matchAll(/^import '\.\.\/styles\/(.+?)';/gm)].map((m) => m[1]);
    expect(sheets).toEqual(['siteGrammar.css', 'siteWash.css', `wash/wash-${VIEW_GROUNDS.feedback.wash}.css`]);
  });

  // RULED-9 FW3's condition: the sent line follows only a write that did not fail.
  test('with no server set up nothing is written, so no sent line prints', async () => {
    mocks.configured = false;
    mocks.state.auth = { user: { id: 'acct-123', email: 'keeper@example.com' } };
    render(<FeedbackWidget />);
    await pageShown();
    fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'Great tool' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(await screen.findByText('The message was not sent. Try again.')).toBeTruthy();
    expect(screen.queryByText(/^Message sent\./)).toBeNull();
    expect(mocks.insert).not.toHaveBeenCalled();
  });
});
