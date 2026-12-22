/** @vitest-environment jsdom */
/**
 * foundationsChoices.test.jsx: FOUNDATIONS HAS NO DROPDOWNS (the owner, 23:56 UTC on 2026-12-21: "I prefer not dropdowns but
 * selections choosing from selectable things that use the ink blots"). Each of the eight groups, on Basic and on Advanced
 * at a desk, through the real store: every value its dropdown could set, the group sets, and no other; the chosen one is
 * announced; the chosen one pressed again changes nothing, as a dropdown left on its value changed nothing.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';

vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false, getIsMobile: () => false }));
vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(), Funnel: new Proxy({}, { get: () => vi.fn() }), EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));

import { useStore } from '../../src/store/index.js';
import GenerateWizard from '../../src/components/GenerateWizard.jsx';
import { CULTURE_PROFILE_KEYS } from '../../src/domain/cultureProfiles.js';
import { SIZE_LADDER } from '../../src/config/tierFacts.js';
import { nameOf } from '../helpers/createCensus.js';

const INITIAL = useStore.getState();
const seat = (mode, more = {}) => useStore.setState({
  ...INITIAL, settlement: null, wizardMode: mode,
  auth: { ...INITIAL.auth, tier: 'free', role: 'user', user: { id: 'u1' } }, ...more,
}, true);
const draw = () => render(<GenerateWizard isMobile={false} />).container;
const group = (root, name) => {
  const found = [...root.querySelectorAll('[role="group"][aria-labelledby]')].filter((g) => nameOf(g) === name);
  expect(found.length, `one group named "${name}"`).toBe(1);
  return found[0];
};
const choices = (g) => [...g.querySelector('.cr-chips').children];

/** What each list could set, in its order (the values the dropdowns carried at 7d322e6ac9). */
const LISTS = [
  ['Size', 'settType', ['random', ...SIZE_LADDER, 'custom']],
  ['Trade route', 'tradeRouteAccess', ['random_trade', 'road', 'river', 'port', 'crossroads', 'isolated', 'mountain_pass']],
  ['Terrain', 'terrainOverride', ['auto', 'plains', 'forest', 'hills', 'riverside', 'coastal', 'mountain', 'desert']],
  ['Cultural tradition', 'culture', ['random_culture', 'mixed', ...CULTURE_PROFILE_KEYS]],
  ['Themes', 'contentProfile', ['heroic', 'grounded', 'grim', 'custom']],
  ['Age', 'settlementAgeMode', ['auto', 'new', 'custom']],
  ['Regional threat', 'monsterThreat', ['random_threat', 'heartland', 'frontier', 'plagued']],
  ['Magic in the world', 'magicExists', [true, false]],
];

afterEach(() => { cleanup(); useStore.setState(INITIAL, true); });

describe('Foundations: each list stands on the page, its chosen one pressed', () => {
  for (const mode of ['basic', 'advanced']) {
    for (const [name, key, values] of LISTS) {
      test(`${mode}: "${name}" sets every value its dropdown set, and no other`, () => {
        seat(mode);
        const root = draw();
        const g = group(root, name);
        expect(root.querySelector('.cr-found select')).toBeNull();
        expect(choices(g).filter((b) => b.getAttribute('aria-pressed') === 'true').length, 'one chosen at the start').toBe(1);
        // from the last to the first, so every press is of one not chosen, then the last again
        const n = choices(g).length;
        const set = [];
        for (const i of [...Array(n).keys()].reverse()) {
          if (i === n - 1) { fireEvent.click(choices(g)[0]); }
          fireEvent.click(choices(g)[i]);
          set[i] = useStore.getState().config[key];
          expect(choices(g).map((b) => b.getAttribute('aria-pressed') === 'true').indexOf(true), 'the pressed one is the one announced').toBe(i);
          expect(choices(g).filter((b) => b.getAttribute('aria-pressed') === 'true').length).toBe(1);
        }
        expect(set).toEqual(values);
      });
    }
  }

  test('the chosen one pressed again changes nothing', () => {
    seat('basic');
    const before = JSON.stringify(useStore.getState().config);
    const root = draw();
    for (const [name] of LISTS) fireEvent.click(choices(group(root, name)).find((b) => b.getAttribute('aria-pressed') === 'true'));
    expect(JSON.stringify(useStore.getState().config)).toBe(before);
  });

  test('a size this account may not forge keeps its place, cannot be pressed, and is told so', () => {
    seat('basic', { isTierAllowed: (tier) => tier !== 'metropolis' });
    const g = group(draw(), 'Size');
    const closed = choices(g).filter((b) => b.disabled);
    expect(closed.map((b) => b.textContent)).toEqual([expect.stringMatching(/^Metropolis/)]);
    fireEvent.click(closed[0]);
    expect(useStore.getState().config.settType).toBe('random');
  });
});

describe('What a choice opens stands right under its own group', () => {
  test('the population under Size, the years under Age, the themes allowed under Themes, and none before', () => {
    seat('basic');
    const root = draw();
    expect(root.querySelectorAll('.cr-found input').length, 'the name alone').toBe(1);
    const press = (name, words) => fireEvent.click(choices(group(root, name)).find((b) => b.textContent === words));
    press('Size', 'Custom…'); press('Age', 'Custom years'); press('Themes', 'Custom boundaries');
    const inside = (name, label) => group(root, name).querySelector(`input[type="number"][aria-label="${label}"]`);
    fireEvent.change(inside('Size', 'Population'), { target: { value: '320' } });
    fireEvent.change(inside('Age', 'Custom years'), { target: { value: '90' } });
    expect([useStore.getState().config.population, useStore.getState().config.settlementAgeYears]).toEqual([320, 90]);
    expect(group(root, 'Themes').contains(group(root, 'Themes allowed'))).toBe(true);
  });

  test('of the themes several may be allowed, each pressed again to leave it, by today\'s spoken names', () => {
    seat('basic');
    const root = draw();
    fireEvent.click(choices(group(root, 'Themes')).find((b) => b.textContent === 'Custom boundaries'));
    const themes = () => choices(group(root, 'Themes allowed'));
    expect(themes().map(nameOf)).toEqual(['Allow human trafficking', 'Allow slavery and forced labour', 'Allow hard-drug trade and use']);
    expect(themes().map((b) => b.getAttribute('aria-pressed'))).toEqual(['false', 'false', 'true']);
    fireEvent.click(themes()[1]); fireEvent.click(themes()[2]);
    expect(useStore.getState().config.contentBoundaries).toEqual({ human_trafficking: false, slavery: true, torture: false, hard_drugs: false });
    expect(themes().map((b) => b.getAttribute('aria-pressed'))).toEqual(['false', 'true', 'false']);
  });
});

// Rows 294 and 296 of the second pass: what the typed fields take is said under them.
describe('the typed fields say what they take', () => {
  test('"10 or more" under Population, "Up to 5,000 years" under Custom years', () => {
    seat('basic');
    const root = draw();
    const press = (name, words) => fireEvent.click(choices(group(root, name)).find((b) => b.textContent === words));
    press('Size', 'Custom…'); press('Age', 'Custom years');
    expect(group(root, 'Size').textContent).toContain('10 or more');
    expect(group(root, 'Age').textContent).toContain('Up to 5,000 years');
  });
});
