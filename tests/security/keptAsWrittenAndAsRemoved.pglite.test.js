/** @vitest-environment jsdom */
/**
 * keptAsWrittenAndAsRemoved.pglite.test.js: migration 242, on the WHOLE chain as the hosted platform runs it
 * (tests/security/hostedDefaultHarness.js), each write the one the page itself makes.
 *
 *   1. A closed account's name and address stay removed, and a picture its owner removed stays removed, whatever the sign-in
 *      service writes afterwards; a first link still fills an empty name and picture, and a change of address is followed.
 *   2. An empty Summary is kept as empty text, and the town can be shared with it; the two limits stand.
 *   3. An edit keeps its link, as the page's own cleaner writes it; markup the Description does not allow is refused.
 *   4. An entry the row already holds is not judged again; new words on a field that holds none are refused.
 *   5. The purge that nothing calls is gone; the one in use stands.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { bootHostedChain, ENVIRONMENTAL_FAILURE, MIGRATIONS_DIR, migrationFiles } from './hostedDefaultHarness.js';
import { sanitizeGalleryHtml } from '../../src/lib/sanitizeGalleryHtml.js';

const sent = [];
vi.mock('../../src/lib/supabase.js', () => {
  const builder = { update: (patch) => { sent.push(patch); return builder; }, eq: () => Promise.resolve({ error: null }) };
  return { isConfigured: true, supabase: { from: () => builder, rpc: () => Promise.resolve({ data: [], error: null }) } };
});
import { updateGalleryMetadata } from '../../src/lib/gallery.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget
const uid = (n) => `24200000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const [MAKER, CLOSED, REMOVED, LATER, STOPPED] = [1, 2, 3, 4, 5].map(uid);
let chain;
let db;
const q = async (sql, params = []) => (await db.query(sql, params)).rows;
const as = async (role, id, sql, params) => {
  await db.exec(`set test.uid = '${id ?? ''}'; set request.jwt.claim.role = '${role}'; set role ${role};`);
  try { return await q(sql, params); } finally { await db.exec('reset role; reset request.jwt.claim.role; reset test.uid;'); }
};
const maker = (sql, params) => as('authenticated', MAKER, sql, params);
const said = (promise) => promise.then(() => 'taken', (e) => String(e.message));
const profileOf = async (id) => (await q('select display_name as name, email, avatar_url as picture from public.profiles where id = $1', [id]))[0];
const signIn = (id, words) => q('update auth.users set raw_user_meta_data = raw_user_meta_data || $2::jsonb where id = $1', [id, JSON.stringify(words)]);
const GOOGLE = { full_name: 'Ann Example', picture: 'https://pictures.example/ann.jpg' };
let n = 0;
const TOWN = { name: 'Quillmere', tier: 'village', arrivalScene: 'A gate of green oak.', settlementReason: ['A ford on the salt road.'],
  history: { founding: { reason: 'A ford.', stressNote: 'The dead came with the spring.' } } };
async function town() {
  n += 1;
  const id = uid(100 + n);
  await maker('insert into public.settlements (id, user_id, name, tier, data) values ($1, $2, $3, $4, $5::jsonb)', [id, MAKER, TOWN.name, TOWN.tier, JSON.stringify(TOWN)]);
  return id;
}
/** What the page's Sharing form sends for these fields, written to the row by its maker. */
async function writeSharing(id, fields) {
  sent.length = 0;
  await updateGalleryMetadata(id, fields);
  const patch = sent[0];
  const keys = Object.keys(patch);
  await maker(`update public.settlements set ${keys.map((k, i) => `"${k}" = $${i + 2}`).join(', ')} where id = $1`, [id, ...keys.map((k) => patch[k])]);
  return patch;
}
const summaryOf = async (id) => (await q('select gallery_summary as s from public.settlements where id = $1', [id]))[0].s;
const entry = (field, html) => ({ field, html, font: 'lora', size: 'body', ink: 'ink' });
const savePart = (id, part, entries) => maker('select public.save_dossier_part($1, $2, $3::jsonb) as v', [id, part, JSON.stringify(entries)]);

beforeAll(async () => {
  chain = await bootHostedChain();
  db = chain.db;
  await db.exec(`insert into auth.users (id, email, raw_user_meta_data) values
      ('${MAKER}', 'maker@example.test', '{}'), ('${CLOSED}', 'closed@example.test', '${JSON.stringify(GOOGLE)}'),
      ('${REMOVED}', 'removed@example.test', '${JSON.stringify(GOOGLE)}'), ('${LATER}', 'later@example.test', '{}'),
      ('${STOPPED}', 'stopped@example.test', '${JSON.stringify(GOOGLE)}');
    update public.profiles set tier = 'premium' where id = '${MAKER}';`);
}, PGLITE_BOOT_TIMEOUT_MS);
afterAll(async () => { await db?.close(); });

