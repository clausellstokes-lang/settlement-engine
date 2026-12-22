/** @vitest-environment jsdom */
/**
 * purchaseReferralRedeem.test.jsx — the purchase-flow riders (migration 107)
 * on PurchaseModal:
 *
 *   1. ORDER + NON-BLOCKING: with a referrer account ID typed, buying calls
 *      record_referral_intent BEFORE startCheckout, and a rejected intent
 *      surfaces as a note while checkout proceeds anyway.
 *   2. The explicit "Record referral" button lands the intent pre-checkout,
 *      and a later buy does NOT re-send it.
 *   3. The "Add a code" disclosure hands the typed code to startCheckout
 *      via options.redeemCode.
 *   4. A user with a prior referral row never sees the field.
 *
 * stripe.js is mocked with importOriginal so PRODUCTS stays the real active
 * catalog (the modal derives its pack buttons from it) while startCheckout is
 * observable; supabase.js is mocked at the client seam.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const mocks = vi.hoisted(() => ({
  calls: /** @type {string[]} */ ([]),
  rpc: vi.fn(),
  priorReferralRows: { data: [], error: null },
  startCheckout: vi.fn(),
  storeState: {
    creditBalance: 3,
    auth: { user: { id: 'u1', email: 'me@example.test' }, tier: 'free', isFounder: false },
    isElevated: () => false,
    savedSettlements: [],
    lifetimeNarrateCount: 0,
  },
}));

vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  withTimeout: (p) => p,
  supabase: {
    // RE-AIMED (POP-UPS 11): the pricing page also reads its live AI pricing by rpc on mount; that read is answered
    // here, outside the counted intent seam, so the order and count below are the riders' alone.
    rpc: (name, ...rest) => (name === 'get_ai_pricing' ? Promise.resolve({ data: null, error: null }) : mocks.rpc(name, ...rest)),
    // hasPriorReferral reads referrals directly (RLS-scoped select).
    from: () => ({
      select: () => ({
        eq: () => ({ limit: async () => mocks.priorReferralRows }),
      }),
    }),
    auth: { getSession: async () => ({ data: { session: {} } }) },
    functions: { invoke: async () => ({ data: null, error: null }) },
  },
}));

vi.mock('../../src/lib/stripe.js', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, startCheckout: (...a) => mocks.startCheckout(...a) };
});

vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(mocks.storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => mocks.storeState;
  return { useStore };
});
vi.mock('../../src/lib/founderSeats.js', () => ({ FOUNDER_SEAT_CAP: 30, fetchFounderSeatsRemaining: async () => 17 }));
// THE LAUNCH GATE is OPEN for this file: it pins the purchase controls' live
// behaviour, which is what launch restores. The closed state is pinned in
// tests/components/launchLock.pricing.test.jsx.
// RE-AIMED (POP-UPS 11): the open gate shows the launch controls too, as lib/launchGate.js's own launchControlsShown
// reads while purchases are open (the module's inner call does not see a mocked purchasesOpen).
vi.mock('../../src/lib/launchGate.js', async (importOriginal) => ({ ...(await importOriginal()), purchasesOpen: () => true, launchControlsShown: () => true }));

// RE-AIMED (POP-UPS 11, the chair's ruling of 17:12 UTC on 2026-12-21; the owner's word on the "Buy credits" part,
// "Remove this entirely"): the part's import is dropped. Both riders live on, on the pricing page (the same
// RedeemCodeField and ReferralIntentField, the same buy order): every case below is re-aimed there, its assertions the
// same; OLD the part, NEW the pricing page. The anchor "Balance" (the part's) becomes the pricing page's title.
import PricingPage from '../../src/components/PricingPage.jsx';
import { t } from '../../src/copy/index.js';

const renderSurface = () => render(<PricingPage onNavigate={() => {}} />);
const settled = () => screen.findByRole('heading', { level: 1, name: t('pricing.pageTitle') });

const REFERRER_LABEL = t('purchase.referredByLabel');

beforeEach(() => {
  sessionStorage.clear();
  mocks.calls.length = 0;
  mocks.rpc.mockReset();
  mocks.startCheckout.mockReset();
  mocks.priorReferralRows = { data: [], error: null };
  // Defaults: intent rejected (cap), checkout succeeds with no notice.
  mocks.rpc.mockImplementation(async () => {
    mocks.calls.push('intent');
    return { data: { ok: false, reason: 'referrer_cap_reached' }, error: null };
  });
  mocks.startCheckout.mockImplementation(async () => {
    mocks.calls.push('checkout');
    return { redeemNotice: null };
  });
});
afterEach(cleanup);

function firstPackButton() {
  return screen.getAllByRole('button', { name: /^Buy \d+ credits/ })[0];
}

