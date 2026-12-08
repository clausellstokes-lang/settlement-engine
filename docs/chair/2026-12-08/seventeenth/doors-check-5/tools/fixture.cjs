// The reader's own fixture, answered by the recording double only (nothing is written to any product data):
// an account that holds, from before, one saved map (a campaign) and one custom tradition.
const T0 = '2026-11-01T00:00:00.000Z';
const MAP_ID = 'dc5a0000-0000-4000-8000-000000000001';
const DEF_ID = 'dc5d0000-0000-4000-8000-000000000001';
const REV_ID = 'dc5e0000-0000-4000-8000-000000000001';
const MAP_NAME = 'Weir Reach Campaign Five';
const RITE_NAME = 'The Weirward Vigil Five';
const MAP_ROW = { id: MAP_ID, name: MAP_NAME, map_seed: 'dc5-weir', map_data: { seed: 'dc5-weir', note: 'dc5-map-data' }, burg_settlement_map: {}, supply_chain_config: [], access_state: 'active', inactive_reason: null, inactive_since: null, retention_expires_at: null, created_at: T0, updated_at: T0 };
const DEF_ROW = { id: DEF_ID, category: 'traditions', local_uid: 'dc5-rite', head_revision_id: REV_ID, archived_at: null, created_at: T0, updated_at: T0, reviewed_lifecycle_version: null };
const REV_ROW = { id: REV_ID, definition_id: DEF_ID, revision_no: 1, schema_version: 1, content_hash: 'dc5-hash', data: { name: RITE_NAME, motifElement: 'tide', motifAct: 'vigil', epithet: 'kept at the weir' }, created_at: T0 };
/** extra.answer for lib.cjs setup: the fixture's rows; everything else falls to the double's empty answers. */
function answer(holds) {
  return async (rec, u) => {
    if (!holds || rec.m !== 'GET') return undefined;
    if (rec.p === 'rest:saved_maps') return { body: /is_public/.test(decodeURIComponent(u.search)) ? [] : [MAP_ROW] };
    if (rec.p === 'rest:custom_content_definitions') return { body: /archived_at=not/.test(decodeURIComponent(u.search)) ? [] : [DEF_ROW] };
    if (rec.p === 'rest:custom_content_revisions') return { body: [REV_ROW] };
    return undefined;
  };
}
module.exports = { answer, MAP_NAME, RITE_NAME, MAP_ROW, DEF_ROW, REV_ROW };
