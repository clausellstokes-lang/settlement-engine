/**
 * tests/security/sharedMapLog.js: the log a shared map serves of one settlement, read as a visitor. No shared page of a settlement serves a chronicle
 * (CHRONICLE 1, D; the owner's word of 2026-12-23), so what a log's lines are masked to is asked of this read, the one that serves them.
 */
let n = 0;
/**
 * @param {(sql: string, args?: any[]) => Promise<any[]>} q  as the database's own hand
 * @param {(sql: string, args?: any[]) => Promise<any[]>} anon  as a visitor
 * @param {string} owner @param {string} id  the settlement's
 * @returns {Promise<any[]|null>} its log's lines
 */
export async function sharedMapLog(q, anon, owner, id) {
  n += 1;
  const slug = `the-log-${n}`;
  await q(`insert into public.saved_maps (user_id, name, share_kind, gallery_share_campaign, map_data, is_public, public_slug)
    values ($1, 'Realm', 'map_with_campaign', true, $2::jsonb, true, $3)`, [owner, JSON.stringify({ campaign: { settlementIds: [id] } }), slug]);
  const map = (await anon('select public.get_gallery_map($1) as out', [slug]))[0].out;
  const member = (map?.members || []).find((/** @type {any} */ m) => m.old_id === id);
  if (!member) throw new Error('the shared map served no such settlement');
  return member.chronicle;
}
