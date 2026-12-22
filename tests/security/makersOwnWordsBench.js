/**
 * tests/security/makersOwnWordsBench.js: the settlement, the roads and the presses that makersOwnWords.pglite.test.js and
 * makersOwnWordsHeldBack.pglite.test.js share (row 1223, migration 248).
 */
import { chainDb } from './migrationChainPglite.js';
import { openOwnWords } from '../../src/domain/editKit/ownWords.js';
import { writeShareVeil, CARD_KINDS } from '../../src/domain/display/galleryVeil.js';

export const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
export const OWNER = '00000000-0000-0000-0000-000000002480';
export const READER = '00000000-0000-0000-0000-000000002481';
export const T = '00000000-0000-0000-0000-00000000248a';

export const FAIR = { name: 'The Fair', description: 'FORGED FAIR', lastingEffects: ['FORGED EFFECT ONE', 'FORGED EFFECT TWO'] };
export const FLOOD = { id: 'ev-flood', name: 'The Flood', description: 'FORGED FLOOD' };
export const DUES = { name: 'Ferry dues', description: 'FORGED DUES' };
export const TIE = { id: 'tie-1', from: 'n1', to: 'n2', npc1Name: 'Ana', npc2Name: 'Bo', type: 'rivals', description: 'FORGED TIE', tension: 'FORGED STRAIN' };
export const TOWN = {
  name: 'Quill Ford', tier: 'town', population: 900,
  arrivalScene: 'FORGED ARRIVAL', settlementReason: ['FORGED ORIGIN ONE', 'FORGED ORIGIN TWO'],
  npcs: [{ id: 'n1', name: 'Ana', role: 'Ferry warden', activeConstraint: 'FORGED CONSTRAINT' }, { id: 'n2', name: 'Bo', role: 'Toll keeper' }],
  relationships: [TIE],
  institutions: [{ id: 'h-open', name: 'Tallow Hall', category: 'economy' }, { id: 'h-held', name: 'Lantern Cellar', catalogId: 'black_market', category: 'criminal' }],
  powerStructure: { factions: [{ faction: 'Merchant League', power: 40 }, { faction: 'Raven Court', power: 30, hidden: true, formerNames: ['Crow Table'] }] },
  history: { founding: { reason: 'FORGED REASON', foundedBy: 'FORGED FOUNDERS' }, historicalEvents: [FAIR, FLOOD], currentTensions: [DUES] },
};
export const card = (kind, c) => `card:${kind}:${CARD_KINDS[kind].idOf(c)}`;
const FOUNDING = 'part:history.founding';
export const PARTS = {
  reason: { part: FOUNDING, field: ['reason'], forged: 'FORGED REASON' },
  founders: { part: FOUNDING, field: ['foundedBy'], forged: 'FORGED FOUNDERS' },
  fair: { part: card('event', FAIR), field: ['description'], forged: 'FORGED FAIR' },
  effect: { part: card('event', FAIR), field: ['lastingEffects', 1], forged: 'FORGED EFFECT TWO' },
  flood: { part: card('event', FLOOD), field: ['description'], forged: 'FORGED FLOOD' },
  dues: { part: card('tension', DUES), field: ['description'], forged: 'FORGED DUES' },
  tie: { part: card('relationship', TIE), field: ['description'], forged: 'FORGED TIE' },
  strain: { part: card('relationship', TIE), field: ['tension'], forged: 'FORGED STRAIN' },
  person: { part: card('npc', TOWN.npcs[0]), field: ['activeConstraint'], forged: 'FORGED CONSTRAINT' },
  arrival: { part: 'part:overview.arrival', field: ['arrivalScene'], forged: 'FORGED ARRIVAL' },
  origin: { part: 'part:overview.origin', field: ['settlementReason', 0], forged: 'FORGED ORIGIN ONE' },
};
/** Every part above but the two the switch over secrets keeps back. */
export const SERVED = Object.fromEntries(Object.entries(PARTS).filter(([k]) => k !== 'strain' && k !== 'person'));
export const own = (k, html, look = {}) => ({ part: PARTS[k].part, field: PARTS[k].field, html, ...look });
export const has = (v, w) => JSON.stringify(v ?? null).includes(w);
/** The roads that serve a settlement's record. */
export const RECORD_ROADS = ['listed', 'players', 'previewGallery', 'previewLink', 'import'];

