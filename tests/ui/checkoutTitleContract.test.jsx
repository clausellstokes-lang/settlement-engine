/**
 * @vitest-environment jsdom
 *
 * tests/ui/checkoutTitleContract.test.jsx — the page after checkout titles itself by
 * its own state (P6, the sixteenth chair's site-defects lane A, 2026-12-06).
 *
 * Measured on the e2e build, signed out, /checkout/success with no session at 1440:
 * the tab read "Purchase Complete · SettlementForge" over the heading "We couldn’t
 * verify this dossier". The route's title was fixed in the routing table and knew
 * nothing of the page. The harness below mounts the page the way App does (the
 * page's effects first, then App's per-route head), so the title read here is the
 * one a visitor's tab shows.
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { useEffect } from 'react';
import { render, cleanup, screen } from '@testing-library/react';

vi.mock('../../src/lib/stripe.js', () => ({
  verifySingleDossierPurchase: vi.fn(() => new Promise(() => {})),
}));

import { applyDocumentHead } from '../../src/lib/seo.js';
import SingleDossierSuccessPage from '../../src/components/SingleDossierSuccessPage.jsx';

afterEach(() => { cleanup(); vi.clearAllMocks(); window.history.replaceState(null, '', '/'); });

function AsApp() {
  useEffect(() => { applyDocumentHead('dossier-success', {}); }, []);
  return <SingleDossierSuccessPage onSignUp={() => {}} onGenerateAnother={() => {}} />;
}

describe('the page after checkout titles itself by its state (P6)', () => {
  test('a purchase that could not be verified is not titled complete', () => {
    window.history.replaceState(null, '', '/checkout/success');
    render(<AsApp />);
    const heading = screen.getByRole('heading', { level: 1 }).textContent;
    expect(heading).toBe('This purchase could not be confirmed');
    expect(document.title).toBe(`${heading} · SettlementForge`);
  });

  test('a purchase being checked is titled by the check', () => {
    window.history.replaceState(null, '', '/checkout/success?session_id=cs_test&dt=tok');
    render(<AsApp />);
    const heading = screen.getByRole('heading', { level: 1 }).textContent;
    expect(heading).toBe('Confirming your purchase…');
    expect(document.title).toBe(`${heading} · SettlementForge`);
  });
});
