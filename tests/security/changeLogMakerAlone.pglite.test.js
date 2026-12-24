/**
 * changeLogMakerAlone.pglite.test.js: THE CHRONICLE REACHES NOBODY BUT THE MAKER (CHRONICLE 1, F 5, and CHRONICLE 2; the owner's words of 2026-12-23,
 * "Chronicles does not show in shared"), on the WHOLE chain as the hosted platform runs it (tests/security/hostedDefaultHarness.js).
 *
 * One settlement, listed and with its private link, on a shared map and campaign, its Chronicle holding a marked word in every place an entry has one,
 * laid by the table's own function as the site lays it. Through every read another person has, signed in or not, the settlement is served (its own name
 * is found) and the marked word is not; nor does it stand on the settlement's row, in the copy a share is read from, in an import of the Gallery's copy,
 * or in any row of any table another person may select. The maker's own read holds it. And the Gallery's read serves no chronicle at all, whatever the
 * settlement's life.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { bootHostedChain } from './hostedDefaultHarness.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget
const MAKER = 'c4a00000-0000-4000-8000-000000000001';
const OTHER = 'c4a00000-0000-4000-8000-000000000002';
const [LISTED, LINKED, REALM, REALM_LINKED] = ['a1', 'a2', 'b1', 'b2'].map((n) => `c4a00000-0000-4000-8000-0000000000${n}`);
const WORD = 'Quernmarrow';
const NAME = 'Ashford Weir';
/** The word in every place an entry has one. */
const ACTS = [{ act: 'remove', of: 'person', id: `npc.${WORD}`, name: WORD, was: WORD, other: WORD }];
const ENTRY = { id: WORD, at: new Date().toISOString(), kinds: ['people', WORD], head: { acts: ACTS, own: [{ name: WORD, label: WORD, was: WORD, now: WORD }], more: { added: [WORD], removed: [WORD] } },
  things: [{ op: 'remove', page: 'npcs', head: WORD, name: WORD, id: WORD, lines: [{ label: WORD, was: WORD, now: WORD }] }] };
const EVENTS = [{ id: 'e1', timestamp: '2026-01-02T00:00:00.000Z', event: { type: 'ADD_INSTITUTION', targetId: 'Granary' }, narrativeSummary: 'A granary is raised.' }];
const STATE = { phase: 'canon', eventLog: EVENTS };

/** @type {any} */ let db;
let link = ''; let mapLink = '';
const q = async (/** @type {string} */ sql, /** @type {any[]} */ params = []) => (await db.query(sql, params)).rows;
const as = async (/** @type {string} */ role, /** @type {string} */ uid, /** @type {string} */ sql, /** @type {any[]} */ params = []) => {
  await db.exec(`set test.uid = '${uid}'; set request.jwt.claim.role = '${role}'; set role ${role};`);
  try { return await q(sql, params); } finally { await db.exec('reset role; reset request.jwt.claim.role; reset test.uid;'); }
};
const READERS = /** @type {const} */ ([['a visitor', 'anon', ''], ['another signed-in person', 'authenticated', OTHER]]);

beforeAll(async () => {
  ({ db } = await bootHostedChain());
  await db.exec(`insert into auth.users (id, email) values ('${MAKER}', 'maker@example.test'), ('${OTHER}', 'other@example.test');
    update public.profiles set tier = 'premium' where id in ('${MAKER}', '${OTHER}');`);
  for (const id of [LISTED, LINKED]) {
    await q("insert into public.settlements (id, user_id, name, tier, data, gallery_importable, campaign_state) values ($1, $2, $3, 'village', $4::jsonb, true, $5::jsonb)",
      [id, MAKER, NAME, JSON.stringify({ name: NAME, tier: 'village', population: 90 }), JSON.stringify(STATE)]);
  }
  for (const id of [LISTED, LINKED]) await as('authenticated', MAKER, 'select public.add_settlement_change($1, $2::jsonb)', [id, JSON.stringify(ENTRY)]);
  await as('authenticated', MAKER, 'select public.publish_settlement($1)', [LISTED]);
  link = (await as('authenticated', MAKER, 'select public.share_settlement_unlisted($1) as s', [LINKED]))[0].s;
  for (const id of [LISTED, LINKED]) await as('authenticated', MAKER, 'select public.update_shared_page($1)', [id]);
  for (const [id, slug] of [[REALM, 'weir-map'], [REALM_LINKED, null]]) {
    await q("insert into public.saved_maps (id, user_id, name, share_kind, gallery_share_campaign, map_data, is_public, public_slug) values ($1, $2, $3, 'map_with_campaign', true, $4::jsonb, $5::text is not null, $5)",
      [id, MAKER, NAME, JSON.stringify({ campaign: { settlementIds: [LISTED, LINKED] } }), slug]);
  }
  mapLink = (await as('authenticated', MAKER, 'select public.share_map_unlisted($1) as s', [REALM_LINKED]))[0].s;
}, PGLITE_BOOT_TIMEOUT_MS);
afterAll(async () => { await db?.close(); });

