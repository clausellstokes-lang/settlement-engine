/** @vitest-environment jsdom */
/**
 * doorsCuresAboutCausal.test.jsx: WHILE THE REALM IS CLOSED, THE ABOUT PAGE'S SECTION ON WHAT TIME CHANGES CARRIES THE MARK
 * (src/lib/underDevelopment.js; U1 of the doors' table, (g) of DOORS 26's resume plan, E-51 point 5).
 *
 * RE-AIMED (THE LONG PAGES (the owner's words of 21:55 UTC on 2026-12-21)): the paragraph on the causal variables and its
 * mark gave way to the section "When time passes", whose one mark stands under its heading as its own line. Guaranteed, the
 * Realm closed: the mark, directly under the heading. The Realm and custom content opened by the one helper: the section reads
 * the same and carries no mark.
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

const section = (c) => c.querySelector('#when-time-passes');
const WORDS = 'A war drains the economy, which weakens the settlement, which pushes it back towards peace.';
const marks = (root) => [...root.querySelectorAll('[data-under-development-mark]')];

beforeEach(() => { H.open = null; });
afterEach(cleanup);

describe('the About page, the Realm closed', () => {
  test('the mark stands under the heading of the section on what time changes, its one mark', () => {
    const { container } = render(<AboutManifesto />);
    const sec = section(container);
    expect(sec.textContent, 'anchor: the section is drawn').toContain(WORDS);
    expect(marks(sec).length).toBe(1);
    expect(sec.querySelector('h2').nextElementSibling.hasAttribute('data-under-development-mark')).toBe(true);
    expect(marks(sec)[0].style.display, 'its own line').toBe('block');
  });
});

describe('the About page, both doors opened by the one helper', () => {
  test('the section reads as before; no mark in it', () => {
    H.open = [DOOR.REALM, DOOR.CUSTOM_CONTENT];
    const { container } = render(<AboutManifesto />);
    expect(section(container).textContent).toContain(WORDS);
    expect(marks(section(container)).length).toBe(0);
  });
});
