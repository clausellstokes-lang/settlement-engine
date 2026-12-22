/**
 * sharedChronicleByLifecycle.pglite.test.js: migration 233's get_gallery_dossier, on the WHOLE chain as the hosted platform
 * runs it (tests/security/hostedDefaultHarness.js).
 *
 *   1. The chronicle of a listed settlement is served where the stored row's own lifecycle is canon, or it has none; else it is
 *      an empty list (none where the row holds no log). The preview says the same, and the shared map's member read, for the same row.
 *   2. Every other column, and the chronicle of a canon settlement, are to the byte what 231's body serves.
 *   3. The row's lifecycle acts at once: no press is needed.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { bootHostedChain, migrationFiles, MIGRATIONS_DIR } from './hostedDefaultHarness.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget
const MAKER = '23310000-0000-4000-8000-000000000001';
const LOG = [
  { id: 'e1', timestamp: '2026-01-02T00:00:00.000Z', event: { type: 'KILL_NPC', targetId: 'Maera' }, narrativeSummary: 'Maera is buried by the ford.' },
  { id: 'e2', timestamp: '2026-01-03T00:00:00.000Z', event: { type: 'ADD_INSTITUTION', targetId: 'Granary' }, narrativeSummary: 'A granary is raised.' },
];
/** Each stored lifecycle, and whether its log is served. */
const STATES = {
  'canon by its phase': [{ phase: 'canon', eventLog: LOG }, true],
  'canon by its day': [{ phase: 'draft', canonizedAt: '2026-01-01T00:00:00Z', eventLog: LOG }, true],
  'canon by its world\'s day': [{ worldState: { canonizedAt: '2026-01-01T00:00:00Z' }, eventLog: LOG }, true],
  'a draft': [{ phase: 'draft', eventLog: LOG }, false],
  'a phase that is not named': [{ eventLog: LOG }, false],
  'a day that is empty': [{ phase: '', canonizedAt: '', worldState: { canonizedAt: '' }, eventLog: LOG }, false],
  'canon, its log empty': [{ phase: 'canon', eventLog: [] }, false],
  'no lifecycle at all': [null, false],
};
const TOWNS = Object.entries(STATES).map(([what, [state, served]], i) => ({ what, state, served, id: `23310000-0000-4000-8000-0000000000a${i}`, slug: `lifecycle-${i}` }));
const [CANON, , , DRAFT] = TOWNS;

let db;
const q = async (sql, params = []) => (await db.query(sql, params)).rows;
const as = async (role, uid, sql, params) => {
  await db.exec(`set test.uid = '${uid}'; set request.jwt.claim.role = '${role}'; set role ${role};`);
  try { return await q(sql, params); } finally { await db.exec('reset role; reset request.jwt.claim.role; reset test.uid;'); }
};
const listed = async (t) => (await as('anon', '', 'select to_jsonb(d)::text as d from public.get_gallery_dossier($1) d', [t.slug]))[0].d;
const chronicle = async (t) => JSON.parse(await listed(t)).chronicle;
const lifecycle = (t, state) => q('update public.settlements set campaign_state = $2::jsonb where id = $1', [t.id, state && JSON.stringify(state)]);

beforeAll(async () => {
  ({ db } = await bootHostedChain());
  await db.exec(`insert into auth.users (id, email) values ('${MAKER}', 'maker@example.test'); update public.profiles set tier = 'premium' where id = '${MAKER}';`);
  for (const t of TOWNS) {
    await q("insert into public.settlements (id, user_id, name, tier, data, is_public, public_slug, published_at, campaign_state) values ($1, $2, $3, 'village', $4::jsonb, true, $5, now(), $6::jsonb)",
      [t.id, MAKER, t.what, JSON.stringify({ name: t.what, population: 90 }), t.slug, t.state && JSON.stringify(t.state)]);
    await as('authenticated', MAKER, 'select public.update_shared_page($1)', [t.id]);
  }
}, PGLITE_BOOT_TIMEOUT_MS);

afterAll(async () => { await db?.close(); });

describe('the listed read serves the chronicle by the stored row\'s lifecycle', () => {
  for (const t of TOWNS) {
    it(`${t.what}: ${t.served ? 'served' : t.state ? 'an empty list' : 'none'}, on the page and in its preview`, async () => {
      const lines = await chronicle(t);
      expect(lines && lines.map((e) => e.narrativeSummary)).toEqual(t.served ? LOG.map((e) => e.narrativeSummary) : t.state && []); // no log at all: none, as before
      const preview = (await as('authenticated', MAKER, "select public.preview_shared_page($1, 'gallery') as v", [t.id]))[0].v;
      expect(preview.chronicle).toEqual(lines);
    });
  }
  it('says what the shared map\'s member read says of the same row', async () => {
    await q("insert into public.saved_maps (user_id, name, share_kind, gallery_share_campaign, map_data, is_public, public_slug) values ($1, 'Realm', 'map_with_campaign', true, $2::jsonb, true, 'lifecycle-map')",
      [MAKER, JSON.stringify({ campaign: { settlementIds: TOWNS.map((t) => t.id) } })]);
    const { members } = (await as('anon', '', "select public.get_gallery_map('lifecycle-map') as m"))[0].m;
    expect(members).toHaveLength(TOWNS.length);
    for (const t of TOWNS) expect(members.find((m) => m.old_id === t.id).chronicle, t.what).toEqual(await chronicle(t));
  });
  it('the row\'s lifecycle acts at once, with no press', async () => {
    const was = await listed(CANON);
    await lifecycle(CANON, DRAFT.state);
    expect(await chronicle(CANON)).toEqual([]);
    await lifecycle(CANON, CANON.state);
    expect(JSON.parse(await listed(CANON)).chronicle).toEqual(JSON.parse(was).chronicle);
  });
});

describe('beside 231\'s body', () => {
  it('a canon settlement is served to the byte as 231 serves it; every other one but for its chronicle', async () => {
    const now = await Promise.all(TOWNS.map(async (t) => [t, await listed(t)]));
    const src = readFileSync(join(MIGRATIONS_DIR, migrationFiles().find((f) => f.startsWith('231_'))), 'utf8');
    const body = src.slice(src.indexOf('drop function if exists public.get_gallery_dossier(text);'));
    await db.exec(`begin; ${body}`);
    try {
      for (const [t, text] of now) {
        const old = await listed(t);
        if (t.served) expect(text, t.what).toBe(old);
        else expect({ ...JSON.parse(text), chronicle: null }, t.what).toEqual({ ...JSON.parse(old), chronicle: null });
      }
      expect(JSON.parse(await listed(DRAFT)).chronicle, 'the control: 231 reads no lifecycle').toHaveLength(LOG.length);
    } finally {
      await db.exec('rollback');
    }
  });
});
