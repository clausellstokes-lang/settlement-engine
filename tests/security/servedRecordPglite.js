/**
 * tests/security/servedRecordPglite.js — THE PLAYERS' RECORD AS THE SERVER SERVES IT (SERVER-VEIL, unit 1).
 * Not a `*.test.js` file, so vitest never collects it as a suite.
 *
 * Every road to a players' page hands the client a record the server has already cut: the gallery share
 * (`get_gallery_dossier`: the record through `_gallery_sanitize_public_json`, the event log through the public
 * chronicle projection), a shared campaign map's member page (`get_gallery_map`: the same two passes per member)
 * and the party link (`get_unlisted_dossier`: the record, no log). A guard that hands the client the OWNER'S
 * record reads a road no player takes. This harness serves a record the way a player's browser receives it: the
 * row is written to the migration chain under PGlite (`migrationChainPglite.js :: chainDb`, every file through
 * the head unless the caller stops earlier), read back AS ANON through the three readers, and the page's record
 * is then cut by the client's own door (`lib/gallery.js :: atRestDossier`: the public projection, then the
 * resting share veil, then the chronicle's veil), exactly as `fetchPublicDossier` and the campaign map's member
 * page cut it.
 *
 * Usage, in a test file (the hook names `chainDb`, so the PGlite timeout walk sees the boot):
 *   beforeAll(async () => { served = await servedRoads((await chainDb()).db); }, PGLITE_BOOT_TIMEOUT_MS);
 *   const page = await served.atRest(owner, eventLog);     // the gallery share at rest, as anon
 *   const roads = await served.roads(owner, eventLog);     // { gallery, member, link }: the three served rows
 *   await served.press(slug);                              // 225: the maker's press, after a change that opens
 */
import { atRestDossier } from '../../src/lib/gallery.js';

/**
 * 225 (the chair's Y-4 point 4): does writing these overrides open anything, or otherwise change what is sent beyond a
 * hide? An opening (a hide taken back, a person revealed) and a share's frozen page reach readers only at a press; a hide
 * acts at once. A fixture that writes such overrides presses after its write.
 * @param {any} overrides
 */
export function opensAny(overrides) {
  if (!overrides || typeof overrides !== 'object') return false;
  const veil = overrides.$veil;
  if (veil && typeof veil === 'object' && (veil.snapshot !== undefined || veil.mode !== undefined
    || (Array.isArray(veil.deltas) && veil.deltas.some((/** @type {any} */ d) => d && d.hidden === false)))) return true;
  return Object.entries(overrides).some(([k, v]) => k !== '$veil' && v && typeof v === 'object' && v.revealDm !== undefined && v.revealDm !== false);
}

/** The owner every served row belongs to (premium: no save limit). */
export const SERVED_OWNER = '00000000-0000-0000-0000-0000000217a0';
/** The time a served row's campaign was made canon (a shared map serves a member's log only when it is canon). */
const CANONIZED_AT = '2026-11-30T00:00:00.000Z';

/**
 * Prepare a booted chain to serve rows, and return the readers.
 * @param {import('@electric-sql/pglite').PGlite} db  a chain booted by `chainDb`
 */
