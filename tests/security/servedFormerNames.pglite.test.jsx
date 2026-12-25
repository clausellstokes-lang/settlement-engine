/** @vitest-environment jsdom */
/**
 * tests/security/servedFormerNames.pglite.test.jsx : A NAME A POWER CARRIED BEFORE ITS MAKER RENAMED IT IS HIDDEN WITH IT
 * (migration 217, (13); SERVER-VEIL 18, the chair's E-60 point 5 and E-69 point 2 (f)).
 *
 * THE GRANT: one stored field, `formerNames`, a list on a power's row (`powerStructure.factions[]`) of the names the power
 * carried before, written by the maker's rename in its own write (the store's rename and the library's rename); the name
 * the power carries now is never in it, and no name stands in it twice, names read by the one rule.
 * THE GUARANTEES, each with its arm below:
 *   (i)   a name a power carried before its maker renamed it is hidden with it, on every road, in every leaf and key, as
 *         the lane's guarantee words it for the name the power carries now (held copies included);
 *   (ii)  the field is the maker's: it is served to no visitor on any road, whether the power is hidden or not, the road
 *         on which a maker reveals his own page included;
 *   (iii) a record that carries no earlier name is served as before (here: each changed body answers as its body before
 *         the field; in full: unit 4's hash run);
 *   (iv)  nothing else that is stored moves: the rename's record differs from the cascade's by the field alone, and the
 *         maker's row is what was written;
 *   (v)   the rename writes the field in its own write: a rename that is refused leaves no earlier name, and a rename back
 *         to an earlier name takes that name out of the list; the three writers that cannot write it write none.
 * And THE TWIN: the chain against the client.
 */
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { chainDb } from './migrationChainPglite.js';
import { servedRoads } from './servedRecordPglite.js';
import { stablePart } from '../../src/domain/worldPulse/stablePart.js';
import { slugifyEntity } from '../../src/domain/dossier/entityLinks.js';
import { recordCaptureTransitionsIntoHistory, captureTransitionNewsEntries } from '../../src/domain/worldPulse/factionCapture.js';
import { galleryPayloadFor, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { unseenPowers } from '../../src/domain/display/unseenCaptureIds.js';
import { hiddenPowerNamesOf } from '../../src/domain/display/publicSafe.js';
import { applyFactionRenameToSettlement, applyFactionRenameToPartner, powerRenameOfAiCopy } from '../../src/domain/factionRename.js';
import { withFactionRenamed } from '../../src/components/settlements/helpers.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget : never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));
// the players' page reads through src/lib/gallery.js; its supabase client answers from the chain, as anon
const H = vi.hoisted(() => ({ rpc: null }));
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: { from: () => { throw new Error('rpc only'); }, rpc: (fn, args) => H.rpc(fn, args) },
}));
import { fetchPublicDossier, fetchPartyLinkDossier } from '../../src/lib/gallery.js';
import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { createAiSlice } from '../../src/store/aiSlice.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const clone = (x) => JSON.parse(JSON.stringify(x));
const snake = (s) => String(s).replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_+|_+$/g, '').toLowerCase();
const AT = '2026-01-01T00:00:00.000Z';
const FIELD = 'formerNames';