describe('PurchaseModal — referral intent rider', () => {
  test('records intent BEFORE startCheckout and does not block on rejection', async () => {
    renderSurface();

    // The field appears once the async no-prior-referral check resolves.
    const field = await screen.findByLabelText(REFERRER_LABEL);
    fireEvent.change(field, { target: { value: 'SF-QQQQQQQ' } });

    fireEvent.click(firstPackButton());

    await waitFor(() => expect(mocks.startCheckout).toHaveBeenCalledTimes(1));
    // Intent strictly precedes checkout, and the rejection did not stop it.
    expect(mocks.calls).toEqual(['intent', 'checkout']);
    expect(mocks.rpc).toHaveBeenCalledWith(
      'record_referral_intent',
      { p_referrer_account_number: 'SF-QQQQQQQ' },
    );
    // The rejection reads as a calm inline note.
    await screen.findByText(t('purchase.referralCap'));
  });

  test('the explicit Record button lands the intent once; buying does not re-send', async () => {
    mocks.rpc.mockImplementation(async () => {
      mocks.calls.push('intent');
      return { data: { ok: true, referral_id: 'r1' }, error: null };
    });
    renderSurface();

    const field = await screen.findByLabelText(REFERRER_LABEL);
    fireEvent.change(field, { target: { value: 'sf-abc1234' } });
    fireEvent.click(screen.getByRole('button', { name: t('purchase.referredByRecord') }));

    await screen.findByText(t('purchase.referralRecorded'));
    expect(mocks.rpc).toHaveBeenCalledTimes(1);

    fireEvent.click(firstPackButton());
    await waitFor(() => expect(mocks.startCheckout).toHaveBeenCalledTimes(1));
    // Recorded once — checkout must not fire a second intent.
    expect(mocks.rpc).toHaveBeenCalledTimes(1);
  });

  test('a user with a prior referral never sees the field', async () => {
    mocks.priorReferralRows = { data: [{ id: 'r0' }], error: null };
    renderSurface();

    // Anchor on settled content, then confirm the field stayed hidden.
    await settled();
    await waitFor(() => expect(screen.queryByLabelText(REFERRER_LABEL)).toBeNull());
  });
});

describe('PurchaseModal — redeem-code rider', () => {
  test('the disclosure hands the typed code to startCheckout options', async () => {
    renderSurface();
    await settled();

    fireEvent.click(screen.getByRole('button', { name: t('purchase.haveCode') }));
    fireEvent.change(screen.getByLabelText(t('purchase.codeLabel')), {
      target: { value: 'SFC-TESTTESTTEST' },
    });

    fireEvent.click(firstPackButton());
    await waitFor(() => expect(mocks.startCheckout).toHaveBeenCalledTimes(1));
    expect(mocks.startCheckout).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ redeemCode: 'SFC-TESTTESTTEST' }),
    );
  });

  // Sheet 7, row 726: the code is answered where it is typed, before any checkout.
  test.each([
    [{ valid: true, kind: 'free_month' }, 'Code accepted. It pays for a month of Cartographer.'],
    [{ valid: true, kind: 'credits' }, 'Code accepted. Its credits are added once you pay.'],
    [{ valid: false, reason: 'already_used' }, 'This account has used that code.'],
    [{ valid: false, reason: 'invalid_code' }, 'That code is not valid. Check it and try again.'],
  ])('a code entered is answered under its field: %o', async (answer, line) => {
    mocks.rpc.mockImplementation(async () => ({ data: answer, error: null }));
    renderSurface();
    await settled();
    fireEvent.click(screen.getByRole('button', { name: t('purchase.haveCode') }));
    fireEvent.change(screen.getByLabelText(t('purchase.codeLabel')), { target: { value: ' SFC-ONE ' } });
    expect((await screen.findByText(line, {}, { timeout: 3000 })).getAttribute('role')).toBe('status');
    expect(mocks.rpc.mock.calls).toEqual([['validate_redeem_code', { p_code: 'SFC-ONE' }]]);
    expect(mocks.startCheckout).not.toHaveBeenCalled(); // anchored: the answer is read two lines above
    // the line is that code's alone: another code typed over it stands without it
    fireEvent.change(screen.getByLabelText(t('purchase.codeLabel')), { target: { value: 'SFC-TWO' } });
    expect(screen.queryByText(line)).toBeNull();
  });

  // Row 726: a code belongs to an account, so a signed-out reader's is not asked about, and nothing is said of it.
  test('a signed-out reader\'s code is not checked and gets no line', async () => {
    const was = mocks.storeState.auth;
    mocks.storeState.auth = { user: null, tier: 'anon', isFounder: false };
    mocks.rpc.mockImplementation(async () => ({ data: { valid: false, reason: 'invalid_code' }, error: null }));
    try {
      renderSurface();
      fireEvent.click(await screen.findByRole('button', { name: t('purchase.haveCode') }));
      const field = screen.getByLabelText(t('purchase.codeLabel'));
      fireEvent.change(field, { target: { value: 'SFC-ONE' } });
      await new Promise((r) => { setTimeout(r, 900); }); // past the rest the field waits for (RedeemCodeField.jsx CHECK_AFTER_MS)
      expect(field.value).toBe('SFC-ONE');
      expect(mocks.rpc.mock.calls).toEqual([]);
      expect(screen.queryByRole('status')).toBeNull(); // anchored: the field holds the code, read above
    } finally { mocks.storeState.auth = was; }
  });

  test('a code stashed by the Account page pre-fills the open disclosure', async () => {
    sessionStorage.setItem('sf_pending_redeem_code', 'SFC-FROMACCOUNTX');
    renderSurface();
    await settled();

    // Pre-expanded: the input is already visible with the stashed code.
    expect(screen.getByLabelText(t('purchase.codeLabel')).value).toBe('SFC-FROMACCOUNTX');
  });
});
