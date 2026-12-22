/**
 * staffsListsAndMaps.pglite.test.js: migration 253, on the WHOLE chain as the hosted platform runs it (hostedDefaultHarness.js): staff's
 * lists and maps, one block for each point of the file, in the file's order.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { bootHostedChain, ENVIRONMENTAL_FAILURE } from './hostedDefaultHarness.js';
import { expectPresentThenAbsent } from '../helpers/anchoredNegatives.js';

const PGLITE_BOOT_TIMEOUT_MS = 240_000; // deadlock guard, not a perf budget
const uid = (n) => `25300000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const [MAKER, READER, SECOND, ADMIN, LAPSED] = [1, 2, 3, 4, 5].map(uid);
let made = 100;
const next = () => { made += 1; return uid(made); };

let db;
const q = async (sql, params = []) => (await db.query(sql, params)).rows;
const one = async (sql, params) => (await q(sql, params))[0];
const as = async (role, who, sql, params) => {
  await db.exec(`set test.uid = '${who || ''}'; set request.jwt.claim.role = '${role}'; set role ${role};`);
  try { return await q(sql, params); } finally { await db.exec('reset role; reset request.jwt.claim.role; reset test.uid;'); }
};
const signedIn = (who, sql, params) => as('authenticated', who, sql, params);
const visitor = (sql, params) => as('anon', '', sql, params);
const server = (sql, params) => as('service_role', '', sql, params);

/** A settlement of `who`, shared in the Gallery as its page shares it (`listed`), by its private link (`link`), or not at all. */
async function town(who, { name = 'Ashford', data = {}, way = 'listed', more = {} } = {}) {
  const id = next();
  await q('insert into public.settlements (id, user_id, name, tier, data) values ($1, $2, $3, $4, $5::jsonb)', [id, who, name, 'town', JSON.stringify({ name, tier: 'town', ...data })]);
  for (const [column, value] of Object.entries(more)) await q(`update public.settlements set ${column} = $2 where id = $1`, [id, value]);
  if (way === 'listed') {
    await signedIn(who, 'select public.publish_settlement($1)', [id]);
    await signedIn(who, 'select public.update_shared_page($1)', [id]);
  } else if (way === 'link') await signedIn(who, 'select public.share_settlement_unlisted($1)', [id]);
  return id;
}
const row = (id) => one('select * from public.settlements where id = $1', [id]);
async function map(who, { name = 'The Vale', data = {}, more = {} } = {}) {
  const id = next();
  await q('insert into public.saved_maps (id, user_id, name, map_data) values ($1, $2, $3, $4::jsonb)', [id, who, name, JSON.stringify(data)]);
  for (const [column, value] of Object.entries(more)) await q(`update public.saved_maps set ${column} = $2 where id = $1`, [id, value]);
  return id;
}
const mapRow = (id) => one('select * from public.saved_maps where id = $1', [id]);
const sharedMap = async (slug) => (await visitor('select public.get_gallery_map($1) as d', [slug]))[0].d;

beforeAll(async () => {
  const chain = await bootHostedChain();
  db = chain.db;
  expect(chain.failures.filter((f) => !ENVIRONMENTAL_FAILURE.test(f.err))).toEqual([]);
  for (const [i, who] of [MAKER, READER, SECOND, ADMIN, LAPSED].entries()) {
    await q('insert into auth.users (id, email) values ($1, $2)', [who, `someone${i}@example.test`]);
    await q("update public.profiles set tier = 'premium', external_name = $2 where id = $1", [who, `someone_${i}`]);
  }
  await q("update public.profiles set role = 'admin' where id = $1", [ADMIN]);
}, PGLITE_BOOT_TIMEOUT_MS);
afterAll(async () => { await db?.close(); });

