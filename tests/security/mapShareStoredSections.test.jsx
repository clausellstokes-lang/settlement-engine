/** @vitest-environment jsdom */
/**
 * tests/security/mapShareStoredSections.test.jsx — EVERY SNAPSHOT THE MAP SHARE EDITOR CAN MAKE IS STORED (SHARE 2,
 * unit B; the chair's ruling: for this release the client offers and sends only the sections the server stores).
 *
 * The guarantee: for every combination of the living-world sections the editor offers (the empty one included), on
 * SHARE's three seed campaigns and SHARE 2's two (`mapShareSeeds.js`), the share the editor makes is ACCEPTED, at
 * publish (`MapShareEditor` → `lib/gallery.js :: shareMap` → `publish_map`) and at save ("Save gallery details" →
 * `updateMapGalleryMetadata`, the direct update of `saved_maps` and its guard), and the row then holds exactly the
 * sections chosen. A persisted section list naming a section the editor no longer offers is read without it and
 * written back without it. THE TWIN PIN: every key the editor offers (`WorldSectionToggles.jsx :: WORLD_SECTIONS`) and
 * every key the client's allowlist admits (`lib/gallery.js :: WORLD_SECTION_KEYS`) is stored by the chain's own check,
 * a snapshot holding that section alone.
 *
 * Executed, not mirrored: the world map's share overlay is mounted over the store, its toggles set, its buttons
 * pressed; the client library runs as shipped over a Supabase client whose two calls (`rpc`, `from().update().eq()`,
 * and the editor's seed read `from().select().eq().maybeSingle()`) execute on the tree's own migration chain under
 * PGlite AS THE AUTHENTICATED OWNER (`set role authenticated`, `auth.uid()` the owner, a premium profile), replayed under
 * the hosted platform's default privileges (`hostedDefaultHarness.js :: bootHostedChain`): the save's guard is a
 * SECURITY INVOKER trigger whose check `authenticated` may call only by those defaults (migration 212 leaves it open
 * by name), so a chain without them refuses every save for a reason the live platform does not have. Every loop
 * collects its cases and asserts once.
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget — never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

const S = vi.hoisted(() => {
  const S = { state: /** @type {Record<string, any>} */ ({}), db: /** @type {any} */ (null), owner: '00000000-0000-0000-0000-0000005a4e02',
    rpcTypes: /** @type {Record<string, Record<string, string>>} */ ({}), colTypes: /** @type {Record<string, string>} */ ({}),
    calls: /** @type {Array<{ op: string, error: string | null }>} */ ([]) };
  /** A value's SQL: jsonb and arrays travel as JSON text; an array column is rebuilt from it. */
  const expr = (type, i) => (type === 'jsonb' ? `$${i}::jsonb`
    : (type === 'ARRAY' || /\[\]$/.test(type || '')) ? `(case when $${i}::jsonb is null then null else array(select jsonb_array_elements_text($${i}::jsonb)) end)`
      : type ? `$${i}::${type}` : `$${i}`);
  const val = (type, v) => (type === 'jsonb' || type === 'ARRAY' || /\[\]$/.test(type || '') ? (v == null ? null : JSON.stringify(v)) : (v === undefined ? null : v));
  /** Run as the authenticated owner; a raise comes back as the client's `{ error }`. */
  const asOwner = async (op, fn) => {
    await S.db.exec(`set test.uid = '${S.owner}'`);
    await S.db.exec("set test.role = 'authenticated'");
    await S.db.exec('set role authenticated');
    try { const data = await fn(); S.calls.push({ op, error: null }); return { data, error: null }; } catch (e) { S.calls.push({ op, error: e.message }); return { data: null, error: { message: e.message } }; } finally { await S.db.exec('reset role'); }
  };
  S.client = {
    rpc: (name, args) => asOwner(`rpc ${name}`, async () => {
      const types = S.rpcTypes[name] || {};
      const keys = Object.keys(args || {});
      const sql = `select public.${name}(${keys.map((k, i) => `${k} => ${expr(types[k], i + 1)}`).join(', ')}) as out`;
      return (await S.db.query(sql, keys.map((k) => val(types[k], args[k])))).rows[0]?.out ?? null;
    }),
    from: (table) => ({
      update: (patch) => ({ eq: (col, id) => asOwner(`update ${table}`, async () => {
        const keys = Object.keys(patch);
        const sets = keys.map((k, i) => `"${k}" = ${expr(S.colTypes[k], i + 1)}`).join(', ');
        await S.db.query(`update public.${table} set ${sets} where "${col}" = $${keys.length + 1}`, [...keys.map((k) => val(S.colTypes[k], patch[k])), id]);
        return null;
      }) }),
      select: (cols) => ({ eq: (col, id) => ({ maybeSingle: () => asOwner(`select ${table}`, async () => (await S.db.query(`select ${cols} from public.${table} where "${col}" = $1`, [id])).rows[0] || null) }) }),
    }),
  };
  return S;
});
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(S.state); }
  useStore.getState = () => S.state;
  useStore.subscribe = () => () => {};
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', async (orig) => ({ ...(await orig()), isConfigured: true, supabase: S.client }));
vi.mock('../../src/lib/mapThumb.js', () => ({ captureMapThumb: async () => null, captureCampaignThumb: async () => null }));

import { loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { WORLD_SECTION_KEYS } from '../../src/lib/gallery.js';
import { WORLD_SECTIONS } from '../../src/components/gallery/WorldSectionToggles.jsx';
import { mapShareWorldSnapshot } from '../../src/components/gallery/mapShareSnapshot.js';
import { bootHostedChain } from './hostedDefaultHarness.js';
import { CAMPAIGNS, MORE_CAMPAIGNS, campaignOf } from './mapShareSeeds.js';
import MapShareEditorOverlay from '../../src/components/map/MapShareEditorOverlay.jsx';

afterEach(() => { cleanup(); });

const OFFERED = WORLD_SECTIONS.map(([key]) => key);
/** Every subset of the offered sections, in the offered order (the empty one first). */
const COMBOS = Array.from({ length: 2 ** OFFERED.length }, (_, mask) => OFFERED.filter((_, k) => mask & (1 << k)));
const q = async (sql, args = []) => (await S.db.query(sql, args)).rows;
const rowOf = async (id) => (await q('select is_public, gallery_share_world, gallery_world_sections, gallery_world_snapshot from public.saved_maps where id = $1', [id]))[0];
const sectionKeysOf = (snapshot) => (snapshot && typeof snapshot === 'object' ? Object.keys(snapshot).filter((k) => OFFERED.includes(k) || WORLD_SECTION_KEYS.includes(k) || k === 'chronicle').sort() : []);

/** @type {Array<{ label: string, campaign: any, saves: any[] }>} */
const RUNS = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const spec of [...CAMPAIGNS, ...MORE_CAMPAIGNS]) { // seed-loop: collected
    const run = campaignOf(spec);
    RUNS.push({ label: run.campaign.name, ...run });
  }
}, 900000);

beforeAll(async () => {
  S.db = (await bootHostedChain()).db;
  await q('insert into auth.users(id) values ($1) on conflict do nothing', [S.owner]);
  await q('insert into public.profiles(id) values ($1) on conflict do nothing', [S.owner]);
  await q("update public.profiles set tier = 'premium' where id = $1", [S.owner]);
  for (const row of await q(`select p.proname, pg_get_function_identity_arguments(p.oid) a from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'publish_map'`)) {
    S.rpcTypes[row.proname] = Object.fromEntries(row.a.split(',').map((x) => x.trim().split(/\s+/)).map(([k, ...t]) => [k, t.join(' ')]));
  }
  for (const c of await q("select column_name, data_type from information_schema.columns where table_schema = 'public' and table_name = 'saved_maps'")) S.colTypes[c.column_name] = c.data_type;
}, PGLITE_BOOT_TIMEOUT_MS);

