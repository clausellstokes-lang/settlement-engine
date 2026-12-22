/** @vitest-environment jsdom */
/**
 * tests/components/oneDoorOneMark.test.jsx: ONE DOOR, ONE MARK (the first screens'
 * reader's row 25; the chair's N-136 point 2 (c)).
 *
 * THE GUARANTEE: NO SURFACE PRINTS THE LAUNCH'S MARK ("Available at launch") OF A THING
 * BEHIND A SHUT DOOR (src/lib/underDevelopment.js): WHILE ITS DOOR IS SHUT IT WEARS THE
 * DOOR'S OWN TWO WORDS, WHATEVER THE LAUNCH'S GATE SAYS.
 *
 * Found on the Compendium's front page: the tile "My Custom Content" wore the launch's
 * pill while the page it opens printed "Under development". The same choice is made in
 * the gate component of that page (CustomContentGate.jsx). The launch's gate is not
 * mocked here, so this build's purchases are CLOSED; the doors are the registry's, but
 * where a case opens one by the one helper (tests/helpers/openDoors.js).
 */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import.meta.env.VITE_LAUNCH_CONTROLS_SHOWN = 'true'; // the launch-locked controls drawn (lib/launchGate.js :: launchControlsShown; the owner's word of 2026-12-18)
import { render, cleanup, screen } from '@testing-library/react';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false, getIsMobile: () => false }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (sel) => sel({ setPurchaseModalOpen: () => {}, setAuthModalOpen: () => {} });
  useStore.getState = () => ({});
  useStore.subscribe = () => () => {};
  return { useStore };
});
const DOORS_OPEN = vi.hoisted(() => ({ names: null }));
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const { openDoors } = await import('../helpers/openDoors.js');
  return { ...actual, doorClosed: (name) => openDoors(actual, DOORS_OPEN.names || []).doorClosed(name) };
});

const { purchasesOpen } = await import('../../src/lib/launchGate.js');
const { DOOR, doorClosed } = await import('../../src/lib/underDevelopment.js');
const { t } = await import('../../src/copy/index.js');
const { CompendiumHubGrid } = await import('../../src/components/compendium/CompendiumDashboard.jsx');
const { CustomContentUpsell } = await import('../../src/components/compendium/CustomContentGate.jsx');

const SECTIONS = [
  { slug: 'tiers', tab: 'tiers', label: 'Tiers & Routes' },
  { slug: 'custom', tab: 'custom', label: 'My Custom Content' },
];
const DOOR_WORDS = t('doors.underDevelopment');

beforeEach(() => { DOORS_OPEN.names = null; });
afterEach(() => cleanup());

function customTile() {
  const links = [...document.querySelectorAll('nav li > a')];
  return links.find((a) => a.getAttribute('href') === '/compendium/custom');
}

describe('one door, one mark: the build under test', () => {
  it('purchases are closed and the custom content door is shut', () => {
    expect(purchasesOpen()).toBe(false);
    expect(doorClosed(DOOR.CUSTOM_CONTENT)).toBe(true);
    expect(DOOR_WORDS).toBe('Under development');
  });
});

describe('one door, one mark: the Compendium tile of a thing behind a shut door', () => {
  it('wears the door\'s two words and not the launch\'s mark while its door is shut', () => {
    render(<CompendiumHubGrid sections={SECTIONS} onOpen={() => {}} launchLocked={!purchasesOpen()} />);
    const tile = customTile();
    expect(tile.querySelector('[data-launch-pill]')).toBeNull();
    expectAbsentWithAnchor(tile.textContent, 'Available at launch', 'My Custom Content');
    expect(tile.getAttribute('data-skin')).toBeNull();
    const mark = tile.querySelector('[data-under-development-mark]');
    expect(mark?.textContent).toBe(DOOR_WORDS);
    // The other tile carries neither mark.
    const other = [...document.querySelectorAll('nav li > a')].find((a) => a !== tile);
    expect(other.querySelector('[data-launch-pill]')).toBeNull();
    expect(other.querySelector('[data-under-development-mark]')).toBeNull();
  });

  it('wears the launch\'s mark as before once its door is open and purchases are closed', () => {
    DOORS_OPEN.names = [DOOR.CUSTOM_CONTENT];
    render(<CompendiumHubGrid sections={SECTIONS} onOpen={() => {}} launchLocked={!purchasesOpen()} />);
    const tile = customTile();
    expect(tile.querySelector('[data-launch-pill]')?.textContent).toBe('Available at launch');
    expect(tile.getAttribute('data-skin')).toBe('launch');
    expect(tile.querySelector('[data-under-development-mark]')).toBeNull();
  });
});

describe('one door, one mark: the gate component of the custom content page', () => {
  for (const isAnon of [false, true]) {
    it(`prints the door's two words and no launch mark while its door is shut (${isAnon ? 'no account' : 'signed in, free'})`, () => {
      const { container } = render(<CustomContentUpsell existingCount={0} isAnon={isAnon} />);
      expect(container.querySelector('[data-launch-pill]')).toBeNull();
      expectAbsentWithAnchor(container.textContent, 'Available at launch', 'Custom content comes with Cartographer.');
      expect(container.querySelector('[data-under-development-mark]')?.textContent).toBe(DOOR_WORDS);
    });
  }

  it('wears the launch\'s mark on its purchase once its door is open', () => {
    DOORS_OPEN.names = [DOOR.CUSTOM_CONTENT];
    render(<CustomContentUpsell existingCount={0} isAnon={false} />);
    const button = screen.getByText('See Cartographer', { selector: 'button' });
    expect(button.querySelector('[data-launch-pill]')?.textContent).toBe('Available at launch');
    expect(document.querySelector('[data-under-development-mark]')).toBeNull();
  });
});