describe('1. a map staff took down is shared by no way, and one set private keeps no link', () => {
  const linkOf = async (s) => (await visitor('select public.get_unlisted_map($1) as d', [s]))[0]?.d ?? null;
  it("taken down: its link and its listing end, its maker opens neither, and staff's restore lifts it", async () => {
    const id = await map(MAKER);
    const [{ s }] = await signedIn(MAKER, 'select public.share_map_unlisted($1) as s', [id]);
    expect(await linkOf(s)).toMatchObject({ id });
    await server('select public.admin_soft_delete_map($1, $2, true)', [ADMIN, id]);
    expect(await linkOf(s)).toBeNull();
    expect(await mapRow(id)).toMatchObject({ is_public: false, unlisted_slug: null, visibility: 'public' });
    for (const road of ['publish_map', 'share_map_unlisted']) await expect(signedIn(MAKER, `select public.${road}($1)`, [id]), road).rejects.toThrow(/taken down/);
    await signedIn(MAKER, "update public.saved_maps set name = 'Renamed' where id = $1", [id]);
    expect((await mapRow(id)).name, 'the maker keeps their map').toBe('Renamed');
    await server('select public.admin_soft_delete_map($1, $2, false)', [ADMIN, id]);
    expect(await mapRow(id), 'a restore shares nothing by itself').toMatchObject({ is_public: false, unlisted_slug: null });
    const [{ slug }] = await signedIn(MAKER, 'select public.publish_map($1) as slug', [id]);
    expect(await sharedMap(slug)).toMatchObject({ slug, kind: 'map' });
    await server('select public.admin_soft_delete_map($1, $2, true)', [ADMIN, id]);
    expect(await sharedMap(slug), 'a listed map leaves the Gallery').toBeNull();
  });
  it('set private: its private link ends; its maker may share it anew, at another address', async () => {
    const id = await map(MAKER);
    const [{ s }] = await signedIn(MAKER, 'select public.share_map_unlisted($1) as s', [id]);
    await server('select public.admin_remove_gallery_map($1, $2)', [ADMIN, id]);
    expect(await linkOf(s)).toBeNull();
    expect(await mapRow(id)).toMatchObject({ is_public: false, unlisted_slug: null, visibility: 'public', admin_deleted_at: null });
    const [{ s: anew }] = await signedIn(MAKER, 'select public.share_map_unlisted($1) as s', [id]);
    expect(anew).not.toBe(s);
    expect(await linkOf(s)).toBeNull();
    expect(await linkOf(anew)).toMatchObject({ id });
  });
});

describe('2. a map its plan no longer covers begins no share and changes none', () => {
  it('neither road writes it; its maker still ends its share', async () => {
    const id = await map(LAPSED, { name: 'Kept' });
    const [{ slug }] = await signedIn(LAPSED, "select public.publish_map($1, 'map', 'As it was') as slug", [id]);
    await q("update public.saved_maps set access_state = 'inactive_plan' where id = $1", [id]);
    const was = await mapRow(id);
    for (const road of ["publish_map($1, 'map', 'Rewritten')", 'share_map_unlisted($1)']) await expect(signedIn(LAPSED, `select public.${road}`, [id]), road).rejects.toThrow(/Not found or not owned/);
    expect(await mapRow(id)).toEqual(was);
    await signedIn(LAPSED, 'select public.unpublish_map($1)', [id]);
    expect(await sharedMap(slug)).toBeNull();
  });
});