export async function servedRoads(db) {
  const q = async (/** @type {string} */ sql, /** @type {unknown[]} */ args = []) => (await db.query(sql, args)).rows;
  await q('insert into auth.users(id) values ($1) on conflict do nothing', [SERVED_OWNER]);
  await q('insert into public.profiles(id) values ($1) on conflict do nothing', [SERVED_OWNER]);
  await q("update public.profiles set tier = 'premium' where id = $1", [SERVED_OWNER]);
  /** @param {() => Promise<any>} fn */
  const anon = async (fn) => {
    await db.exec("set test.uid = ''");
    await db.exec('set role anon');
    try { return await fn(); } finally { await db.exec('reset role'); }
  };
  let n = 0;

  /**
   * 225 (EDIT MODE 1; the chair's Y-4 points 2 and 4): the maker's press, "Update shared page", of the row `slug` (its
   * Gallery slug). A shared page serves the copy the last press took: a hide acts at once, but an opening, an edit or a
   * save reaches readers only at a press, so a fixture that opens or otherwise changes what is sent presses after its
   * change. A chain without 225 has no press, and serves the row as it stands.
   * @param {string} slug
   */
  async function press(slug) {
    if (!(await q("select to_regprocedure('public.update_shared_page(uuid)') is not null as on"))[0].on) return;
    const id = (await q('select id from public.settlements where public_slug = $1', [slug]))[0]?.id;
    if (!id) throw new Error(`no row for ${slug}`);
    // THE PRESS OPENS NOTHING (the chair's message of 17:12 UTC on 2026-12-18): a press writes the retiring frozen page away. A
    // fixture that holds one stands for a row whose copy was taken, at that moment, before 225 or by a share that began (the two
    // ways a copy still holds a frozen page): its frozen page is laid back into the row and the copy after the press.
    const before = (await q("select gallery_member_overrides -> '$veil' as v from public.settlements where id = $1", [id]))[0]?.v;
    await db.exec(`set test.uid = '${SERVED_OWNER}'`);
    await db.exec('set role authenticated');
    try { await q('select public.update_shared_page($1)', [id]); } finally { await db.exec('reset role'); await db.exec("set test.uid = ''"); }
    const keep = before && typeof before === 'object' ? Object.fromEntries(['snapshot', 'at', 'mode'].filter((k) => k in before).map((k) => [k, before[k]])) : {};
    if (!Object.keys(keep).length) return;
    await q(`update public.settlements
       set gallery_member_overrides = jsonb_set(gallery_member_overrides, '{$veil}', coalesce(gallery_member_overrides -> '$veil', '{}'::jsonb) || $2::jsonb),
           shared_copy = jsonb_set(shared_copy, '{gallery_member_overrides,$veil}', coalesce(shared_copy #> '{gallery_member_overrides,$veil}', '{}'::jsonb) || $2::jsonb)
     where id = $1`, [id, JSON.stringify(keep)]);
  }

  /**
   * 222 (one way at a time): the row of `served-N` on its players' link `served-N-link` for `fn`, then back in the Gallery,
   * where `roads` leaves it. The same stored town is read on every road.
   * @param {string} link @param {() => Promise<any>} fn
   */
  async function onLink(link, fn) {
    const slug = link.replace(/-link$/, '');
    await q(`update public.settlements set is_public = false, unlisted_slug = $2, visibility = 'unlisted' where public_slug = $1`, [slug, link]);
    try { return await fn(); } finally {
      await q(`update public.settlements set unlisted_slug = null, visibility = 'public', is_public = true where public_slug = $1`, [slug]);
    }
  }

  /**
   * Write one row (the owner's record, its campaign's event log) and read it back on the three roads, as anon.
   * @param {any} owner  the owner's record (`settlement`)
   * @param {any[]} [eventLog]  the campaign's event log
   * @param {{ narrated?: any }} [options]  `narrated`: the row is a NARRATED share (SERVER-VEIL 10): this record is its
   *   `ai_data.aiSettlement` and the narrated-share flag is on, so the readers serve it in the owner's record's place
   * @returns {Promise<{ gallery: any, member: any, link: any }>}
   */
  async function roads(owner, eventLog = [], { narrated } = {}) {
    n += 1;
    const id = `00000000-0000-0000-0000-${String(217_000_000_000 + n).padStart(12, '0')}`;
    const slug = `served-${n}`;
    const state = { phase: 'canon', canonizedAt: CANONIZED_AT, eventLog };
    // 222 (one way at a time): the row is shared in the Gallery, read on the Gallery and map roads, then the same row is
    // read on its players' link (onLink) and left in the Gallery; each road reads the same stored town.
    await q(`insert into public.settlements(id, user_id, name, tier, data, campaign_state, is_public, public_slug, gallery_share_dm, unlisted_slug, visibility)
      values ($1, $2, $3, $4, $5::jsonb, $6::jsonb, true, $7, false, null, 'public')`,
    [id, SERVED_OWNER, typeof owner?.name === 'string' && owner.name ? owner.name : 'Served', typeof owner?.tier === 'string' ? owner.tier : 'town',
      JSON.stringify(owner), JSON.stringify(state), slug]);
    if (narrated !== undefined) {
      await q('update public.settlements set ai_data = $2::jsonb, gallery_share_narrated = true where id = $1', [id, JSON.stringify({ aiSettlement: narrated })]);
    }
    // 225 (EDIT MODE 1): a shared page serves the copy the maker's press took, so the row is pressed once it stands
    await press(slug);
    await q(`insert into public.saved_maps (user_id, name, share_kind, gallery_share_campaign, map_data, is_public, public_slug)
      values ($1, 'Realm', 'map_with_campaign', true, $2::jsonb, true, $3)`, [SERVED_OWNER, JSON.stringify({ campaign: { settlementIds: [id] } }), `${slug}-map`]);
    const gallery = await anon(async () => (await q('select * from public.get_gallery_dossier($1)', [slug]))[0]);
    const map = await anon(async () => (await q('select public.get_gallery_map($1) as out', [`${slug}-map`]))[0].out);
    const link = await onLink(`${slug}-link`, () => anon(async () => (await q('select public.get_unlisted_dossier($1) as d', [`${slug}-link`]))[0].d));
    if (!gallery) throw new Error(`the gallery read served no row for ${slug}`);
    return { gallery, member: (map?.members || []).find((/** @type {any} */ m) => m.old_id === id) || null, link };
  }

  /**
   * The players' record at rest on the gallery road: the served row, cut by the client's door at rest.
   * @param {any} owner @param {any[]} [eventLog]
   */
  async function atRest(owner, eventLog = []) {
    const { gallery } = await roads(owner, eventLog);
    return atRestDossier(gallery);
  }

  return { db, q, anon, roads, atRest, onLink, press };
}

/**
 * The page's record cut from a served row of any road, at rest (the client's door): the gallery row as it comes,
 * a map member as the member page reads it, the party link's dossier with no log.
 * @param {'gallery'|'member'|'link'} road @param {any} served
 */
export function atRestOfRoad(road, served) {
  if (road === 'gallery') return atRestDossier(served);
  if (road === 'member') return atRestDossier({ id: served.old_id, public_slug: served.public_slug, name: served.name, tier: served.tier, data: served.settlement, chronicle: served.chronicle });
  return atRestDossier({ id: served.id, public_slug: served.slug, name: served.name, tier: served.tier, data: served.dossier, chronicle: [] });
}
