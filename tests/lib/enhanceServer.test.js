/** @vitest-environment jsdom */
/**
 * enhanceServer.test.js: what the Enhancement page asks of the server, and the order that waits while credits are bought.
 */
import { beforeEach, describe, expect, test, vi } from 'vitest';

const answers = vi.hoisted(() => ({ quote: /** @type {any} */ (null), list: /** @type {any} */ (null), copy: /** @type {any} */ (null), asked: /** @type {any[]} */ ([]) }));
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: {
    functions: { invoke: async (/** @type {any} */ ...a) => { answers.asked.push(a); return answers.quote; } },
    from: (/** @type {any} */ table) => ({ select: (/** @type {any} */ what) => { answers.asked.push([table, what]); return {
      eq: () => ({ order: async () => answers.list, maybeSingle: async () => answers.copy }) }; } }),
  },
}));

import { listEnhancements, quoteEnhancement, readEnhancementCopy } from '../../src/lib/enhanceServer.js';
import { dropOrder, keepOrder, waitingOrder } from '../../src/lib/enhanceReturn.js';
import { enhancementFileName } from '../../src/utils/enhancementPdf.js';

beforeEach(() => { answers.asked.length = 0; window.localStorage.clear(); });

describe('the quote', () => {
  test('is asked for as the contract says and read by its choices', async () => {
    answers.quote = { data: { ok: true, choices: [{ key: 'quick', credits: 6 }, { key: 'fine', credits: 12 }, { key: 'finest', credits: 22 }], free: 'quick' }, error: null };
    expect(await quoteEnhancement({ name: 'Saarbrook' })).toEqual({ choices: { quick: 6, fine: 12, finest: 22 }, free: 'quick' });
    expect(answers.asked[0][0]).toBe('generate-narrative');
    expect(answers.asked[0][1].body).toMatchObject({ type: 'quote', settlement: { name: 'Saarbrook' } });
  });
  test('that is not whole is no price', async () => {
    for (const data of [null, {}, { ok: true, choices: [] }, { ok: false, choices: [{ key: 'fine', credits: 12 }] }, { ok: true, choices: [{ key: 'fine', credits: '12' }] }]) {
      answers.quote = { data, error: null };
      await expect(quoteEnhancement({})).rejects.toThrow();
    }
  });
});

describe('the kept dossiers', () => {
  test('are listed without their copies, and none stand while the table does not', async () => {
    answers.list = { data: [{ id: 7, made_at: '2026-12-26T10:00:00Z', choice: 'fine', credits: 12 }], error: null };
    expect(await listEnhancements('s-1')).toEqual([{ id: '7', madeAt: '2026-12-26T10:00:00Z', choice: 'fine', credits: 12 }]);
    // anchored: the list is asked for by name just above
    expect(answers.asked[0]).toEqual(['settlement_enhancements', 'id, made_at, choice, credits']);
    answers.list = { data: null, error: { code: 'PGRST205' } };
    expect(await listEnhancements('s-1')).toEqual([]);
    answers.list = { data: null, error: { code: '42501' } };
    await expect(listEnhancements('s-1')).rejects.toMatchObject({ code: '42501' });
  });
  test('one copy is read when it is asked for, and an empty one is an error', async () => {
    answers.copy = { data: { copy: { name: 'Saarbrook', data: { tier: 'town' } } }, error: null };
    expect(await readEnhancementCopy('7')).toMatchObject({ name: 'Saarbrook' });
    answers.copy = { data: null, error: null };
    await expect(readEnhancementCopy('7')).rejects.toThrow();
  });
  test('the files carry the settlement, the word and the day', () => {
    const madeAt = new Date('2026-12-26T12:00:00Z');
    expect(enhancementFileName('Saarbrook', true, madeAt)).toBe('Saarbrook, enhanced, 2026-12-26.pdf');
    expect(enhancementFileName('Saarbrook', false, madeAt)).toBe('Saarbrook, as forged, 2026-12-26.pdf');
  });
});

describe('the order that waits', () => {
  const ORDER = { saveId: 's-1', choice: 'finest', order: true, had: 4 };
  test('is given to its own settlement, on the load that came back from the checkout, for a day', () => {
    keepOrder(ORDER);
    expect(waitingOrder('s-1', 'success')).toMatchObject({ choice: 'finest', order: true, had: 4, paid: true });
    expect(waitingOrder('s-1', 'cancelled')).toMatchObject({ paid: false });
    expect(waitingOrder('s-1', null)).toBeNull();
    expect(waitingOrder('s-2', 'success')).toBeNull();
    expect(waitingOrder('s-1', 'success', Date.now() + 25 * 60 * 60 * 1000)).toBeNull();
    dropOrder();
    expect(waitingOrder('s-1', 'success')).toBeNull();
  });
});