describe('3. what a shared map sends', () => {
  const place = (settlementId, x) => ({ settlementId, x, y: 2 });
  async function realm({ importable }) {
    const [stands, banned, down, stranger] = [await town(MAKER, { name: 'Standing', way: 'none' }), await town(MAKER, { name: 'Barred', way: 'none' }), await town(MAKER, { name: 'Lowered', way: 'none' }), await town(SECOND, { name: 'Another', way: 'none' })];
    const mapState = { fmgSnapshot: 'THE RAW FILE', seed: '7', customBackdrop: { imageUrl: 'https://example.test/m.webp', w: 10, h: 5 },
      placements: { 1: place(stands, 1), 2: place(banned, 2), 3: place(down, 3), 4: place(stranger, 4), 5: { x: 1, y: 1 } }, labels: [{ t: 'LABEL' }], markers: [{ t: 'MARKER' }], forests: [{ t: 'FOREST' }] };
    const id = await map(MAKER, { data: { campaign: { settlementIds: [stands, banned, down], mapState } } });
    const [{ slug }] = await signedIn(MAKER, "select public.publish_map($1, 'map_with_campaign', null, null, $2, null, null, null, null, null, 'The realm in short') as slug", [id, importable]);
    await server("select public.admin_set_content_banned($1, 'settlement', $2, true)", [ADMIN, banned]);
    await server('select public.admin_soft_delete_settlement($1, $2, true)', [ADMIN, down]);
    return { id, slug, stands };
  }
  it('import off: the members that stand, their places, the picture and the summary; no raw file, label, marker or forest; the list counts the same', async () => {
    const { id, slug, stands } = await realm({ importable: false });
    const d = await sharedMap(slug);
    expect(d.members.map((m) => m.old_id)).toEqual([stands]);
    expect(d.mapState).toEqual({ fmgSnapshot: true, seed: '7', customBackdrop: { imageUrl: 'https://example.test/m.webp', w: 10, h: 5 }, placements: { 1: place(stands, 1) } });
    expect(d.realmArcSummary).toBe('The realm in short');
    const tiles = await visitor('select slug, member_count from public.list_gallery_maps(0, 60)');
    expect(tiles.find((t) => t.slug === slug).member_count).toBe(1);
    // the share narrowed to the map alone
    await signedIn(MAKER, "select public.publish_map($1, 'map')", [id]);
    const alone = await sharedMap(slug);
    expect(alone.realmArcSummary).toBeNull();
    expect(alone.backdrop).toEqual({ fmgSnapshot: true, seed: '7', customBackdrop: { imageUrl: 'https://example.test/m.webp', w: 10, h: 5 } });
    expect(JSON.stringify(alone)).not.toMatch(/RAW FILE|LABEL|MARKER|FOREST|The realm in short/); // anchored: the same answer is found to hold its backdrop on the line above
  });
  it('import on: the labels, the markers and the forests as stored; the raw file never', async () => {
    const { slug } = await realm({ importable: true });
    const { mapState } = await sharedMap(slug);
    expect([mapState.labels, mapState.markers, mapState.forests]).toEqual([[{ t: 'LABEL' }], [{ t: 'MARKER' }], [{ t: 'FOREST' }]]);
    expect(mapState.fmgSnapshot).toBe(true);
    const [{ d }] = await signedIn(READER, 'select public.import_gallery_map($1) as d', [slug]);
    expect(d.mapState).toEqual(mapState);
  });
  it("the private link of a share narrowed to the map alone sends no realm's world, section or summary", async () => {
    const { id } = await realm({ importable: false });
    await q(`update public.saved_maps set gallery_share_world = true, gallery_world_snapshot = '{"schemaVersion": 1, "year": 7}', gallery_world_sections = '["calendar"]' where id = $1`, [id]);
    const [{ s }] = await signedIn(MAKER, 'select public.share_map_unlisted($1) as s', [id]);
    const read = async () => (await visitor('select public.get_unlisted_map($1) as d', [s]))[0].d;
    expect(await read()).toMatchObject({ world_snapshot: { schemaVersion: 1, year: 7 }, world_sections: ['calendar'], realm_arc_summary: 'The realm in short' });
    await q("update public.saved_maps set share_kind = 'map' where id = $1", [id]);
    expect(await read()).toMatchObject({ id, world_snapshot: null, world_sections: null, realm_arc_summary: null });
  });
  it('a map with no raw file says none', async () => {
    const id = await map(MAKER, { data: { mapState: { fmgSnapshot: null, customBackdrop: { imageUrl: 'https://example.test/n.webp' } } } });
    const [{ slug }] = await signedIn(MAKER, 'select public.publish_map($1) as slug', [id]);
    expect((await sharedMap(slug)).backdrop).toEqual({ customBackdrop: { imageUrl: 'https://example.test/n.webp' } });
  });
});

describe("the chain's own bodies stand beside 253", () => {
  it('a settlement still a draft, as every new save is, is shared to the Gallery', async () => {
    const id = await town(MAKER, { name: 'A draft', more: { campaign_state: JSON.stringify({ phase: 'draft' }) } });
    const { is_public: listed, public_slug: slug, campaign_state: state } = await row(id);
    expect([listed, state]).toEqual([true, { phase: 'draft' }]);
    expect((await visitor('select name from public.get_gallery_dossier($1)', [slug]))[0].name).toBe('A draft');
  });
});