/** A town whose recorded history names its powers (the rename leaves recorded history alone). */
const TOWN = (powers) => ({
  name: 'Saltford', tier: 'town', thesis: 'Saltford trades in salt and rope.',
  powerStructure: {
    factions: [
      { faction: 'Town Council', category: 'civic', power: 60, isGoverning: true, desc: 'The council meets weekly.', goals: ['order'] },
      ...powers.map((p) => ({ faction: p, category: 'criminal', power: 20, desc: `${p} keeps its counsel.`, goals: ['reach'] })),
    ],
  },
  conflicts: powers.map((p) => ({ parties: [p, 'Town Council'], issue: 'the tolls', stakes: 'the bridge', description: `${p} quarrels.` })),
  institutions: [{ name: 'Salt Exchange', category: 'economic', description: 'Where salt is weighed.' }],
  npcs: [{ id: 'npc_1', name: 'Mara Quell', role: 'Reeve', personality: 'wry', goal: 'keep the peace' }],
  history: { historicalEvents: powers.map((p) => ({ name: 'The Great Fire', type: 'disaster', yearsAgo: 5, description: `${p} rose after the granary burned.` })),
    currentTensions: powers.map((p) => ({ name: 'A quiet rivalry', factions: [p, 'Town Council'], description: 'Old grudges.' })) },
});
const nameOf = (f) => f.faction || f.name;
const rowOf = (rec, n) => rec.powerStructure.factions.find((f) => nameOf(f) === n);
const hide = (rec, names) => { for (const f of rec.powerStructure.factions) if (names.includes(nameOf(f))) f.hidden = true; return rec; };
const stub = () => ({
  auth: { user: null, tier: 'free', loading: false }, config: { settType: 'town' },
  institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null,
  campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {},
});
/** a narrated, saved, active town in the real store */
function storeWith(rec) {
  const st = create(immer((...a) => ({ ...stub(), ...createAiSlice(...a), ...createSettlementSlice(...a) })));
  st.setState((s) => {
    s.settlement = clone(rec);
    s.savedSettlements = [{ id: 'save-1', name: rec.name, tier: rec.tier, settlement: clone(rec), aiData: { aiSettlement: clone(rec), narrativeMode: 'narrated' }, campaignState: { phase: 'draft', eventLog: [], systemState: {}, editedAt: null }, timestamp: AT }];
    s.activeSaveId = 'save-1'; s.phase = 'draft'; s.eventLog = []; s.systemState = {};
  });
  return st;
}
/** THE STORE'S RENAME, each step in turn; the record and the narrated copy after it */
async function storeRenames(rec, steps) {
  const st = storeWith(rec);
  for (const [from, to] of steps) {
    const i = st.getState().settlement.powerStructure.factions.findIndex((f) => nameOf(f) === from);
    const r = await st.getState().renameFaction(i, to);
    // the narrated copy follows by its own registered writer, after the rename returns (aiSlice :: applyCosmeticRename)
    const copied = () => (st.getState().savedSettlements[0].aiData?.aiSettlement?.powerStructure?.factions || []).some((f) => nameOf(f) === to);
    for (let k = 0; r?.changed && !copied() && k < 200; k += 1) await new Promise((ok) => { setTimeout(ok, 10); });
  }
  return { rec: clone(st.getState().settlement), narrated: clone(st.getState().savedSettlements[0].aiData.aiSettlement), st };
}
/** THE LIBRARY'S RENAME, each step in turn */
function libraryRenames(rec, steps) {
  let save = { id: 'lib-1', name: rec.name, settlement: clone(rec) };
  for (const [from, to] of steps) save = withFactionRenamed(save, true, rec.name, from, to);
  return clone(save.settlement);
}
let saves = 0;
function captured(rec, names, tick = 3) {
  saves += 1;
  const saveId = `00000000-0000-0000-0000-${String(918_100_000_000 + saves).padStart(12, '0')}`;
  const m = new Map([[saveId, clone(rec)]]);
  const ts = names.map((h) => ({ factionId: `${saveId}:${stablePart(h)}`, settlementId: saveId, name: h, from: 'influence', to: 'capture' }));
  recordCaptureTransitionsIntoHistory(m, ts, tick);
  return { rec: m.get(saveId), news: captureTransitionNewsEntries(ts, () => rec.name, tick, AT) };
}
function leaves(v, out = []) {
  if (typeof v === 'string') out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => leaves(x, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { out.push(k); leaves(x, out); }
  return out;
}
const hitsOf = (v, forms) => leaves(v).filter((s) => forms.some((f) => s.toLowerCase().includes(f)));
/** Every name the field holds, wherever it stands in a value. */
const keptOn = (v, out = []) => {
  if (Array.isArray(v)) v.forEach((x) => keptOn(x, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { if (k === FIELD) out.push(...[x].flat()); else keptOn(x, out); }
  return out;
};
const keysOf = (v, out = []) => {
  if (Array.isArray(v)) v.forEach((x) => keysOf(x, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { out.push(k); keysOf(x, out); }
  return out;
};

let served;
let CASES;
beforeAll(async () => {
  const { db } = await chainDb();
  served = await servedRoads(db);
  H.rpc = async (fn, args) => {
    if (fn === 'get_gallery_dossier') return { data: await served.anon(() => served.q('select * from public.get_gallery_dossier($1)', [args.dossier_slug])), error: null };
    if (fn === 'get_unlisted_dossier') return { data: (await served.anon(() => served.q('select public.get_unlisted_dossier($1) as d', [args.p_slug])))[0]?.d ?? null, error: null };
    return { data: null, error: null };
  };
  await loadGenerationLawPayloads();
  CASES = await caseSet();
}, PGLITE_BOOT_TIMEOUT_MS * 2);

/**
 * THE CASE SET: each a town as it stood before the rename (`before`), the renamed town (`after`, renamed by the real
 * writer), the names the power carried before (`earlier`), its name now (`now`), a narrated copy, a capture's news.
 */
async function caseSet() {
  const out = [];
  {
    const before = TOWN(['Thornwood Compact']);
    out.push({ label: 'library, once', before, after: libraryRenames(before, [['Thornwood Compact', 'Ashen Circle']]), earlier: ['Thornwood Compact'], now: 'Ashen Circle', news: [], narrated: before });
  }
  {
    const before = TOWN(['Thornwood Compact', 'Grey Lantern Society']);
    const r = await storeRenames(before, [['Thornwood Compact', 'Ashen Circle'], ['Ashen Circle', 'Quiet Wharf Union']]);
    out.push({ label: 'store, twice', before, after: r.rec, earlier: ['Thornwood Compact', 'Ashen Circle'], now: 'Quiet Wharf Union', news: [], narrated: r.narrated });
  }
  {
    const c = captured(TOWN(['Thornwood Compact']), ['Thornwood Compact']);
    out.push({ label: 'captured, then the library', before: c.rec, after: libraryRenames(c.rec, [['Thornwood Compact', 'Ashen Circle']]), earlier: ['Thornwood Compact'], now: 'Ashen Circle', news: c.news, narrated: c.rec });
  }
  {
    const born = clone(generateSettlementPipeline(birthConfig({ settType: 'town' }), null, { seed: 'veil-18-0', customContent: {} }));
    // RE-KEYED 2026-12-25: the first power that does not govern -> the first of them whose name is its own: Religion stands first in this town now, and its name is
    // the page's own word for other things too, so no form of it could tell the power's earlier name apart
    const own = (f) => { const rec = clone(born); applyFactionRenameToSettlement(rec, nameOf(f), 'Ashen Circle', { storeKind: true }); return formsOf({ after: rec, earlier: [nameOf(f)] }).length > 0; };
    const old = nameOf(born.powerStructure.factions.find((f) => !f.isGoverning && own(f)));
    const r = await storeRenames(born, [[old, 'Ashen Circle']]);
    out.push({ label: 'born, then the store', before: born, after: r.rec, earlier: [old], now: 'Ashen Circle', news: [], narrated: r.narrated });
  }
  return out;
}
/** Every string leaf that carries an earlier name, blanked (the value's other words as they are). */
const blanked = (v, names) => (typeof v === 'string' ? (names.some((n) => v.toLowerCase().includes(n.toLowerCase())) ? '' : v)
  : Array.isArray(v) ? v.map((x) => blanked(x, names))
    : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, blanked(x, names)])) : v);
/** The forms of the earlier names that no other public word of the renamed town carries (a hit is an earlier name's alone). */
function formsOf(c) {
  const ctl = clone(c.after);
  for (const f of ctl.powerStructure.factions) delete f[FIELD];
  const pub = JSON.stringify(galleryPayloadFor(blanked(ctl, c.earlier), { shareDm: false })).toLowerCase();
  return [...new Set(c.earlier.flatMap((h) => [h.toLowerCase(), slugifyEntity(h), snake(h), stablePart(h)]))]
    .filter((f) => f.length >= 4 && f !== 'unknown' && !pub.includes(f));
}
/** The copy a snapshot share holds (the export's own writer). */
const frozen = (copyOf, shareDm = false) => writeShareVeil({}, [], { mode: 'snapshot', at: AT, snapshot: galleryPayloadFor(copyOf, { shareDm }) });

/** The town written, read on every road as anon and through the door. */
async function serve(rec, { news = [], overrides = null, narrated, dm = false } = {}) {
  const r = await served.roads(rec, news, narrated === undefined ? {} : { narrated });
  const slug = r.gallery.public_slug;
  if (overrides) await served.q('update public.settlements set gallery_member_overrides = $2::jsonb where public_slug = $1', [slug, JSON.stringify(overrides)]);
  if (dm) await served.q('update public.settlements set gallery_share_dm = true where public_slug = $1', [slug]);
  const gallery = await served.anon(async () => (await served.q('select * from public.get_gallery_dossier($1)', [slug]))[0]);
  const link = await served.anon(async () => (await served.q('select public.get_unlisted_dossier($1) as d', [`${slug}-link`]))[0].d);
  const pages = [await fetchPublicDossier(slug), ...(dm ? [] : [await fetchPartyLinkDossier(`${slug}-link`)])];
  return { id: gallery.id, gallery, link, member: r.member, pages };
}

describe('(i) a name a power carried before its maker renamed it is hidden with it', () => {
  it('no leaf or key served carries a form of an earlier name, on every road and through the door, held copies included; the control carries one', async () => {
    let looked = 0;
    for (const c of CASES) {
      const forms = formsOf(c);
      expect(forms.length, `${c.label}: the case has forms of its own`).toBeGreaterThan(0);
      // the control: the renamed power left public, its history served
      const ctl = await serve(c.after, { news: c.news });
      expect(hitsOf([ctl.gallery], forms).length, `${c.label}: the control serves an earlier name`).toBeGreaterThan(0);
      const after = hide(clone(c.after), [c.now]);
      for (const opts of [{}, { overrides: frozen(c.before) }, { overrides: frozen(c.after) }, { narrated: clone(c.narrated) }, { narrated: clone(c.after) }]) {
        const s = await serve(after, { news: c.news, ...opts });
        looked += leaves(s.gallery).length;
        expect(hitsOf([s.gallery, s.link, s.member, s.pages], forms), `${c.label} ${JSON.stringify(Object.keys(opts))}`).toEqual([]);
      }
    }
    expect(looked).toBeGreaterThan(1000);
  }, 1_800_000);
});

describe('(ii) the field is the maker\'s', () => {
  it('the maker\'s row holds the earlier names; no road serves the field, hidden or not, Reveal DM included', async () => {
    for (const c of CASES) {
      expect(rowOf(c.after, c.now)[FIELD], c.label).toEqual(c.earlier);
      for (const rec of [c.after, hide(clone(c.after), [c.now])]) {
        for (const opts of [{}, { overrides: frozen(rec) }, { narrated: clone(c.narrated) }, { dm: true }, { dm: true, overrides: frozen(rec, true) }]) {
          const s = await serve(rec, { news: c.news, ...opts });
          expect(keysOf([s.gallery, s.link, s.member]).filter((k) => k === FIELD), `${c.label} ${JSON.stringify(opts.dm || false)}`).toEqual([]);
          // RE-AIMED (254, the second chair's named change of 2026-12-22): the page folds an old place's council into the power that holds the seat and keeps the
          // council's name on that row, a name the record it was served says itself; no earlier name of any power (was: the field on no page)
          const council = (s.gallery.data || {}).powerStructure.factions.find((f) => f.isGoverning).faction;
          expect(c.earlier.length, c.label).toBeGreaterThan(0);
          expect(c.earlier, c.label).not.toContain(council); // anchored: the same list of earlier names is found non-empty on the line above
          expect(keptOn(s.pages).filter((n) => n !== council), `${c.label} ${JSON.stringify(opts.dm || false)}: the page`).toEqual([]);
        }
      }
    }
  }, 1_800_000);
});

// the bodies as they stood before the field (217 at 9246a2ee0; 129), in a scratch schema
const BEFORE = `
create schema if not exists veil_before;
create or replace function veil_before.hidden_power_names(value jsonb) returns text[] language sql immutable as $$
  select coalesce(array_agg(n.nm order by char_length(n.nm) desc, n.nm collate "C"), '{}')
    from (select distinct public._gallery_power_name(f.row) as nm
            from jsonb_array_elements(case when jsonb_typeof(value -> 'powerStructure' -> 'factions') = 'array'
                                           then value -> 'powerStructure' -> 'factions' else '[]'::jsonb end) as f(row)
           where jsonb_typeof(f.row) = 'object' and (f.row -> 'hidden') = 'true'::jsonb) as n
   where n.nm <> '';
$$;
create or replace function veil_before.unseen_powers(value jsonb, record jsonb) returns jsonb language plpgsql immutable as $$
declare names text[];
begin
  if jsonb_typeof(value #> '{powerStructure,factions}') is distinct from 'array'
     or jsonb_typeof(record #> '{powerStructure,factions}') is distinct from 'array'
     or not exists (select 1 from jsonb_array_elements(record #> '{powerStructure,factions}') as f(row)
                     where jsonb_typeof(f.row) = 'object' and (f.row -> 'hidden') = 'true'::jsonb) then
    return value;
  end if;
  names := veil_before.hidden_power_names(record);
  if coalesce(array_length(names, 1), 0) = 0
     or not exists (select 1 from jsonb_array_elements(value #> '{powerStructure,factions}') as f(row)
                     where jsonb_typeof(f.row) = 'object' and (f.row -> 'hidden') is distinct from 'true'::jsonb
                       and public._gallery_power_name(f.row) = any(names)) then
    return value;
  end if;
  return jsonb_set(value, '{powerStructure,factions}', (
    select jsonb_agg(case when jsonb_typeof(f.row) = 'object' and public._gallery_power_name(f.row) = any(names)
                          then f.row || '{"hidden": true}'::jsonb else f.row end order by f.ord)
      from jsonb_array_elements(value #> '{powerStructure,factions}') with ordinality as f(row, ord)));
end;
$$;`;
const dmFullBefore = () => readFileSync(resolve(process.cwd(), 'supabase/migrations/129_strip_latent_pantheon_gallery_dm_full.sql'), 'utf8')
  .match(/^create or replace function public\._gallery_dm_full_json\(j jsonb\)[\s\S]*?\n\$\$;/m)[0].replace('public._gallery_dm_full_json', 'veil_before.dm_full_json');

describe('(iii) a record that carries no earlier name is served as before', () => {
  it('each changed body answers on such a record as its body before the field', async () => {
    await served.db.exec(BEFORE);
    await served.db.exec(dmFullBefore());
    const recs = [];
    for (const c of CASES) {
      const none = clone(c.after);
      for (const f of none.powerStructure.factions) delete f[FIELD];
      recs.push(c.before, none, hide(clone(none), [c.now]), hide(clone(c.before), c.earlier));
    }
    let n = 0;
    for (const rec of recs) {
      const j = JSON.stringify(rec);
      const [a] = await served.q('select public._gallery_hidden_power_names($1::jsonb) as now, veil_before.hidden_power_names($1::jsonb) as was, public._gallery_dm_full_json($1::jsonb) as dm_now, veil_before.dm_full_json($1::jsonb) as dm_was', [j]);
      expect(a.now).toEqual(a.was);
      // the old body less the one field the powers' wants cure withholds (217 (19), N-108): `economicState.factionWants`
      const lessWants = (x) => (x?.economicState && 'factionWants' in x.economicState ? { ...x, economicState: Object.fromEntries(Object.entries(x.economicState).filter(([k]) => k !== 'factionWants')) } : x);
      expect(a.dm_now?.economicState?.factionWants, 'today\'s answer holds no such field').toBeUndefined();
      expect(a.dm_now).toEqual(lessWants(a.dm_was));
      for (const copy of recs) {
        const [b] = await served.q('select public._gallery_unseen_powers($1::jsonb, $2::jsonb) as now, veil_before.unseen_powers($1::jsonb, $2::jsonb) as was', [JSON.stringify(copy), j]);
        expect(b.now).toEqual(b.was);
        n += 1;
      }
    }
    expect(n).toBe(recs.length ** 2);
  }, 1_200_000);
});

describe('(iv) nothing else that is stored moves', () => {
  it('each writer\'s record is the cascade\'s but for the field on the renamed row; the maker\'s row is what was written', async () => {
    for (const c of CASES) {
      const strip = (rec) => { const r = clone(rec); for (const f of r.powerStructure.factions) delete f[FIELD]; return r; };
      expect(rowOf(c.after, c.now)[FIELD], c.label).toEqual(c.earlier);
      expect(c.after.powerStructure.factions.filter((f) => FIELD in f).map(nameOf), c.label).toEqual([c.now]);
      let cascade = clone(c.before);
      const store = c.label.startsWith('store') || c.label.startsWith('born');
      let from = c.earlier[0];
      for (const to of [...c.earlier.slice(1), c.now]) { applyFactionRenameToSettlement(cascade, from, to, store ? { storeKind: true } : {}); from = to; }
      expect(strip(c.after), c.label).toEqual(cascade);
      const after = hide(clone(c.after), [c.now]);
      const { id } = await serve(after, { news: c.news, overrides: frozen(c.before), narrated: clone(c.narrated) });
      const [row] = await served.q('select data from public.settlements where id = $1', [id]);
      expect(JSON.stringify(row.data)).toBe(JSON.stringify((await served.q('select $1::jsonb as r', [JSON.stringify(after)]))[0].r));
    }
  }, 600_000);
});

describe('(v) the rename writes the field in its own write', () => {
  it('a refused rename leaves no earlier name; a rename back takes the name out; each name once, never the name now', async () => {
    const before = TOWN(['Thornwood Compact', 'Grey Lantern Society']);
    // the store: a refused rename (another power's name; a person's name) writes nothing
    for (const to of ['Grey Lantern Society', 'Mara Quell']) {
      const r = await storeRenames(before, [['Thornwood Compact', to]]);
      expect(r.rec.powerStructure.factions.filter((f) => FIELD in f), to).toEqual([]);
    }
    // the library: refused, the save unmoved
    expect(libraryRenames(before, [['Thornwood Compact', 'Grey Lantern Society']])).toEqual(before);
    const chain = [['Thornwood Compact', 'Ashen Circle'], ['Ashen Circle', 'Quiet Wharf Union'], ['Quiet Wharf Union', 'Thornwood Compact'], ['Thornwood Compact', 'Ashen Circle']];
    const want = [['Thornwood Compact'], ['Thornwood Compact', 'Ashen Circle'], ['Ashen Circle', 'Quiet Wharf Union'], ['Quiet Wharf Union', 'Thornwood Compact']];
    for (let k = 1; k <= chain.length; k += 1) {
      const lib = libraryRenames(before, chain.slice(0, k));
      const sto = (await storeRenames(before, chain.slice(0, k))).rec;
      for (const [rec, who] of [[lib, 'library'], [sto, 'store']]) {
        expect(rowOf(rec, chain[k - 1][1])[FIELD], `${who} after ${k}`).toEqual(want[k - 1]);
        expect(rowOf(rec, 'Grey Lantern Society')[FIELD], who).toBeUndefined();
      }
    }
  }, 600_000);

  it('the three writers that cannot write it write none: the birth\'s label close, the partner save, the narrated copy', async () => {
    const births = collectSeedFailures(['veil-18-0', 'veil-18-1'], (seed) => {
      const born = generateSettlementPipeline(birthConfig({ settType: 'town' }), null, { seed, customContent: {} });
      expect(born.powerStructure.factions.filter((f) => f && FIELD in f), seed).toEqual([]);
    });
    expectNoSeedFailures(births, 'a birth writes no key of the field');
    // each writer moved the name (anchored), and wrote no key of the field anywhere
    const partner = { name: 'Rivermouth', interSettlementRelationships: [{ partnerSettlement: 'Saltford', partnerFactionName: 'Thornwood Compact', factionName: 'Dock Guild' }] };
    const linked = applyFactionRenameToPartner(partner, 'Saltford', 'Thornwood Compact', 'Ashen Circle').settlement;
    expect(linked.interSettlementRelationships[0].partnerFactionName).toBe('Ashen Circle');
    expect(keysOf(linked).filter((k) => k === FIELD)).toEqual([]);
    const c = CASES.find((x) => x.label === 'store, twice');
    expect(c.narrated.powerStructure.factions.map(nameOf)).toContain('Quiet Wharf Union');
    expect(keysOf(c.narrated).filter((k) => k === FIELD)).toEqual([]);
    const t = TOWN(['Thornwood Compact']);
    const copy = powerRenameOfAiCopy(t, 'Thornwood Compact', 'Ashen Circle', { storeKind: true })(clone(t), null).aiSettlement;
    expect(copy.powerStructure.factions.map(nameOf)).toContain('Ashen Circle');
    expect(keysOf(copy).filter((k) => k === FIELD)).toEqual([]);
  }, 600_000);
});

describe('THE TWIN: the hidden names and a held copy\'s stamp, chain against client', () => {
  it('each record gives the same names, and each copy the same copy, on both sides', async () => {
    const recs = [
      ...CASES.flatMap((c) => [c.after, hide(clone(c.after), [c.now])]),
      { powerStructure: { factions: [{ faction: 'Ashen Circle', hidden: true, formerNames: [' Thornwood Compact ', 7, '', null, { a: 1 }, 'Ashen Circle', 'Thornwood Compact'] }, { faction: 'Town Council', formerNames: ['Old Hall'] }] } },
      { powerStructure: { factions: [{ name: 'Old Shape', hidden: true, formerNames: 'not a list' }, { faction: 'X', hidden: true, formerNames: ['Ä long name', 'b'] }] } },
      {},
    ];
    const sorted = (a) => [...a].sort();
    let n = 0;
    for (const rec of recs) {
      const [a] = await served.q('select public._gallery_hidden_power_names($1::jsonb) as r', [JSON.stringify(rec)]);
      expect(sorted(a.r), JSON.stringify(rec)).toEqual(sorted(hiddenPowerNamesOf(rec)));
      for (const copy of recs.concat(CASES.map((c) => c.narrated))) {
        const [b] = await served.q('select public._gallery_unseen_powers($1::jsonb, $2::jsonb) as r', [JSON.stringify(copy), JSON.stringify(rec)]);
        expect(b.r, JSON.stringify([copy, rec]).slice(0, 300)).toEqual(unseenPowers(copy, rec));
        n += 1;
      }
    }
    expect(n).toBeGreaterThan(100);
  }, 1_200_000);
});
