/**
 * @vitest-environment jsdom
 *
 * tests/ui/accountTickets.test.jsx — Phase A5 user-facing Support contract.
 *
 * Proves (the A5 user UI TEST GATE):
 *   • The Support section shows the FAQ FIRST (self-resolve), then "My tickets".
 *   • It lists the caller's tickets (number + status) via list_my_tickets.
 *   • "New ticket" → create form → create_ticket is called with the form values.
 *   • Opening a ticket loads the thread (list_ticket_thread) and the thread
 *     contains ONLY user-visible events — an internal note never appears (the
 *     server never returns it; the client renders what it gets).
 *
 * supabase.functions.invoke('account-actions', …) is mocked; we assert on the
 * action names/payloads.
 */

import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';

afterEach(cleanup);

const invoke = vi.fn();
vi.mock('../../src/lib/supabase.js', () => ({
  supabase: { functions: { invoke: (...a) => invoke(...a) } },
}));

const MY_TICKETS = [
  { id: 't-1', ticket_number: 'SF-000001', subject: 'My town vanished', status: 'assigned', category: 'bug', priority: 'high', linked_faq: null },
];
// The thread payload the SERVER returns to an owner: user-visible events only.
// (An internal note is never in this list — the RPC strips it server-side.)
const OWNER_THREAD = [
  { id: 'e-1', author_role: 'user', kind: 'user_reply', visibility: 'user', body: 'please help' },
  { id: 'e-2', author_role: 'support', kind: 'user_reply', visibility: 'user', body: 'looking into it' },
];

function routeInvoke() {
  return vi.fn(async (_fn, { body }) => {
    switch (body.action) {
      case 'list_my_tickets':
        return { data: { tickets: MY_TICKETS }, error: null };
      case 'list_ticket_thread':
        return { data: { events: OWNER_THREAD }, error: null };
      case 'create_ticket':
        return { data: { ticket: { id: 't-2', ticket_number: 'SF-000002', status: 'new' } }, error: null };
      case 'reply_ticket':
        return { data: { event: { id: 'e-3' } }, error: null };
      default:
        return { data: { success: true }, error: null };
    }
  });
}

async function importSection() {
  return (await import('../../src/components/account/AccountSupportSection.jsx')).default;
}

beforeEach(() => {
  invoke.mockReset();
  invoke.mockImplementation(routeInvoke());
});

