/** @vitest-environment jsdom */
/**
 * doorsGuideLivingWorld.test.jsx — the Guide's Living World tab while the Realm is closed
 * (src/lib/underDevelopment.js, the owner's order of 2026-12-06; the census rows 5, 6, 47).
 *
 * Guaranteed, door closed: the button "See the Realm" and the ladder's "See what the Realm
 * unlocks" are not rendered and nothing navigates; the mark stands after the Cartographer
 * rung's text and as its own line under the section's head. Door opened by the
 * registry's module double (tests/helpers/openDoors.js): both buttons return and navigate to
 * the Realm, and no mark is rendered.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const H = vi.hoisted(() => ({ open: null, nav: [] }));

vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const { openDoors } = await import('../helpers/openDoors.js');
  return { ...actual, doorClosed: (name) => openDoors(actual, H.open || []).doorClosed(name) };
});
vi.mock('../../src/hooks/useRoute.js', async (importOriginal) => ({
  ...(await importOriginal()),
  navigate: (to) => { H.nav.push(to); },
}));
const storeState = { auth: { tier: 'anon' } };
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

import LivingWorldTab, { LADDER_VARS } from '../../src/components/howto/LivingWorldTab.jsx';
import { DOOR } from '../../src/lib/underDevelopment.js';
// The mark's two golds, from where the mark imports them (src/components/UnderDevelopmentMark.jsx):
// GOLD_TXT_PAINTED on a light (paper) ground, the face both marks here take. A re-colouring there moves these pins with it.
import { GOLD_TXT_PAINTED } from '../../src/components/theme.js';
import { t } from '../../src/copy/index.js';
import { dayOf } from '../helpers/dayColour.js';

const rgb = (hex) => { const n = parseInt(dayOf(hex).slice(1), 16); return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`; };
const buttons = (c) => [...c.querySelectorAll('button')].map((b) => b.textContent);
const marks = (c) => [...c.querySelectorAll('[data-under-development-mark]')];

beforeEach(() => { H.open = null; H.nav = []; });
afterEach(cleanup);

describe('the Living World tab, the Realm closed', () => {
  test('the two Realm buttons are withheld, the mark stands under the head and after the rung', () => {
    const { container } = render(<LivingWorldTab />);
    expectAbsentWithAnchor(buttons(container), 'See the Realm', t('valueLadder.rungs.tries.cta'), 'the Guide button');
    expectAbsentWithAnchor(buttons(container), t('valueLadder.rungs.simulates.cta'), t('valueLadder.rungs.tries.cta'), 'the rung button');
    // the other rungs keep their buttons
    expect(buttons(container)).toContain(t('valueLadder.rungs.tries.cta'));
    expect(buttons(container)).toContain(t('valueLadder.rungs.saves.cta'));
    const m = marks(container);
    expect(m.length).toBe(2);
    // row 47: its own line directly under the thesis head, with its words, in the face that fits its ground.
    // RE-CAST by the seventeenth chair's ruling 1 (2026-12-08, SITE-PAGE GUIDE): the thesis's dark card is gone
    // (the Guide is composed in the site grammar on paper), so the mark takes its default, paper face. This arm
    // held the dark face's gold (GOLD_B); it holds the paper face's (GOLD_TXT_PAINTED) and the mark's words.
    const head = [...container.querySelectorAll('h2')].find((h) => h.textContent === t('aboutLiving.thesis'));
    expect(head.nextElementSibling).toBe(m[0]);
    expect(m[0].textContent).toBe('Under development');
    expect(m[0].style.display).toBe('block');
    expect(m[0].style.color).toBe(rgb(GOLD_TXT_PAINTED));
    // row 6: after the rung's text, inside the same paragraph, gold text on light
    const body = t('valueLadder.rungs.simulates.body', LADDER_VARS);
    expect(m[1].parentElement.tagName).toBe('P');
    expect(m[1].parentElement.textContent).toBe(`${body}Under development`);
    expect(m[1].style.color).toBe(rgb(GOLD_TXT_PAINTED));
    expect(H.nav).toEqual([]);
  });

  test('the Realm opened by the double: both buttons return and navigate to the Realm; no mark', () => {
    H.open = [DOOR.REALM];
    const { container, getByText } = render(<LivingWorldTab />);
    expect(marks(container).length).toBe(0);
    expectAbsentWithAnchor(container.textContent, 'Under development', 'See the Realm', 'the opened tab');
    fireEvent.click(getByText('See the Realm'));
    fireEvent.click(getByText(t('valueLadder.rungs.simulates.cta')));
    expect(H.nav).toEqual(['realm', 'realm']);
    expect(getByText(t('valueLadder.rungs.simulates.body', LADDER_VARS)).textContent).toBe(t('valueLadder.rungs.simulates.body', LADDER_VARS));
  });
});
