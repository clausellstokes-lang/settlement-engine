/**
 * AN ENHANCEMENT THAT STOPS EARLY, through the real transport and the real slice; only the wire and the save's own write are stubbed.
 * RE-AIMED 2026-12-26 (the owner's orders: a paid run goes on without its reader, and nothing is laid but a finished whole). Was MEND 2 (Q): what had
 * arrived was laid as it stood. Now the server finishes the run and keeps its text, or gives its credits back whole. What it costs is the server's alone (supabase/functions/generate-narrative/refundPolicy.test.ts):
 * here, the page says its credits are back only where the server's line says so.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: { auth: { getSession: vi.fn(async () => ({ data: { session: { access_token: 'test-token' } } })) } },
}));
vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(async () => ({})) } }));
vi.mock('../../src/lib/researchCapture.js', () => ({ captureFingerprint: vi.fn() }));
vi.mock('../../src/lib/stripe.js', () => ({ fetchCreditBalance: vi.fn(async () => 9) }));

import { saves } from '../../src/lib/saves.js';
import { createAiSlice } from '../../src/store/aiSlice.js';

const TOWN = { id: 's1', name: 'Testburg', population: 1200, institutions: [{ name: 'The mill', desc: 'It grinds.' }], history: { note: 'Old.' } };
const THESIS = { field: 'thesis', value: 'A town that remembers its debts.' };
const MILL = { field: 'institutions', value: [{ name: 'The mill', desc: 'It grinds the valley\'s grain and its gossip.' }] };
const BACK = 'The enhancement was not finished. Your credits are back.';

const companions = (set) => ({
  settlement: TOWN, activeSaveId: 'save-A', creditBalance: 100, auth: {}, isElevated: () => true, lifetimeNarrateCount: 0,
  savedSettlements: [{ id: 'save-A', name: 'Testburg', settlement: TOWN, aiData: { chronicle: [] } }],
  bumpLifetimeNarrate: () => set((s) => { s.lifetimeNarrateCount += 1; }),
  setCreditBalance: (n) => set((s) => { s.creditBalance = n; }),
  updateSavedSettlement: (id, part) => set((s) => { Object.assign(s.savedSettlements.find((x) => x.id === id) || {}, part); }),
  getCampaignForSettlement: () => null,
});
function storeOf(earlier = null) {
  const store = create(immer((...a) => ({ ...companions(...a), ...createAiSlice(...a), _appendChronicleEntry: async () => {} })));
  if (earlier) store.setState((s) => { s.aiSettlement = earlier; s.savedSettlements[0].aiData.aiSettlement = earlier; });
  return store;
}
/** The server's lines, one chunk each; then the stream closes, or stands open, or fails. */
function wire(lines, { then = 'close', onSent = null, beforeLast = null } = {}) {
  global.fetch = vi.fn(async (_url, { signal }) => {
    const left = lines.map((l) => new TextEncoder().encode(`${JSON.stringify(l)}\n`));
    return { ok: true, body: { getReader: () => ({
      read: () => {
        if (left.length === 1) beforeLast?.();
        if (left.length) return Promise.resolve({ done: false, value: left.shift() });
        onSent?.();
        if (then === 'close') return Promise.resolve({ done: true });
        if (then === 'fail') return Promise.reject(new TypeError('network error'));
        return new Promise((_ok, no) => {
          const stop = () => no(new DOMException('aborted', 'AbortError'));
          if (signal.aborted) stop(); else signal.addEventListener('abort', stop, { once: true });
        });
      },
    }) } };
  });
}
const narrated = async (store) => { await store.getState().requestNarrative('save-A'); return store.getState(); };
const saved = (s) => s.savedSettlements[0].aiData;

beforeEach(() => { vi.clearAllMocks(); });
afterEach(() => { delete global.fetch; });

/** Nothing of the run stands on the page or in the row. */
const untouched = (s, earlier = null) => {
  expect(s.aiSettlement ?? null).toEqual(earlier);
  expect(saved(s).aiSettlement ?? null).toEqual(earlier);
  expect(saves.update).not.toHaveBeenCalled();
  expect([s.aiLoading, s.aiRegenerating]).toEqual([false, false]);
};

describe('a run that breaks off lays nothing', () => {
  it('after the first part, the server says that the credits are back: it is said once, and the balance is read again', async () => {
    wire([THESIS, { error: BACK, refunded: true, result: { ...TOWN, thesis: THESIS.value } }]);
    const store = storeOf();
    const s = await narrated(store);
    untouched(s);
    expect(s.aiError).toBe(BACK);
    expect(s.lifetimeNarrateCount).toBe(0); // nothing counts it as a finished one
    await vi.waitFor(() => expect(store.getState().creditBalance).toBe(9)); // read again from the server
  });

  it.each(['close', 'fail'])('the last line never comes (%s): no failure is said, since the run goes on with the server', async (then) => {
    wire([THESIS, { field: 'opening', value: { ok: true } }, MILL], { then });
    const store = storeOf();
    expect(await store.getState().requestNarrative('save-A')).toEqual({ away: true });
    untouched(store.getState());
    expect(store.getState().aiError ?? null).toBeNull();
    expect(TOWN.institutions[0].desc).toBe('It grinds.'); // the settlement itself is not written
  });

  it('a second one that breaks off leaves the earlier one standing', async () => {
    const earlier = { ...TOWN, thesis: 'The earlier one.' };
    wire([THESIS, { error: BACK, refunded: true, result: { ...TOWN, thesis: THESIS.value } }]);
    const s = await narrated(storeOf(earlier));
    untouched(s, earlier);
    expect(s.aiError).toBe(BACK);
  });

  it('credits the server could not give back are never said to be back: the line gives the code', async () => {
    const lost = 'The credits for this enhancement were not returned. Write to Support and give this code: row-7.';
    const failed = { refund: 'failed', spend_id: 'row-7', reason: 'x', supportNote: 'y' };
    wire([failed, { error: 'The settlement was not enhanced. Try again.', refunded: false }]);
    const none = await narrated(storeOf());
    expect(none.aiError).toBe(`The settlement was not enhanced. Try again. ${lost}`);
    untouched(none);
  });

  it('the reader leaves the page after the first part: nothing is written, and the page now open is not touched', async () => {
    const store = storeOf();
    wire([THESIS], { then: 'stand', onSent: () => { store.getState().clearAiSettlement(); store.setState((s) => { s.activeSaveId = 'save-B'; }); } });
    const s = await narrated(store);
    untouched(s);
    expect(s.aiError).toBeNull();
    expect(s.showNarrative).toBe(false);
  });
});

