/** @vitest-environment jsdom */
/**
 * doorsGuideDecreeRung.test.jsx — the page of decrees' Realm rung while the Realm is closed
 * (src/lib/underDevelopment.js, the owner's order of 2026-12-06; the census row 4 as the
 * chair ruled it again).
 *
 * Guaranteed, the Realm closed: the edit-mode shell (EditModeShell.jsx) hands the page
 * `realmRung` false, so outside a campaign the rung's two lines (`detail.sendToRealmCta`,
 * `detail.sendToRealmHint`) are not rendered and the rest of the page is (its heading and
 * its rewind line). The Realm opened by the registry's module double (tests/helpers/
 * openDoors.js): the shell hands true and the rung returns with both lines. The page alone:
 * with the prop false the rung is not rendered; with the prop absent it is (today's render).
 * The page asks no registry: its static imports stay the four its own suite declares.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const H = vi.hoisted(() => ({ open: null }));
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const { openDoors } = await import('../helpers/openDoors.js');
  return { ...actual, doorClosed: (name) => openDoors(actual, H.open || []).doorClosed(name) };
});

const storeState = vi.hoisted(() => ({}));
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  useStore.setState = (recipe) => recipe(storeState);
  return { useStore };
});
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false, getIsMobile: () => false }));

import EditModeShell from '../../src/components/edit/EditModeShell.jsx';
import DecreeRegistryPage from '../../src/components/edit/DecreeRegistryPage.jsx';
import { DOOR } from '../../src/lib/underDevelopment.js';
import { t } from '../../src/copy/index.js';

const RUNG = '[data-testid="decree-registry-realm-rung"]';
const CTA = t('detail.sendToRealmCta');
const HINT = t('detail.sendToRealmHint');

function seat() {
  for (const key of Object.keys(storeState)) delete storeState[key];
  Object.assign(storeState, {
    auth: { tier: 'premium', role: null, user: { id: 'u1' } },
    userPrefs: { editorMode: 'plain' },
    settlement: { id: 'save-1', name: 'Stoneford', tier: 'town', npcs: [], institutions: [], powerStructure: { factions: [] }, config: {} },
    savedSettlements: [],
    activeSaveId: 'save-1',
    lastSeed: 'seed-1',
    phase: 'draft',
    canEditSettlement: () => true,
    setUserPref: () => {},
  });
}

beforeEach(() => { H.open = null; seat(); });
afterEach(cleanup);

const pageIn = (c) => c.querySelector('[data-testid="decree-registry-page"]');

describe('the edit-mode shell, the Realm closed', () => {
  test('the page renders without the Realm rung; its two lines are not rendered', () => {
    const { container } = render(<EditModeShell />);
    const page = pageIn(container);
    expect(page).not.toBeNull();
    expect(page.querySelector('[data-testid="decree-registry-rewind"]')).not.toBeNull();
    expect(page.querySelector(RUNG)).toBeNull();
    expectAbsentWithAnchor(page.textContent, CTA, 'Decrees', 'the rung CTA');
    expectAbsentWithAnchor(page.textContent, HINT, 'Decrees', 'the rung hint');
  });
});

describe('the edit-mode shell, the Realm opened by the double', () => {
  test('the rung returns with both lines', () => {
    H.open = [DOOR.REALM];
    const { container } = render(<EditModeShell />);
    expect(pageIn(container).querySelector(RUNG).textContent).toBe(`${CTA}${HINT}`);
  });
});

describe('the page alone', () => {
  test('realmRung false: no rung; absent: the rung as today', () => {
    const closed = render(<DecreeRegistryPage realmRung={false} />).container;
    expect(closed.querySelector('[data-testid="decree-registry-rewind"]')).not.toBeNull();
    expect(closed.querySelector(RUNG)).toBeNull();
    cleanup();
    const today = render(<DecreeRegistryPage />).container;
    expect(today.querySelector(RUNG).textContent).toBe(`${CTA}${HINT}`);
  });
});
