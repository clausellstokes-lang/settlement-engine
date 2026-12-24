/**
 * @vitest-environment jsdom
 *
 * campaignSyncChip.test.jsx — Track K §C3 pin: the outbox status chip.
 *
 * The pre-C3 CampaignSyncBanner (a boolean fail banner keyed on campaignSyncError)
 * evolves into the durable-outbox reconcile surface. This migrates + extends its
 * contract:
 *   • silent when nothing is queued and nothing failed;
 *   • a POLITE live region while writes are merely syncing (no Retry needed);
 *   • an ASSERTIVE alert with the failed count + a Retry action when writes park;
 *   • Retry / Dismiss wire to the store actions.
 * a11y posture is preserved: it stays a live region throughout.
 */
import { afterEach, describe, test, expect, vi } from 'vitest';
import { render, cleanup, screen, fireEvent } from '@testing-library/react';
import { useStore } from '../../src/store/index.js';
import CampaignSyncBanner from '../../src/components/CampaignSyncBanner.jsx';

afterEach(() => {
  cleanup();
  // Restore a clean, non-alerting store state between tests.
  useStore.setState({
    campaignSyncError: null,
    campaignLoadError: null,
    outboxStatus: { queued: 0, failed: 0, inflight: 0 },
  });
});

describe('CampaignSyncBanner — outbox status chip', () => {
  test('renders nothing when nothing is queued and nothing failed', () => {
    useStore.setState({ campaignSyncError: null, outboxStatus: { queued: 0, failed: 0, inflight: 0 } });
    const { container } = render(<CampaignSyncBanner />);
    expect(container.firstChild).toBeNull();
  });

  test('while syncing (no failures) it is a POLITE live region with no Retry', () => {
    useStore.setState({ campaignSyncError: null, outboxStatus: { queued: 2, failed: 0, inflight: 1 } });
    render(<CampaignSyncBanner />);
    const region = screen.getByRole('status');
    expect(region.getAttribute('aria-live')).toBe('polite');
    // 2 queued + 1 inflight = 3 syncing.
    expect(region.textContent).toBe('Saving 3 changes…'); // RE-AIMED (the second pass, row 1018)
    expect(screen.queryByText('Try again')).toBeNull();
  });

  test('on failure it is an ASSERTIVE alert with the failed count + Retry + Dismiss', () => {
    useStore.setState({
      campaignSyncError: 'Some changes were not saved to your account. Check your connection, then try again.',
      outboxStatus: { queued: 0, failed: 2, inflight: 0 },
    });
    render(<CampaignSyncBanner />);
    const region = screen.getByRole('alert');
    expect(region.getAttribute('aria-live')).toBe('assertive');
    expect(region.textContent).toContain('2 changes were not saved to your account. Check your connection, then try again.');
    expect(screen.getByText('Try again')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Dismiss' })).toBeTruthy();
  });

  test('failed count alone (no message) still raises the alert with Retry', () => {
    useStore.setState({ campaignSyncError: null, outboxStatus: { queued: 1, failed: 1, inflight: 0 } });
    render(<CampaignSyncBanner />);
    const region = screen.getByRole('alert');
    // RE-AIMED (the second pass, row 1018): the failure alone, without what is still being saved.
    expect(region.textContent).toContain('1 change was not saved to your account. Check your connection, then try again.');
    expect(region.textContent).not.toMatch(/saving|\(/i); // anchored: the sentence above
    expect(screen.getByText('Try again')).toBeTruthy();
  });

  test('one change is said as one, and a failure with no count says "Some changes"', () => {
    useStore.setState({ campaignSyncError: null, outboxStatus: { queued: 1, failed: 0, inflight: 0 } });
    render(<CampaignSyncBanner />);
    expect(screen.getByRole('status').textContent).toBe('Saving 1 change…');
    cleanup();
    const SOME = 'Some changes were not saved to your account. Check your connection, then try again.';
    useStore.setState({ campaignSyncError: SOME, outboxStatus: { queued: 0, failed: 0, inflight: 0 } });
    render(<CampaignSyncBanner />);
    expect(screen.getByRole('alert').textContent).toContain(SOME);
  });

  test('Retry and Dismiss invoke the store actions', () => {
    const retryOutbox = vi.fn();
    const clearCampaignSyncError = vi.fn();
    useStore.setState({
      campaignSyncError: 'boom',
      outboxStatus: { queued: 0, failed: 1, inflight: 0 },
      retryOutbox,
      clearCampaignSyncError,
    });
    render(<CampaignSyncBanner />);
    fireEvent.click(screen.getByText('Try again'));
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(retryOutbox).toHaveBeenCalledTimes(1);
    expect(clearCampaignSyncError).toHaveBeenCalledTimes(1);
  });

  test('strict campaign admission failure is visible and Retry reloads safely', () => {
    const loadCampaigns = vi.fn(async () => []);
    const retryOutbox = vi.fn(async () => []);
    useStore.setState({
      auth: { ...useStore.getState().auth, tier: 'premium' },
      campaignSyncError: null,
      campaignLoadError: {
        code: 'campaign_admission_unavailable',
        message: 'Your campaigns did not load. Check your connection, then try again.',
      },
      outboxStatus: { queued: 0, failed: 0, inflight: 0 },
      loadCampaigns,
      retryOutbox,
    });

    render(<CampaignSyncBanner />);
    expect(screen.getByRole('alert').textContent).toMatch(/Your campaigns did not load\. Check your connection, then try again\./);
    fireEvent.click(screen.getByText('Try again'));
    expect(loadCampaigns).toHaveBeenCalledTimes(1);
    expect(retryOutbox).toHaveBeenCalledTimes(1);

    // A plan without campaigns has none that could fail to load: nothing is said.
    cleanup();
    useStore.setState({ auth: { ...useStore.getState().auth, tier: 'free' } });
    expect(render(<CampaignSyncBanner />).container.firstChild).toBeNull();
  });
});
