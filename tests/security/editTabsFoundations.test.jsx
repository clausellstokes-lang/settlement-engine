/** @vitest-environment jsdom */
/**
 * editTabsFoundations.test.jsx: EDIT TABS 2, unit (6): THE FOUNDATIONS TAB TAKES NO MARK OF THE KIT (security class by guarantee;
 * G-T1 to G-T4 held as none by the shared cases of `tests/helpers/editTabsNoMarks.jsx`, which say why). No card of the veil
 * stands on it as its own part, and its words have no place the maker may change: every band row is the engine's; the Compendium's foundations are never edited (Y-11).
 */
import React from 'react';
import { vi } from 'vitest';

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));
window.matchMedia = window.matchMedia || vi.fn((query) => ({ media: query, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));

import SubstrateTab from '../../src/components/new/tabs/SubstrateTab.jsx';
import { noMarksCases } from '../helpers/editTabsNoMarks.jsx';

noMarksCases({
  name: 'Foundations',
  files: ['src/components/new/tabs/SubstrateTab.jsx'],
  recordKeys: ['substrate'],
  tier: 'city', seed: 'edit-tabs-ledgers-city-1',
  control: /\S[\s\S]{40,}/,
  draw: (s, props) => <SubstrateTab settlement={s} {...props} />,
});
