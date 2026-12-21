/** @vitest-environment jsdom */
/**
 * editTabsGuidance.test.jsx: EDIT TABS 2, unit (6): THE GUIDANCE TAB TAKES NO MARK OF THE KIT (security class by guarantee;
 * G-T1 to G-T4 held as none by the shared cases of `tests/helpers/editTabsNoMarks.jsx`, which say why). No card of the veil
 * stands on it as its own part, and its words have no place the maker may change: the guidance, its markers, its friction points and its map are composed as the page draws.
 */
import React from 'react';
import { vi } from 'vitest';

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));
window.matchMedia = window.matchMedia || vi.fn((query) => ({ media: query, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));

import DMCompassTab from '../../src/components/new/tabs/DMCompassTab.jsx';
import { noMarksCases } from '../helpers/editTabsNoMarks.jsx';

noMarksCases({
  name: 'Guidance',
  files: ['src/components/new/tabs/DMCompassTab.jsx'],
  recordKeys: ['dmCompass'],
  tier: 'city', seed: 'edit-tabs-ledgers-city-1',
  control: /^No guidance yet\.$/, // the tab's own approved line for a town with no guidance (the owner's approved row; the old control was any 41 characters, met only by the old, longer line)
  draw: (s, props) => <DMCompassTab settlement={s} {...props} />,
});