describe('13. a revoked share ends every link', () => {
  for (const way of ['link', 'listed']) {
    it(`a settlement shared ${way === 'link' ? 'by its private link' : 'in the Gallery, a private link parked behind it'}`, async () => {
      const id = await town(MAKER, { way: 'link' });
      const s = (await row(id)).unlisted_slug;
      if (way === 'listed') await signedIn(MAKER, 'select public.publish_settlement($1)', [id]);
      await server("select public.admin_revoke_share_link($1, $2, 'a reason')", [ADMIN, id]);
      expect(await row(id)).toMatchObject({ is_public: false, public_slug: null, unlisted_slug: null, parked_unlisted_slug: null, visibility: 'public' });
      expect((await visitor('select public.get_unlisted_dossier($1) as d', [s]))[0]?.d ?? null).toBeNull();
      const [{ again }] = await signedIn(MAKER, 'select public.share_settlement_unlisted($1) as again', [id]);
      expect(again, 'a later share takes a new address').not.toBe(s);
      expect((await one("select before_state as before from public.audit_log where action = 'revoke_share_link' and target_id = $1", [id])).before).toEqual({ had_slug: true });
    });
  }
});

describe("20. a ticket with no owner is nobody's own", () => {
  it('another account answers it by neither word; staff do; an owner answers their own', async () => {
    const [{ id }] = await q("insert into public.support_messages (user_id, email, subject, message) values (null, 'v@example.test', 'Hello', 'A word') returning id");
    await expect(server("select public.post_ticket_reply($1, $2, 'Mine')", [READER, id])).rejects.toThrow(/not authorized/);
    expect(await q('select 1 from public.support_ticket_events where ticket_id = $1', [id])).toEqual([]);
    await server("select public.post_ticket_reply($1, $2, 'Our answer')", [ADMIN, id]);
    expect(await q('select body, author_id from public.support_ticket_events where ticket_id = $1', [id])).toEqual([{ body: 'Our answer', author_id: ADMIN }]);
    const [{ own }] = await q("insert into public.support_messages (user_id, email, subject, message, status) values ($1, 'r@example.test', 'Mine', 'A word', 'resolved') returning id as own", [READER]);
    await server("select public.post_ticket_reply($1, $2, 'More')", [READER, own]);
    expect((await one('select status from public.support_messages where id = $1', [own])).status).toBe('reopened');
  });
});

describe('12. a hide is served only where its card is served', () => {
  const DATA = { npcs: [{ id: 'n_ann', name: 'Ann Reed', role: 'miller', personality: { flaw: 'proud' } }, { id: 'n_bo', name: 'Bo Hale', role: 'smith' }],
    institutions: [{ id: 'h_mill', name: 'Town mill', category: 'trade' }], powerStructure: { factions: [{ faction: 'The Guilds', power: 20, desc: 'They trade.' }] } };
  const addresses = (o) => o.$veil.deltas.map((d) => d.address);
  for (const way of ['listed', 'link']) {
    it(`${way}: an address of a person who joined after the press, or who left, is sent to no reader; a served card's, a tab's and a kind's stay`, async () => {
      const id = await town(MAKER, { data: DATA, way });
      const joined = { ...DATA, name: 'Ashford', tier: 'town', npcs: [...DATA.npcs, { id: 'n_cy_marsh', name: 'Cy Marsh', role: 'ferryman' }] };
      await signedIn(MAKER, 'update public.settlements set data = $2::jsonb where id = $1', [id, JSON.stringify(joined)]);
      const [stays, leaves] = [['field:npc:n_ann:personality', 'field:faction:faction.the_guilds:desc', 'tab:plot_hooks', 'class:npc:presentation'], ['field:npc:n_cy_marsh:personality', 'card:npc:n_dee_gone', 'field:institution:h_gone:desc']];
      const deltas = [...stays, ...leaves].map((address) => ({ address, hidden: true }));
      await q("update public.settlements set gallery_member_overrides = jsonb_build_object('$veil', jsonb_build_object('v', 1, 'deltas', $2::jsonb)) where id = $1", [id, JSON.stringify(deltas)]);
      const r = await row(id);
      const read = way === 'listed' ? (await visitor('select data, gallery_member_overrides as o from public.get_gallery_dossier($1)', [r.public_slug]))[0]
        : (await visitor('select public.get_unlisted_dossier($1) as d', [r.unlisted_slug])).map(({ d }) => ({ data: d.dossier, o: d.gallery_member_overrides }))[0];
      expect(addresses(read.o)).toEqual(expect.arrayContaining(stays));
      expect(addresses(read.o).filter((a) => leaves.includes(a))).toEqual([]);
      expect(JSON.stringify(read)).not.toMatch(/cy_marsh|Cy Marsh|dee_gone|h_gone/); // anchored: the same reading is found to hold the addresses that stay above
      expect(addresses(r.gallery_member_overrides), "the maker's own row").toEqual(expect.arrayContaining(leaves.slice(0, 1)));
    });
  }
});

