/** @vitest-environment jsdom */
/**
 * editTabsServices.test.jsx: EDIT TABS 2, unit (6): THE SERVICES TAB TAKES NO MARK OF THE KIT (security class by guarantee;
 * G-T1 to G-T4 held as none by the shared cases of `tests/helpers/editTabsNoMarks.jsx`, which say why). No card of the veil
 * stands on it as its own part, and its words have no place the maker may change: a service row is no card of the veil (the house's virtual depth closes it, and the house's one eye stands on the
 * Institutions tab); its section of criminal services is one the share holds back to start with.
 */
import React from 'react';
import { vi } from 'vitest';

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));
window.matchMedia = window.matchMedia || vi.fn((query) => ({ media: query, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));

import { ServicesTab } from '../../src/components/new/tabs/ServicesTab.jsx';
import { noMarksCases } from '../helpers/editTabsNoMarks.jsx';

noMarksCases({
  name: 'Services',
  files: ['src/components/new/tabs/ServicesTab.jsx', 'src/components/new/tabs/servicesView.js'],
  recordKeys: ['availableServices'],
  tier: 'city', seed: 'edit-tabs-ledgers-city-1',
  control: /\S[\s\S]{40,}/,
  draw: (s, props) => <ServicesTab services={s.availableServices} settlement={s} {...props} />,
});
