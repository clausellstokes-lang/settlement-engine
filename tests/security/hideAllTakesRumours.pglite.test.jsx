/** @vitest-environment jsdom */
/**
 * tests/security/hideAllTakesRumours.pglite.test.jsx: "HIDE ALL SECRETS" HIDES THE RUMOURS TOO (the owner's words of 2026-12-21,
 * "Rumors should be hidden all at once with hide all secrets"; LIFT 1, unit R).
 *
 * THE GUARANTEE. On takes back every shown rumour in the same one update of the row as the switch; then the town is saved
 * (its stamp composed again) and the shared page pressed where the town is shared, so after the press no road serves a
 * rumour. While any rumour is shown, the switch draws Off on the listed way, so On can be pressed. Off shows no rumour.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, fireEvent, screen, waitFor } from '@testing-library/react';
import { chainDb } from './migrationChainPglite.js';
import { servedRoads, atRestOfRoad } from './servedRecordPglite.js';

/** @type {any[]} */ const sent = [];
const held = vi.hoisted(() => ({ overrides: /** @type {any} */ (null) }));
vi.mock('../../src/lib/supabase.js', () => {
  const builder = (/** @type {string} */ table) => {
    /** @type {any} */ const b = { table };
    for (const m of ['select', 'eq', 'neq', 'in', 'order', 'range', 'limit', 'single', 'insert', 'delete', 'upsert']) b[m] = () => b;
    b.maybeSingle = () => Promise.resolve({ data: null, error: null });
    b.update = (/** @type {any} */ patch) => {
      sent.push({ write: table, keys: Object.keys(patch).sort(), patch });
      if (patch.gallery_member_overrides) held.overrides = patch.gallery_member_overrides;
      return b;
    };
    b.then = (/** @type {any} */ resolve) => resolve({ data: [{ id: 'zq-row', gallery_member_overrides: held.overrides }], error: null, count: 0 });
    return b;
  };
  return {
    isConfigured: true,
    supabase: {
      from: (/** @type {string} */ t) => builder(t),
      rpc: (/** @type {string} */ name) => {
        if (name === 'shared_page_status') return Promise.resolve({ data: null, error: null });
        sent.push({ rpc: name }); return Promise.resolve({ data: '2026-12-21T00:00:00Z', error: null });
      },
      auth: {
        getUser: () => Promise.resolve({ data: { user: { id: 'zq-maker' } } }),
        getSession: () => Promise.resolve({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
      },
    },
  };
});

const { default: MakerSharing } = await import('../../src/components/gallery/MakerSharing.jsx');
const { overridesAfterSwitch, switchDrawn } = await import('../../src/components/editKit/editKitState.js');
const { writeShareVeil, readShareVeil } = await import('../../src/domain/display/galleryVeil.js');
const { publicProseOf } = await import('../../src/domain/display/publicProse.js');
const { composePublicProse } = await import('../../src/components/new/publicProseCompose.js');
const { townRumorWordsOf, rumorLiftable } = await import('../../src/domain/rumors/rumorWords.js');
const { SHARING } = await import('../../src/copy/sharing.js');

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget : never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const ME = { user: { id: 'zq-maker' } };
/** @type {any} */ let town;
/** @type {Array<{ id: string, telling: string }>} */ let rows = [];
/** @type {Awaited<ReturnType<typeof servedRoads>>} */ let served;
beforeAll(async () => {
  served = await servedRoads((await chainDb()).db);
  const pipe = await import('../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  town = JSON.parse(JSON.stringify(pipe.generateSettlementPipeline(dens.birthConfig({ settType: 'town', culture: 'germanic' }), null, { seed: 'rr-germanic-town-5', customContent: {} })));
  rows = townRumorWordsOf(town).filter((w) => rumorLiftable(town, w.id)).map((w) => ({ id: w.id, telling: w.telling }));
}, PGLITE_BOOT_TIMEOUT_MS * 2);
beforeEach(() => { sent.length = 0; held.overrides = null; });
afterEach(cleanup);

const SECRET = 'field:npc:zq-a:secret';
const rumourRows = (/** @type {unknown} */ ov) => readShareVeil(ov).deltas.filter((d) => d.address.startsWith('card:rumor:'));
const liftAll = () => writeShareVeil({}, [{ address: SECRET, hidden: true }, ...rows.map((r) => ({ address: `card:rumor:${r.id}`, hidden: false }))]);

describe('the kit\'s functions', () => {
  it('On takes out every shown rumour and keeps every hide; Off keeps every rumour as it is', () => {
    const ov = liftAll();
    const on = overridesAfterSwitch(ov, true);
    expect(rumourRows(on)).toEqual([]);
    expect(readShareVeil(on).deltas).toContainEqual({ address: SECRET, hidden: true });
    expect(rumourRows(overridesAfterSwitch(ov, false))).toEqual(rumourRows(ov));
  });
  it('the switch draws Off on the listed way while any rumour is shown, On where none is; a private link reads On', () => {
    const save = { gallery_share_dm: false };
    expect(switchDrawn({ save, overrides: liftAll(), record: town, way: 'public' })).toBe(false);
    expect(switchDrawn({ save, overrides: writeShareVeil({}, [{ address: SECRET, hidden: true }]), record: town, way: 'public' })).toBe(true);
    expect(switchDrawn({ save, overrides: liftAll(), record: town, way: 'private' })).toBe(true);
  });
});

describe('the Sharing page\'s one update, then the save and the press', () => {
  it('On with rumours shown: the save first with no rumour stamped, then one update of the switch and the overrides with no rumour shown, then the press', async () => {
    const ov = liftAll();
    held.overrides = ov;
    const save = { id: 'zq-row', gallery_member_overrides: ov, gallery_share_dm: false, gallery_share_narrated: false, gallery_title: 'Zq',
      gallery_summary: '', gallery_description: '', gallery_image_url: null, is_public: true, public_slug: 'zq-slug', visibility: 'public', unlisted_slug: null };
    render(<MakerSharing saveId="zq-row" save={save} settlement={town} auth={ME} />);
    const off = await screen.findByRole('button', { name: SHARING.no });
    expect(off.getAttribute('aria-pressed'), 'drawn Off while a rumour is shown').toBe('true');
    fireEvent.click(screen.getByRole('button', { name: SHARING.yes }));
    await waitFor(() => expect(sent.some((x) => x.rpc === 'update_shared_page')).toBe(true), { timeout: 60_000 });
    const writes = sent.filter((x) => x.write === 'settlements' || x.rpc === 'update_shared_page');
    // RE-AIMED, the chair's ruling (R follows L1c's order: the save first, with the next overrides; then the switch's row; then
    // the press): lines 102 to 105 together. Was ['switch', 'save', 'update_shared_page'], the switch read at writes[0] and the
    // save at writes[1]; now the order below, the switch at writes[1] and the save at writes[0]. Each check's value unchanged.
    expect(writes.map((x) => x.rpc || (x.keys.includes('data') ? 'save' : 'switch'))).toEqual(['save', 'switch', 'update_shared_page']);
    expect(writes[1].keys.filter((/** @type {string} */ k) => k !== 'gallery_updated_at')).toEqual(['gallery_member_overrides', 'gallery_share_dm']);
    expect(rumourRows(writes[1].patch.gallery_member_overrides)).toEqual([]);
    expect(publicProseOf(writes[0].patch.data, 'town:rumors')).toBe(null);
  }, 120_000);
});

describe('after the press, no road serves a rumour', () => {
  it('the stamp composed from the overrides after On, served on every road, carries no rumour', async () => {
    const after = overridesAfterSwitch(liftAll(), true);
    const record = { ...town, publicProse: composePublicProse(town, { memberOverrides: after }) };
    const first = await served.roads(record, []);
    const slug = first.gallery.public_slug;
    await served.q('update public.settlements set gallery_member_overrides = $2::jsonb where public_slug = $1', [slug, JSON.stringify(after)]);
    await served.press(slug);
    const gallery = await served.anon(async () => (await served.q('select * from public.get_gallery_dossier($1)', [slug]))[0]);
    const link = await served.onLink(`${slug}-link`, () => served.anon(async () => (await served.q('select public.get_unlisted_dossier($1) as d', [`${slug}-link`]))[0].d));
    for (const [road, row] of /** @type {const} */ ([['gallery', gallery], ['link', link]])) {
      const text = JSON.stringify(row);
      for (const r of rows) expect(text.includes(r.telling), `${road}: ${r.id}`).toBe(false);
      expect(publicProseOf(atRestOfRoad(road, row).settlement, 'town:rumors'), `${road}: no site`).toBe(null);
    }
  }, 300_000);
});