beforeAll(async () => {
  for (const { campaign, saves } of RUNS) { // seed-loop: collected
    for (const s of saves) await q('insert into public.settlements(id, user_id, name, tier, data) values ($1, $2, $3, $4, $5::jsonb) on conflict do nothing', [s.id, S.owner, s.name, s.tier, JSON.stringify({ name: s.name })]);
    await q(`insert into public.saved_maps(id, user_id, name, share_kind, map_data) values ($1, $2, $3, 'map_with_campaign', $4::jsonb) on conflict do nothing`,
      [campaign.id, S.owner, campaign.name, JSON.stringify({ campaign: { settlementIds: saves.map((s) => s.id) } })]);
  }
}, 900000);

/** Put the row back to private and unshared (as the server), so each publish is a first publish. */
async function unshare(id) {
  await q("update public.saved_maps set is_public = false, public_slug = null, published_at = null, gallery_share_world = false, gallery_world_snapshot = null, gallery_world_sections = '[]'::jsonb where id = $1", [id]);
}

/**
 * Mount the world map's share overlay over the store for `run`, set the section toggles to `sections` (left as the
 * editor seeds them when null), press `button`, and return what came back: the client call's error (null when
 * accepted) and the error text the editor shows the owner.
 */
async function press(run, { isPublic, sections, button }) {
  const campaign = { ...run.campaign, shareKind: 'map_with_campaign', isPublic, publicSlug: isPublic ? `slug-${run.campaign.id.slice(-6)}` : null };
  S.state = { activeCampaignId: campaign.id, campaigns: [campaign], savedSettlements: run.saves, auth: { tier: 'premium', role: 'user', user: { id: S.owner } }, updateSavedCampaign: () => {} };
  const view = render(<MapShareEditorOverlay open onClose={() => {}} />);
  const before = S.calls.length;
  if (isPublic) {
    await waitFor(() => expect(S.calls.slice(before).some((c) => c.op === 'select saved_maps')).toBe(true));
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Gallery details' })); });
  }
  const shown = OFFERED.filter((key) => view.container.querySelector(`#map-share-world-${key}`));
  const extra = [...view.container.querySelectorAll('input[id^="map-share-world-"]')].map((el) => el.id.replace('map-share-world-', '')).filter((k) => !OFFERED.includes(k));
  if (sections) {
    for (const key of OFFERED) {
      const box = view.container.querySelector(`#map-share-world-${key}`);
      if (box && box.checked !== sections.includes(key)) await act(async () => { fireEvent.click(box); });
    }
  }
  const sent = S.calls.length;
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: button })); });
  await waitFor(() => expect(S.calls.length).toBeGreaterThan(sent), { timeout: 30000 });
  const call = S.calls.slice(sent).find((c) => c.op === 'rpc publish_map' || c.op === 'update saved_maps');
  const shownError = call?.error ? (screen.queryByText(call.error) ? call.error : '(not shown)') : null;
  cleanup();
  return { error: call ? call.error : 'no call', shownError, shown, extra };
}

