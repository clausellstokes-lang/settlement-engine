/** @vitest-environment jsdom */
/**
 * editTabsEconomics.test.jsx: EDIT TABS 2, unit (5): THE ECONOMICS TAB TAKES NO MARK OF THE KIT (security class by guarantee;
 * G-T1 to G-T4 held as none by the shared cases of `tests/helpers/editTabsNoMarks.jsx`, which say why). What it prints is
 * worked out by the engine, composed as the page draws, or the catalogue's: the accounts, the incomes, the trade, the prices, the food and the flows.
 */
import React from 'react';
import { vi } from 'vitest';

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));
window.matchMedia = window.matchMedia || vi.fn((query) => ({ media: query, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));

import { EconomicsTab } from '../../src/components/new/tabs/EconomicsTab.jsx';
import { noMarksCases } from '../helpers/editTabsNoMarks.jsx';

noMarksCases({
  name: 'Economics',
  files: ['src/components/new/tabs/EconomicsTab.jsx', 'src/components/new/tabs/EconomicsGlance.jsx', 'src/components/new/tabs/MarketPricesSection.jsx', 'src/components/new/tabs/economicsView.js'],
  recordKeys: ['economicState', 'economicViability'],
  tier: 'city', seed: 'edit-tabs-ledgers-city-1',
  control: /Income Sources/i,
  draw: (s, props) => <EconomicsTab economicState={s.economicState} settlement={s} narrativeNote={null} {...props} />,
});
