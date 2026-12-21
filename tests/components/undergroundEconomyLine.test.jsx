/** @vitest-environment jsdom */
/**
 * undergroundEconomyLine.test.jsx: THE CRIMINAL INCOME LINE IS NAMED "Underground Economy" (CRIME 7; the owner's words of
 * about 21:30 UTC on 2026-12-21). Whatever criminal house fills it, the line prints that name on the Economy page and in the
 * journal; the red word "Criminal" before it and a house's mark leave it; its words name no one house. The share, the order
 * and the stored row stay as they are, and a lawful line beside it keeps its name and its mark.
 */
import React from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

vi.mock('../../src/store/index.js', () => {
  const data = { campaigns: [] };
  function useStore(selector) { return selector(data); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => data;
  return { useStore, default: useStore };
});
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));

import { EconomicsTab } from '../../src/components/new/tabs/EconomicsTab.jsx';
import { EconomicsTrade } from '../../src/pdf/sections/EconomicsTrade.jsx';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { buildJournalPages } from '../../src/foundry/journalPages.js';
import { incomeDisplayName } from '../../src/domain/display/incomeDisplayName.js';
import { incomeDescShown, incomeMarkShown } from '../../src/domain/display/economicsCrisisMarks.js';
import { criminalIncomeDesc, criminalIncomeLabel } from '../../src/domain/criminalIncome.js';
import { CRIMINAL_INCOME_LABELS } from '../../src/domain/worldPulse/treasury.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

const NAME = 'Underground Economy';
const PLAIN = 'Untaxed trade, fencing and theft bring money in here, but it goes to the criminals who run them and the treasury sees none of it.';
const PLAIN_NO_HOUSE = 'Untaxed trade, fencing and theft bring money in here, but none of it reaches the treasury.';
/** Skaldtun, the besieged city: its smuggling house is stopped and the line is filled by the houses that work. */
const city = /** @type {any} */ (generateSettlementPipeline({ settType: 'city', stressTypes: ['under_siege'] }, null, { seed: 'c24-city-0', customContent: {} }));
const criminalOf = (/** @type {any} */ t) => t.economicState.incomeSources.find((/** @type {any} */ r) => r.isCriminal);
const withRow = (/** @type {any} */ over) => ({ ...city, economicState: { ...city.economicState,
  incomeSources: city.economicState.incomeSources.map((/** @type {any} */ r) => (r.isCriminal ? { ...r, ...over } : r)) } });

/** The income account of the Economy page: each line's text. @param {any} town */
const lines = (town) => {
  const { container, unmount } = render(<EconomicsTab settlement={town} narrativeNote={null} />);
  const text = container.querySelector('#economics-income')?.closest('.lk-secfold')?.textContent || '';
  unmount();
  return text;
};
const journal = (/** @type {any} */ town) => buildJournalPages(buildViewModel({ settlement: town }), { settlement: town }).map((/** @type {any} */ p) => JSON.stringify(p)).join('\n');

/** @param {any} node @param {string[]} acc @returns {string[]} */
const leaves = (node, acc = []) => {
  if (node == null || typeof node === 'boolean') return acc;
  if (typeof node === 'string' || typeof node === 'number') { acc.push(String(node)); return acc; }
  if (Array.isArray(node)) { for (const n of node) leaves(n, acc); return acc; }
  return leaves(typeof node.type === 'function' ? node.type(node.props) : node.props?.children, acc);
};

afterEach(cleanup);

describe('the criminal income line is the "Underground Economy"', () => {
  test('the besieged city: the page prints the name, no word "Criminal" before it, no mark; the share stands', () => {
    const row = criminalOf(city);
    expect(row.source, 'the stored row keeps the name its house gave it').toBe('Smuggling Network Revenue');
    const text = lines(city);
    expect(text).toContain(`${NAME}${PLAIN}`);
    expect(text).toContain(String(row.percentage));
    expect(text).not.toContain('Smuggling'); // anchored: the same text holds NAME above
    expect(text).not.toContain('Criminal'); // anchored: the same text holds NAME above
    expect(incomeMarkShown(city, row)).toBe(null);
    // the siege still marks the lawful lines that live on what it stops
    expect(city.economicState.incomeSources.filter((/** @type {any} */ r) => !r.isCriminal && incomeMarkShown(city, r)).length).toBeGreaterThan(0);
  });

  test('the journal prints the name and the share, and no mark after it', () => {
    const row = criminalOf(city);
    const text = journal(city);
    expect(text).toContain(`- ${NAME}: ${row.percentage}%`);
    expect(text).not.toContain('Smuggling Network Revenue'); // anchored: the same text holds NAME above
  });

  test('the print names it so, with the plain words and no mark', () => {
    const cells = leaves(EconomicsTrade({ settlement: city, narrativeMode: false, vm: buildViewModel({ settlement: city }), stateProse: null }));
    expect(cells).toContain(NAME);
    expect(cells).toContain(PLAIN);
    expect(cells.join('\n')).not.toContain('Smuggling Network Revenue'); // anchored: the same cells hold NAME above
  });

  test('whatever house fills it: each name the making stores prints the one name, by the row or by the name alone', () => {
    for (const source of CRIMINAL_INCOME_LABELS) {
      expect(incomeDisplayName({ source, isCriminal: true }), source).toBe(NAME);
      expect(incomeDisplayName(source), source).toBe(NAME);
      const text = lines(withRow({ source }));
      expect(text, source).toContain(NAME);
      expect(text, source).not.toContain(source); // anchored: the same text holds NAME above
    }
    expect(incomeDisplayName({ source: 'Contraband Saffron Trade', isCriminal: true })).toBe(NAME);
    expect(incomeDisplayName({ source: 'Market Taxes' })).toBe('Market Taxes');
  });

  test('its words name no one house, today\'s sentence and the older one; words that name none stay', () => {
    const row = criminalOf(city);
    for (const hasGuild of [true, false]) for (const hasMarket of [true, false]) for (const hasSmuggling of [true, false]) {
      const f = { hasGuild, hasMarket, hasSmuggling };
      const at = `${criminalIncomeLabel(f, 30)} ${JSON.stringify(f)}`;
      expect(incomeDescShown(city, { ...row, source: criminalIncomeLabel(f, 30), desc: criminalIncomeDesc(f, 30, true) }), at).toBe(PLAIN);
    }
    expect(incomeDescShown(city, { ...row, source: 'Black Market Revenue', desc: criminalIncomeDesc({ hasGuild: false, hasMarket: false, hasSmuggling: false }, 12, false) })).toBe(PLAIN_NO_HOUSE);
    const old = (/** @type {string} */ what) => `An estimated 33% of economic activity flows through unofficial channels: ${what}. This income stays in the settlement but flows to criminal actors, not the public treasury.`;
    const want = old('untaxed trade, fencing, and criminal margins');
    for (const what of ['guild-organised fencing, extortion, and black market trade', 'smuggling margins, contraband networks, and protection rackets', 'untaxed trade, fencing, and criminal margins']) {
      expect(incomeDescShown(city, { ...row, desc: old(what) }), what).toBe(want);
    }
    expect(incomeDescShown(city, { ...row, desc: 'The maker\'s own words.' })).toBe('The maker\'s own words.');
  });
});