describe('a run that ends', () => {
  const done = (o) => ({ done: true, result: { ...TOWN, thesis: THESIS.value }, creditsRemaining: 4, partialFailure: true, failedFields: ['history'], ...o });

  it('given back whole: nothing of it is laid, first or second, and the balance is read again', async () => {
    for (const earlier of [null, { ...TOWN, thesis: 'The earlier one.' }]) {
      vi.clearAllMocks();
      wire([THESIS, done({ refunded: true, mostMissing: true })]);
      const store = storeOf(earlier);
      const s = await narrated(store);
      untouched(s, earlier);
      expect(s.aiError).toBe(BACK);
      expect(s.aiPartialFailure ?? null).toBeNull();
      await vi.waitFor(() => expect(store.getState().creditBalance).toBe(9)); // never the balance before the refund
    }
  });

  it('a second one takes the earlier one\'s place', async () => {
    wire([THESIS, done({ refunded: false, mostMissing: false })]);
    const s = await narrated(storeOf({ ...TOWN, thesis: 'The earlier one.' }));
    expect(s.aiSettlement.thesis).toBe(THESIS.value);
    expect(saved(s).aiSettlement.thesis).toBe(THESIS.value);
    expect(s.aiError).toBeNull();
  });

  it('five of ten parts made: kept and spent, the part that comes back handed on, and no failure said', async () => {
    wire([THESIS, done({ refunded: false, creditsBack: 3 })]);
    const store = storeOf();
    expect(await store.getState().requestNarrative('save-A')).toMatchObject({ creditsBack: 3 });
    const s = store.getState();
    expect(s.aiSettlement.thesis).toBe(THESIS.value);
    expect(s.aiError).toBeNull();
    expect(s.creditBalance).toBe(4);
  });
});

describe('the maker has opened another settlement while it ran, and the closing line still came', () => {
  const EARLIER = { ...TOWN, thesis: 'The earlier one.' };
  const WHOLE = { ...TOWN, thesis: THESIS.value };
  const done = (o) => ({ done: true, result: WHOLE, creditsRemaining: 4, partialFailure: false, failedFields: [], refunded: false, mostMissing: false, ...o });
  const OTHER = { thesis: 'Another town.' };
  /** The two ways a page is left: the open save alone changes, or the page's own state is cleared first. */
  const WAYS = [
    ['the open save changed', () => {}],
    ['its page was cleared', (store) => store.getState().clearAiSettlement()],
  ];
  const away = async (leave, earlier, line, meanwhile = null) => {
    const store = storeOf(earlier);
    wire([THESIS, line], { beforeLast: () => {
      leave(store);
      store.setState((s) => { s.activeSaveId = 'save-B'; s.aiSettlement = OTHER; meanwhile?.(s); });
    } });
    const s = await narrated(store);
    expect(s.aiSettlement, 'the page now open is not touched').toEqual(OTHER);
    expect([s.aiError, s.showNarrative, s.aiLoading]).toEqual([null, false, false]);
    return saved(store.getState());
  };

  describe.each(WAYS)('%s', (_name, leave) => {
    it('a first narration written whole is kept with its own save', async () => {
      const row = await away(leave, null, done());
      expect([row.aiSettlement, row.narrativeMode]).toEqual([WHOLE, 'narrated']);
      expect(saves.update).toHaveBeenCalledTimes(1);
    });

    it('a first one given back lays nothing', async () => {
      expect((await away(leave, null, done({ refunded: true, mostMissing: true }))).aiSettlement ?? null).toBeNull();
      expect(saves.update).not.toHaveBeenCalled();
    });

    it('a second one written whole takes the earlier one\'s place in that save', async () => {
      expect((await away(leave, EARLIER, done())).aiSettlement).toEqual(WHOLE);
    });

    it('a second one given back leaves the earlier one, and nothing is written', async () => {
      expect((await away(leave, EARLIER, done({ refunded: true, mostMissing: true }))).aiSettlement).toEqual(EARLIER);
      expect(saves.update).not.toHaveBeenCalled();
    });
  });

  it('a narration that reached the save meanwhile is never written over', async () => {
    const newer = { ...TOWN, thesis: 'A newer one.' };
    const put = (s) => { s.savedSettlements[0].aiData = { aiSettlement: newer, enhancement: { id: 'e9', made_at: '2026-12-22T02:00:00.000Z', words: [] } }; };
    const older = done({ enhancement: { id: 'e8', made_at: '2026-12-22T01:00:00.000Z', choice: 'fine', words: [] } });
    expect((await away(() => {}, null, older, put)).aiSettlement).toEqual(newer);
    expect((await away(() => {}, EARLIER, older, put)).aiSettlement).toEqual(newer);
    expect(saves.update).not.toHaveBeenCalled();
  });
});