describe('4. a map no reader can open is not judged again for what it stored', () => {
  it('a map with an old stored snapshot is taken down, set private and saved; it is shared by no road, and no such snapshot is written', async () => {
    const id = await map(MAKER, { more: { is_public: true, public_slug: 'old-snapshot' } });
    await db.exec('alter table public.saved_maps disable trigger user;');
    await q(`update public.saved_maps set gallery_world_snapshot = '{"schemaVersion": 0, "dmNotes": "x"}' where id = $1`, [id]);
    await db.exec('alter table public.saved_maps enable trigger user;');
    await server('select public.admin_soft_delete_map($1, $2, true)', [ADMIN, id]);
    expect((await mapRow(id)).is_public).toBe(false);
    await server('select public.admin_soft_delete_map($1, $2, false)', [ADMIN, id]);
    await signedIn(MAKER, "update public.saved_maps set name = 'Saved' where id = $1", [id]);
    for (const road of ['publish_map', 'share_map_unlisted']) await expect(signedIn(MAKER, `select public.${road}($1)`, [id]), road).rejects.toThrow(/World snapshot/);
    await expect(signedIn(MAKER, `update public.saved_maps set gallery_world_snapshot = '{"schemaVersion": 1, "dmNotes": "y"}' where id = $1`, [id])).rejects.toThrow(/World snapshot/);
  });
});

describe('5. one account does not fill the report lists', () => {
  const report = (who, id, why = 'spam') => signedIn(who, "select public.report_gallery_dossier($1, $2, 'words') as r", [id, why]);
  it('thirty reports an hour, as its two sisters; an open report keeps its date, a closed one opened again takes a new one', async () => {
    const id = await town(MAKER);
    await report(SECOND, id);
    await q("update public.gallery_reports set created_at = '2026-01-01', updated_at = '2026-01-01' where settlement_id = $1", [id]);
    await report(SECOND, id, 'other words');
    const r = () => one("select reason, status, updated_at < '2026-01-02' as kept from public.gallery_reports where settlement_id = $1", [id]);
    expect(await r()).toEqual({ reason: 'other words', status: 'open', kept: true });
    await signedIn(ADMIN, "select public.resolve_report_target('settlement', $1, 'resolved')", [id]);
    await report(SECOND, id);
    expect(await r()).toMatchObject({ status: 'open', kept: false });
    for (let i = 3; i < 30; i += 1) await report(SECOND, id);
    await expect(report(SECOND, id)).rejects.toThrow(/too quickly/);
    await db.exec('delete from public.gallery_reports; delete from public.user_action_rate_limits;');
  });
  it("each reporter's first open report stands before anyone's second, in both lists", async () => {
    const towns = [];
    for (let i = 0; i < 5; i += 1) towns.push(await town(MAKER, { name: `Reported ${i}` }));
    await report(READER, towns[4]);
    for (const [i, id] of towns.slice(0, 4).entries()) {
      await report(SECOND, id);
      await q("update public.gallery_reports set created_at = now() + $2 * interval '1 minute', updated_at = now() + $2 * interval '1 minute' where settlement_id = $1", [id, i + 1]);
    }
    const names = (rows, key) => rows.map((x) => x[key]);
    const lists = [names(await signedIn(ADMIN, 'select * from public.list_gallery_reports()'), 'settlement_name'), names(await signedIn(ADMIN, 'select * from public.list_open_report_targets()'), 'label')];
    for (const list of lists) {
      expect([...list.slice(0, 2)].sort(), 'one of each reporter').toEqual(['Reported 0', 'Reported 4']);
      expect([...list.slice(2)].sort()).toEqual(['Reported 1', 'Reported 2', 'Reported 3']);
    }
    expect(await signedIn(READER, 'select * from public.list_open_report_targets()'), 'no list for a reader').toEqual([]);
    await db.exec('delete from public.gallery_reports; delete from public.user_action_rate_limits;');
  });
  it('a map, a realm and a comment stand in the list with their kind, their count and whether readers see them', async () => {
    const [m, realm, t] = [await map(MAKER, { name: 'A map' }), await map(MAKER, { name: 'A realm', data: { campaign: { settlementIds: [] } } }), await town(MAKER)];
    await signedIn(MAKER, 'select public.publish_map($1)', [m]);
    await signedIn(MAKER, "select public.publish_map($1, 'map_with_campaign')", [realm]);
    const [{ c }] = await q("insert into public.gallery_comments (settlement_id, user_id, body) values ($1, $2, 'A fine town') returning id as c", [t, READER]);
    for (const who of [SECOND, READER]) await signedIn(who, "select public.report_gallery_map($1, 'spam')", [m]);
    await signedIn(SECOND, "select public.report_gallery_map($1, 'other')", [realm]);
    await signedIn(SECOND, "select public.report_gallery_comment($1, 'rude')", [c]);
    const list = await signedIn(ADMIN, 'select kind, target_id, label, is_public, report_count, reasons from public.list_open_report_targets()');
    expect(list).toHaveLength(3);
    expect(list).toEqual(expect.arrayContaining([
      { kind: 'map', target_id: m, label: 'A map', is_public: true, report_count: 2, reasons: ['spam'] },
      { kind: 'campaign', target_id: realm, label: 'A realm', is_public: true, report_count: 1, reasons: ['other'] },
      { kind: 'comment', target_id: c, label: 'A fine town', is_public: true, report_count: 1, reasons: ['rude'] }]));
    await db.exec('delete from public.gallery_map_reports; delete from public.gallery_comment_reports; delete from public.user_action_rate_limits;');
  });
});

