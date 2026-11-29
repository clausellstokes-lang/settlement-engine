/** @vitest-environment jsdom */
/**
 * crisisHookPrintGate.test.jsx — SURVEY S-E-3-a (the chair's ruling of 00:08 UTC, 2026-11-29, on SURVEY-FINAL's reading;
 * TABLE's measure `survey/table/S-E-3-MEASURE.md`): A STRESS ENTRY's CRISIS HOOK IS RE-ANSWERED ON THE FINAL RECORD.
 *
 * The religious conversion's catalogue hook ("The contested religious authority has left a gap in the institutions that
 * depended on it: records, oaths, property, sanctuary. …") declares `institution: temple`, true to its words (it presumes a
 * house of the faith in the place). At birth `assembleSettlement.js` resolves it through `STRESS_TYPE_SIBLINGS`, which holds
 * no twin, so a refused hook is KEPT: it printed on 8 notes of 4 pages (C and V dp-hamlet-58, dp-thorp-147: no sacred house;
 * "Access to parish church", a burial ground). A twin in the birth set would move births, so the cure is a VIEW GATE: every
 * surface prints the hook through ONE reader (`crisis/crisisHooks.js :: crisisHookFor`), which re-answers the stored hook
 * against a PRINT-ONLY set (`data/stressTypes.js :: STRESS_TYPE_PRINT_SIBLINGS`: the stored set plus ONE twin, the chair's
 * words for the owner's veto). The stored record is untouched; no birth moves.
 */
import React from 'react';
import { describe, it, expect, vi, beforeAll, beforeEach, afterEach } from 'vitest';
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
import { printRecordOf } from '../../src/domain/display/printRecord.js';
import { factsOf } from '../../src/domain/facts/factsOf.js';
import { crisisHookFor } from '../../src/domain/crisis/crisisHooks.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { composeTonightSheet } from '../../src/domain/summary/tonightSheet.js';
import CrisisTab from '../../src/components/new/tabs/CrisisTab.jsx';
import { STRESS_TYPE_MAP } from '../../src/data/stressTypes.js';

beforeEach(() => useStore.__reset());
afterEach(() => cleanup());

const STORED = STRESS_TYPE_MAP.religious_conversion.crisisHook;
const TWIN = 'With the faith in dispute, nobody here is sure any more whose word settles a burial, an oath or a marriage. Someone is about to exploit that.';
const born = (plan, seed) => {
  const row = TOWNS.find((t) => t.plan === plan && t.seed === seed);
  const b = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
  return withPublicProse(b, composePublicProse(b));
};
const entryOf = (s) => [].concat(s.stress || []).find((e) => e?.type === 'religious_conversion');
const stringsOf = (v, out = []) => { if (typeof v === 'string') out.push(v); else if (Array.isArray(v)) v.forEach((x) => stringsOf(x, out)); else if (v && typeof v === 'object') Object.values(v).forEach((x) => stringsOf(x, out)); return out; };
/** The PDF's PRINTED strings: every string of the view model but the stored record's own copies of the field (`raw`,
 * `active`, `entityIndex`, `daily.stress`, `defense.stress` carry the stress entries as data; no section reads their
 * `crisisHook`: every printed hook is `hook: crisisHookFor(s, x)`, `pdf/lib/viewModel.js`). */
const printedOf = (v, out = []) => { if (typeof v === 'string') out.push(v); else if (Array.isArray(v)) v.forEach((x) => printedOf(x, out)); else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { if (k !== 'crisisHook') printedOf(x, out); } return out; };

describe('S-E-3-a: the crisis hook re-answered on the final record, on every surface', () => {
  /** @type {any} */ let town;
  beforeAll(async () => { await loadGenerationLawPayloads(); town = born('C', 'dp-hamlet-58'); }, 240000);

  it('NOT VACUOUS: C:dp-hamlet-58 stores the religious conversion\'s hook, and holds no house of the faith', () => {
    expect(entryOf(town)?.crisisHook).toBe(STORED);
    expect(factsOf(town).hasInstitution('temple')).toBe(false);
  });

  it('the one reader prints the twin, and the stored record is untouched', () => {
    expect(crisisHookFor(town, entryOf(town))).toBe(TWIN);
    expect(entryOf(town).crisisHook).toBe(STORED);
  });

  it('the Crisis tab prints the twin, not the stored hook', () => {
    const { container, unmount } = render(<CrisisTab settlement={town} />);
    const text = container.textContent || '';
    unmount();
    expect(text).toContain('Religious Conversion'); // the tab rendered the crisis
    expect(text).toContain(TWIN);
    expect(text).not.toContain('The contested religious authority'); // anchored: the two lines above show the tab rendered the crisis and prints the twin
  });

  it('the PDF prints the twin, not the stored hook', () => {
    const strings = printedOf(buildViewModel({ settlement: printRecordOf(town, { audience: 'owner' }) }));
    expect(strings.some((x) => x.includes(TWIN))).toBe(true);
    expect(strings.some((x) => x.includes('The contested religious authority'))).toBe(false);
  });

  it('the Tonight sheet never prints the stored hook', () => {
    const strings = stringsOf(composeTonightSheet(printRecordOf(town, { audience: 'owner' })));
    expect(strings.some((x) => x.includes('The contested religious authority'))).toBe(false);
  });
});
