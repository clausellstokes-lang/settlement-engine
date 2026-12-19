/** @vitest-environment jsdom */
/**
 * editTabsDailyLife.test.jsx: EDIT TABS 2, unit (6): THE DAILY LIFE TAB TAKES NO MARK OF THE KIT (security class by guarantee;
 * G-T1 to G-T4 held as none by the shared cases of `tests/helpers/editTabsNoMarks.jsx`, which say why). No card of the veil
 * stands on it as its own part, and its words have no place the maker may change: the facts and the engine lines; the narrated account lives in the narration, not the record.
 */
import React from 'react';
import { vi } from 'vitest';

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));
window.matchMedia = window.matchMedia || vi.fn((query) => ({ media: query, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));

import { DailyLifeTab } from '../../src/components/new/tabs/DailyLifeTab.jsx';
import { noMarksCases } from '../helpers/editTabsNoMarks.jsx';

noMarksCases({
  name: 'DailyLife',
  files: ['src/components/new/tabs/DailyLifeTab.jsx', 'src/components/new/tabs/dailyLifeView.js'],
  recordKeys: ['dailyLife'],
  tier: 'city', seed: 'edit-tabs-ledgers-city-1',
  control: /\S[\s\S]{40,}/,
  draw: (s, props) => <DailyLifeTab settlement={s} {...props} />,
});
