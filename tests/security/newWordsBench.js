/**
 * tests/security/newWordsBench.js: the settlement, the rows and the roads that the cases of migration 259 share (newWordsEveryRoad,
 * singleTextEyes and wordsFollowARename). One settlement holds every text of the one table (public._edit_parts), and every line that
 * repeats one; `ROWS` names each text by its address, its field and its forged words.
 */
import { boot, OWNER, T } from './makersOwnWordsBench.js';
import { CARD_KINDS } from '../../src/domain/display/galleryVeil.js';
import { fnv1a32 } from '../../src/kernel/proseHash.js';

export const mark = (words) => fnv1a32(words).toString(16).padStart(8, '0');
export const cardOf = (kind, c) => `card:${kind}:${CARD_KINDS[kind].idOf(c)}`;
const GUILD = 'Merchant League';
const DOCK = 'Dock Union';
export const QUARREL = { parties: [GUILD, DOCK], issue: 'FORGED ISSUE OF THE QUAY', stakes: 'FORGED STAKES OF THE QUAY', intensity: 'high',
  desc: 'The two are in conflict over FORGED ISSUE OF THE QUAY. The stakes are FORGED STAKES OF THE QUAY.', plotHooks: ['FORGED QUARREL HOOK LINE'] };
export const TIE = { id: 'tie-1', from: 'n1', to: 'n2', npc1Name: 'Ana', npc2Name: 'Bo', type: 'rivals', description: 'FORGED TIE OF TWO PEOPLE', tension: 'FORGED STRAIN OF TWO PEOPLE' };
export const FAIR = { name: 'The Fair', description: 'FORGED FAIR DESCRIPTION', lastingEffects: ['FORGED EFFECT ONE LINE', 'FORGED EFFECT TWO LINE'], plotHooks: ['FORGED FAIR HOOK LINE', 'FORGED SHARED HOOK LINE'] };
export const DUES = { name: 'Ferry dues', description: 'FORGED DUES DESCRIPTION', plotHooks: ['FORGED SHARED HOOK LINE', 'FORGED DUES HOOK LINE'] };
const PAIR = { pair: [GUILD, DOCK], type: 'tense', narrative: 'FORGED NARRATIVE OF TWO POWERS' };
export const TOWN = {
  name: 'Quill Ford', tier: 'town', population: 900,
  arrivalScene: 'FORGED ARRIVAL SCENE', settlementReason: ['FORGED ORIGIN ONE LINE', 'FORGED ORIGIN TWO LINE'], pressureSentence: 'FORGED PRESSURE SENTENCE',
  npcs: [{ id: 'n1', name: 'Ana', role: 'Ferry warden' }, { id: 'n2', name: 'Bo', role: 'Toll keeper' }],
  relationships: [TIE],
  prominentRelationship: { npc1: 'Ana', npc2: 'Bo', phrasing: 'Ana and Bo are at odds. FORGED TIE OF TWO PEOPLE', full: 'FORGED TIE OF TWO PEOPLE' },
  institutions: [{ id: 'h-open', name: 'Tallow Hall', category: 'economy' }],
  conflicts: [QUARREL],
  powerStructure: {
    factions: [{ faction: GUILD, power: 40, desc: 'FORGED LEAGUE DESCRIPTION' }, { faction: DOCK, power: 20, desc: 'FORGED UNION DESCRIPTION' }, { faction: 'Raven Court', power: 30, hidden: true, desc: 'FORGED COURT DESCRIPTION' }],
    recentConflict: 'FORGED RECENT CONFLICT', factionRelationships: [PAIR, { pair: [GUILD, 'Religion'], type: 'tense', narrative: 'FORGED OTHER NARRATIVE' }], conflicts: [QUARREL],
  },
  economicState: {
    incomeSources: [{ source: 'Market Taxes', percentage: 60, desc: 'FORGED TAX DESCRIPTION' }, { source: 'Ferry Tolls', percentage: 40, desc: 'FORGED TOLL DESCRIPTION' }],
    safetyProfile: { guardEffectivenessDesc: 'FORGED GUARD ASSESSMENT', safetyDesc: 'FORGED PUBLIC ORDER', crimeTypes: [{ type: 'Smuggling', desc: 'FORGED CRIME DESCRIPTION' }], plotHooks: ['FORGED DEFENCE HOOK LINE'] },
  },
  economicViability: { plotHooks: [{ category: 'Trade', severity: 'low', hook: 'FORGED OUTLOOK HOOK LINE' }], issues: [{ message: 'FORGED DUES DESCRIPTION' }] },
  history: { historicalCharacter: 'FORGED CHARACTER LINE', founding: { reason: 'FORGED FOUNDING REASON', foundedBy: 'FORGED FOUNDERS LINE' }, historicalEvents: [FAIR], currentTensions: [DUES],
    eventsTimeline: [{ year: 3, name: 'The Fair' }] },
  publicProse: { v: 1, blocks: { 'defense:posture': { posture: { field: 'FORGED GUARD ASSESSMENT', beside: 'STAMPED POSTURE' } }, 'defense:state': { publicOrder: { field: 'FORGED PUBLIC ORDER', beside: 'STAMPED ORDER' } },
    'power:governance': { text: 'STAMPED ACCOUNT. FORGED RECENT CONFLICT' }, 'power:desk': { stabilityHeader: 'STAMPED HEADER', stabilityLens: 'STAMPED LENS' } } },
};
const FAIR_AT = cardOf('event', FAIR);
const DUES_AT = cardOf('tension', DUES);
const QUARREL_AT = cardOf('conflict', QUARREL);
const row = (part, field, forged, more = {}) => ({ part, field, forged, ...more });
/** Every text of the table. `hook`: a hook, sent only by the whole share; `strain`, `crime`: held back to start with. */
export const ROWS = {
  reason: row('part:history.founding', ['reason'], 'FORGED FOUNDING REASON', { eye: 'block:history.founding' }),
  character: row('part:history.character', ['historicalCharacter'], 'FORGED CHARACTER LINE', { eye: 'block:history.character' }),
  arrival: row('part:overview.arrival', ['arrivalScene'], 'FORGED ARRIVAL SCENE', { eye: 'block:overview.arrival' }),
  origin: row('part:overview.origin', ['settlementReason', 1], 'FORGED ORIGIN TWO LINE', { eye: 'block:overview.origin' }),
  pressure: row('part:overview.pressure', ['pressureSentence'], 'FORGED PRESSURE SENTENCE', { eye: 'block:overview.pressure' }),
  fair: row(FAIR_AT, ['description'], 'FORGED FAIR DESCRIPTION', { card: true }),
  effect: row(FAIR_AT, ['lastingEffects', 1], 'FORGED EFFECT TWO LINE', { card: true }),
  fairHook: row(FAIR_AT, ['plotHooks', 0], 'FORGED FAIR HOOK LINE', { hook: true, card: true }),
  dues: row(DUES_AT, ['description'], 'FORGED DUES DESCRIPTION', { card: true }),
  sharedHook: row(DUES_AT, ['plotHooks', 0], 'FORGED SHARED HOOK LINE', { hook: true, card: true }),
  league: row(cardOf('faction', { faction: GUILD }), ['desc'], 'FORGED LEAGUE DESCRIPTION', { card: true }),
  recent: row('part:power.conflict', ['recentConflict'], 'FORGED RECENT CONFLICT', { eye: 'block:power.conflict' }),
  powers: row(`item:powerStructure.factionRelationships:${mark(`${GUILD}|${DOCK}`)}`, ['narrative'], 'FORGED NARRATIVE OF TWO POWERS', { eye: 'block:power.ties' }),
  issue: row(QUARREL_AT, ['issue'], 'FORGED ISSUE OF THE QUAY', { card: true }),
  stakes: row(QUARREL_AT, ['stakes'], 'FORGED STAKES OF THE QUAY', { card: true }),
  quarrelHook: row(QUARREL_AT, ['plotHooks', 0], 'FORGED QUARREL HOOK LINE', { hook: true, card: true }),
  tie: row(cardOf('relationship', TIE), ['description'], 'FORGED TIE OF TWO PEOPLE', { card: true }),
  guard: row('part:defense.guard', ['guardEffectivenessDesc'], 'FORGED GUARD ASSESSMENT', { eye: 'block:defense.guard' }),
  order: row('part:defense.order', ['safetyDesc'], 'FORGED PUBLIC ORDER', { eye: 'block:defense.order' }),
  crime: row(`item:economicState.safetyProfile.crimeTypes:${mark('Smuggling')}`, ['desc'], 'FORGED CRIME DESCRIPTION', { crime: true }),
  tax: row(`item:economicState.incomeSources:${mark('Market Taxes')}`, ['desc'], 'FORGED TAX DESCRIPTION'),
  outlook: row(`item:economicViability.plotHooks:${mark('FORGED OUTLOOK HOOK LINE')}`, ['hook'], 'FORGED OUTLOOK HOOK LINE', { hook: true }),
  defence: row(`item:economicState.safetyProfile.plotHooks:${mark('FORGED DEFENCE HOOK LINE')}`, ['line'], 'FORGED DEFENCE HOOK LINE', { hook: true }),
};
export const words = (k) => `WRITTEN ${k.toUpperCase()} END`;
export const entry = (k, html = `<p>${words(k)}</p>`) => ({ part: ROWS[k].part, field: ROWS[k].field, html });
export const says = (v, t) => JSON.stringify(v ?? null).includes(t);
/** Every road that serves a settlement's record, a shared map's members the last. */
export const ROADS = ['listed', 'players', 'import', 'previewGallery', 'previewLink', 'map'];
/** The roads that read what the maker shares whole, where they do. */
export const WHOLE = ['listed', 'import', 'previewGallery'];

