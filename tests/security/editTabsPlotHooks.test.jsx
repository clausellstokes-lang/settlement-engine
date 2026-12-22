/** @vitest-environment jsdom */
/**
 * editTabsPlotHooks.test.jsx: EDIT TABS 2, unit (6): THE PLOT HOOKS TAB TAKES THE MARKS OF THE ONE TABLE AND NO OTHER (security class by guarantee;
 * G-T1 to G-T4 held as none by the shared cases of `tests/helpers/editTabsNoMarks.jsx`, which say why). No card of the veil
 * stands on it as its own part, and its words have no place the maker may change: a hook card gathers hooks by their source (a copy, never the source's own card); the whole tab is held back to
 * start with.
 */
import React from 'react';
import { vi } from 'vitest';

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));
window.matchMedia = window.matchMedia || vi.fn((query) => ({ media: query, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));

import PlotHooksTab, { foldSharedHookText, groupHooksBySource } from '../../src/components/new/tabs/PlotHooksTab.jsx';
import { groupPlotHooksBySourcePage } from '../../src/domain/dossier/plotHooks.js';
import { collectPlotHooksShown } from '../../src/domain/dossier/storedHookShown.js';
import { hookPlace } from '../../src/domain/editKit/hookSlots.js';
import { noMarksCases } from '../helpers/editTabsNoMarks.jsx';

noMarksCases({
  name: 'PlotHooks',
  files: ['src/components/new/tabs/PlotHooksTab.jsx'],
  recordKeys: ['plotHooks'],
  tier: 'city', seed: 'edit-tabs-ledgers-city-1',
  // one quill a name; where a name carries hooks of several things, one a line; no eye
  marks: (s) => ({ eyes: [], quills: groupPlotHooksBySourcePage(collectPlotHooksShown(s, { own: () => null })).flatMap(({ hooks }) => groupHooksBySource(foldSharedHookText(hooks)))
    .flatMap((g) => { const parts = g.hooks.map((h) => (h.at ? hookPlace(s, h.at)?.part : null)); return new Set(parts).size === 1 ? parts.slice(0, 1) : parts; }).filter(Boolean) }),
  control: /\S[\s\S]{40,}/,
  draw: (s, props) => <PlotHooksTab settlement={s} {...props} />,
});
