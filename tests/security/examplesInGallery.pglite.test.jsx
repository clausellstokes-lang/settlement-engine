/** @vitest-environment jsdom */
/**
 * examplesInGallery.pglite.test.jsx: THE EXAMPLES PUT IN THE GALLERY BY ONE PRESS (SAMPLE WORDS I, 2026-12-25), on the WHOLE chain with migration 270
 * (tests/security/hostedDefaultHarness.js), in the browser's own role.
 *   1. set_example_address: a visitor, a reader, a member of the staff with somebody else's settlement, one not shared, an address already taken, an
 *      address of another form, a second press, and the grants;
 *   2. the press itself (lib/samplesInGallery.js), the site's own calls laid on that chain: each example opens at its address with the page its record
 *      gives; a second press keeps the settlement, its comments and what was hidden by hand; a press that broke off is finished by the next, with no second row;
 *      another account's examples are left alone, and so is an address another account's stopped row holds, with the examples after it still put there.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { bootHostedChain } from './hostedDefaultHarness.js';

const uid = (/** @type {number} */ n) => `27000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const [STAFF, OTHER_STAFF, READER, MEMBER, SESSION] = [1, 2, 3, 4, 9].map(uid);
const held = vi.hoisted(() => ({ db: /** @type {any} */ (null), who: /** @type {string | null} */ (null), refuse: /** @type {(what: string) => boolean} */ (() => false), calls: /** @type {string[]} */ ([]) }));

const q = async (/** @type {string} */ sql, /** @type {any[]} */ args = []) => (await held.db.query(sql, args)).rows;
/** One statement in a person's own session (null: a visitor). A refusal is its code. @param {string | null} who @param {string} sql @param {any[]} [args] */
async function as(who, sql, args = []) {
  const role = who ? 'authenticated' : 'anon';
  await held.db.exec(`set test.uid = '${who ?? ''}'; set request.jwt.claim.role = '${role}';`);
  await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(who ? { sub: who, session_id: SESSION } : {})]);
  await held.db.exec(`set role ${role}`);
  try { return { rows: await q(sql, args) }; } catch (e) { return { error: { code: /** @type {any} */ (e).code, message: String(/** @type {any} */ (e).message) } }; } finally {
    await held.db.exec("reset role; reset request.jwt.claim.role; reset test.uid; reset request.jwt.claims;");
  }
}
/** The browser's client, laid on the chain: the few shapes of a read and a write that saves.js and gallery.js send. */
vi.mock('../../src/lib/supabase.js', () => {
  const column = (/** @type {string} */ c) => { const [, at, key] = /^(\w+)->>(\w+)$/.exec(c) ?? []; return at ? `${at}->>'${key}'` : `"${c}"`; };
  const from = (/** @type {string} */ table) => {
    const plan = { act: 'select', cols: '*', set: /** @type {any} */ ({}), where: /** @type {[string, any][]} */ ([]), order: '', limit: '', one: '' };
    const run = async () => {
      held.calls.push(`${plan.act} ${table}`);
      if (held.refuse(`${plan.act} ${table}`)) return { data: null, error: { message: 'refused by the test' } };
      const args = /** @type {any[]} */ ([]); const hold = (/** @type {any} */ v) => { args.push(v && typeof v === 'object' && !Array.isArray(v) ? JSON.stringify(v) : v); return `$${args.length}`; };
      const cols = plan.cols.split(',').map((c) => c.trim()).map((c) => { const [, as_, of] = /^(\w+):(.+)$/.exec(c) ?? []; return as_ ? `${column(of)} as "${as_}"` : c === '*' ? c : column(c); }).join(', ');
      const names = Object.keys(plan.set);
      const values = names.map((k) => hold(plan.set[k]));
      const where = plan.where.length ? ` where ${plan.where.map(([c, v]) => `${column(c)} = ${hold(v)}`).join(' and ')}` : '';
      const sql = plan.act === 'select' ? `select ${cols} from public.${table}${where}${plan.order}${plan.limit}`
        : plan.act === 'insert' ? `insert into public.${table} (${names.join(', ')}) values (${values.join(', ')}) returning ${cols}`
          : `update public.${table} set ${names.map((k, i) => `${k} = ${values[i]}`).join(', ')}${where} returning ${cols === '*' ? 'id' : cols}`;
      const { rows, error } = await as(held.who, sql, args);
      return { data: error ? null : plan.one ? rows?.[0] ?? null : rows, error: error ?? null };
    };
    /** @type {any} */ const chain = {
      select: (/** @type {string} */ cols) => { plan.cols = cols; return chain; }, insert: (/** @type {any} */ row) => { plan.act = 'insert'; plan.set = row; return chain; },
      update: (/** @type {any} */ row) => { plan.act = 'update'; plan.set = row; return chain; }, eq: (/** @type {string} */ c, /** @type {any} */ v) => { plan.where.push([c, v]); return chain; },
      order: (/** @type {string} */ c) => { plan.order = ` order by ${column(c)}`; return chain; }, limit: (/** @type {number} */ n) => { plan.limit = ` limit ${n}`; return chain; },
      single: () => { plan.one = 'one'; return run(); }, maybeSingle: () => { plan.one = 'maybe'; return run(); },
      then: (/** @type {any} */ yes, /** @type {any} */ no) => run().then(yes, no),
    };
    return chain;
  };
  const rpc = async (/** @type {string} */ name, /** @type {Record<string, any>} */ args = {}) => {
    held.calls.push(name);
    if (held.refuse(name)) return { data: null, error: { message: 'refused by the test' } };
    const names = Object.keys(args);
    const set = ['get_gallery_summaries', 'get_gallery_dossier'].includes(name);
    const { rows, error } = await as(held.who, `select ${set ? 'to_jsonb(r) as r from' : ''} public.${name}(${names.map((k, i) => `${k} => $${i + 1}`).join(', ')}) ${set ? '' : 'as '}r`, names.map((k) => args[k]));
    return { data: error ? null : set ? rows?.map((/** @type {any} */ x) => x.r) : rows?.[0]?.r, error: error ?? null };
  };
  return { isConfigured: true, supabase: { from, rpc, auth: { getUser: async () => ({ data: { user: held.who ? { id: held.who } : null } }) } } };
});
import { examplesInGallery, putExampleInGallery } from '../../src/lib/samplesInGallery.js';
import { fetchPublicDossier } from '../../src/lib/gallery.js';
import { SAMPLE_NAMES } from '../../src/data/samples/names.js';
import { SAMPLE_LISTING } from '../../src/data/samples/listing.js';
import { EVERY_SAMPLE } from '../../src/data/sampleSettlements.js';
import { sharedSampleOf } from '../../src/lib/sampleVisit.js';
import { validateDossier } from '../../src/domain/validation/consistency.js';
import { readRecord } from '../../scripts/sample-records.mjs';

const give = (/** @type {string | null} */ who, /** @type {string} */ id, /** @type {string | null} */ address) => as(who, 'select public.set_example_address($1, $2) as r', [id, address]);
const slugNow = async (/** @type {string} */ id) => (await q('select public_slug from public.settlements where id = $1', [id]))[0].public_slug;
let made = 100;
/** A small settlement of somebody's, shared unless said otherwise; its id. @param {string} owner @param {boolean} [shared] */
async function town(owner, shared = true) {
  const id = uid(made += 1);
  await q("insert into public.settlements (id, user_id, name, tier, data) values ($1, $2, 'Smallford', 'village', '{\"name\":\"Smallford\"}')", [id, owner]);
  if (shared) expect((await as(owner, 'select public.publish_settlement($1)', [id])).error).toBeUndefined();
  return id;
}

beforeAll(async () => {
  ({ db: held.db } = await bootHostedChain());
  for (const [id, role] of [[STAFF, 'admin'], [OTHER_STAFF, 'developer'], [READER, 'user'], [MEMBER, 'user']]) {
    await q('insert into auth.users (id, email) values ($1, $2)', [id, `${id.slice(-2)}@example.test`]);
    await q('update public.profiles set role = $2 where id = $1', [id, role]);
    await q('insert into public.current_account_session (user_id, session_id) values ($1, $2) on conflict (user_id) do update set session_id = excluded.session_id', [id, SESSION]);
  }
}, 180_000);
afterAll(async () => { await held.db?.close(); });
beforeEach(() => { Object.assign(held, { who: STAFF, refuse: () => false, calls: [] }); vi.spyOn(console, 'error').mockImplementation(() => {}); });

describe('set_example_address', () => {
  it('a visitor may not call it, a reader is refused, and nothing moves', async () => {
    const mine = await town(READER);
    const before = await slugNow(mine);
    expect((await give(null, mine, 'mine')).error?.code).toBe('42501');
    expect((await give(READER, mine, 'mine')).error).toMatchObject({ code: '42501', message: 'staff only' });
    expect(await slugNow(mine)).toBe(before);
    const [{ anon, everybody, signedIn }] = await q("select has_function_privilege('anon', 'public.set_example_address(uuid, text)', 'execute') as anon, has_function_privilege('public', 'public.set_example_address(uuid, text)', 'execute') as everybody, has_function_privilege('authenticated', 'public.set_example_address(uuid, text)', 'execute') as \"signedIn\"");
    expect({ anon, everybody, signedIn }).toEqual({ anon: false, everybody: false, signedIn: true });
  });

  it('the staff: not somebody else\'s settlement, not one that is not shared, not one taken down', async () => {
    const theirs = await town(READER);
    const kept = await town(STAFF, false);
    const down = await town(STAFF);
    await held.db.exec('set session_replication_role = replica'); // the row as a ban and a share of before it would leave it
    await q('update public.settlements set moderation_banned_at = now() where id = $1', [down]);
    await held.db.exec('set session_replication_role = origin');
    for (const id of [theirs, kept, down, uid(999)]) expect((await give(STAFF, id, 'nobodys')).error?.code, id).toBe('P0002');
  });

  it('the staff: their own shared one gets it, a second press changes nothing, and an address taken is refused', async () => {
    const [first, second] = [await town(STAFF), await town(STAFF)];
    const [before] = await q('select to_jsonb(s) - \'public_slug\' - \'updated_at\' as row from public.settlements s where id = $1', [first]);
    expect((await give(STAFF, first, 'first-of-them')).rows).toEqual([{ r: 'first-of-them' }]);
    expect((await give(STAFF, first, 'first-of-them')).rows).toEqual([{ r: 'first-of-them' }]);
    expect(await slugNow(first)).toBe('first-of-them');
    expect((await q('select to_jsonb(s) - \'public_slug\' - \'updated_at\' as row from public.settlements s where id = $1', [first]))[0], 'nothing else of the row moved').toEqual(before);
    const was = await slugNow(second);
    expect((await give(STAFF, second, 'first-of-them')).error).toMatchObject({ code: '23505', message: 'address taken' });
    // a reader's own way in by a private link is no free address either
    const linked = await town(READER, false);
    await q("update public.settlements set unlisted_slug = 'private-way', visibility = 'unlisted' where id = $1", [linked]);
    expect((await give(STAFF, second, 'private-way')).error?.code).toBe('23505');
    expect(await slugNow(second)).toBe(was);
  });

  it('an address of another form is refused', async () => {
    const mine = await town(STAFF);
    for (const address of [null, '', 'ab', 'Cnocby', 'black crag', 'black_crag', '-crag', 'crag-', 'black--crag', 'cnocby/..', 'cnocby1', 'abcdefabcdef', `${'a'.repeat(41)}`]) {
      expect((await give(STAFF, mine, address)).error?.code, String(address)).toBe('22023');
    }
  });
});

describe('the press', () => {
  const rows = () => q("select id, name, public_slug, config ->> '_siteExample' as mark from public.settlements where user_id = $1 and config ? '_siteExample' order by created_at, id", [STAFF]);
  /** @type {any[]} */ let first;

  it('an account without the role gets as far as its own share, never to the address', async () => {
    held.who = MEMBER;
    expect(await putExampleInGallery('cnocby', MEMBER)).toMatchObject({ ok: false, step: 'address' });
    expect([...(await examplesInGallery() ?? [])]).toEqual([]);
    await q('delete from public.settlements where user_id = $1 and config ? \'_siteExample\'', [MEMBER]);
  });

  it('a press that breaks off at any step is finished by the next one, with no second settlement', async () => {
    for (const [what, step] of [['insert settlements', 'save'], ['publish_settlement', 'share'], ['update_shared_page', 'copy'], ['set_example_address', 'address']]) {
      held.refuse = (call) => call === what;
      expect(await putExampleInGallery('cnocby', STAFF), what).toMatchObject({ ok: false, step });
    }
    held.refuse = () => false;
    expect((await rows()).length).toBe(1);
    expect(await putExampleInGallery('cnocby', STAFF)).toMatchObject({ ok: true });
    expect(await rows()).toEqual([expect.objectContaining({ public_slug: 'cnocby', mark: 'cnocby' })]);
  }, 60_000);

  it('each example stands at its address, its secrets shown, import allowed, with its listing, and the page is the one its record gives', async () => {
    for (const { slug, name, id } of SAMPLE_NAMES) {
      const sample = EVERY_SAMPLE.find((s) => s.id === id);
      expect(validateDossier(readRecord(/** @type {any} */ (sample))).blocking, 'the Gallery\'s own gate').toEqual([]);
      expect(await putExampleInGallery(slug, STAFF), slug).toMatchObject({ ok: true });
      held.who = null; // a visitor
      const page = await fetchPublicDossier(slug, { throwOnError: true });
      held.who = STAFF;
      expect(page).toMatchObject({ slug, name, shareDm: true, importable: true, viewCount: 0, tags: [...SAMPLE_LISTING[slug].tags], description: SAMPLE_LISTING[slug].description });
      expect(page).not.toHaveProperty('fromRecord');
      expect(sharedSampleOf(page?.settlement), 'the words written for it know it').toBe(sample);
      expect(JSON.stringify(page), 'the mark is the row\'s alone').not.toContain('_siteExample');
    }
    expect([...(await examplesInGallery() ?? [])].sort()).toEqual(SAMPLE_NAMES.map((s) => s.slug).sort());
    first = await rows();
    expect(first).toHaveLength(SAMPLE_NAMES.length);
  }, 120_000);

  it('a second press keeps each settlement with its comments and what was hidden by hand, and lays the record anew', async () => {
    const { id } = first[0];
    await q("insert into public.gallery_comments (settlement_id, user_id, body) values ($1, $2, 'A fine village.')", [id, READER]);
    const hidden = { $veil: { deltas: [{ address: 'card:npc:someone', hidden: true }] } };
    await q("update public.settlements set data = '{\"name\":\"An older record\"}', gallery_member_overrides = $2::jsonb where id = $1", [id, JSON.stringify(hidden)]);
    for (const { slug } of SAMPLE_NAMES) expect(await putExampleInGallery(slug, STAFF)).toMatchObject({ ok: true });
    expect(await rows()).toEqual(first);
    const [row] = await q('select data ->> \'arrivalScene\' as scene, gallery_member_overrides as hides from public.settlements where id = $1', [id]);
    expect(row.scene).toBe(readRecord(/** @type {any} */ (EVERY_SAMPLE.find((s) => s.name === first[0].name))).arrivalScene);
    expect(row.hides.$veil.deltas).toEqual(hidden.$veil.deltas);
    expect((await q('select count(*)::int as n from public.gallery_comments where settlement_id = $1', [id]))[0].n).toBe(1);
  }, 120_000);

  it('another account of the staff leaves them alone, and saves nothing', async () => {
    held.who = OTHER_STAFF;
    held.calls = [];
    for (const { slug } of SAMPLE_NAMES) expect(await putExampleInGallery(slug, OTHER_STAFF)).toEqual({ ok: false, step: 'save', elsewhere: true });
    expect(held.calls.filter((c) => /insert|update|publish/.test(c))).toEqual([]);
  });

  it('an example whose sharing another account stopped still holds its address: the new one leaves the Gallery again, and the next example is reached', async () => {
    const [stopped, gone] = SAMPLE_NAMES;
    held.who = STAFF;
    expect((await as(STAFF, 'select public.unpublish_settlement($1)', [first.find((r) => r.public_slug === stopped.slug).id])).error).toBeUndefined();
    await q('delete from public.settlements where id = $1', [first.find((r) => r.public_slug === gone.slug).id]);
    expect(await slugNow(first.find((r) => r.public_slug === stopped.slug).id), 'it keeps its address').toBe(stopped.slug);
    held.who = OTHER_STAFF;
    const theirs = () => q("select id, public_slug, is_public, visibility from public.settlements where user_id = $1 and config ->> '_siteExample' = $2", [OTHER_STAFF, stopped.slug]);
    for (const press of ['the first press', 'the next one']) {
      expect(await putExampleInGallery(stopped.slug, OTHER_STAFF), press).toEqual({ ok: false, step: 'address', elsewhere: true, id: expect.any(String) });
      const rows_ = await theirs();
      expect(rows_, press).toHaveLength(1);
      expect(rows_[0], press).toMatchObject({ is_public: false });
      expect(rows_[0].public_slug, press).not.toBe(stopped.slug);
    }
    expect(await putExampleInGallery(gone.slug, OTHER_STAFF)).toMatchObject({ ok: true });
    expect(await examplesInGallery()).toEqual(new Set(SAMPLE_NAMES.slice(1).map((s) => s.slug)));
    // and where the sharing cannot be stopped, the line stays the one that is true: shared, but not at its own address
    held.refuse = (call) => call === 'unpublish_settlement';
    expect(await putExampleInGallery(stopped.slug, OTHER_STAFF)).toMatchObject({ ok: false, step: 'address', cause: expect.any(Error) });
    expect((await theirs())[0].is_public).toBe(true);
  }, 120_000);
});