it('the chain replays with 242; the only statements that raise are PGlite lacking pg_cron', () => {
  expect(chain.files.some((f) => f.startsWith('242_'))).toBe(true);
  expect(chain.failures.filter((f) => !ENVIRONMENTAL_FAILURE.test(f.err))).toEqual([]);
});

describe('what a person removed stays removed', () => {
  it('a closed account\'s name and address, through the whole closing', async () => {
    expect((await profileOf(CLOSED)).name, 'the account had a name').toBe('Ann Example');
    await q("insert into public.deletion_requests (user_id, email, status, requested_at) values ($1, 'closed@example.test', 'requested', now() - interval '8 days')", [CLOSED]);
    await as('service_role', null, 'select public.process_account_deletions(null, 7, 500)');
    expect(await profileOf(CLOSED)).toMatchObject({ name: null, email: null });
    await q("update auth.users set email = 'a-word-in-place-of-the-address' where id = $1", [CLOSED]);
    await q("update auth.users set raw_user_meta_data = '{}' where id = $1", [CLOSED]);
    expect(await profileOf(CLOSED)).toMatchObject({ name: null, email: null });
  });
  it('an account closed before 242 whose name came back: 242 clears it once, and touches no open account', async () => {
    const once = readFileSync(join(MIGRATIONS_DIR, migrationFiles().find((f) => f.startsWith('242_'))), 'utf8').match(/^update public\.profiles set [^;]*;/m);
    expect(once, 'the statement is found').not.toBe(null);
    await q("update public.profiles set display_name = 'Ann Example', email = 'a-word' where id = $1", [CLOSED]);
    const open = await q('select id, display_name, email from public.profiles where deleted_at is null order by id');
    await db.exec(once[0]);
    expect(await profileOf(CLOSED)).toMatchObject({ name: null, email: null });
    expect(await q('select id, display_name, email from public.profiles where deleted_at is null order by id')).toEqual(open);
    expect(open.length).toBeGreaterThan(3);
  });
  it('a picture its owner removed: neither a new name nor the same sign-in again brings it back', async () => {
    expect((await profileOf(REMOVED)).picture).toBe(GOOGLE.picture);
    await as('authenticated', REMOVED, 'update public.profiles set avatar_url = null where id = $1', [REMOVED]);
    await signIn(REMOVED, { display_name: 'Ann of the Hill' });
    await signIn(REMOVED, GOOGLE);
    expect((await profileOf(REMOVED)).picture).toBe(null);
  });
  it('a name its owner removed: neither a new picture, another name nor the same sign-in again brings it back', async () => {
    expect((await profileOf(REMOVED)).name).toBe(GOOGLE.full_name);
    await as('authenticated', REMOVED, "select public.update_display_name('')");
    expect((await profileOf(REMOVED)).name, 'removed').toBe(null);
    for (const words of [{ picture: 'https://pictures.example/other.jpg' }, { full_name: 'Ann E. Example' }, { name: 'Ann E.' }, GOOGLE]) {
      await signIn(REMOVED, words);
      expect((await profileOf(REMOVED)).name, JSON.stringify(words)).toBe(null);
    }
  });
  it('a first link still fills an empty name and picture; a change of address is followed, a stopped account\'s too', async () => {
    expect(await profileOf(LATER)).toMatchObject({ name: null, picture: null });
    await signIn(LATER, GOOGLE);
    expect(await profileOf(LATER)).toMatchObject({ name: GOOGLE.full_name, picture: GOOGLE.picture });
    await q('update public.profiles set disabled_at = now() where id = $1', [STOPPED]);
    for (const id of [LATER, STOPPED]) {
      await q("update auth.users set email = 'new-' || email where id = $1", [id]);
      expect((await profileOf(id)).email).toMatch(/^new-/);
    }
  });
});