describe('6. a name in the report lists, to a length', () => {
  it('a name, a tier and an address of any length', async () => {
    const id = await town(MAKER, { more: { gallery_image_url: `https://example.test/${'p'.repeat(5000)}` } });
    await q('update public.settlements set name = $2, tier = $3 where id = $1', [id, 'N'.repeat(100_000), 't'.repeat(5000)]);
    const m = await map(MAKER, { name: 'M'.repeat(100_000) });
    await signedIn(MAKER, 'select public.publish_map($1)', [m]);
    await signedIn(READER, "select public.report_gallery_dossier($1, 'spam')", [id]);
    await signedIn(READER, "select public.report_gallery_map($1, 'spam')", [m]);
    const [r] = await signedIn(ADMIN, 'select settlement_name, tier, gallery_image_url from public.list_gallery_reports()');
    expect(r).toEqual({ settlement_name: 'N'.repeat(480), tier: 't'.repeat(64), gallery_image_url: null });
    expect((await signedIn(ADMIN, 'select label from public.list_open_report_targets()')).map((x) => x.label.length)).toEqual([480, 480]);
    await db.exec('delete from public.gallery_reports; delete from public.gallery_map_reports; delete from public.user_action_rate_limits;');
  });
});

describe('7. the title a notice and a picked list tell is the one the page prints', () => {
  it("the pressed title, never the working name nor a title written since; a page with none prints the settlement's name", async () => {
    const titled = await town(MAKER, { name: 'Working name', more: { gallery_title: 'Pressed title' } });
    const plain = await town(MAKER, { name: 'Plain name' });
    await signedIn(MAKER, "update public.settlements set gallery_title = 'A later title' where id = $1", [titled]);
    for (const id of [titled, plain]) {
      await signedIn(ADMIN, 'select public.set_featured($1, true)', [id]);
      const c = (await signedIn(READER, "select public.add_gallery_comment($1, 'A word') as id", [id]))[0].id;
      await signedIn(SECOND, "select * from public.reply_gallery_comment($1, 'An answer')", [c]);
    }
    const notices = (await signedIn(READER, 'select settlement_name from public.list_my_gallery_comment_notices()')).map((r) => r.settlement_name).sort();
    expect(notices).toEqual(['Plain name', 'Pressed title']);
    const picked = (await visitor('select name from public.list_featured_dossiers()')).map((r) => r.name).sort();
    expect(picked).toEqual(['Plain name', 'Pressed title']);
    await db.exec('delete from public.user_action_rate_limits;');
  });
});