export async function boot() {
  const { db } = await chainDb();
  const q = async (sql, args = []) => (await db.query(sql, args)).rows;
  await q('grant select, insert, update, delete on public.settlements to anon, authenticated');
  for (const id of [OWNER, READER]) {
    await q('insert into auth.users(id) values ($1) on conflict do nothing', [id]);
    await q('insert into public.profiles(id) values ($1) on conflict do nothing', [id]);
  }
  await q(`update public.profiles set tier = 'premium' where id = any($1)`, [[OWNER, READER]]);
  const as = async (role, uid, fn) => {
    await db.exec(`set test.uid = '${uid}'`);
    await db.exec(`set role ${role}`);
    try { return await fn(); } finally { await db.exec('reset role'); await db.exec("set test.uid = ''"); }
  };
  const owner = (sql, args) => as('authenticated', OWNER, () => q(sql, args));
  const reader = (sql, args) => as('authenticated', READER, () => q(sql, args));
  const anon = (sql, args) => as('anon', '', () => q(sql, args));
  const edits = (list) => q('update public.settlements set dossier_edits = $2::jsonb where id = $1', [T, JSON.stringify(list)]);
  const hides = (list) => q('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [T, JSON.stringify(writeShareVeil({}, list.map((address) => ({ address, hidden: true }))))]);
  const press = () => owner('select public.update_shared_page($1)', [T]);
  const row = async () => (await q('select * from public.settlements where id = $1', [T]))[0];
  /** What each road serves; the private link's road is read by the copy as it stands, the way aside. */
  const roads = async ({ previews = true } = {}) => {
    const r = await row();
    const out = {};
    out.listed = (await anon('select to_jsonb(d) as d from public.get_gallery_dossier($1) d', [r.public_slug]))[0]?.d;
    out.import = (await reader('select to_jsonb(d) as d from public.import_gallery_dossier($1) d', [r.public_slug]))[0]?.d;
    out.players = (await q('select public._party_link_served(l) as d from public.settlements s cross join lateral public._shared_row(s) l where s.id = $1', [T]))[0]?.d;
    out.tiles = (await q('select to_jsonb(t) as d from public._gallery_public_tile_rows() t where t.id = $1', [T]))[0]?.d;
    out.summaries = (await anon('select to_jsonb(t) as d from public.get_gallery_summaries($1) t', [[r.public_slug]]))[0]?.d;
    if (!previews) return out;
    out.previewGallery = (await owner('select public.preview_shared_page($1, $2) as d', [T, 'gallery']))[0]?.d;
    out.previewLink = (await owner('select public.preview_shared_page($1, $2) as d', [T, 'link']))[0]?.d;
    return out;
  };
  const listed = async () => (await anon('select to_jsonb(d) as d from public.get_gallery_dossier($1) d', [(await row()).public_slug]))[0]?.d;
  return { db, q, owner, reader, anon, edits, hides, press, row, roads, listed };
}
export const timesAside = (v) => { const { updated_at: _u, published_at: _p, ...rest } = v ?? {}; return rest; };
/** The three reads the previews go through: enough where many words are tried. */
export const READS = ['listed', 'players', 'import'];
/** The record a road serves. */
export const rec = (v) => v?.data ?? v?.dossier;

/** A bench whose settlement is laid fresh and shared before each case. */
export async function bench() {
  const w = await boot();
  const shareTown = async () => {
    await w.q('delete from public.settlements where id = $1', [T]);
    await w.q(`insert into public.settlements(id, user_id, name, tier, data, gallery_importable) values ($1, $2, 'Quill Ford', 'town', $3::jsonb, true)`,
      [T, OWNER, JSON.stringify(TOWN)]);
    await w.owner('select public.publish_settlement($1)', [T]);
  };
  const served = async (list, { hide = [] } = {}) => { await w.hides(hide); await w.edits(list); await w.press(); return w.roads(); };
  return { ...w, shareTown, served };
}
/** A road's record in plain words, as the page's door reads it; the import read is plain as served. */
export const plain = (v) => openOwnWords(rec(v)).settlement;
/** Whether a served answer holds the mark that opens the maker's words. */
export const marks = (v) => /[\ue000-\ue0ff]/.test(JSON.stringify(v ?? null));
