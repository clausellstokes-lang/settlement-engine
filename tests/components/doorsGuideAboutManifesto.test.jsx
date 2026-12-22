/** @vitest-environment jsdom */
/**
 * doorsGuideAboutManifesto.test.jsx — the About page's line on a member's own gods, guilds and goods while the custom content
 * page is closed (src/lib/underDevelopment.js, the owner's order of 2026-12-06; the census row 48).
 *
 * RE-AIMED (THE LONG PAGES (the owner's words of 21:55 UTC on 2026-12-21)): the line stands in the section "When time passes",
 * whose one mark, under its heading, names both doors. Guaranteed: the page holds that one mark and no other while either door is
 * closed (opened by the registry's module double, tests/helpers/openDoors.js), and none once both are open.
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

const LINE = 'So do gods, guilds and goods of your own';
const marks = (c) => [...c.querySelectorAll('[data-under-development-mark]')];
const section = (c) => [...c.querySelectorAll('section')].find((x) => x.textContent.includes(LINE));

beforeEach(() => { H.open = null; });
afterEach(cleanup);

describe('the About page, custom content closed', () => {
  for (const [name, open] of [['both doors closed', null], ['the Realm alone opened', [DOOR.REALM]], ['custom content alone opened', [DOOR.CUSTOM_CONTENT]]]) {
    test(`${name}: the page's one mark stands in the section with the line on a member's own gods`, () => {
      H.open = open;
      const { container } = render(<AboutManifesto />);
      expect(marks(container).length).toBe(1);
      expect(section(container).contains(marks(container)[0])).toBe(true);
    });
  }
});

describe('the About page, both opened by the double', () => {
  test('the line reads the same; no mark on the page', () => {
    H.open = [DOOR.REALM, DOOR.CUSTOM_CONTENT];
    const { container } = render(<AboutManifesto />);
    expect(section(container)).toBeTruthy();
    expect(marks(container)).toEqual([]);
  });
});
