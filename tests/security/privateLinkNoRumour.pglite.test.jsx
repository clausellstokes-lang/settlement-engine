/** @vitest-environment jsdom */
/**
 * tests/security/privateLinkNoRumour.pglite.test.jsx: A PRIVATE LINK SHOWS NO RUMOUR (the Sharing page's own promise, "A private
 * link shows no secrets, even one whose eye is open."; LIFT 2, unit R5, the chair's ruling: the client cure, no migration).
 *
 * THE GUARANTEE. While a row is shared as a private link the save stamps no rumour; the press to the private way saves first
 * with no rumour stamped, then moves the row, then presses; a refused save refuses the press, and the page says its shared
 * page is out of date in its existing words. The server serves what the maker's own save stamped, so the private link's served
 * copy holds no rumour. The client's writes are laid on a migration-chain database and the link read there, as anon.
 */
import React, { act } from 'react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, fireEvent, screen, waitFor } from '@testing-library/react';
import { chainDb } from './migrationChainPglite.js';
import { servedRoads, atRestOfRoad } from './servedRecordPglite.js';

/** @type {any[]} */ const sent = [];
const held = vi.hoisted(() => ({ overrides: /** @type {any} */ (null), row: /** @type {any} */ ({}), failSave: false }));
vi.mock('../../src/lib/supabase.js', () => {
  const builder = (/** @type {string} */ table) => {
    /** @type {any} */ const b = { table };
    for (const m of ['select', 'eq', 'neq', 'in', 'order', 'range', 'limit', 'single', 'insert', 'delete', 'upsert']) b[m] = () => b;
    b.maybeSingle = () => Promise.resolve({ data: null, error: null });
    b.update = (/** @type {any} */ patch) => { sent.push({ write: table, keys: Object.keys(patch).sort(), patch }); b.patch = patch; return b; };
    b.then = (/** @type {any} */ resolve) => {
      if (held.failSave && b.patch?.data) { sent.push({ refused: 'save' }); return resolve({ data: null, error: { message: 'refused' } }); }
      if (b.patch?.gallery_member_overrides) held.overrides = b.patch.gallery_member_overrides;
      return resolve({ data: [{ id: 'zq-row', gallery_member_overrides: held.overrides, ...held.row }], error: null, count: 0 });
    };
    return b;
  };
  return {
    isConfigured: true,
    supabase: {
      from: (/** @type {string} */ t) => builder(t),
      rpc: (/** @type {string} */ name) => {
        if (name === 'shared_page_status') return Promise.resolve({ data: null, error: null });
        sent.push({ rpc: name });
        return Promise.resolve({ data: name === 'share_settlement_unlisted' ? 'zq-link' : '2026-12-21T00:00:00Z', error: null });
      },
      auth: {
        getUser: () => Promise.resolve({ data: { user: { id: 'zq-maker' } } }),
        getSession: () => Promise.resolve({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
      },
    },
  };
});

const { default: MakerSharing } = await import('../../src/components/gallery/MakerSharing.jsx');
const { InRail, pressOf } = await import('./editTabsInRail.jsx');
const { saves } = await import('../../src/lib/saves.js');
const { writeShareVeil } = await import('../../src/domain/display/galleryVeil.js');
const { publicProseOf } = await import('../../src/domain/display/publicProse.js');
const { composePublicProse } = await import('../../src/components/new/publicProseCompose.js');
const { townRumorWordsOf, rumorLiftable } = await import('../../src/domain/rumors/rumorWords.js');
const { SHARING } = await import('../../src/copy/sharing.js');

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget : never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const ME = { user: { id: 'zq-maker' }, tier: 'premium' };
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
beforeEach(() => { sent.length = 0; held.overrides = null; held.row = {}; held.failSave = false; });
afterEach(cleanup);

const lifted = () => writeShareVeil({}, rows.map((r) => ({ address: `card:rumor:${r.id}`, hidden: false })));
const PUBLIC = { is_public: true, public_slug: 'zq-slug', visibility: 'public', unlisted_slug: null };
/** @param {any} overrides @param {any} way */
const saveRow = (overrides, way) => ({ id: 'zq-row', gallery_member_overrides: overrides, gallery_share_dm: false, gallery_share_narrated: false,
  gallery_title: 'Zq', gallery_summary: '', gallery_description: '', gallery_image_url: null, ...way });
const order = () => sent.filter((x) => (x.write === 'settlements' && x.keys.includes('data')) || ['share_settlement_unlisted', 'update_shared_page'].includes(x.rpc))
  .map((x) => x.rpc || 'save');
const press = async (/** @type {string} */ name) => { await act(async () => { fireEvent.click(pressOf(name)); }); };

describe('the press to the private way', () => {
  it('saves first with no rumour stamped, then moves the row, then presses; the private link\'s served copy holds no rumour', async () => {
    expect(rows.length).toBeGreaterThan(1);
    const ov = lifted();
    held.overrides = ov; held.row = PUBLIC;
    // the row as the public share left it: its stamp lifts every liftable rumour, shared in the Gallery and pressed
    const before = { ...town, publicProse: composePublicProse(town, { memberOverrides: ov }) };
    expect(JSON.stringify(publicProseOf(before, 'town:rumors'))).toContain(rows[0].telling);
    const { gallery } = await served.roads(before, []);
    const slug = gallery.public_slug;
    await act(async () => { render(<InRail><MakerSharing saveId="zq-row" save={saveRow(ov, PUBLIC)} settlement={town} auth={ME} /></InRail>); });
    await press(SHARING.private);
    await press(SHARING.update);
    await waitFor(() => expect(sent.some((x) => x.rpc === 'update_shared_page')).toBe(true), { timeout: 60_000 });
    expect(order()).toEqual(['save', 'share_settlement_unlisted', 'update_shared_page']);
    // the client's writes laid on the database, in their order; then the move to the link and the press, read as anon
    for (const w of sent.filter((x) => x.write === 'settlements' && x.keys.includes('data'))) {
      await served.q('update public.settlements set data = $2::jsonb where public_slug = $1', [slug, JSON.stringify(w.patch.data)]);
    }
    const link = await served.onLink(`${slug}-link`, async () => {
      await served.press(slug);
      return served.anon(async () => (await served.q('select public.get_unlisted_dossier($1) as d', [`${slug}-link`]))[0].d);
    });
    expect(link, 'the link serves a page').toBeTruthy();
    const text = JSON.stringify(link);
    for (const r of rows) expect(text.includes(r.telling), r.id).toBe(false);
    expect(publicProseOf(atRestOfRoad('link', link).settlement, 'town:rumors'), 'no site').toBe(null);
  }, 300_000);

  it('a refused save refuses the press: the row is not moved, nothing pressed, the page says its shared page is out of date', async () => {
    held.overrides = lifted(); held.row = PUBLIC; held.failSave = true;
    await act(async () => { render(<InRail><MakerSharing saveId="zq-row" save={saveRow(held.overrides, PUBLIC)} settlement={town} auth={ME} /></InRail>); });
    await press(SHARING.private);
    await press(SHARING.update);
    await waitFor(() => expect(sent.some((x) => x.refused === 'save')).toBe(true), { timeout: 60_000 });
    expect(await screen.findByText(SHARING.changes)).toBeTruthy();
    expect(sent.some((x) => x.rpc === 'share_settlement_unlisted' || x.rpc === 'update_shared_page')).toBe(false);
  }, 120_000);
});

describe('while the row is shared as a private link', () => {
  it('the save stamps no rumour, though the row\'s overrides lift them', async () => {
    held.overrides = lifted(); held.row = { is_public: false, public_slug: null, visibility: 'unlisted', unlisted_slug: 'zq-link' };
    await saves.update('zq-row', { settlement: town });
    const w = sent.find((x) => x.write === 'settlements' && x.keys.includes('data'));
    expect(w, 'the save was written').toBeTruthy();
    expect(JSON.stringify(w.patch.data.publicProse || null).includes(rows[0].telling)).toBe(false);
    expect(publicProseOf(w.patch.data, 'town:rumors')).toBe(null);
  }, 120_000);
  it('the control: shared in the Gallery, the same save stamps the lifted rumours', async () => {
    held.overrides = lifted(); held.row = PUBLIC;
    await saves.update('zq-row', { settlement: town });
    const w = sent.find((x) => x.write === 'settlements' && x.keys.includes('data'));
    expect(JSON.stringify(publicProseOf(w.patch.data, 'town:rumors'))).toContain(rows[0].telling);
  }, 120_000);
});