describe('an empty Summary', () => {
  it('is kept as empty text, and the town is shared with it', async () => {
    const id = await town();
    expect(await writeSharing(id, { title: 'Quillmere', summary: '', description: '', imageUrl: '' })).toHaveProperty('gallery_summary');
    expect(await summaryOf(id)).toBe('');
    const [{ slug }] = await maker('select public.publish_settlement($1) as slug', [id]);
    await maker('select public.update_shared_page($1)', [id]);
    const [read] = await as('anon', null, 'select name from public.get_gallery_dossier($1)', [slug]);
    expect(read?.name, 'a visitor reads it').toBe('Quillmere');
  });
  it('a Summary written and cleared again; the Description alone leaves it as it is; the limit stands', async () => {
    const id = await town();
    await writeSharing(id, { summary: 'A salt town.' });
    expect(await summaryOf(id)).toBe('A salt town.');
    await writeSharing(id, { description: '<p>Words.</p>' });
    expect(await summaryOf(id)).toBe('A salt town.');
    await writeSharing(id, { summary: '' });
    expect(await summaryOf(id)).toBe('');
    const long = (k) => said(maker('update public.settlements set gallery_summary = repeat($2, $3::int) where id = $1', [id, 'a', k]));
    expect(await long(160)).toBe('taken');
    expect(await long(161)).toMatch(/longer than 160 characters/);
  });
});

describe('an edit on a part of the dossier', () => {
  it('keeps its link, as the page\'s own cleaner writes it', async () => {
    const id = await town();
    const typed = ['<p>Ask at <a href="https://example.test/mill">the mill</a>.</p>', '<a href="mailto:reeve@example.test">write</a>', '<a href="https://example.test/?a=1&b=2">two</a>',
      '<a href="https://example.test/a b">a space</a>', '<a href="HTTPS://EXAMPLE.TEST/X">capitals</a>', '<a href="https://example.test/it\'s">a mark</a>', '<a href="/account">an address the cleaner drops</a>',
      '<p><b>b</b> <strong>s</strong> <i>i</i> <em>e</em> <u>u</u></p><ul><li>l</li></ul><ol><li>o</li></ol><h3>h</h3><h4>h</h4><br><span>x</span>'];
    for (const words of typed) {
      const html = sanitizeGalleryHtml(words);
      if (words.includes('<a ')) expect(html, words).toContain('target="_blank"'); // anti-vacuity: the cleaner lays its marks
      expect(await said(savePart(id, 'part:history.founding', [entry(['reason'], html)])), words).toBe('taken');
      const [{ e }] = await q('select dossier_edits -> 0 ->> \'html\' as e from public.settlements where id = $1', [id]);
      expect(e).toBe(html);
    }
  });
  it('is refused where it carries markup the Description does not allow', async () => {
    const id = await town();
    const marks = ' target="_blank" rel="noopener noreferrer nofollow"';
    for (const html of ['<a href="ftp://x.test">x</a>', '<a href="https://x.test" title="y">x</a>', `<a href="https://x.test"${marks} title="y">x</a>`,
      '<a href="https://x.test" target="_self">x</a>', '<a href=\'https://x.test\'>x</a>', '<a style="x">x</a>', '<table>x</table>', '<a href="https://x.test"><img src=x></a>', '<p title="x">x</p>']) {
      expect(await said(savePart(id, 'part:history.founding', [entry(['reason'], html)])), html).toMatch(/markup the Description does not allow/);
    }
  });
  it('an entry the row already holds is not judged again when its field has lost its words; new words on such a field are refused', async () => {
    const id = await town();
    await savePart(id, 'part:history.founding', [entry(['stressNote'], 'My words.')]);
    await savePart(id, 'part:overview.arrival', [entry(['arrivalScene'], 'My gate.')]);
    await maker("update public.settlements set data = jsonb_set(data, '{history,founding,stressNote}', 'null') where id = $1", [id]);
    expect(await said(savePart(id, 'part:overview.origin', [entry(['settlementReason', 0], 'My ford.')])), 'another part').toBe('taken');
    expect(await said(savePart(id, 'part:overview.arrival', [])), 'another part put back').toBe('taken');
    expect(await said(savePart(id, 'part:history.founding', [entry(['stressNote'], 'Other words.')])), 'new words there').toMatch(/holds no words/);
    expect(await said(savePart(id, 'part:history.founding', [])), 'that part put back').toBe('taken');
    expect(await said(savePart(id, 'part:history.founding', [entry(['stressNote'], 'My words.')])), 'the same words, no longer held').toMatch(/holds no words/);
  });
});

it('the purge that nothing calls is gone, and the one in use stands', async () => {
  const [row] = await q("select to_regprocedure('public.purge_expired_plan_inactive_settlements()') is null as gone, to_regprocedure('public.purge_expired_plan_inactive_assets()') is not null as stands");
  expect(row).toEqual({ gone: true, stands: true });
});
