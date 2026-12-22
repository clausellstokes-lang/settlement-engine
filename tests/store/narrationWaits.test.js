/**
 * MEND 2 (R), sheet 10, rows 1186, 1187 and 1194 to 1197: what a running narration says. Each part by the name the dossier has for it,
 * no inner name, and a count that ends at its own total. Through the real transport and slice; the wire alone is stubbed.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: { auth: { getSession: vi.fn(async () => ({ data: { session: { access_token: 'test-token' } } })) } },
}));
vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(async () => ({})) } }));
vi.mock('../../src/lib/researchCapture.js', () => ({ captureFingerprint: vi.fn() }));

import { createAiSlice } from '../../src/store/aiSlice.js';
import { NARRATIVE_FIELD_LABELS } from '../../src/store/aiRequestLifecycle.js';

const TOWN = { id: 's1', name: 'Testburg' };
/** Every line the page said while the server's lines arrived, each once. */
async function said(lines) {
  global.fetch = vi.fn(async () => {
    const left = lines.map((l) => new TextEncoder().encode(`${JSON.stringify(l)}\n`));
    return { ok: true, body: { getReader: () => ({ read: async () => (left.length ? { done: false, value: left.shift() } : { done: true }) }) } };
  });
  const store = create(immer((...a) => ({
    settlement: TOWN, activeSaveId: 'a', creditBalance: 9, auth: {}, isElevated: () => true, getCampaignForSettlement: () => null,
    savedSettlements: [{ id: 'a', aiData: {} }], updateSavedSettlement: () => {}, ...createAiSlice(...a), _appendChronicleEntry: async () => {},
  })));
  const out = [];
  store.subscribe((s) => { if (s.aiProgress && out.at(-1) !== s.aiProgress) out.push(s.aiProgress); });
  await store.getState().requestNarrative('a');
  return out;
}
const done = { done: true, result: { ...TOWN, thesis: 'T' }, creditsRemaining: 4 };
afterEach(() => { delete global.fetch; });

describe('the wait of a narration', () => {
  it('each part by its page\'s own name, one that kept its text without its inner name, and the count ends at its own total', async () => {
    expect(await said([
      { status: 'started', type: 'narrative', totalFields: 5, phase: 'thesis' },
      { field: 'thesis', value: 'T' },
      { status: 'phase', phase: 'refinements', total: 14 },
      { field: 'opening', value: { ok: true } },
      { field: 'coherenceNotes', error: 'This section could not be generated.' },
      { status: 'working' },
      { field: 'safety', value: { ok: true } },
      { field: 'narrativeNotes', value: { a: 'x' } },
      done,
    ])).toEqual([
      'Reading the settlement\u2026',
      'Writing the settlement\u2019s identity\u2026 (1/5)',
      'Writing the arrival scene\u2026 (2/5)',
      'One part keeps its simulated text (3/5)',
      'Writing safety and crime\u2026 (4/5)',
      'Writing a note for each page\u2026 (5/5)',
    ]);
  });

  it('every part the function can send has its name, and no name is of a part it never sends', () => {
    const prompts = readFileSync('supabase/functions/generate-narrative/prompts.ts', 'utf8');
    const passes = prompts.slice(prompts.indexOf('const REFINEMENT_PASSES'), prompts.indexOf('const PROGRESSION_AFFECTED_FIELDS'));
    const sent = [...passes.matchAll(/^ {2}(\w+): \{\n {4}snapshotPath: '([^']+)'/gm)].map(([, key, path]) => (path.startsWith('__') ? key : path));
    expect(sent.length).toBe(14);
    expect(['thesis', ...sent].sort()).toEqual(Object.keys(NARRATIVE_FIELD_LABELS).sort());
  });

  it('the words of the sheet', () => {
    expect(NARRATIVE_FIELD_LABELS).toMatchObject({
      opening: 'Writing the arrival scene', coherenceNotes: 'Writing what the facts leave out', safety: 'Writing safety and crime',
      narrativeNotes: 'Writing a note for each page', 'powerStructure.factions': 'Writing the powers', stress: 'Writing the crises',
      identityMarkers: 'Writing what sets it apart', connectionsMap: 'Writing the connections',
    });
  });
});
