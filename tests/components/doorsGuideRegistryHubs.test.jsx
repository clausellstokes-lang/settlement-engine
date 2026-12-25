/** @vitest-environment jsdom */
/**
 * doorsGuideRegistryHubs.test.jsx — the Compendium's Living World hub while the Realm is
 * closed (src/lib/underDevelopment.js, the owner's order of 2026-12-06; the census row 50).
 *
 * Guaranteed, the Realm closed: the mark stands on a line of its own, under the first
 * lines of the page and outside their paragraph. The Realm opened by the registry's module
 * double (tests/helpers/openDoors.js): the same paragraph, byte for byte, with no mark.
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
const LEAD = 'The living world is what happens in a campaign’s realm as time passes. The campaign’s simulation rules decide which of these systems run. Choosing a preset turns its systems on, but turns none off. A settlement outside a campaign never changes by itself.';
const lead = (c) => [...c.querySelectorAll('p')].find((p) => p.textContent === LEAD);
const marks = (c) => [...c.querySelectorAll('[data-under-development-mark]')];

beforeEach(() => { H.open = null; });
afterEach(cleanup);

describe('the Living World hub, the Realm closed', () => {
  test('the mark stands on its own line under the first lines', () => {
    const { container } = render(<SystemsHub />);
    const p = lead(container);
    expect(p.textContent).toBe(LEAD);
    const m = p.nextElementSibling;
    expect(m.matches('[data-under-development-mark]')).toBe(true);
    expect(m.textContent).toBe(M);
    expect(m.style.display).toBe('block');
    expect(marks(container).length).toBe(1);
  });
});

describe('the Living World hub, the Realm opened by the double', () => {
  test('the paragraph reads as before, no mark', () => {
    H.open = [DOOR.REALM];
    const { container } = render(<SystemsHub />);
    expect(lead(container).textContent).toBe(LEAD);
    expect(marks(container).length).toBe(0);
  });
});
