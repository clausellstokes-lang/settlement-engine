/** @vitest-environment jsdom */
/**
 * ON A READER'S PAGE EVERY PART OF A DOSSIER'S PAGE DRAWS FROM THE RECORD THE PAGE IS HANDED AND NOTHING ELSE; on the
 * maker's own page, not a shared one, a part reads as today (N-16 point 4 (a)). The dossier's "How this was simulated"
 * rail, handed the page's record as a shared page hands it, in every state of the app's own store this file makes, with
 * the maker's own mounting (handed nothing) as the control.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import TOWNS from '../fixtures/surveyFinalTowns.json';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { useStore } from '../../src/store/index.js';
import PipelineRail from '../../src/components/PipelineRail.jsx';

const born = (plan, seed) => {
  const row = TOWNS.find((t) => t.plan === plan && t.seed === seed);
  return generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
};
const VIEWER_STEP = 'A step summary of the viewer\'s own session.';
const HISTORY = [{ id: 'resolveConfig', ts: 1, summary: VIEWER_STEP }, { id: 'assembleInstitutions', ts: 2, summary: 'Another of the viewer\'s steps.' }];
const STORE_EMPTY = { pipelineHistory: [], settlement: null };

/** THE STORE'S OWN STATES, READ FROM THEIR SOURCE: every key of the store the rail's own source reads (`useStore(s => s.key)`),
 *  each a key of the store's own state. A state of the store is any choice of those keys filled; the case below ranges over
 *  every such choice, so a key the rail comes to read joins the states the day it is read (and reds until it is given a value). */
const RAIL_SOURCE = readFileSync(join(import.meta.dirname, '../../src/components/PipelineRail.jsx'), 'utf8');
const READ_KEYS = [...new Set([...RAIL_SOURCE.matchAll(/useStore\(\s*\(?\s*(\w+)\s*\)?\s*=>\s*\1\.(\w+)\s*\)/g)].map((m) => m[2]))].sort();
const statesOf = (filled) => READ_KEYS.reduce((all, key) => all.flatMap((st) => [st, { ...st, [key]: filled[key] }]), [{}]);
const labelOf = (st) => (Object.keys(st).length ? Object.keys(st).sort().join(' and ') : 'nothing filled');

const shown = (element, store) => {
  act(() => { useStore.setState({ ...STORE_EMPTY, ...store }); });
  const { container, unmount } = render(element);
  const text = container.textContent || '';
  unmount();
  return text;
};

afterEach(() => { cleanup(); act(() => { useStore.setState(STORE_EMPTY); }); });

describe('the simulation rail handed a page\'s record draws from that record and nothing else', () => {
  /** @type {any} */ let page; /** @type {any} */ let other;
  beforeAll(async () => { await loadGenerationLawPayloads(); page = born('C', 'dp-town-36'); other = born('V', 'dp-city-104'); }, 240000);

  test('handed the page\'s record: what prints in every state of the store is what an empty store prints', () => {
    const empty = shown(<PipelineRail compact={false} settlement={page} />, {});
    expect(empty.length, 'anti-vacuity: the rail prints the page\'s own spine').toBeGreaterThan(0);
    expect(empty).not.toContain(VIEWER_STEP); // anchored: the line above proves the subject is there to be searched
    // the states, read from the source: the rail reads the store's keys, each one of the store's own
    expect(READ_KEYS, 'anti-vacuity: the rail\'s source reads the store').toEqual(expect.arrayContaining(['pipelineHistory', 'settlement']));
    const own = Object.keys(useStore.getState());
    for (const key of READ_KEYS) expect(own, `${key} is a key of the store's own state`).toContain(key);
    const FILLED = { pipelineHistory: HISTORY, settlement: other };
    for (const key of READ_KEYS) expect(FILLED[key], `the store's ${key}, read by the rail, is given a filled value here`).toBeDefined();
    const states = statesOf(FILLED);
    expect(states, 'every choice of the read keys').toHaveLength(2 ** READ_KEYS.length);
    // the set only grows: the two states this case named by hand stand among them
    for (const old of [{ pipelineHistory: HISTORY }, { pipelineHistory: HISTORY, settlement: other }]) expect(states, 'the named states stand').toContainEqual(old);
    for (const store of states) {
      expect(shown(<PipelineRail compact={false} settlement={page} />, store), labelOf(store)).toBe(empty);
    }
  });

  test("the maker's own mounting (the control, handed nothing): the session's steps print as today", () => {
    const own = shown(<PipelineRail compact={false} />, { pipelineHistory: HISTORY, settlement: page });
    expect(own).toContain(VIEWER_STEP);
  });
});
