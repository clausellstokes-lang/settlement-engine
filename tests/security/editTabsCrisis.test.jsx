/** @vitest-environment jsdom */
/**
 * editTabsCrisis.test.jsx: EDIT TABS 2, unit (6): THE CRISIS TAB TAKES NO MARK OF THE KIT (security class by guarantee;
 * G-T1 to G-T4 held as none by the shared cases of `tests/helpers/editTabsNoMarks.jsx`, which say why). No card of the veil
 * stands on it as its own part, and its words have no place the maker may change: the whole page is composed from the town's stress; its cast editor is the store's own, untouched.
 */
import React from 'react';
import { vi } from 'vitest';

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));
window.matchMedia = window.matchMedia || vi.fn((query) => ({ media: query, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));

import CrisisTab from '../../src/components/new/tabs/CrisisTab.jsx';
import { noMarksCases } from '../helpers/editTabsNoMarks.jsx';

noMarksCases({
  name: 'Crisis',
  files: ['src/components/new/tabs/CrisisTab.jsx'],
  recordKeys: ['stress', 'stresses'],
  tier: 'city', seed: 'edit-tabs-ledgers-city-1', stress: 'under_siege',
  control: /siege/i,
  draw: (s, props) => <CrisisTab settlement={s} {...props} />,
});
