/** @vitest-environment jsdom */
/**
 * governmentNameTwinPage127.test.jsx — CULTURE-TRUE 127, U6b (the thirteenth chair's ruling 127-13 of 2026-11-30, reader 127's
 * twin): THE SAME RECORD WITH ONLY THE GOVERNMENT'S NAME SWAPPED GIVES THE SAME PAGE. Three V births governed by a renamed
 * power (dp-town-134 "Temple Council", dp-city-134 "High Temple Council", dp-town-7 "Council of Notables"; reader 127
 * rendered the first two misread: "run by civic association", the Law and order band dropped), each against its OLD twin (the
 * record with the old name written in, as a town saved before 127 holds it). Both rendered as the owner sees them (arm B's
 * harness: OutputContainer, every tab walked), and every printed line compared with the government's name, in every
 * spelling, read as one token (the article that agrees with it too). Red before 127-13 (the classifiers read the raw name).
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { storeFor, walkDossier } from './pageCensusWalk.shared.mjs';

const mocks = vi.hoisted(() => ({ store: {} }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.store);
  useStore.subscribe = () => () => {}; useStore.getState = () => mocks.store;
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));

import OutputContainer from '../../src/components/OutputContainer.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { deriveSystemState } from '../../src/domain/state/deriveSystemState.js';

const viewport = { matches: false, listeners: new Set() };
window.matchMedia = Object.assign(vi.fn((q) => ({ media: q, get matches() { return viewport.matches; }, addEventListener: (_t, f) => viewport.listeners.add(f), removeEventListener: (_t, f) => viewport.listeners.delete(f), addListener: (f) => viewport.listeners.add(f), removeListener: (f) => viewport.listeners.delete(f) })), { SF_CONTROLLED: true });
afterEach(cleanup);
import { readFileSync } from 'node:fs';

const PLAN_V = 'docs/chair/2026-11-28/twelfth/rename-tail/tools/plans/plan-V.json'; // the census's V corpus
const CASES = /** @type {const} */ ([['dp-town-134', 'Temple Council', 'Church Council'], ['dp-city-134', 'High Temple Council', 'Ecclesiastical Council'],
  ['dp-town-7', 'Council of Notables', 'Council of Aldermen']]);
/** @param {string} line @param {string} name @returns {string} the line with the name, in every spelling, as one token */
const canon = (line, name) => [name, name.toLowerCase(), name.toLowerCase().replace(/ /g, '_')]
  .reduce((x, n) => x.split(n).join('<GOV>'), line).replace(/\b[Aa]n? <GOV>/g, 'A <GOV>')
  // RE-AIMED 2026-12-25: "the Council of Notables' right" beside "the Council of Aldermen's right", each right for its name, by 1eff59dd9b: the mark of what is theirs is part of the token
  .replace(/<GOV>['\u2019]s?(?= )/g, '<GOV>\u2019s')
  // RE-AIMED 2026-12-22 (RUN 2; the owner's word on lists, 02:25 UTC): the powers a house backs and the sides of a quarrel stand A to Z by
  // their names, so the swapped name may take another place among the same ones: such a list is compared name by name, in one order.
  .replace(/^(Backs|Sides): (.*)$/, (_all, head, names) => `${head}: ${names.split(/, | \u00b7 /).sort().join(' | ')}`);
/**
 * RE-AIMED 2026-12-25: neighbours in the list of who gains and who loses share one line where they have one reason, by b4233b9ec0. The list stands A to Z, so the swapped name may stand between two of them:
 * such a line is read as one line a power, each with its stake and its whole reason. @param {string} line @returns {string[]}
 */
const stakesApart = (line) => {
  const m = /^(The .+?) (gains?|loses?|is split|are split): (.+)$/.exec(line);
  const one = /** @type {Record<string, string>} */ ({ gain: 'gains', lose: 'loses', 'are split': 'is split' });
  return m ? m[1].split(/, | and /).map((name) => `${name.replace(/^the /, 'The ')} ${one[m[2]] ?? m[2]}: ${m[3]}`) : [line];
};
/** @param {any} born @returns {Promise<Record<string, string[]>>} the owner's page, every tab walked */
const pageOf = async (born) => {
  const town = withPublicProse(born, composePublicProse(born));
  mocks.store = { ...storeFor(town, vi.fn), systemState: deriveSystemState(born) };
  const { container } = render(<OutputContainer settlement={town} />);
  const views = await walkDossier(container, { fireEvent, waitFor, expect });
  cleanup();
  return views;
};

describe('127-13: a renamed government\'s town and its old-named twin print the same page', () => {
  const rows = JSON.parse(readFileSync(PLAN_V, 'utf8'));
  for (const [seed, name, oldName] of CASES) {
    test(`${seed}: ${name} / ${oldName}`, async () => {
      await loadGenerationLawPayloads();
      const row = rows.find((/** @type {any} */ r) => r.seed === seed);
      // BORN UNDER LAW 2 (RUN 2, 2026-12-22; the law of the seat): a government that stands among the powers by its name is the older law's.
      const born = generateSettlementPipeline({ ...birthConfig(row.config), _seatLawVersion: 2 }, null, { seed: row.seed, customContent: {} });
      const twin = JSON.parse(JSON.stringify(born).split(name).join(oldName));
      await pageOf(born); // a discarded WARM-UP render: the lazy panels (the deity assignment's Suspense) load on a first render only, so
      // the page rendered first would lack what the second shows (arm B's players file warms up for the same reason)
      const a = await pageOf(born); const b = await pageOf(twin);
      expect(Object.keys(a).length, 'anti-vacuity: the walk reached the tabs').toBeGreaterThanOrEqual(15);
      expect(JSON.stringify(a), 'anti-vacuity: the page prints the name').toContain(name);
      // RE-AIMED 2026-12-25: what a power says ("What they say", by 59b80f109d) is chosen by the name a power of no known kind was first given, which is the one thing the twin has otherwise: the lines
      // may be others, so the page Power is held to as many of them, and each is one token below
      const spoken = (/** @type {string} */ l) => /^\u201c.+\u201d$/.test(l);
      const voices = (/** @type {Record<string, string[]>} */ page) => (page['Systems/Power'] || []).filter(spoken).length;
      expect(voices(a), 'anti-vacuity: the powers speak').toBeGreaterThan(0);
      expect(voices(b)).toBe(voices(a));
      const heard = (/** @type {string} */ tab, /** @type {string} */ l) => (tab === 'Systems/Power' && spoken(l) ? '<SAID>' : l);
      const differ = [];
      for (const tab of new Set([...Object.keys(a), ...Object.keys(b)])) {
        const x = (a[tab] || []).flatMap((l) => stakesApart(heard(tab, canon(l, name)))); const y = (b[tab] || []).flatMap((l) => stakesApart(heard(tab, canon(l, oldName))));
        const xs = new Set(x); const ys = new Set(y);
        for (const l of x) if (!ys.has(l)) differ.push(`[${tab}] new only: ${l.slice(0, 200)}`);
        for (const l of y) if (!xs.has(l)) differ.push(`[${tab}] old only: ${l.slice(0, 200)}`);
      }
      expect(differ).toEqual([]);
    }, 300000);
  }
});
