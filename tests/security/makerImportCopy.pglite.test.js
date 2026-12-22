/**
 * tests/security/makerImportCopy.pglite.test.js: WHAT AN IMPORTED COPY HOLDS (MEND 2 (I); the chair's order of 2026-12-21).
 *
 * The Sharing page lets a maker allow the import of a listed settlement again. Guaranteed here, on the whole chain:
 *   1  no copy is given while the maker does not allow it, nor to a reader without the plan, nor of a private link;
 *   2  the copy holds what the shared page shows and nothing more: every value it holds stands at the same place in what the
 *      listed read serves, with the secrets switch either way and with things the maker hid;
 *   3  what was saved after the last press is not in the copy, as it is not on the page;
 *   4  what the importer's Library stores of it holds nothing beyond that but its own marks of an import.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { chainDb } from './migrationChainPglite.js';
import { writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { galleryMemberKey } from '../../src/domain/display/publicSafe.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

const BOOT_MS = 180_000; // a deadlock guard, not a budget
const OWNER = '00000000-0000-0000-0000-000000002290';
const READER = '00000000-0000-0000-0000-000000002291';
const FREE = '00000000-0000-0000-0000-000000002292';
const S = '00000000-0000-0000-0000-00000000229a';
const SECRET = 'DM ONLY ALPHA';
const NOTE = 'NOTE ONLY BRAVO';
const LATER = 'SAVED LATER CHARLIE';

const forged = JSON.parse(JSON.stringify(generateSettlementPipeline({ settType: 'town' }, null, { seed: 'maker-import-copy', customContent: {} })));
const TOWN = { ...forged, dmNotes: NOTE, notes: NOTE, npcs: forged.npcs.map((/** @type {any} */ n, /** @type {number} */ i) => (i === 0 ? { ...n, secret: SECRET } : n)) };
const HIDDEN = TOWN.npcs[1];
const HIDES = writeShareVeil({}, [{ address: `card:npc:${galleryMemberKey(HIDDEN)}`, hidden: true }]);

/** Every place at which `copy` holds something `page` does not hold there. @param {any} copy @param {any} page */
function beyond(copy, page, at = '', /** @type {string[]} */ out = []) {
  if (copy && typeof copy === 'object') {
    if (!page || typeof page !== 'object' || Array.isArray(copy) !== Array.isArray(page)) { if (Object.keys(copy).length) out.push(at); return out; }
    for (const k of Object.keys(copy)) beyond(copy[k], page[k], `${at}.${k}`, out);
    return out;
  }
  if (copy !== null && copy !== undefined && copy !== page) out.push(at);
  return out;
}

