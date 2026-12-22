/** @vitest-environment jsdom */
/**
 * townEditRemoveRender.test.jsx: THE PAGES AFTER A REMOVAL (TOWN PEOPLE 2; the RESUME PLAN's 5 (b)). A person removed
 * through the town editor's one door (src/domain/townEdit/removePerson.js), each kind of removal once: the seat's
 * holder where the seat stands empty and where it passes, an agent's handler, a crisis's cast role, a person whose
 * secret named the removed and is drawn anew, a house's only face. The whole dossier is rendered as the owner sees it (the census's walk,
 * every tab and disclosure) before and after: nothing throws, every tab still draws, and no line the page prints after
 * holds a hole that it did not hold before: the removed person's id or name, `undefined`, `null`, `NaN` or an object
 * printed raw.
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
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
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { deriveSystemState } from '../../src/domain/state/deriveSystemState.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { seatCandidatesOf } from '../../src/domain/dossier/seatHolder.js';
import { forgeTowns } from '../domain/townEdit/townEditTowns.js';

const viewport = { matches: false, listeners: new Set() };
window.matchMedia = Object.assign(vi.fn((q) => ({ media: q, get matches() { return viewport.matches; }, addEventListener: (_t, f) => viewport.listeners.add(f), removeEventListener: (_t, f) => viewport.listeners.delete(f), addListener: () => {}, removeListener: () => {} })));
afterEach(cleanup);

/** @param {any} born @returns {Promise<Record<string, string[]>>} the owner's page, every tab walked */
const pageOf = async (born) => {
  const town = withPublicProse(born, composePublicProse(born));
  mocks.store = { ...storeFor(town, vi.fn), systemState: deriveSystemState(born) };
  const { container } = render(<OutputContainer settlement={town} />);
  const views = await walkDossier(container, { fireEvent, waitFor, expect });
  cleanup();
  return views;
};
const bare = (n) => String(n || '').replace(/\s*\(.*\)$/, '').trim();
const RAW = /\bundefined\b|\bnull\b|\bNaN\b|\[object Object\]/;

/** Every line after that holds a hole the same tab did not hold before. */
function holes(before, after, person, others) {
  const name = bare(person.name);
  const byName = others.some((q) => q.id !== person.id && bare(q.name) === name) ? null : new RegExp(`(?<![\\p{L}\\p{N}])${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}])`, 'u');
  const out = [];
  for (const [tab, lines] of Object.entries(after)) {
    const was = new Set(before[tab] || []);
    for (const line of lines) {
      if (line === '[NO PANEL]' && !was.has(line)) out.push(`${tab}: no panel`);
      else if (line.includes(person.id) || (byName && byName.test(line))) out.push(`${tab}: names the removed: ${line.slice(0, 160)}`);
      else if (RAW.test(line) && !was.has(line)) out.push(`${tab}: raw: ${line.slice(0, 160)}`);
    }
  }
  for (const tab of Object.keys(before)) if (!(tab in after)) out.push(`${tab}: the tab is gone`);
  return out;
}

let towns;
/** @type {Array<{ label: string, town: any, person: any }>} */
let kinds;
beforeAll(() => {
  towns = forgeTowns();
  const first = (test) => {
    for (const t of towns) for (const p of t.settlement.npcs) {
      const r = applyTownChange({ id: 'x', settlement: t.settlement }, { kind: 'remove-person', id: p.id });
      if (r.ok && test(r)) return { town: t, person: p };
    }
    throw new Error('no such removal on the fourteen towns');
  };
  const seat = (i) => ({ town: towns[i], person: seatCandidatesOf(towns[i].settlement)[0] });
  kinds = [
    { label: 'the seat left empty (thorp)', ...seat(0) },
    { label: 'the seat left empty (hamlet)', ...seat(1) },
    { label: 'the seat passed (village)', ...seat(2) },
    { label: 'the seat passed (town)', ...seat(4) },
    { label: 'an agent\'s handler', ...first((r) => r.delta.some((l) => l.cause === 'handler_of_removed')) },
    { label: 'a crisis\'s cast role', ...first((r) => r.delta.some((l) => l.cause === 'cast_of_removed')) },
    // RE-AIMED 2026-12-22 (RUN 2, REMOVING 1, 1f906e350a): a secret that named the removed is written anew from the rows its keeper's birth draws from, so none of
    // the fourteen towns, nor of 546 more of their kind, leaves one empty; the page after such a removal is the one read (was cause 'secret_empty')
    { label: 'a secret written anew', ...first((r) => r.delta.some((l) => l.cause === 'secret_named_removed')) },
    { label: 'a lever left with no holder', ...first((r) => r.left.some((l) => l.cause === 'lever_empty')) },
  ];
}, 300_000);

describe('town editor: the pages after a removal', () => {
  test('each kind of removal: every tab draws, nothing throws, and no line holds a hole it did not hold before', async () => {
    const found = {};
    const seatLines = {};
    for (const { label, town, person } of kinds) {
      const s = town.settlement;
      const result = applyTownChange({ id: 'x', settlement: s }, { kind: 'remove-person', id: person.id });
      expect(result.ok, result.code).toBe(true);
      const before = await pageOf(s);
      const after = await pageOf(result.town.settlement);
      found[`${label}: ${town.label} ${person.id}`] = holes(before, after, person, s.npcs);
      if (label.startsWith('the seat')) {
        const changed = {};
        for (const [tab, lines] of Object.entries(after)) {
          if (!/Overview|Power|Summary/.test(tab)) continue;
          const was = new Set(before[tab] || []);
          const fresh = lines.filter((l) => !was.has(l));
          const gone = (before[tab] || []).filter((l) => !lines.includes(l));
          if (fresh.length || gone.length) changed[tab] = { gone, fresh };
        }
        seatLines[`${town.label} (${label})`] = changed;
      }
    }
    if (process.env.TOWN_EDIT_DUMP) (await import('node:fs')).writeFileSync(process.env.TOWN_EDIT_DUMP, JSON.stringify({ found, seatLines }, null, 1));
    for (const [k, v] of Object.entries(found)) expect(v, k).toEqual([]);
  }, 900_000);
});
