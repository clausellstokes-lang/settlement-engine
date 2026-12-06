/**
 * @vitest-environment jsdom
 *
 * tests/ui/paletteSignedOutContract.test.jsx — the command palette offers no page a
 * signed-out visitor cannot open (P15, the sixteenth chair's site-defects lane A,
 * 2026-12-06).
 *
 * Measured on the e2e build, signed out, /compendium at 1440, Ctrl+K: the palette's
 * first rows offered "Account" beside Create and the Library. Account is the one
 * route the routing table guards for an account (guard 'auth'); choosing it sends a
 * signed-out visitor to sign in instead. The palette now reads the same guard the
 * router reads, so what it offers is what the visitor can open.
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, cleanup, screen } from '@testing-library/react';

vi.mock('../../src/hooks/useRoute.js', () => ({ navigate: vi.fn(), navigatePath: vi.fn() }));
vi.mock('../../src/lib/saves.js', () => ({ saves: { list: vi.fn(() => Promise.resolve([])) } }));

import { useStore } from '../../src/store/index.js';
import CommandPalette from '../../src/components/CommandPalette.jsx';

afterEach(() => { cleanup(); vi.clearAllMocks(); });

function pagesOffered(auth) {
  useStore.setState((s) => ({ auth: { ...s.auth, ...auth }, savedSettlementsLoaded: true, savedSettlements: [] }));
  render(<CommandPalette onClose={() => {}} />);
  return screen.getAllByRole('option').map((o) => o.querySelector('span')?.textContent);
}

describe('the palette offers what the visitor can open (P15)', () => {
  test('a signed-out visitor is not offered Account', () => {
    const offered = pagesOffered({ loading: false, tier: 'anon', user: null });
    expect(offered).toContain('Create');
    // anchored: `offered` holds Create (asserted on the line above), so the list is live.
    expect(offered).not.toContain('Account');
  });

  test('a signed-in account is offered Account', () => {
    const offered = pagesOffered({ loading: false, tier: 'free', user: { id: 'u1', email: 'gm@example.test' } });
    expect(offered).toContain('Account');
  });
});
