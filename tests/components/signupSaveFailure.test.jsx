/** @vitest-environment jsdom */
/**
 * Row 1026 of the second pass: a person signs in for one thing, to keep this settlement. Where that save does not go through,
 * the Save line says so in its own two sentences, over that settlement alone, until the next press.
 */
import React from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';

const H = vi.hoisted(() => ({ fail: null }));
vi.mock('../../src/lib/saves.js', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, saves: { ...actual.saves, list: vi.fn(async () => []), save: vi.fn(async () => { if (H.fail) throw new Error(H.fail); return 'save-1'; }) } };
});
vi.mock('../../src/store/saveMoments.js', () => ({ recordSaveMomentForActiveSave: vi.fn(async () => {}) }));

import { useStore, registerAuthIntentHandlers } from '../../src/store/index.js';
import { SaveToLibraryButton } from '../../src/components/generate/SaveToLibraryButton.jsx';
import { t } from '../../src/copy/index.js';
import { everyRow } from '../helpers/everyRow.js';

const town = (name = 'Zq Ford') => ({ name, tier: 'town' });
const signedIn = async (settlement) => {
  let handler;
  registerAuthIntentHandlers({ INTENTS: { SAVE_SETTLEMENT: 'save-settlement' }, registerHandler: (_k, fn) => { handler = fn; } });
  await act(async () => { await handler({ name: settlement.name, tier: 'town', settlement, config: null }, { user: { id: 'u1' } }); });
};
const page = (settlement) => render(<SaveToLibraryButton settlement={settlement} canSave onSignIn={() => {}} />);

const beforeRow = () => {
  H.fail = null;
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  useStore.setState({ signupSaveError: null, onboardingNudge: null, activeSaveId: null, savedSettlements: [] });
};
beforeEach(beforeRow);
const afterRow = () => { cleanup(); vi.restoreAllMocks(); };
afterEach(afterRow);
const betweenRows = async () => { await afterRow(); await beforeRow(); };

describe('the save promised at sign-in', () => {
  test('%s is said under the Save line', () => everyRow([
    ['any failure', 'network down', 'errors.saveFailed'],
    ['a full Library', 'Save limit reached for this plan', 'errors.libraryFull'],
  ], async (_name, message, key) => {
    H.fail = message;
    page(town());
    await signedIn(town());
    expect(screen.getByRole('alert').textContent).toBe(t(key));
  }, betweenRows));

  test('it stands over that settlement alone, and the next press takes it away', async () => {
    H.fail = 'network down';
    await signedIn(town());
    page(town('Zq Other'));
    expect(screen.getByRole('button', { name: /save to library/i })).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull(); // anchored: the Save line above
    cleanup();
    H.fail = null;
    page(town());
    expect(screen.getByRole('alert').textContent).toBe(t('errors.saveFailed'));
    fireEvent.click(screen.getByRole('button', { name: /save to library/i }));
    expect(await screen.findByText('Saved to Library')).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull(); // anchored: the saved line above
  });

  test('a save that goes through leaves no word of failure', async () => {
    page(town());
    await signedIn(town());
    expect(screen.getByText('Saved to the Library as Zq Ford.')).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull(); // anchored: the line above
  });
});
