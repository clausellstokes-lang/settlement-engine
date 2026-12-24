/** @vitest-environment jsdom */

import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const invoke = vi.hoisted(() => vi.fn());

vi.mock('../../src/lib/supabase.js', () => ({
  supabase: { functions: { invoke } },
}));

import AdminOperationalHealthPanel from '../../src/components/admin/AdminOperationalHealthPanel.jsx';

function healthResponse(attention = []) {
  return {
    data: {
      health: {
        schemaVersion: 1,
        severity: attention.length ? 'critical' : 'healthy',
        healthy: attention.length === 0,
        accountDeletion: { open: 0, due: 0 },
        paymentRefund: {
          open: attention.length,
          requiresAction: attention.length,
        },
        stripeWebhook: { processing: 0, staleLeases: 0 },
      },
      attention,
      refreshedAt: '2026-07-24T12:00:00.000Z',
    },
    error: null,
  };
}

describe('AdminOperationalHealthPanel', () => {
  beforeEach(() => {
    invoke.mockReset();
  });

  afterEach(() => cleanup());

  it('renders factual queue health and keeps acknowledgement separate from resolution', async () => {
    const item = {
      source: 'payment_refund',
      obligation_key: 'pi_attention',
      status: 'requires_action',
      attempts: 3,
      age_seconds: 7200,
      reason: 'requires_action',
      acknowledged_at: null,
      acknowledgement_note: null,
    };
    invoke.mockImplementation((_slug, { body }) => {
      if (body.action === 'get_operational_health') {
        return Promise.resolve(healthResponse([item]));
      }
      if (body.action === 'acknowledge_operational_obligation') {
        return Promise.resolve({
          data: { success: true, acknowledged: true },
          error: null,
        });
      }
      throw new Error(`unexpected action ${body.action}`);
    });

    render(<AdminOperationalHealthPanel />);

    expect(await screen.findByText('Something needs you')).toBeTruthy();
    expect(screen.getAllByText('Payment refund').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Needs action in Stripe').length).toBeGreaterThan(0);
    expect(screen.getByText('2 hours')).toBeTruthy();

    fireEvent.change(
      screen.getByLabelText('Note on Payment refund'),
      { target: { value: 'Stripe support case opened' } },
    );
    fireEvent.click(screen.getByRole('button', { name: 'Mark as seen' }));

    await waitFor(() => {
      expect(invoke).toHaveBeenCalledWith('admin-actions', {
        body: {
          action: 'acknowledge_operational_obligation',
          obligationSource: 'payment_refund',
          obligationKey: 'pi_attention',
          note: 'Stripe support case opened',
          clear: false,
        },
      });
    });
    // The panel reloads authoritative health; it never removes the row
    // optimistically or labels the acknowledgement "resolved."
    expect(screen.queryByText('Resolved')).toBeNull();
  });

  it('shows an honest empty state only after a healthy response', async () => {
    invoke.mockResolvedValue(healthResponse([]));
    render(<AdminOperationalHealthPanel />);

    expect(await screen.findByText('All well')).toBeTruthy();
    expect(screen.getAllByText('Nothing open.').length).toBeGreaterThan(0);
    expect(screen.getByText('Read on 24 Jul 2026,', { exact: false })).toBeTruthy();
  });

  it('surfaces a failed operator read without inventing a healthy state', async () => {
    invoke.mockResolvedValue({
      data: null,
      error: new Error('network down'),
    });
    render(<AdminOperationalHealthPanel />);

    expect((await screen.findByRole('alert')).textContent).toContain('This did not load. Press “Reload”.');
    expect(screen.queryByText(/network down/)).toBeNull(); // anchored: the page's own line is found above
    expect(screen.queryByText('All well')).toBeNull();
  });
});

// ── T7 survey (2026-10-30): Clear sends clear:true; a stale acknowledgement
//    (the server's 409 "no longer active") is shown, not swallowed. ──
describe('AdminOperationalHealthPanel — clear and refusal (T7 survey)', () => {
  beforeEach(() => { invoke.mockReset(); });
  afterEach(() => cleanup());

  const ackedRow = {
    source: 'payment_refund', obligation_key: 'refund:1', status: 'requires_action', attempts: 2,
    age_seconds: 4000, reason: 'manual_review', acknowledged_at: '2026-07-24T11:00:00.000Z', acknowledgement_note: 'on it',
  };

  it('Clear sends the clear flag with the opaque identity', async () => {
    invoke.mockImplementation(async (_fn, { body }) => (body.action === 'get_operational_health'
      ? healthResponse([ackedRow])
      : { data: { success: true, acknowledged: false }, error: null }));
    render(<AdminOperationalHealthPanel />);
    fireEvent.click(await screen.findByRole('button', { name: /^mark as not seen$/i }));
    await waitFor(() => expect(invoke).toHaveBeenCalledWith('admin-actions', { body: {
      action: 'acknowledge_operational_obligation', obligationSource: 'payment_refund', obligationKey: 'refund:1', note: null, clear: true,
    } }));
  });

  it('a refused acknowledgement is shown', async () => {
    invoke.mockImplementation(async (_fn, { body }) => (body.action === 'get_operational_health'
      ? healthResponse([{ ...ackedRow, acknowledged_at: null, acknowledgement_note: null }])
      : { data: { error: 'Operational obligation is no longer active' }, error: null }));
    render(<AdminOperationalHealthPanel />);
    fireEvent.click(await screen.findByRole('button', { name: /^mark as seen$/i }));
    expect((await screen.findByRole('alert')).textContent).toContain('The mark was not saved. Try again.');
  });
});
