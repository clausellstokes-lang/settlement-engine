/** @vitest-environment jsdom */
/**
 * accountKeysShown.test.jsx (NEW WORDS 13, row 944): "AI provider and keys" is not drawn, nor named in Account's list, while "Ask the
 * Surveyor" is hidden: nothing that is open today uses a saved key. An account that has one saved sees the section, to remove it. The
 * one switch that opens "Ask the Surveyor" brings the section back.
 */
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';

const h = vi.hoisted(() => ({ status: vi.fn(), shown: false }));
vi.mock('../../src/lib/surveyorByok.js', async (importOriginal) => ({ .../** @type {any} */ (await importOriginal()), getByokStatus: () => h.status(), getSurveyorSettings: async () => null }));
vi.mock('../../src/lib/launchGate.js', async (importOriginal) => ({ .../** @type {any} */ (await importOriginal()), surveyorButtonShown: () => h.shown }));

import { useStore } from '../../src/store/index.js';
import AccountPage from '../../src/components/AccountPage.jsx';

const NAME = 'AI provider and keys';
beforeEach(() => {
  h.shown = false; h.status.mockReset().mockResolvedValue([]);
  useStore.setState((s) => ({ auth: { ...s.auth, user: { id: 'u1', email: 'gm@example.test' }, tier: 'premium', role: 'user', loading: false } }));
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const open = () => render(<AccountPage routeSection="ai" onNavigateAdmin={() => {}} />);
const listed = () => screen.queryByRole('link', { name: NAME });

test('hidden with "Ask the Surveyor", and the address of the section falls to Profile', async () => {
  open();
  await waitFor(() => expect(h.status).toHaveBeenCalled());
  await new Promise((r) => setTimeout(r, 0));
  expect(screen.getByRole('heading', { level: 2, name: 'Profile' })).toBeTruthy();
  expect(listed()).toBeNull(); // anchored: the page is drawn, at Profile
});

test('an account with a key saved sees it whole, and can remove the key', async () => {
  h.status.mockResolvedValue([{ provider: 'anthropic', has_key: true, health: 'healthy' }]);
  open();
  expect(await screen.findByRole('heading', { level: 2, name: NAME })).toBeTruthy();
  expect(listed()).toBeTruthy();
  expect(await screen.findByRole('button', { name: 'Remove' })).toBeTruthy();
});

test('the one switch brings it back', async () => {
  h.shown = true;
  open();
  expect(await screen.findByRole('heading', { level: 2, name: NAME })).toBeTruthy();
});

test('a reading that failed keeps the section, with its own line', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  h.status.mockRejectedValue(new Error('down'));
  open();
  expect(await screen.findByRole('heading', { level: 2, name: NAME })).toBeTruthy();
  expect(await screen.findByText('Your key and caps did not load. Reload the page.')).toBeTruthy();
  expect(listed()).toBeTruthy();
});
