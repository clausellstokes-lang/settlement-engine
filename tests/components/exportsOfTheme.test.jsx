/** @vitest-environment jsdom */
/**
 * exportsOfTheme.test.jsx: THE FORGE PAGE OFFERS ONLY THE EXPORTS THE CHOSEN THEME ALLOWS (MEND 1 (F6); the twenty-fifth chair's
 * order of 2026-12-21), and the generator carries no forced export past the theme, however the force was stored.
 */
import React from 'react';
import { afterEach, describe, expect, test } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import TradeDynamicsPanel from '../../src/components/TradeDynamicsPanel.jsx';
import { useStore } from '../../src/store/index.js';
import { GOODS_MODIFIERS_BY_TIER } from '../../src/data/tradeGoodsData.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { everyRow } from '../helpers/everyRow.js';

const GOOD = 'Enslaved persons';
const INITIAL = useStore.getState();
const afterRow = () => { cleanup(); useStore.setState(INITIAL, true); };
afterEach(afterRow);

const offered = (theme) => {
  useStore.setState({ goodsToggles: {}, config: { ...INITIAL.config, settType: 'town', ...theme } });
  const { container } = render(<TradeDynamicsPanel />);
  fireEvent.click(screen.getByRole('button', { name: /^Exports/ }));
  return [...container.querySelectorAll('.cr-good-name')].length;
};
const all = Object.keys(GOODS_MODIFIERS_BY_TIER.town).length;

describe('the exports of the chosen theme', () => {
  test('every row: %s', () => everyRow([['the page\'s first theme', {}, 1], ['heroic', { contentProfile: 'heroic' }, 1], ['grim', { contentProfile: 'grim' }, 0],
    ['custom, slavery ticked', { contentProfile: 'custom', contentBoundaries: { slavery: true } }, 0], ['custom, none ticked', { contentProfile: 'custom', contentBoundaries: {} }, 1]], (_name, theme, withheld) => {
      expect(offered(theme)).toBe(all - withheld);
      expect(screen.queryAllByText(GOOD).length).toBe(1 - withheld);
      fireEvent.click(screen.getByRole('button', { name: 'Force all' }));
      expect(Object.keys(useStore.getState().goodsToggles).includes(`town_good_${GOOD}`), '"Force all" forces what is offered').toBe(!withheld);
    }, afterRow));

  test('a force stored under another theme makes no such export; under a theme that allows it, it does', () => {
    const force = { [`town_good_${GOOD}`]: { allow: true, force: true, forceExclude: false }, 'town_good_Tanned leather': { allow: true, force: true, forceExclude: false } };
    const made = (contentProfile) => Array.from({ length: 12 }, (_, i) => generateSettlementPipeline(
      { settType: 'town', contentProfile, _goodsToggles: force }, null, { seed: `zq-theme-${i}`, customContent: {} }).economicState.primaryExports.join('|'));
    const count = (list, word) => list.filter((e) => e.includes(word)).length;
    expect(count(made('grim'), GOOD), 'anchored: the force acts').toBeGreaterThan(0);
    const grounded = made('grounded');
    expect(count(grounded, GOOD)).toBe(0);
    expect(count(grounded, 'Tanned leather'), 'the other forces stand').toBeGreaterThan(0);
  }, 60000);
});
