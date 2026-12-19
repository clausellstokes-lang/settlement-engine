/** @vitest-environment jsdom */
/**
 * editTabsMagic.test.jsx: EDIT TABS 2, unit (6): THE MAGIC TAB TAKES NO MARK OF THE KIT (security class by guarantee;
 * G-T1 to G-T4 held as none by the shared cases of `tests/helpers/editTabsNoMarks.jsx`, which say why). No card of the veil
 * stands on it as its own part, and its words have no place the maker may change: the posture, its standing and roles, the reliance and the fallback paragraph.
 */
import React from 'react';
import { vi } from 'vitest';

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));
window.matchMedia = window.matchMedia || vi.fn((query) => ({ media: query, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));

import MagicTab from '../../src/components/new/tabs/MagicTab.jsx';
import { noMarksCases } from '../helpers/editTabsNoMarks.jsx';

noMarksCases({
  name: 'Magic',
  files: ['src/components/new/tabs/MagicTab.jsx', 'src/components/new/tabs/magicView.js'],
  recordKeys: ['magicProfile', 'magic'],
  tier: 'city', seed: 'edit-tabs-ledgers-city-1',
  control: /\S[\s\S]{40,}/,
  draw: (s, props) => <MagicTab settlement={s} {...props} />,
});