export async function newBench() {
  const w = await boot();
  await w.q('grant select, insert, update, delete on public.saved_maps to anon, authenticated');
  const share = async (town = TOWN) => {
    await w.q('delete from public.settlements where id = $1', [T]);
    await w.q('delete from public.saved_maps where user_id = $1', [OWNER]);
    await w.q(`insert into public.settlements(id, user_id, name, tier, data, gallery_importable) values ($1, $2, 'Quill Ford', 'town', $3::jsonb, true)`, [T, OWNER, JSON.stringify(town)]);
    await w.owner('select public.publish_settlement($1)', [T]);
    await w.q(`insert into public.saved_maps (user_id, name, share_kind, gallery_share_campaign, map_data, is_public, public_slug)
      values ($1, 'The Map', 'map_with_campaign', true, $2::jsonb, true, 'the-map')`, [OWNER, JSON.stringify({ campaign: { settlementIds: [T] } })]);
  };
  const data = (town) => w.q('update public.settlements set data = $2::jsonb where id = $1', [T, JSON.stringify(town)]);
  const read = async (opts) => {
    const all = await w.roads(opts);
    all.map = (await w.anon("select public.get_gallery_map('the-map') as d"))[0].d.members[0];
    return all;
  };
  const served = async (list, { hide = [] } = {}) => { await w.hides(hide); await w.edits(list); await w.press(); return read(); };
  const eye = (address, closed) => w.owner('select public.set_dossier_eye($1, $2, $3) as v', [T, address, closed]);
  const save = (part, entries) => w.owner('select public.save_dossier_part($1, $2, $3::jsonb) as v', [T, part, JSON.stringify(entries)]).then((r) => r[0].v, (e) => String(e.message));
  return { ...w, share, data, read, served, eye, save };
}
