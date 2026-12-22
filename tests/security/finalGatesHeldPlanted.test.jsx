/** @vitest-environment jsdom */
/**
 * finalGatesHeldPlanted.test.jsx — a PLANTED witness for the Tonight half of finalGatesHeld.test.jsx's NOT VACUOUS arm (the
 * chair's ruling to HOOKS 3, 2026-12-21: finalGatesHeld stays as it is; this file is ADDED beside it).
 *
 * WHY A PLANT. Since the hook stores grew, the gate moves no line of the Tonight sheet on any fixture town (the sheet takes
 * the three hooks of highest priority, and no town stores a person's hook the final record refuses). The plant is the shape
 * a stale stored line takes: one person of V:dp-town-107 given, as their stored hook, a line of a loyalty store whose
 * declaration the town's final record refuses (the dead settler of every quarrel, `needs: ['crisis: succession']`, on a
 * town with no succession crisis), and the highest standing in the town, so the line stands on the sheet. A line no store
 * holds is not re-answered by the gate (it prints as written), so the planted line is a store's own. The fixture towns are
 * not changed: the plant is made on a copy in memory.
 *
 * THE CLAIMS, as F9 and F11's: the gate moves the planted Tonight line; the Table View's and Session Mode's Tonight sheets
 * do not print it. NOT VACUOUS: the same town without the plant keeps every line of its sheet under the gate.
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
import { printRecordOf } from '../../src/domain/display/printRecord.js';
import { composeTonightSheet } from '../../src/domain/summary/tonightSheet.js';
import { NPC_FACTION_LOYALTY } from '../../src/data/npcData.js';
import { lineText } from '../../src/domain/facts/drawDeclared.js';
import TableView from '../../src/components/TableView.jsx';
import SessionMode from '../../src/components/session/SessionMode.jsx';
import { loadVoices } from '../../src/components/primitives/CardVoice.jsx';

beforeEach(() => useStore.__reset());
afterEach(() => cleanup());
afterAll(() => loadVoices()); // as finalGatesHeld.test.jsx: flush Session Mode's voices import before the file ends

const PLANT = 'The person who settled every quarrel here has died, and two neighbours both expect to take their place.';
const textOf = (el) => { const { container, unmount } = render(el); const t = container.textContent || ''; unmount(); return t; };
/** The strings of a Tonight sheet (every leaf it composes), as finalGatesHeld.test.jsx. */
const sheetStrings = (sheet) => { const out = []; const walk = (v) => { if (typeof v === 'string') out.push(v); else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') Object.values(v).forEach(walk); }; walk(sheet); return out; };
/** What the gate moves, as finalGatesHeld.test.jsx: a string of the stored record's sheet absent from the gated record's. */
const movedOf = (s) => { const gated = new Set(sheetStrings(composeTonightSheet(printRecordOf(s, { audience: 'owner' })))); return sheetStrings(composeTonightSheet(s)).filter((x) => x.length > 20 && !gated.has(x)); };

describe('the Tonight gate, held on a planted stored person\'s hook', () => {
  /** @type {any} */ let town;
  /** @type {any} */ let planted;
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    const row = TOWNS.find((t) => t.plan === 'V' && t.seed === 'dp-town-107');
    const b = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
    town = withPublicProse(b, composePublicProse(b));
    planted = structuredClone(town);
    const k = planted.npcs.findIndex((n) => (n.plotHooks || []).length === 1);
    planted.npcs[k].plotHooks = [PLANT];
    planted.npcs[k].power = 100;
  }, 240000);

  it('the plant is a store\'s line and stands on the stored record\'s Tonight sheet', () => {
    expect(Object.values(NPC_FACTION_LOYALTY).filter(Array.isArray).flat().some((l) => lineText(l) === PLANT)).toBe(true);
    expect(sheetStrings(composeTonightSheet(planted))).toContain(PLANT);
  });

  it('NOT VACUOUS: without the plant the gate moves no line of the town\'s Tonight sheet; with it, the gate moves the planted line', () => {
    expect(movedOf(town)).toEqual([]);
    expect(movedOf(planted)).toContain(PLANT);
  });

  it('F9, planted: the Table View\'s Tonight sheet does not print the planted line', () => {
    const text = textOf(<TableView settlement={planted} audience="owner" onClose={() => {}} />);
    expect(text).toContain(planted.name);
    expect(text).not.toContain(PLANT); // anchored: the arm above shows the stored record's sheet holds it and the gate moves it
  });

  it('F11, planted: Session Mode\'s Tonight sheet does not print the planted line', () => {
    const text = textOf(<SessionMode settlement={planted} onClose={() => {}} />);
    expect(text).toContain(planted.name);
    expect(text).not.toContain(PLANT); // anchored: as above
  });
});
