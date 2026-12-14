/** @vitest-environment jsdom */
/**
 * doorsGuideAboutManifesto.test.jsx — the About page's line on a member's own institutions and
 * gods while the custom content page is closed (src/lib/underDevelopment.js, the owner's order
 * of 2026-12-06; the census row 48).
 *
 * Guaranteed, door closed: the mark stands after "…and link your towns as neighbours." inside
 * the same paragraph; the page's one other mark ends the paragraph on the causal variables (the Realm's, U1). Door
 * opened by the registry's module double (tests/helpers/openDoors.js): the paragraph reads as before and no mark is
 * rendered but the Realm's.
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

const END = 'add your own institutions and gods, and link your towns as neighbours.';
const para = (c) => [...c.querySelectorAll('p')].find((p) => p.textContent.includes('your own institutions and gods'));
const marks = (c) => [...c.querySelectorAll('[data-under-development-mark]')];
const realmMark = (c) => [...c.querySelectorAll('p')].find((p) => p.textContent.includes('live causal variables sit under every')).querySelector('[data-under-development-mark]');

beforeEach(() => { H.open = null; });
afterEach(cleanup);

describe('the About page, custom content closed', () => {
  test('the mark ends the sentence on a member\'s own institutions and gods', () => {
    const { container } = render(<AboutManifesto />);
    const p = para(container);
    expect(p.textContent.endsWith(`${END}Under development`)).toBe(true);
    expect(marks(container)).toEqual([p.querySelector('[data-under-development-mark]'), realmMark(container)]);
  });
});

describe('the About page, custom content opened by the double', () => {
  test('the paragraph reads as before; no mark but the Realm\'s', () => {
    H.open = [DOOR.CUSTOM_CONTENT];
    const { container } = render(<AboutManifesto />);
    expect(para(container).textContent.endsWith(END)).toBe(true);
    expect(marks(container)).toEqual([realmMark(container)]);
  });
});
