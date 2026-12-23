/** @vitest-environment jsdom */
/**
 * finalGatesHeld.test.jsx — SURVEY S-E-1 (the chair's ruling of 19:55 UTC, 2026-11-28, on READER SURVEY-1's finding 3 and
 * its mutants F5, F9, F10, F11): FOUR GATES NO TEST HELD. Each case below is a behaviour the gate makes true and its mutant
 * makes false (each mutant planted in memory and run against this file: the measure is in the commit):
 *   F5   the reader fails CLOSED: a house description with no audience stated prints as stored (mutant: no audience → owner);
 *   F9   the Table View's Tonight sheet is composed from the GATED record (mutant: from the stored record);
 *   F10  the owner's Plot Hooks tab prints the gated hooks (mutant: the stored hooks);
 *   F11  Session Mode's own Tonight sheet and hook panel read the gated record (mutant: the stored record).
 * And THE AUDIENCE REACHES `printRecordOf` (S-A-4 (1)'s rule at its callers): it takes the audience its caller states
 * (none stated: the record as stored); `TableView.jsx` and `SessionMode.jsx` state theirs.
 *   V:dp-town-107 (a Tonight sheet the gate moves, on a stored person's hook planted in the test), C:dp-hamlet-26 (a hook the gate drops), V:dp-metropolis-1 (a house the
 *   owner's page re-answers).
 * RE-KEYED 2026-12-23 (3d53e4737e, what stands where; d2c40b09df, safe or dangerous), each to the lowest of its family that shows the case:
 *   V:dp-metropolis-4 to -1 (a Customs house the owner's page re-answers); in F5-b V:dp-city-104 to -26 (Very Safe, a crime wave) and
 *   V:dp-city-26 to -8 (Very Safe, an organised house, no wave).
 */
import React from 'react';
import { describe, it, expect, vi, beforeAll, beforeEach, afterEach, afterAll } from 'vitest';
import { render, cleanup } from '@testing-library/react';

vi.mock('../../src/store/index.js', () => {
  const data = {};
  function useStore(selector) { return selector ? selector(data) : data; }
  useStore.__reset = () => {
    for (const k of Object.keys(data)) delete data[k];
    Object.assign(data, { auth: { tier: 'anon' }, isElevated: () => false, setPurchaseModalOpen: () => {}, setActivePricingMoment: () => {}, phase: 'draft', systemState: null, eventLog: [], campaigns: [], savedSettlements: [] });
  };
  useStore.getState = () => data; useStore.setState = () => {}; useStore.subscribe = () => () => {};
  return { useStore, default: useStore };
});

import { useStore } from '../../src/store/index.js';
import TOWNS from '../fixtures/surveyFinalTowns.json';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { institutionDescShown } from '../../src/domain/display/institutionDescShown.js';
import { printRecordOf } from '../../src/domain/display/printRecord.js';
import { composeTonightSheet } from '../../src/domain/summary/tonightSheet.js';
import { collectPlotHooks } from '../../src/domain/dossier/plotHooks.js';
import { collectPlotHooksShown } from '../../src/domain/dossier/storedHookShown.js';
import TableView from '../../src/components/TableView.jsx';
import SessionMode from '../../src/components/session/SessionMode.jsx';
import { loadVoices } from '../../src/components/primitives/CardVoice.jsx';
import PlotHooksTab from '../../src/components/new/tabs/PlotHooksTab.jsx';
import { verySafeLineShown } from '../../src/domain/display/verySafeLineShown.js';
import { deriveSafetyLine } from '../../src/domain/display/defenseDisplay.js';
import { crimeWaveStands } from '../../src/domain/facts/lawBand.js';

beforeEach(() => useStore.__reset());
afterEach(() => cleanup());
// CLOSE 2 (the third join, the chair's ruling): Session Mode's person cards start CardVoice's voices import and do not await
// it; under the joined suite's load this file could end first and the import land after the environment was torn down (8
// unhandled rejections, the file's tests all green). Flush that same import before the file ends; no render reads it.
afterAll(() => loadVoices());

