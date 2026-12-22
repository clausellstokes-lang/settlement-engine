/** @vitest-environment jsdom */
/**
 * editTabsOutlook.test.jsx: EDIT TABS 2, unit (5): THE OUTLOOK TAB TAKES NO MARK OF THE KIT (security class by guarantee;
 * G-T1 to G-T4 held as none by the shared cases of `tests/helpers/editTabsNoMarks.jsx`, which say why). What it prints is
 * worked out by the engine, composed as the page draws, or the catalogue's: the verdict, its summary (built by the engine from the issues, and read again as the page draws), the issues, the
 * stress effects and the warnings, each an item of no card.
 */
import React from 'react';
import { vi } from 'vitest';

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));
window.matchMedia = window.matchMedia || vi.fn((query) => ({ media: query, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));

import { ViabilityTab } from '../../src/components/new/tabs/ViabilityTab.jsx';
import { noMarksCases } from '../helpers/editTabsNoMarks.jsx';

noMarksCases({
  name: 'Outlook',
  files: ['src/components/new/tabs/ViabilityTab.jsx', 'src/components/new/tabs/viabilityView.js'],
  recordKeys: ['economicViability'],
  tier: 'city', seed: 'edit-tabs-ledgers-city-1',
  control: /trades run on goods brought in from elsewhere/,
  draw: (s, props) => <ViabilityTab settlement={s} narrativeNote={null} {...props} />,
});
