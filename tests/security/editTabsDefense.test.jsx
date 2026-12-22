/** @vitest-environment jsdom */
/**
 * editTabsDefense.test.jsx: EDIT TABS 2, unit (5): THE DEFENSE TAB TAKES THE MARKS OF THE ONE TABLE AND NO OTHER (security class by guarantee;
 * G-T1 to G-T4 held as none by the shared cases of `tests/helpers/editTabsNoMarks.jsx`, which say why). What it prints is
 * worked out by the engine, composed as the page draws, or the catalogue's: the threats, the forces, the ratings and the vulnerabilities; a house of defence is a copy of the
 * institution's card, whose one eye stands on the Institutions tab.
 */
import React from 'react';
import { vi } from 'vitest';

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));
window.matchMedia = window.matchMedia || vi.fn((query) => ({ media: query, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));

import { DefenseTab } from '../../src/components/new/tabs/DefenseTab.jsx';
import { itemPartAddress } from '../../src/domain/editKit/partFields.js';
import { noMarksCases } from '../helpers/editTabsNoMarks.jsx';

noMarksCases({
  name: 'Defense',
  files: ['src/components/new/tabs/DefenseTab.jsx'],
  recordKeys: ['defenseProfile'],
  tier: 'city', seed: 'edit-tabs-ledgers-city-1',
  marks: (s) => ({ eyes: ['block:defense.guard', 'block:defense.order'],
    quills: ['part:defense.guard', 'part:defense.order', ...s.economicState.safetyProfile.crimeTypes.filter((c) => c.desc).map((c) => itemPartAddress('crimePattern', c))] }),
  control: /Threat Assessment/i,
  draw: (s, props) => <DefenseTab settlement={s} narrativeNote={null} {...props} />,
});