describe('8. what a reporter and an author read of their own rows, by columns', () => {
  it("their own words, the state and the dates; no column of staff's; a visitor nothing", async () => {
    const id = await town(MAKER);
    await signedIn(READER, "select public.report_gallery_dossier($1, 'spam', 'My words')", [id]);
    const c = (await signedIn(READER, "select public.add_gallery_comment($1, 'A word') as id", [id]))[0].id;
    await signedIn(ADMIN, "select public.resolve_report_target('settlement', $1, 'resolved', 'A note')", [id]);
    await server("select public.set_gallery_comment_hidden($1, true, 'why', $2)", [c, ADMIN]);
    expect(await signedIn(READER, 'select settlement_id, reason, body, status from public.gallery_reports where settlement_id = $1', [id])).toEqual([{ settlement_id: id, reason: 'spam', body: 'My words', status: 'resolved' }]);
    expect(await signedIn(READER, 'select body from public.gallery_comments where id = $1', [c])).toEqual([{ body: 'A word' }]);
    for (const [table, column] of [['gallery_reports', 'resolved_by'], ['gallery_reports', 'resolution_note'], ['gallery_reports', 'resolved_at'], ['gallery_comments', 'hidden_by'], ['gallery_comments', 'hidden_reason'], ['gallery_comments', 'hidden_at']]) {
      await expect(signedIn(READER, `select ${column} from public.${table}`), `${table}.${column}`).rejects.toThrow(/permission denied/);
    }
    for (const table of ['gallery_reports', 'gallery_comments']) await expect(visitor(`select id from public.${table}`), table).rejects.toThrow(/permission denied/);
    await db.exec('delete from public.user_action_rate_limits;');
  });
});

describe('9. a comment has one date', () => {
  it('hidden and shown again, a comment and its reply read as before, on both reads', async () => {
    const id = await town(MAKER);
    const c = (await signedIn(READER, "select public.add_gallery_comment($1, 'A word') as id", [id]))[0].id;
    const r = (await signedIn(SECOND, "select public.reply_gallery_comment($1, 'An answer') as id", [c]))[0].id;
    await q("update public.gallery_comments set created_at = '2026-01-01', updated_at = '2026-01-01' where settlement_id = $1", [id]);
    const read = async () => JSON.stringify([await visitor("select * from public.list_gallery_comments($1, 'newest')", [id]), await visitor('select * from public.list_gallery_comment_replies($1)', [c])]);
    const was = await read();
    for (const x of [c, r]) for (const hide of [true, false]) await server("select public.set_gallery_comment_hidden($1, $2, 'why', $3)", [x, hide, ADMIN]);
    expect(await read()).toBe(was);
    expect(JSON.parse(was).flat().length).toBeGreaterThan(1);
    expect(JSON.parse(was).flat().every((x) => x.updated_at === x.created_at)).toBe(true);
    await db.exec('delete from public.user_action_rate_limits;');
  });
});

describe('10. a visit moves the count and no date', () => {
  it('a visitor opens the page and the map: their dates stand; the maker saves: they move', async () => {
    const id = await town(MAKER);
    const m = await map(MAKER);
    const [{ slug }] = await signedIn(MAKER, 'select public.publish_map($1) as slug', [m]);
    await db.exec('alter table public.settlements disable trigger user; alter table public.saved_maps disable trigger user;');
    await q("update public.settlements set updated_at = '2026-01-01' where id = $1", [id]);
    await q("update public.saved_maps set updated_at = '2026-01-01' where id = $1", [m]);
    await db.exec('alter table public.settlements enable trigger user; alter table public.saved_maps enable trigger user;');
    await visitor("select public.bump_public_view($1, 'a-visitor-token')", [(await row(id)).public_slug]);
    await sharedMap(slug);
    const day = async () => [await one("select view_count as n, updated_at < '2026-01-02' as old from public.settlements where id = $1", [id]), await one("select view_count as n, updated_at < '2026-01-02' as old from public.saved_maps where id = $1", [m])];
    expect(await day()).toEqual([{ n: 1, old: true }, { n: 1, old: true }]);
    await signedIn(MAKER, "update public.settlements set name = 'Saved' where id = $1", [id]);
    await signedIn(MAKER, "update public.saved_maps set name = 'Saved' where id = $1", [m]);
    expect(await day()).toEqual([{ n: 1, old: false }, { n: 1, old: false }]);
  });
});

describe('11. three reads no page calls answer no client', () => {
  it('neither a visitor nor a signed-in reader', async () => {
    for (const sql of ['select * from public.list_curated_dossiers()', 'select * from public.list_founder_seats_public()', "select public.get_private_link_target('x')"]) {
      await expect(visitor(sql), sql).rejects.toThrow(/permission denied for function/);
      await expect(signedIn(READER, sql), sql).rejects.toThrow(/permission denied for function/);
    }
  });
});