const born = (plan, seed, law = {}) => {
  // a seed outside the fixture is born on its family's one config
  const row = TOWNS.find((t) => t.plan === plan && t.seed === seed) || { ...TOWNS.find((t) => t.plan === plan && t.seed.startsWith(seed.replace(/\d+$/, ''))), seed };
  const b = generateSettlementPipeline({ ...birthConfig(row.config), ...law }, null, { seed: row.seed, customContent: {} });
  return withPublicProse(b, composePublicProse(b));
};
// HOOKS 3 (2026-12-21, THE CHAIR'S NAMED RE-AIM (b)): since the hook stores grew, the gate moves no Tonight line of any fixture town; V:dp-town-107 is
// given, inside the test (no fixture changes), one stored person's hook the final record refuses, placed among the sheet's three hooks of highest priority.
const PLANT = 'The person who settled every quarrel here has died, and two neighbours both expect to take their place.';
const planted = (s) => { const p = structuredClone(s); const k = p.npcs.findIndex((n) => (n.plotHooks || []).length === 1); p.npcs[k].plotHooks = [PLANT]; p.npcs[k].power = 100; return p; };
// RE-AIMED 2026-12-23 (81215189b0: every major power that something supports stands, so the hamlet's traders stand and its guild war's hook is admitted;
// no birth of 2495 searched, dp-*-0 on in the six sizes, stores a hook the gate drops): C:dp-hamlet-26 is born under the seat law before it, as a
// page saved before that day holds it, and the gate drops the same hook of the same event.
const OLDER = { _seatLawVersion: 2 };
const textOf = (el) => { const { container, unmount } = render(el); const t = container.textContent || ''; unmount(); return t; };
/** The strings of a Tonight sheet (every leaf it composes). */
const sheetStrings = (sheet) => { const out = []; const walk = (v) => { if (typeof v === 'string') out.push(v); else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') Object.values(v).forEach(walk); }; walk(sheet); return out; };
/** What the gate moves: a string of the stored record's sheet absent from the gated record's. */
const movedOf = (s) => { const gated = new Set(sheetStrings(composeTonightSheet(printRecordOf(s, { audience: 'owner' })))); return sheetStrings(composeTonightSheet(s)).filter((x) => x.length > 20 && !gated.has(x)); };

describe('S-E-1: the four gates, each held by a behaviour its mutant breaks', () => {
  /** @type {Record<string, any>} */ const t = {};
  beforeAll(async () => { await loadGenerationLawPayloads(); t.tonight = planted(born('V', 'dp-town-107')); t.hooks = born('C', 'dp-hamlet-26', OLDER); t.house = born('V', 'dp-metropolis-1'); }, 240000);

  it('NOT VACUOUS: the gate moves the planted line of V:dp-town-107\'s Tonight sheet and drops a hook of C:dp-hamlet-26', () => {
    expect(movedOf(t.tonight).length).toBeGreaterThan(0);
    const shown = new Set(collectPlotHooksShown(t.hooks).map((h) => h.text));
    expect(collectPlotHooks(t.hooks).filter((h) => !shown.has(h.text)).length).toBeGreaterThan(0);
  });

  it('F5: a house description with NO audience stated prints as stored (the reader fails closed)', () => {
    const house = t.house.institutions.find((i) => i.name === 'Customs house');
    expect(house, 'premise: the metropolis holds a Customs house').toBeTruthy();
    const stored = house.desc.trim();
    expect(institutionDescShown(house, t.house, { audience: 'owner' })).not.toBe(stored); // the owner's page re-answers it
    expect(institutionDescShown(house, t.house)).toBe(stored);
    expect(institutionDescShown(house, t.house, { audience: undefined })).toBe(stored);
    expect(institutionDescShown(house, t.house, { audience: 'nobody' })).toBe(stored);
  });

  // S-E-1-b (the chair's ruling of 00:40 UTC, 2026-11-29; the survey's reader by mutant): the Very Safe leaf's own default
  // ("an audience not stated returns the line as handed") was held by no behaviour: read as the owner's, no case reddened.
  it('F5-b: the Very Safe sentence with NO audience stated prints AS STORED, on a wave town and an organised-house town', () => {
    const STORED = /^Visitors can walk anywhere at any hour, and there is little crime(?:; the [^.;]+? sees to that)?\./;
    const failures = [];
    for (const seed of ['dp-city-26', 'dp-city-8']) {
      const town = born('V', seed);
      const stored = String(town.economicState.safetyProfile.safetyDesc);
      if (!STORED.test(stored)) { failures.push(`${seed}: not Very Safe`); continue; }
      if (seed === 'dp-city-26' && !crimeWaveStands(town)) failures.push(`${seed}: no wave`);
      if (seed === 'dp-city-8' && (crimeWaveStands(town) || !town.institutions.some((i) => /thieves'? guild|multiple criminal|underground city|front business/i.test(String(i.name))))) failures.push(`${seed}: premise: an organised house stands and no wave`);
      // NOT VACUOUS: the owner's audience re-answers it (Y1 (i) on the wave town, (ii) on the house town)
      if (verySafeLineShown(stored, town, { audience: 'owner' }) === stored) failures.push(`${seed}: the owner's line is the stored one`);
      if (verySafeLineShown(stored, town) !== stored) failures.push(`${seed}: the leaf, no audience`);
      if (verySafeLineShown(stored, town, { audience: undefined }) !== stored) failures.push(`${seed}: the leaf, audience undefined`);
      if (verySafeLineShown(stored, town, { audience: 'nobody' }) !== stored) failures.push(`${seed}: the leaf, an unknown audience`);
      if (deriveSafetyLine(town) !== stored) failures.push(`${seed}: deriveSafetyLine, no audience (S-D-Y1-e: the DM's words presumed, as stored)`);
    }
    expect(failures).toEqual([]);
  }, 120000);

  it('printRecordOf takes the audience its caller states; none stated, the record as stored', () => {
    const house = (r) => r.institutions.find((i) => i.name === 'Customs house').desc.trim();
    const stored = house(t.house);
    expect(house(printRecordOf(t.house, { audience: 'owner' }))).not.toBe(stored);
    expect(house(printRecordOf(t.house))).toBe(stored);
    const dropped = collectPlotHooks(t.hooks).filter((h) => !new Set(collectPlotHooksShown(t.hooks).map((x) => x.text)).has(h.text)).map((h) => h.text);
    const hooksOf = (r) => collectPlotHooks(r).map((h) => h.text);
    expect(hooksOf(printRecordOf(t.hooks, { audience: 'owner' }))).not.toContain(dropped[0]); // anchored: the reader's print copy (next line) holds the same hook
    expect(hooksOf(printRecordOf(t.hooks, { audience: 'reader' }))).toContain(dropped[0]); // a reader's hooks print as stored, as its Plot Hooks tab does
  });

  it('F9: the Table View\'s Tonight sheet is composed from the gated record', () => {
    const moved = movedOf(t.tonight);
    const text = textOf(<TableView settlement={t.tonight} audience="owner" onClose={() => {}} />);
    expect(text).toContain(t.tonight.name);
    for (const m of moved) expect(text, m).not.toContain(m); // anchored: NOT VACUOUS shows the gate moves these strings, and the town's name (above) shows the view rendered; seed-loop: collected — the NOT VACUOUS arm counts the moved lines; each is one gated string
  });

  it('F10: the owner\'s Plot Hooks tab prints the gated hooks; a reader\'s prints them as stored', () => {
    const shown = new Set(collectPlotHooksShown(t.hooks).map((h) => h.text));
    const dropped = collectPlotHooks(t.hooks).filter((h) => !shown.has(h.text)).map((h) => h.text);
    const owner = textOf(<PlotHooksTab settlement={t.hooks} />);
    const reader = textOf(<PlotHooksTab settlement={t.hooks} publicDossier />);
    expect(reader).toContain(dropped[0]);
    expect(owner).not.toContain(dropped[0]); // anchored: the reader's page (above) prints it
  });

  it('F11: Session Mode\'s own Tonight sheet and hook panel read the gated record', () => {
    const moved = movedOf(t.tonight);
    const text = textOf(<SessionMode settlement={t.tonight} onClose={() => {}} />);
    expect(text).toContain(t.tonight.name);
    for (const m of moved) expect(text, m).not.toContain(m); // anchored: NOT VACUOUS shows the gate moves these strings, and the town's name (above) shows the view rendered; seed-loop: collected — the NOT VACUOUS arm counts the moved lines
    const shown = new Set(collectPlotHooksShown(t.hooks).map((h) => h.text));
    const dropped = collectPlotHooks(t.hooks).filter((h) => !shown.has(h.text)).map((h) => h.text);
    expect(textOf(<SessionMode settlement={t.hooks} onClose={() => {}} />)).not.toContain(dropped[0]); // anchored: the NOT VACUOUS arm shows the stored record holds the hook the gate drops
  });
});