describe('A5 — Account Support section (FAQ-first + tickets)', () => {
  test('renders the FAQ FIRST, above the ticket workflow', async () => {
    const Section = await importSection();
    render(<Section auth={{ user: { email: 'alice@example.com' } }} />);
    // The FAQ heading + at least one FAQ question are present.
    expect(screen.getByText(/frequently asked questions/i)).toBeTruthy();
    // "My tickets" comes after the FAQ in document order.
    const faqHeading = screen.getByText(/frequently asked questions/i);
    const myTickets = screen.getByText(/my tickets/i);
    // compareDocumentPosition: FOLLOWING (4) means myTickets is after faqHeading.
    expect(faqHeading.compareDocumentPosition(myTickets) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  test('lists my tickets (number + status) via list_my_tickets', async () => {
    const Section = await importSection();
    render(<Section auth={{ user: { email: 'alice@example.com' } }} />);
    fireEvent.click(screen.getByRole('button', { name: /reload/i }));
    expect(await screen.findByText('SF-000001')).toBeTruthy();
    expect(screen.getByText('My town vanished')).toBeTruthy();
    expect(invoke).toHaveBeenCalledWith('account-actions', { body: { action: 'list_my_tickets' } });
  });

  test('loads existing tickets on mount — no Refresh click required', async () => {
    const Section = await importSection();
    render(<Section auth={{ user: { email: 'alice@example.com' } }} />);
    // Without touching Refresh, the owner's ticket must appear (the mount effect
    // fires list_my_tickets). Before the fix the user saw "No tickets yet".
    expect(await screen.findByText('SF-000001')).toBeTruthy();
    expect(screen.getByText('My town vanished')).toBeTruthy();
    expect(screen.queryByText(/no tickets yet/i)).toBeNull();
    expect(invoke).toHaveBeenCalledWith('account-actions', { body: { action: 'list_my_tickets' } });
  });

  test('"New ticket" creates a ticket via create_ticket with the form values', async () => {
    const Section = await importSection();
    render(<Section auth={{ user: { email: 'alice@example.com' } }} />);
    fireEvent.click(screen.getByRole('button', { name: /new ticket/i }));

    fireEvent.change(screen.getByLabelText(/subject/i), { target: { value: 'Refund please' } });
    fireEvent.change(screen.getByLabelText(/describe your issue/i), { target: { value: 'I was double charged' } });
    fireEvent.change(screen.getByLabelText(/^category$/i), { target: { value: 'billing' } });

    fireEvent.click(screen.getByRole('button', { name: /create ticket/i }));

    await waitFor(() => {
      expect(invoke).toHaveBeenCalledWith('account-actions', expect.objectContaining({
        body: expect.objectContaining({
          action: 'create_ticket',
          subject: 'Refund please',
          message: 'I was double charged',
          category: 'billing',
        }),
      }));
    });
  });

  test('opening a ticket shows the thread with ONLY user-visible events (no internal note)', async () => {
    const Section = await importSection();
    render(<Section auth={{ user: { email: 'alice@example.com' } }} />);
    fireEvent.click(screen.getByRole('button', { name: /reload/i }));
    const row = await screen.findByText('My town vanished');
    fireEvent.click(row);

    // Both user-visible events render.
    expect(await screen.findByText('please help')).toBeTruthy();
    expect(screen.getByText('looking into it')).toBeTruthy();
    // No internal note text is present (the server never returned one).
    expect(screen.queryByText(/internal/i)).toBeNull();
    expect(invoke).toHaveBeenCalledWith('account-actions', { body: { action: 'list_ticket_thread', ticketId: 't-1' } });
  });

  test('a direct operator-message reply opens a prelinked account ticket', async () => {
    const Section = await importSection();
    render(<Section operatorMessage={{ id: 'message-7', kind: 'direct', subject: 'A concern about your gallery item' }} />);

    expect((await screen.findByRole('status')).textContent).toBe('This ticket is about a message from SettlementForge.');
    expect(screen.getByLabelText(/subject/i).value).toBe('Re: A concern about your gallery item');
    expect(screen.getByLabelText(/^category$/i).value).toBe('account');
    fireEvent.change(screen.getByLabelText(/describe your issue/i), { target: { value: 'Here is the context.' } });
    fireEvent.click(screen.getByRole('button', { name: /create ticket/i }));

    await waitFor(() => expect(invoke).toHaveBeenCalledWith('account-actions', expect.objectContaining({
      body: expect.objectContaining({
        action: 'create_ticket',
        links: expect.objectContaining({ operator_message_id: 'message-7' }),
        metadata: expect.objectContaining({ operator_message_id: 'message-7' }),
      }),
    })));
    expect(screen.queryByRole('status')).toBeNull();
  });
});

// NEW WORDS 13, row 908: what the edge says is for the log; each act that fails has the page's own line.
describe('a failed act prints the page\'s own line, never the program\'s words', () => {
  const RAW = 'Edge Function returned a non-2xx status code';
  const failing = (action) => invoke.mockImplementation(async (fn, args) => (args.body.action === action
    ? { data: null, error: new Error(RAW) } : routeInvoke()(fn, args)));
  const said = async (line) => {
    expect((await screen.findByRole('alert')).textContent).toBe(line);
    expect(document.body.textContent).not.toContain(RAW); // anchored: the page's own line is read just above
  };
  beforeEach(() => { vi.spyOn(console, 'error').mockImplementation(() => {}); });
  afterEach(() => { vi.restoreAllMocks(); });

  test('the list', async () => {
    failing('list_my_tickets');
    const Section = await importSection();
    render(<Section />);
    await said('Your tickets did not load. Press “Reload”.');
  });

  test('a ticket opened, and a reply', async () => {
    failing('list_ticket_thread');
    const Section = await importSection();
    render(<Section />);
    fireEvent.click(await screen.findByText('My town vanished'));
    await said('This ticket did not load. Go back to tickets and open it again.');
    failing('reply_ticket');
    fireEvent.change(screen.getByLabelText('Your reply'), { target: { value: 'Hello' } });
    fireEvent.click(screen.getByRole('button', { name: 'Reply' }));
    await waitFor(() => expect(screen.getByRole('alert').textContent).toBe('Your reply was not sent. Try again.'));
  });

  test('a new ticket', async () => {
    failing('create_ticket');
    const Section = await importSection();
    render(<Section />);
    fireEvent.click(screen.getByRole('button', { name: 'New ticket' }));
    fireEvent.change(screen.getByLabelText('Subject'), { target: { value: 'Hi' } });
    fireEvent.change(screen.getByLabelText(/Message|Describe your issue/), { target: { value: 'There' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create ticket' }));
    await said('Your ticket was not created. Try again.');
  });
});
