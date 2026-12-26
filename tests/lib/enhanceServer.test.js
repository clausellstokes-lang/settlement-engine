/** @vitest-environment jsdom */
/**
 * enhanceServer.test.js: what the Enhancement page asks of the server, and the order that waits while credits are bought.
 */
import { beforeEach, describe, expect, test, vi } from 'vitest';

const answers = vi.hoisted(() => ({ quote: /** @type {any} */ (null), list: /** @type {any} */ (null), copy: /** @type {any} */ (null), rpc: /** @type {any} */ (null), asked: /** @type {any[]} */ ([]) }));
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: {
    rpc: async (/** @type {any} */ ...a) => { answers.asked.push(a); return answers.rpc; },
    functions: { invoke: async (/** @type {any} */ ...a) => { answers.asked.push(a); return answers.quote; } },
    from: (/** @type {any} */ table) => ({ select: (/** @type {any} */ what) => { answers.asked.push([table, what]); return {
      eq: () => ({ order: async () => answers.list, maybeSingle: async () => answers.copy }) }; } }),
  },
}));

import { askRun, listEnhancements, markLaid, quoteEnhancement, readEnhancementCopy, readPlayersCopy } from '../../src/lib/enhanceServer.js';
import { dropOrder, keepOrder, waitingOrder } from '../../src/lib/enhanceReturn.js';
import { enhancementFileName } from '../../src/utils/enhancementPdf.js';

beforeEach(() => { answers.asked.length = 0; window.localStorage.clear(); });

describe('the quote', () => {
  test('is asked for as the contract says and read by its choices', async () => {
    answers.quote = { data: { ok: true, choices: [{ key: 'quick', credits: 6 }, { key: 'fine', credits: 12 }, { key: 'finest', credits: 22 }], open: false }, error: null };
    expect(await quoteEnhancement('s-1', { name: 'Saarbrook' })).toEqual({ choices: { quick: 6, fine: 12, finest: 22 }, open: false });
    expect(answers.asked[0][0]).toBe('generate-narrative');
    expect(answers.asked[0][1].body).toEqual({ type: 'quote', settlementId: 's-1', settlement: { name: 'Saarbrook' } });
    answers.quote.data.open = true;
    expect((await quoteEnhancement('s-1', {}, 'e-7')).open).toBe(true);
    expect(answers.asked[1][1].body).toMatchObject({ continuesFrom: 'e-7' });
  });
  test('says by its code that the enhancement to go on from is gone', async () => {
    const error = Object.assign(new Error('409'), { context: new Response(JSON.stringify({ code: 'continues_unknown' }), { status: 409 }) });
    answers.quote = { data: null, error };
    await expect(quoteEnhancement('s-1', {}, 'e-7')).rejects.toMatchObject({ code: 'continues_unknown' });
  });
  test('that is not whole is no price', async () => {
    for (const data of [null, {}, { ok: true, choices: [] }, { ok: false, choices: [{ key: 'fine', credits: 12 }] }, { ok: true, choices: [{ key: 'fine', credits: '12' }] }]) {
      answers.quote = { data, error: null };
      await expect(quoteEnhancement('s-1', {})).rejects.toThrow();
    }
  });
});

describe('the kept dossiers', () => {
  test('are listed without their copies, and none stand while the table does not', async () => {
    answers.list = { data: [{ id: 7, made_at: '2026-12-26T10:00:00Z', choice: 'fine', credits: 12, laid: false }], error: null };
    expect(await listEnhancements('s-1')).toEqual([{ id: '7', madeAt: '2026-12-26T10:00:00Z', choice: 'fine', credits: 12, laid: false }]);
    // anchored: the list is asked for by name just above
    expect(answers.asked[0]).toEqual(['settlement_enhancements', 'id, made_at, choice, credits, laid']);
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
  test('the players\' copy is the server\'s own, and no answer is an error', async () => {
    answers.rpc = { data: [{ name: 'Saarbrook', dossier: {} }], error: null };
    expect(await readPlayersCopy('7')).toEqual({ name: 'Saarbrook', dossier: {} });
    expect(answers.asked[0]).toEqual(['enhancement_players_copy', { p_enhancement: '7' }]);
    for (const data of [null, []]) { answers.rpc = { data, error: null }; await expect(readPlayersCopy('7')).rejects.toThrow(); }
  });
  test('a run is asked after, and a text that was laid is marked', async () => {
    answers.quote = { data: { ok: true, state: 'finished', enhancement: { id: '7' }, creditsBack: 3 }, error: null };
    expect(await askRun('s-1')).toEqual({ state: 'finished', enhancement: { id: '7' }, creditsBack: 3 });
    expect(answers.asked[0][1].body).toEqual({ type: 'run', settlementId: 's-1' });
    answers.rpc = { data: null, error: null };
    await markLaid('7');
    expect(answers.asked[1]).toEqual(['mark_enhancement_laid', { p_enhancement: '7' }]);
  });
  test('the files carry the settlement, the word, the day and the time', () => {
    const madeAt = new Date(2026, 11, 26, 9, 3);
    expect(enhancementFileName('Saarbrook', 'full', madeAt)).toBe('Saarbrook, full, 2026-12-26 0903.pdf');
    expect(enhancementFileName('Saar/brook?', 'players', madeAt)).toBe('Saar brook, for players, 2026-12-26 0903.pdf');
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
