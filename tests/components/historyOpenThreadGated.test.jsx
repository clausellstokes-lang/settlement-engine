/** @vitest-environment jsdom */
/**
 * historyOpenThreadGated.test.jsx — SURVEY S-E-4 (the chair's ruling of 19:55 UTC, 2026-11-28, on READER SURVEY-1's finding
 * 7): ONE GATE ON EVERY SURFACE. The PDF's History chapter drops "Still relevant today" for an event whose only stored hook
 * the gate drops, while the owner's History tab still drew its open dot (`historyOpenThreads.js :: eventHasOpenThread` read
 * on the stored record). The owner's History tab reads the GATED record (`printRecordOf`, owner), as the PDF and the Plot
 * Hooks tab do; a reader's reads the record as stored, as its Plot Hooks tab does.
 *   C:dp-hamlet-26 and V:dp-hamlet-106 (the Guild War's hook dropped).
 */
import React from 'react';
import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import TOWNS from '../fixtures/surveyFinalTowns.json';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { printRecordOf } from '../../src/domain/display/printRecord.js';
import { eventHasOpenThread } from '../../src/domain/display/historyOpenThreads.js';
import { HistoryTab } from '../../src/components/new/tabs/HistoryTab.jsx';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

afterEach(() => cleanup());

/** An open thread's card wears the mark (`HistoryTab.jsx :: HistoryEventCard`, LOOK WORLD A 1: the entry's own mark of an
 * open thread, its rubric rule; it was the card's ground in its kind's colour, the closed card's ground '#faf8f4'). */
const OPEN = '[data-open-thread="true"]';
// V:dp-hamlet-106 is BORN UNDER LAW 2 (RUN 2, 2026-12-22; the law of the seat): the Guild War hook the gate drops there is the older law's;
// under today's its events lose none. RE-AIMED 2026-12-23 (RUN 9, 81215189b0, R126: every major power for every settlement): C:dp-hamlet-26 loses none under today's law either, nor does any
// other of the fixture's 38 towns, so it is born under law 2 too, where it loses one as before.
const LAW_TWO = new Set(['C:dp-hamlet-26', 'V:dp-hamlet-106']);
const born = (plan, seed) => {
  const row = TOWNS.find((t) => t.plan === plan && t.seed === seed);
  const law = LAW_TWO.has(`${plan}:${seed}`) ? { _seatLawVersion: 2 } : {};
  const b = generateSettlementPipeline({ ...birthConfig(row.config), ...law }, null, { seed: row.seed, customContent: {} });
  return withPublicProse(b, composePublicProse(b));
};
const marks = (record, props = {}) => {
  const { container, unmount } = render(<HistoryTab settlement={record} narrativeNote={null} {...props} />);
  const cards = [...container.querySelectorAll('section.lk-history-annal')];
  const n = cards.filter((el) => el.matches(OPEN)).length;
  unmount();
  return n;
};
const openCount = (record) => (record.history?.historicalEvents || []).filter((e) => eventHasOpenThread(e, record.history)).length;

describe('S-E-4: the owner\'s History tab reads the gated record', () => {
  /** @type {Record<string, any>} */ const t = {};
  const TOWNS_ = [['C', 'dp-hamlet-26'], ['V', 'dp-hamlet-106']];
  beforeAll(async () => { await loadGenerationLawPayloads(); for (const [p, s] of TOWNS_) t[`${p}:${s}`] = born(p, s); }, 180000);

  it('NOT VACUOUS: the gate takes an open thread off each town (an event whose only stored hook it drops); the tab draws its cards', () => {
    expect(marks(t['C:dp-hamlet-26'], { publicDossier: true })).toBeGreaterThan(0);
    expectNoSeedFailures(collectSeedFailures(Object.keys(t), (k) => {
      expect(openCount(printRecordOf(t[k], { audience: 'owner' })), k).toBe(openCount(t[k]) - 1);
    }), 'the gate closes one thread in each town');
  });

  it('the owner\'s tab marks exactly the gated record\'s open threads; a reader\'s marks the stored record\'s', () => {
    expectNoSeedFailures(collectSeedFailures(Object.keys(t), (k) => {
      expect(marks(t[k], { publicDossier: false }), `${k} owner`).toBe(openCount(printRecordOf(t[k], { audience: 'owner' })));
      expect(marks(t[k], { publicDossier: true }), `${k} reader`).toBe(openCount(t[k]));
    }), 'one gate on every surface');
  });
});
