/**
 * brokenSettlements.test.js - "Broken settlements" of the staff page (supabase/functions/admin-actions/brokenSettlements.ts) over a client that
 * records what it was asked: the named columns alone, at most fifty rows, and a forge's settings from the same visit alone.
 */
import { describe, expect, test } from 'vitest';
import { MOST, READ, readBrokenSettlements } from '../../supabase/functions/admin-actions/brokenSettlements.ts';

const NOW = Date.parse('2026-12-25T18:00:00Z');
const ago = (/** @type {number} */ minutes) => new Date(NOW - minutes * 60_000).toISOString();

/** @param {Record<string, { data: any, error?: any }>} tables */
function clientOf(tables) {
  /** @type {{ table: string, calls: [string, any[]][] }[]} */
  const asked = [];
  return {
    asked,
    client: {
      from(/** @type {string} */ table) {
        /** @type {[string, any[]][]} */
        const calls = [];
        asked.push({ table, calls });
        /** @type {any} */
        const at = { then: (/** @type {any} */ ok, /** @type {any} */ no) => Promise.resolve({ error: null, ...tables[table] }).then(ok, no) };
        for (const step of ['select', 'like', 'in', 'gte', 'order', 'limit']) at[step] = (/** @type {any[]} */ ...args) => { calls.push([step, args]); return at; };
        return at;
      },
    },
  };
}
const row = (/** @type {number} */ id, more = {}) => ({
  id, created_at: ago(id), kind: 'dossier.page.power', message: 'TypeError', seed: `seed-000${id}`, release: 'r1', page: '/forge', url: 'https://s.test/forge', browser: 'chrome', session_id: null,
  ip_hash: 'secret', stack: 'at x', ua: 'agent', ...more,
});

describe('the settlements that broke', () => {
  test('the kinds of a dossier alone, by the named columns, newest first, fifty at the most', async () => {
    const { client, asked } = clientOf({ client_error_events: { data: Array.from({ length: 70 }, (_, i) => row(i + 1)) } });
    const { broken } = await readBrokenSettlements(client, NOW);
    expect(broken).toHaveLength(MOST);
    expect([MOST, READ]).toEqual([50, 500]);
    expect(asked).toHaveLength(1); // no forge among them: no event is read
    expect(Object.fromEntries(asked[0].calls)).toEqual({
      select: ['id, created_at, kind, message, seed, release, page, url, browser, session_id'], like: ['kind', 'dossier.%'], order: ['created_at', { ascending: false }], limit: [READ],
    });
    for (const one of broken) expect(Object.keys(one).sort()).toEqual(['address', 'browser', 'id', 'kind', 'message', 'page', 'seed', 'settings', 'time', 'version']);
    expect(JSON.stringify(broken)).not.toMatch(/secret|agent|at x|session/);
  });

  test("a failed forge has the settings of its own visit's event, the nearest one, by the named fields and as codes", async () => {
    const [mine, other] = ['11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222222'];
    const { client, asked } = clientOf({
      client_error_events: { data: [row(1, { kind: 'dossier.forge.run', session_id: mine }), row(2, { kind: 'dossier.forge.check', session_id: mine }), row(3, { kind: 'dossier.page.power', session_id: mine }),
        row(4, { kind: 'dossier.forge.run', session_id: null }), row(30, { kind: 'dossier.forge.run', session_id: mine })] },
      analytics_events: { data: [
        { event: 'generation_failed', session_id: mine, created_at: ago(1), props: { tier: 'town', culture: 'norse', crises: ['famine', 'Lady Mirelle Vane'], chosen: [], error_kind: 'forge_run', duration_ms: 400, note: 'x', terrainType: 'two words' } },
        { event: 'generation_failed', session_id: mine, created_at: ago(8), props: { tier: 'city' } },
        { event: 'generation_completed', session_id: mine, created_at: ago(2), props: { tier: 'village' } },
        { event: 'generation_failed', session_id: other, created_at: ago(1), props: { tier: 'thorp' } },
      ] },
    });
    const { broken } = await readBrokenSettlements(client, NOW);
    expect(broken.map((r) => r.settings)).toEqual([{ tier: 'town', culture: 'norse', crises: ['famine'], error_kind: 'forge_run' }, { tier: 'village' }, null, null, null]);
    const calls = Object.fromEntries(asked[1].calls.map(([step, args]) => [`${step} ${args[0]}`, args]));
    expect(asked[1].table).toBe('analytics_events');
    expect(calls['in session_id'][1]).toEqual([mine]);
    expect(calls['in event'][1]).toEqual(['generation_failed', 'generation_completed']);
  });

  test('how many broke in the last hour: a settlement once, a fault without a seed once', async () => {
    const { client } = clientOf({ client_error_events: { data: [
      row(5, { seed: 'a-0001' }), row(6, { seed: 'a-0001' }), row(7, { seed: null }), row(8, { seed: null }), row(9, { seed: null, url: 'https://s.test/gallery/x' }), row(61, { seed: 'b-0001' }),
    ] } });
    expect((await readBrokenSettlements(client, NOW)).lastHour).toBe(3);
  });

  test('one settlement that breaks at every load does not push the others out: the newest of each fault stands', async () => {
    const { client } = clientOf({ client_error_events: { data: [
      ...Array.from({ length: 200 }, (_, i) => row(i + 1, { kind: 'dossier.library.turned_away', seed: 'a-0001' })),
      ...Array.from({ length: 60 }, (_, i) => row(i + 201, { kind: 'dossier.library.turned_away', seed: null, message: 'Error: rows_1' })),
      row(300, { seed: 'a-0001' }), row(301, { seed: 'b-0001' }), row(302, { seed: null, message: 'one' }), row(303, { seed: null, message: 'another' }), row(304, { seed: null, message: 'one' }),
    ] } });
    expect((await readBrokenSettlements(client, NOW)).broken.map((r) => r.id)).toEqual([1, 201, 300, 301, 302, 303]);
  });

  test('the reports stand where the events cannot be read; a table that cannot be read is said', async () => {
    const { client } = clientOf({ client_error_events: { data: [row(1, { kind: 'dossier.forge.run', session_id: '11111111-1111-4111-8111-111111111111' })] }, analytics_events: { data: null, error: { message: 'x' } } });
    expect((await readBrokenSettlements(client, NOW)).broken).toMatchObject([{ settings: null }]);
    await expect(readBrokenSettlements(clientOf({ client_error_events: { data: null, error: { message: 'x' } } }).client, NOW)).rejects.toBeTruthy();
  });
});
