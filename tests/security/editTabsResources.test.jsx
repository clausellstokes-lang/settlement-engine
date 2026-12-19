/** @vitest-environment jsdom */
/**
 * editTabsResources.test.jsx: EDIT TABS 2, unit (5): THE RESOURCES TAB TAKES NO MARK OF THE KIT (security class by guarantee;
 * G-T1 to G-T4 held as none by the shared cases of `tests/helpers/editTabsNoMarks.jsx`, which say why). What it prints is
 * worked out by the engine, composed as the page draws, or the catalogue's: the worked grounds, the chains, the gaps, the exports and the terrain's effects.
 */
import React from 'react';
import { vi } from 'vitest';

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));
window.matchMedia = window.matchMedia || vi.fn((query) => ({ media: query, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));

import { ResourcesTab } from '../../src/components/new/tabs/ResourcesTab.jsx';
import { noMarksCases } from '../helpers/editTabsNoMarks.jsx';

noMarksCases({
  name: 'Resources',
  files: ['src/components/new/tabs/ResourcesTab.jsx', 'src/components/new/tabs/resourcesView.js'],
  recordKeys: ['resourceAnalysis'],
  tier: 'city', seed: 'edit-tabs-ledgers-city-1',
  control: /Terrain/,
  draw: (s, props) => <ResourcesTab settlement={s} narrativeNote={null} {...props} />,
});
