/** @vitest-environment jsdom */
/**
 * doorsCuresAboutCausal.test.jsx: WHILE THE REALM IS CLOSED, THE ABOUT PAGE'S PARAGRAPH ON THE CAUSAL VARIABLES (what
 * moves once a campaign advances, the war layer) ENDS WITH THE MARK (src/lib/underDevelopment.js; U1 of the doors'
 * table, (g) of DOORS 26's resume plan, E-51 point 5).
 *
 * The page is where /about, /how-to and /compare land. Guaranteed, the Realm closed: the mark, in its own inline form,
 * stands at the end of that paragraph and is its one mark. The Realm opened by the one helper: the paragraph reads as
 * before and carries no mark.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

const H = vi.hoisted(() => ({ open: null }));
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const { openDoors } = await import('../helpers/openDoors.js');
  return { ...actual, doorClosed: (name) => openDoors(actual, H.open || []).doorClosed(name) };
});
const storeState = { auth: { tier: 'anon' } };
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

import AboutManifesto from '../../src/components/howto/AboutManifesto.jsx';
import { DOOR } from '../../src/lib/underDevelopment.js';

// The paragraph as STRICT H 1 built it, as ruled (`bf97502b5f`): "What changes as time passes".
const END = 'That is why wars end on their own.';
const para = (c) => [...c.querySelectorAll('p')].find((p) => p.textContent.includes('Once a campaign moves forward, every settlement carries'));
const marks = (root) => [...root.querySelectorAll('[data-under-development-mark]')];

beforeEach(() => { H.open = null; });
afterEach(cleanup);

describe('the About page, the Realm closed', () => {
  test('the mark ends the paragraph on the causal variables, its one mark', () => {
    const { container } = render(<AboutManifesto />);
    const p = para(container);
    expect(p, 'anchor: the paragraph is drawn').toBeTruthy();
    expect(p.textContent.endsWith(`${END}Under development`)).toBe(true);
    expect(marks(p).length).toBe(1);
    expect(p.lastElementChild.hasAttribute('data-under-development-mark')).toBe(true);
  });
});

describe('the About page, the Realm opened by the one helper', () => {
  test('the paragraph reads as before; no mark in it', () => {
    H.open = [DOOR.REALM];
    const { container } = render(<AboutManifesto />);
    const p = para(container);
    expect(p.textContent.endsWith(END)).toBe(true);
    expect(marks(p).length).toBe(0);
  });
});