const slugOf = async () => (await q('select public_slug as s from public.settlements where id = $1', [LISTED]))[0].s;
/** Each read another person has: the statement, and what it is asked with. @type {Record<string, [string, () => Promise<any[]>]>} */
const ROADS = {
  'the Gallery\'s list': ['select to_jsonb(t)::text as t from public.list_gallery_dossiers() t', async () => []],
  'the Gallery\'s page': ['select to_jsonb(t)::text as t from public.get_gallery_dossier($1) t', async () => [await slugOf()]],
  'the private link': ['select public.get_unlisted_dossier($1)::text as t', async () => [link]],
  'the shared map and campaign': ['select public.get_gallery_map($1)::text as t', async () => ['weir-map']],
  'the map\'s private link': ['select public.get_unlisted_map($1)::text as t', async () => [mapLink]],
};

describe('the Chronicle reaches nobody else', () => {
  it('the maker\'s own read holds it, so the word can be found', async () => {
    const rows = await as('authenticated', MAKER, 'select settlement_id, head::text as head, things::text as things from public.settlement_changes order by settlement_id', []);
    expect(rows.map((r) => r.settlement_id)).toEqual([LISTED, LINKED]);
    for (const row of rows) { expect(row.head).toContain(WORD); expect(row.things).toContain(WORD); }
  });
  for (const [what, [sql, ask]] of Object.entries(ROADS)) {
    for (const [who, role, uid] of READERS) {
      it(`${what}, read by ${who}`, async () => {
        const served = (await as(role, uid, sql, await ask())).map((r) => r.t).join('\n');
        expect(served, 'the settlement is served').toContain(NAME);
        expect(served).not.toContain(WORD); // anchored: the settlement's own name is found in the same answer
        expect(served).not.toMatch(/changeLog|settlement_changes/i); // anchored: as above
      });
    }
  }
  it('an import of the Gallery\'s copy', async () => {
    const got = (await as('authenticated', OTHER, 'select to_jsonb(t)::text as t from public.import_gallery_dossier($1) t', [await slugOf()])).map((r) => r.t).join('');
    expect(got).toContain(NAME);
    expect(got).not.toContain(WORD); // anchored: the settlement's own name is found in the same answer
  });
  it('neither the settlement\'s row nor the copy a share is read from holds it', async () => {
    for (const row of await q('select name, to_jsonb(s) as rest from public.settlements s where user_id = $1', [MAKER])) {
      expect(row.rest.shared_copy, 'a copy was made').toBeTruthy();
      expect(JSON.stringify(row.rest)).not.toContain(WORD); // anchored: the copy itself is found on the line above
    }
  });
  it('no row of any table or view another person may select holds it', async () => {
    const tables = await q("select c.oid::regclass::text as t from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind in ('r','v','m','p')");
    expect(tables.length).toBeGreaterThan(30);
    let read = 0;
    for (const { t } of tables) {
      for (const [who, role, uid] of READERS) {
        const rows = await as(role, uid, `select to_jsonb(x)::text as t from ${t} x`).catch(() => null); // not his to select: nothing read
        if (!rows) continue;
        read += 1;
        expect(rows.some((/** @type {any} */ r) => r.t.includes(WORD)), `${t}, by ${who}`).toBe(false);
      }
    }
    expect(read).toBeGreaterThan(10);
  });
});

describe('the Gallery\'s read serves no chronicle', () => {
  const LIVES = { canon: STATE, 'a draft': { ...STATE, phase: 'draft' }, 'no lifecycle at all': null, 'an empty log': { phase: 'canon', eventLog: [] } };
  for (const [what, state] of Object.entries(LIVES)) {
    it(what, async () => {
      await q('update public.settlements set campaign_state = $2::jsonb where id = $1', [LISTED, state && JSON.stringify(state)]);
      await as('authenticated', MAKER, 'select public.update_shared_page($1)', [LISTED]);
      const [page] = await as('anon', '', 'select to_jsonb(t) as t from public.get_gallery_dossier($1) t', [await slugOf()]);
      expect([page.t.name, page.t.chronicle]).toEqual([NAME, []]);
    });
  }
});
