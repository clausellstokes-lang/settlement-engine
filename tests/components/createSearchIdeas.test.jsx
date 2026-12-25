/** @vitest-environment jsdom */
/**
 * createSearchIdeas.test.jsx: BUILDER MODE'S SEARCH FINDS BY ANOTHER WORD AND BY AN IDEA (SEARCH IDEAS, 2026-12-25). The parts and the lists stay
 * the page's own; the rows a text finds stand best first in their list; what only belongs to it stands after them under "Related", at most
 * five in a list, is no match, and is left alone by the three buttons that act on what is shown.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { useStore } from '../../src/store/index.js';
import LayeredConfigurationPanel from '../../src/components/generate/LayeredConfigurationPanel.jsx';
import { goodsFound, housesFound, menusFound, searchText, servicesFound } from '../../src/components/generate/searchWords.js';
import { getInstitutionalCatalog } from '../../src/generators/lookups.js';
import { instServiceMapOf } from '../../src/components/ServicesTogglePanel.jsx';
import { goodsOfTier } from '../../src/components/TradeDynamicsPanel.jsx';
import { RELATED_SHOWN } from '../../src/domain/search/searchList.js';
import { loadThemes } from '../../src/domain/search/searchIdeas.js';

vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false, getIsMobile: () => false }));
const INITIAL = useStore.getState();
beforeAll(loadThemes);
beforeEach(() => { useStore.setState({ ...INITIAL, settlement: null, wizardMode: 'advanced', config: { ...INITIAL.config, settType: 'city' }, institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {} }, true); });
afterEach(cleanup);

const CATALOG = getInstitutionalCatalog('all');
const best = (places) => [...places].sort((a, b) => a[1] - b[1]).map(([n]) => n);

describe('the finding', () => {
  test('one letter, or signs alone, ask nothing yet: the lists stand as at rest', () => {
    expect(['a', ' b ', '%', '!?', '  '].map(searchText)).toEqual(['', '', '', '', '']);
    expect(searchText(' Ale  house ')).toBe('ale house');
  });
  test('a common word finds the houses, their menus and the goods, the best first', () => {
    expect(best(housesFound(CATALOG, 'pub').matches)[0]).toMatch(/alehouse|tavern/i);
    expect(best(housesFound(CATALOG, 'blacksmith').matches)[0]).toBe('Blacksmith');
    expect(best(menusFound(instServiceMapOf(CATALOG), 'haircut').matches).length + menusFound(instServiceMapOf(CATALOG), 'haircut').related.size).toBeGreaterThan(0);
    expect(best(goodsFound(goodsOfTier('all'), () => '', 'beer').matches).join()).toMatch(/ale/i);
  });
  test('one drawing asks every menu, and no menu puts another list out: the second drawing reads nothing anew', () => {
    const menus = Object.entries(instServiceMapOf(CATALOG));
    expect(menus.length).toBeGreaterThan(40);
    const draw = () => [housesFound(CATALOG, 'smith').matches, ...menus.map(([key, m]) => servicesFound(key, m.services, 'smith'))];
    const first = draw();
    const second = draw();
    expect(second.filter((places, i) => places !== first[i])).toHaveLength(0);
  });
  test('an idea leads to what belongs to it, at most five in a list', () => {
    for (const text of ['heist', 'a murder to solve', 'hard winter', 'witch hunt']) {
      const { matches, related } = housesFound(CATALOG, text);
      expect(related.size, text).toBeGreaterThan(0);
      expect(related.size, text).toBeLessThanOrEqual(RELATED_SHOWN);
      expect([...related.keys()].filter((n) => matches.has(n)), text).toEqual([]);
    }
  });
});

describe('the page', () => {
  const fold = (c, id) => c.querySelector(`[data-section-id="${id}"]`);
  const draw = (text) => {
    const c = render(<LayeredConfigurationPanel mode="advanced" showPlaceInRegion={false} />).container;
    act(() => { fireEvent.change(screen.getByRole('textbox', { name: 'Search this section' }), { target: { value: text } }); });
    return c;
  };
  const names = (el) => [...el.querySelectorAll('[role="button"][title]')].map((r) => r.querySelector('span')?.textContent || r.textContent);
  test('the related rows stand last in their part, under the one word, and are none of the matches', () => {
    const c = draw('heist');
    const houses = fold(c, 'institutions');
    const related = [...houses.querySelectorAll('[data-related]')];
    expect(related.length).toBeGreaterThan(0);
    for (const run of related) {
      expect(run.firstElementChild.textContent).toBe('Related');
      expect(run.firstElementChild.className).toBe('sg-label');
      expect(run.nextElementSibling, 'nothing stands after them in their part').toBeNull();
    }
    expect(related.flatMap(names).length).toBeLessThanOrEqual(RELATED_SHOWN);
  });
  test('"Force shown" acts on the matches and leaves the related rows as they are', () => {
    const c = draw('tavern');
    const houses = fold(c, 'institutions');
    act(() => { fireEvent.click(within(houses).getByRole('button', { name: 'Force shown' })); });
    const forced = Object.keys(useStore.getState().institutionToggles).map((k) => k.split('::')[2]);
    expect(forced.length).toBeGreaterThan(0);
    const { matches, related } = housesFound(Object.fromEntries(Object.entries(CATALOG)), 'tavern');
    expect(forced.filter((n) => related.has(n) && !matches.has(n))).toEqual([]);
  });
  test('nothing typed: no word "Related" anywhere', () => {
    const c = render(<LayeredConfigurationPanel mode="advanced" showPlaceInRegion={false} />).container;
    expect(c.querySelector('[data-related]')).toBeNull();
    expect(c.textContent).not.toContain('Related');
  });
});
