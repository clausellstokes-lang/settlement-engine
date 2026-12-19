/** @vitest-environment jsdom */
/**
 * editTabsRumors.test.jsx: EDIT TABS 2, unit (6): THE RUMORS TAB TAKES NO MARK OF THE KIT (security class by guarantee;
 * G-T1 to G-T4 held as none by the shared cases of `tests/helpers/editTabsNoMarks.jsx`, which say why). No card of the veil
 * stands on it as its own part, and its words have no place the maker may change: every rumor is composed from the town; its truth is a section the share holds back to start with.
 */
import React from 'react';
import { vi } from 'vitest';

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));
window.matchMedia = window.matchMedia || vi.fn((query) => ({ media: query, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));

import RumorsTab from '../../src/components/new/tabs/RumorsTab.jsx';
import { noMarksCases } from '../helpers/editTabsNoMarks.jsx';

noMarksCases({
  name: 'Rumors',
  files: ['src/components/new/tabs/RumorsTab.jsx'],
  recordKeys: ['rumors'],
  tier: 'city', seed: 'edit-tabs-ledgers-city-1',
  control: /\S[\s\S]{40,}/,
  draw: (s, props) => <RumorsTab settlement={s} {...props} />,
});