describe('14. a hide names a comment that is there', () => {
  it('hiding, or showing, one that is not there says so', async () => {
    for (const hide of [true, false]) await expect(server("select public.set_gallery_comment_hidden($1, $2, 'why', $3)", [next(), hide, ADMIN])).rejects.toThrow(/comment not found/);
  });
});

describe('15. a settlement staff removed is picked no longer', () => {
  it("removed, then shared again by its maker, it is not among the picked", async () => {
    const id = await town(MAKER);
    await signedIn(ADMIN, 'select public.set_featured($1, true, 1)', [id]);
    const picked = (await visitor('select id from public.list_featured_dossiers()')).map((r) => r.id);
    await server('select public.admin_remove_gallery_item($1, $2)', [ADMIN, id]);
    await signedIn(MAKER, 'select public.publish_settlement($1)', [id]);
    expect(await row(id)).toMatchObject({ is_public: true, is_featured: false, featured_order: null });
    expectPresentThenAbsent(picked, (await visitor('select id from public.list_featured_dossiers()')).map((r) => r.id), id);
  });
});

describe('16. support is a role', () => {
  it('it is written; a word that is no role is refused', async () => {
    await server(`select public.service_update_profile_metadata($1, $2, '{"role": "support"}'::jsonb, 'a reason')`, [ADMIN, SECOND]);
    expect((await one('select role from public.profiles where id = $1', [SECOND])).role).toBe('support');
    await expect(server(`select public.service_update_profile_metadata($1, $2, '{"role": "owner"}'::jsonb, 'a reason')`, [ADMIN, SECOND])).rejects.toThrow(/invalid role/);
    await server(`select public.service_update_profile_metadata($1, $2, '{"role": "user"}'::jsonb, 'a reason')`, [ADMIN, SECOND]);
  });
});

describe("17. a broadcast's sign-in may stand a little ahead", () => {
  const send = (age) => server("select public.queue_operator_broadcast($1, 'service', 'A subject', 'A body', 'custom_service', 'all', $2) as r", [ADMIN, age]);
  it('a minute ahead is taken; more, an old one, or none is refused', async () => {
    for (const age of [-1, 0, 300]) expect((await send(age))[0].r, String(age)).toBeTruthy();
    for (const age of [-61, 301, null]) await expect(send(age), String(age)).rejects.toThrow(/fresh password verification/);
  });
});

describe('18. settled tickets stand last', () => {
  it('an urgent ticket that is settled stands after a new one of low priority', async () => {
    const ids = {};
    for (const [subject, status, priority] of [['closed', 'closed', 'urgent'], ['resolved', 'resolved', 'high'], ['new', 'new', 'low'], ['opened again', 'reopened', 'normal']]) {
      [{ id: ids[subject] }] = await q("insert into public.support_messages (user_id, email, subject, message, status, priority) values ($1, 'r@example.test', $2, 'A word', $3, $4) returning id", [READER, subject, status, priority]);
    }
    const list = (await signedIn(ADMIN, 'select id, subject from public.list_ticket_pool()')).filter((t) => Object.values(ids).includes(t.id)).map((t) => t.subject);
    expect(list).toEqual(['opened again', 'new', 'closed', 'resolved']);
    expect((await signedIn(ADMIN, "select id from public.list_ticket_pool('closed')")).map((t) => t.id)).toEqual([ids.closed]);
  });
});

describe('19. a ticket is kept whatever its related settlement reads', () => {
  const file = async (related) => {
    const [{ r }] = await server("select public.create_ticket($1, 'A subject', 'A message', 'r@example.test', 'general', 'normal', $2::jsonb, $3::jsonb) as r", [READER, JSON.stringify(related === undefined ? {} : { settlement_id: related }), JSON.stringify({ page: 'home' })]);
    return one('select settlement_id, metadata from public.support_messages where id = $1', [r.id]);
  };
  it('an id is linked; a name is kept beside the ticket; none is none', async () => {
    const id = next();
    expect(await file(` ${id.toUpperCase()} `)).toEqual({ settlement_id: id, metadata: { page: 'home' } });
    expect(await file('Ashford by the Water')).toEqual({ settlement_id: null, metadata: { page: 'home', related_settlement: 'Ashford by the Water' } });
    expect((await file('x'.repeat(5000))).metadata.related_settlement).toHaveLength(200);
    for (const none of [undefined, '', '  ']) expect(await file(none)).toEqual({ settlement_id: null, metadata: { page: 'home' } });
  });
});
