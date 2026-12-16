/** @vitest-environment jsdom */
/**
 * doorsGuideRegistryHubs.test.jsx — the Compendium's Living World hub while the Realm is
 * closed (src/lib/underDevelopment.js, the owner's order of 2026-12-06; the census row 50).
 *
 * Guaranteed, the Realm closed: the mark stands at the end of the sentence that says the
 * living world runs the region for years, inside the same paragraph, and the paragraph's
 * other words are as before. The Realm opened by the registry's module double
 * (tests/helpers/openDoors.js): the paragraph reads as before, byte for byte, with no mark.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

const H = vi.hoisted(() => ({ open: null }));
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const { openDoors } = await import('../helpers/openDoors.js');
  return { ...actual, doorClosed: (name) => openDoors(actual, H.open || []).doorClosed(name) };
});
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false, getIsMobile: () => false }));

import { SystemsHub } from '../../src/components/compendium/RegistryHubs.jsx';
import { DOOR } from '../../src/lib/underDevelopment.js';

const M = 'Under development';
const RUNS = 'A settlement is forged; the living world then runs its region for years.';
const REST = " These systems start once a campaign advances, and each is off until a campaign's preset switches it on. The living world never changes a settlement outside a campaign.";
const lead = (c) => [...c.querySelectorAll('p')].find((p) => p.textContent.startsWith(RUNS));
const marks = (c) => [...c.querySelectorAll('[data-under-development-mark]')];

beforeEach(() => { H.open = null; });
afterEach(cleanup);

describe('the Living World hub, the Realm closed', () => {
  test('the mark ends the sentence on the living world; the paragraph is otherwise unchanged', () => {
    const { container } = render(<SystemsHub />);
    const p = lead(container);
    expect(p.textContent).toBe(`${RUNS}${M}${REST}`);
    const m = p.querySelector('[data-under-development-mark]');
    expect(m.previousSibling.textContent.trim().endsWith('for years.')).toBe(true);
    expect(marks(container).length).toBe(1);
  });
});

describe('the Living World hub, the Realm opened by the double', () => {
  test('the paragraph reads as before, no mark', () => {
    H.open = [DOOR.REALM];
    const { container } = render(<SystemsHub />);
    expect(lead(container).textContent).toBe(`${RUNS}${REST}`);
    expect(marks(container).length).toBe(0);
  });
});