describe('an imported copy holds what the shared page shows and nothing more', () => {
  /** @type {any} */ let w;
  beforeAll(async () => {
    const { db } = await chainDb({ through: 225 });
    const q = async (/** @type {string} */ sql, /** @type {any[]} */ args = []) => (await db.query(sql, args)).rows;
    await q('grant select, insert, update, delete on public.settlements to anon, authenticated');
    for (const id of [OWNER, READER, FREE]) {
      await q('insert into auth.users(id) values ($1) on conflict do nothing', [id]);
      await q('insert into public.profiles(id) values ($1) on conflict do nothing', [id]);
    }
    await q("update public.profiles set tier = 'premium' where id = any($1)", [[OWNER, READER]]);
    await q(`insert into public.settlements(id, user_id, name, tier, data, gallery_member_overrides, campaign_state)
      values ($1, $2, $3, 'town', $4::jsonb, $5::jsonb, '{"phase":"canon"}'::jsonb)`, [S, OWNER, TOWN.name, JSON.stringify(TOWN), JSON.stringify(HIDES)]);
    const as = async (/** @type {string} */ role, /** @type {string} */ uid, /** @type {string} */ sql, /** @type {any[]} */ args) => {
      await db.exec(`set test.uid = '${uid}'`);
      await db.exec(`set role ${role}`);
      try { return await q(sql, args); } finally { await db.exec('reset role'); await db.exec("set test.uid = ''"); }
    };
    const owner = (/** @type {string} */ sql, /** @type {any[]} */ args) => as('authenticated', OWNER, sql, args);
    w = { q, owner,
      allow: (/** @type {boolean} */ on) => owner('update public.settlements set gallery_importable = $2 where id = $1', [S, on]),
      press: () => owner('select public.update_shared_page($1)', [S]),
      page: async (/** @type {string} */ slug) => (await as('anon', '', 'select to_jsonb(d) as d from public.get_gallery_dossier($1) d', [slug]))[0]?.d ?? null,
      copy: async (/** @type {string} */ slug, uid = READER) => (await as('authenticated', uid, 'select to_jsonb(d) as d from public.import_gallery_dossier($1) d', [slug]))[0]?.d ?? null };
    w.slug = (await owner('select public.publish_settlement($1) as s', [S]))[0].s;
    await w.press();
  }, BOOT_MS);

  it('1. none while the maker does not allow it, none without the plan; one once it is allowed', async () => {
    expect((await w.page(w.slug)).data.name, 'positive control: the page is served').toBe(TOWN.name);
    expect(await w.copy(w.slug), 'Off, as it starts').toBeNull();
    await w.allow(true);
    expect((await w.copy(w.slug)).data.name).toBe(TOWN.name);
    expect(await w.copy(w.slug, FREE), 'no plan').toBeNull();
    await w.allow(false);
    expect(await w.copy(w.slug), 'Off again').toBeNull();
  });

  it('2. nothing beyond the page, with the secrets switch on Yes and on No, and with a person the maker hid', async () => {
    await w.allow(true);
    for (const open of [false, true]) {
      await w.owner('update public.settlements set gallery_share_dm = $2 where id = $1', [S, open]);
      await w.press();
      const [page, copy] = [await w.page(w.slug), await w.copy(w.slug)];
      expect(copy.data.npcs.length, 'positive control: the copy is a whole settlement').toBeGreaterThan(1);
      expect(beyond(copy.data, page.data), `secrets ${open ? 'shown' : 'hidden'}`).toEqual([]);
      expect(beyond(TOWN, page.data).length, 'positive control: the stored record does hold more than the page').toBeGreaterThan(0);
      const words = JSON.stringify(copy);
      expect(words.includes(NOTE), 'the maker\'s notes').toBe(false);
      expect(words.includes(SECRET), 'the secret, as the page').toBe(JSON.stringify(page.data).includes(SECRET));
      if (!open) expect(words.includes(SECRET)).toBe(false);
    }
    await w.owner('update public.settlements set gallery_share_dm = false where id = $1', [S]);
    await w.press();
  });

  it('3. what was saved after the last press is in neither, until the next press', async () => {
    await w.owner(`update public.settlements set data = jsonb_set(data, '{npcs,2,role}', to_jsonb($2::text)) where id = $1`, [S, LATER]);
    expect(JSON.stringify(await w.copy(w.slug)).includes(LATER)).toBe(false);
    await w.press();
    const [page, copy] = [await w.page(w.slug), await w.copy(w.slug)];
    expect(JSON.stringify(copy).includes(LATER), 'positive control: the press sends it').toBe(true);
    expect(beyond(copy.data, page.data)).toEqual([]);
  });

  it('4. the Library stores nothing beyond the page but the marks of an import', async () => {
    const [page, copy] = [await w.page(w.slug), await w.copy(w.slug)];
    vi.resetModules();
    /** @type {any[]} */ const stored = [];
    vi.doMock('../../src/lib/supabase.js', () => ({ isConfigured: true, supabase: { rpc: async () => ({ data: [copy], error: null }) } }));
    vi.doMock('../../src/lib/saves.js', () => ({ saves: { save: async (/** @type {any} */ e) => { stored.push(JSON.parse(JSON.stringify(e))); return 'new-1'; } } }));
    vi.doMock('../../src/lib/analytics.js', () => ({ track: () => {}, EVENTS: {} }));
    const { importGallerySettlementImpl } = await import('../../src/store/galleryImportSettlement.js');
    const state = { auth: { user: { id: READER }, tier: 'premium' }, savedSettlements: /** @type {any[]} */ ([]) };
    await importGallerySettlementImpl(() => state, (/** @type {any} */ fn) => fn(state), w.slug);
    expect(stored).toHaveLength(1);
    const { settlement } = stored[0];
    expect(settlement.npcs.length, 'positive control').toBeGreaterThan(1);
    // the same canonical form over what the page serves is the one measure both are held to
    const { openSettlement } = await import('../../src/domain/openSettlement.js'); // the function the import itself opens a page with
    const shown = JSON.parse(JSON.stringify(openSettlement(page.data)));
    const own = beyond(settlement, shown).filter((p) => !p.startsWith('.importedFrom') && !p.startsWith('.id'));
    expect(own).toEqual([]);
    for (const secret of [SECRET, NOTE]) expect(JSON.stringify(stored).includes(secret), secret).toBe(false);
    vi.doUnmock('../../src/lib/supabase.js'); vi.doUnmock('../../src/lib/saves.js'); vi.doUnmock('../../src/lib/analytics.js');
  });

  it('5. shared as a private link instead, no copy is given, though the maker allowed it before', async () => {
    await w.owner('select public.share_settlement_unlisted($1)', [S]);
    const link = (await w.q('select unlisted_slug, gallery_importable from public.settlements where id = $1', [S]))[0];
    expect(link.gallery_importable, 'positive control: the permission still stands on the row').toBe(true);
    for (const slug of [w.slug, link.unlisted_slug]) expect(await w.copy(slug), slug === w.slug ? 'the old address' : 'the link').toBeNull();
  });
});