describe('every snapshot the map share editor can make is stored, at publish and at save', () => {
  test('THE DEFAULT SHARE IS ACCEPTED: the editor\'s sections as it seeds them, published, then saved, on every campaign', async () => {
    const faults = [];
    for (const run of RUNS) {
      await unshare(run.campaign.id);
      const pub = await press(run, { isPublic: false, sections: null, button: 'Share to gallery' });
      if (pub.error) faults.push(`${run.label} publish: "${pub.error}" (the editor shows: ${pub.shownError})`);
      const save = await press(run, { isPublic: true, sections: null, button: 'Save gallery details' });
      if (save.error) faults.push(`${run.label} save: "${save.error}" (the editor shows: ${save.shownError})`);
    }
    expect(faults).toEqual([]);
  }, 900000);

  test('AT PUBLISH: each of the sixteen combinations of the offered sections is accepted and stored as chosen, on every campaign', async () => {
    const faults = [];
    let n = 0;
    for (const run of RUNS) {
      for (const combo of COMBOS) {
        await unshare(run.campaign.id);
        const out = await press(run, { isPublic: false, sections: combo, button: 'Share to gallery' });
        const row = await rowOf(run.campaign.id);
        n += 1;
        if (out.error) { faults.push(`${run.label} [${combo}] publish refused: ${out.error}`); continue; }
        if (!row.is_public || JSON.stringify(row.gallery_world_sections) !== JSON.stringify(combo)) faults.push(`${run.label} [${combo}] stored as public=${row.is_public} sections=${JSON.stringify(row.gallery_world_sections)}`);
        if (combo.length && JSON.stringify(sectionKeysOf(row.gallery_world_snapshot)) !== JSON.stringify([...combo].sort())) faults.push(`${run.label} [${combo}] snapshot holds ${sectionKeysOf(row.gallery_world_snapshot)}`);
      }
    }
    expect(faults).toEqual([]);
    expect(n).toBe(RUNS.length * 16);
  }, 1800000);

  test('AT SAVE: each of the sixteen combinations of the offered sections is accepted and stored as chosen, on every campaign', async () => {
    const faults = [];
    let n = 0;
    for (const run of RUNS) {
      for (const combo of COMBOS) {
        const out = await press(run, { isPublic: true, sections: combo, button: 'Save gallery details' });
        const row = await rowOf(run.campaign.id);
        n += 1;
        if (out.error) { faults.push(`${run.label} [${combo}] save refused: ${out.error}`); continue; }
        if (JSON.stringify(row.gallery_world_sections) !== JSON.stringify(combo) || row.gallery_share_world !== combo.length > 0) faults.push(`${run.label} [${combo}] stored as share_world=${row.gallery_share_world} sections=${JSON.stringify(row.gallery_world_sections)}`);
        if (combo.length && JSON.stringify(sectionKeysOf(row.gallery_world_snapshot)) !== JSON.stringify([...combo].sort())) faults.push(`${run.label} [${combo}] snapshot holds ${sectionKeysOf(row.gallery_world_snapshot)}`);
      }
    }
    expect(faults).toEqual([]);
    expect(n).toBe(RUNS.length * 16);
  }, 1800000);

  test('A PERSISTED SECTION LIST NAMING A SECTION THE EDITOR DOES NOT OFFER is read without it and written back without it', async () => {
    const run = RUNS[0];
    const persisted = ['worldClock', 'chronicle', 'pantheon', 'warNetwork', 'dashboard'];
    await q('update public.saved_maps set gallery_world_sections = $2::jsonb where id = $1', [run.campaign.id, JSON.stringify(persisted)]);
    const out = await press(run, { isPublic: true, sections: null, button: 'Save gallery details' });
    const row = await rowOf(run.campaign.id);
    expect([out.error, out.extra, out.shown]).toEqual([null, [], OFFERED]);
    expect(row.gallery_world_sections).toEqual(persisted.filter((k) => OFFERED.includes(k)));
  }, 900000);

  test('THE TWIN PIN: every key the editor offers and every key the client admits is stored by the chain\'s own check, a snapshot holding that section alone', async () => {
    const { campaign, saves } = RUNS[0];
    const members = saves.map((s) => ({ id: s.id, name: s.name, tier: s.tier, settlement: s.settlement }));
    const refused = [];
    const keys = [...new Set([...OFFERED, ...WORLD_SECTION_KEYS])];
    for (const key of keys) {
      const snapshot = mapShareWorldSnapshot(campaign.worldState, campaign.regionalGraph, members, { [key]: true });
      const [{ ok }] = await q('select public._gallery_world_snapshot_is_safe($1::jsonb) as ok', [JSON.stringify(snapshot)]);
      const { error } = await S.client.from('saved_maps').update({ gallery_world_snapshot: snapshot }).eq('id', campaign.id);
      if (!ok || error || !(key in snapshot)) refused.push(`${key}: check ${ok}, guard ${error ? error.message : 'stored'}, in the snapshot ${key in snapshot}`);
    }
    expect(keys.length).toBeGreaterThan(0);
    expect([...WORLD_SECTION_KEYS].sort()).toEqual([...OFFERED].sort());
    expect(refused).toEqual([]);
  }, 900000);
});
