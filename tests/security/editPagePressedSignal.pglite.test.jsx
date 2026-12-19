/**
 * tests/security/editPagePressedSignal.pglite.test.jsx: G1 (EDIT PAGE 5). THE READERS' PAGES FOLLOW THE SERVER'S SIGNAL.
 * The guarantee, by label: the readers' pages follow the server's rule on a copy pressed under the new rules, and draw an
 * older copy as before. Each read here is the page's own (`src/lib/gallery.js`), its client answering from the whole chain.
 */
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { chainDb } from './migrationChainPglite.js';
import { writeShareVeil, readShareVeil, projectShareVeil } from '../../src/domain/display/galleryVeil.js';
import { galleryMemberKey, toPublicSafe } from '../../src/domain/display/publicSafe.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

const H = vi.hoisted(() => ({ rpc: null }));
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: { from: () => { throw new Error('rpc only'); }, rpc: (fn, args) => H.rpc(fn, args) },
}));
import { fetchPublicDossier, fetchPartyLinkDossier } from '../../src/lib/gallery.js';
import { fetchSharedPagePreview } from '../../src/lib/sharedPage.js';

const OWNER = '00000000-0000-0000-0000-000000005e01';
const T = '00000000-0000-0000-0000-000000005e0a';
const ANA = { id: 'g1a', name: 'Ana Rook', role: 'Reeve', secret: 'SECRET ANA', goal: 'GOAL ANA', plotHooks: ['HOOK ANA'], allegiance: 'ALLEGIANCE ANA' };
const BO = { id: 'g1b', name: 'Bo Rook', role: 'Smith', secret: 'SECRET BO', goal: 'GOAL BO', plotHooks: ['HOOK BO'], allegiance: 'ALLEGIANCE BO' };
const KA = galleryMemberKey(ANA);
const SEC_ANA = `field:npc:${KA}:secret`;
const WORDS = ['SECRET ANA', 'GOAL ANA', 'HOOK ANA', 'ALLEGIANCE ANA', 'SECRET BO', 'GOAL BO', 'HOOK BO', 'ALLEGIANCE BO'];
const said = (v, words = WORDS) => words.filter((w) => JSON.stringify(v ?? null).includes(w));

// the states the server's builder's own case walks (B2), each [label, the hides, the switch at No]
const STATES = [
  ['Yes, no eye written', writeShareVeil({}, []), false],
  ["Yes, Ana's secret's eye shown", writeShareVeil({}, [{ address: SEC_ANA, hidden: false }]), false],
  ["Yes, Ana's secret's eye hidden", writeShareVeil({}, [{ address: SEC_ANA, hidden: true }]), false],
  ["Yes, Ana's eye shown and her card closed", writeShareVeil({ [KA]: { revealDm: false } }, [{ address: SEC_ANA, hidden: false }]), false],
  ['No, no eye written', writeShareVeil({}, []), true],
  ["No, Ana's secret's eye shown", writeShareVeil({}, [{ address: SEC_ANA, hidden: false }]), true],
  ["No, Ana's secret's eye hidden", writeShareVeil({}, [{ address: SEC_ANA, hidden: true }]), true],
  ["No, Ana's card closed", writeShareVeil({ [KA]: { revealDm: false } }, []), true],
];

/** What the page drew before G1: the same twins, handed no signal (their defaults are the projection as it stood). */
const drawnBefore = (row, { partyLink = false } = {}) => {
  const dmFull = !partyLink && row.gallery_share_dm === true;
  const ov = row.gallery_member_overrides && typeof row.gallery_member_overrides === 'object' ? row.gallery_member_overrides : null;
  const veil = !readShareVeil(ov).marked ? writeShareVeil(ov, []) : ov;
  return projectShareVeil(toPublicSafe(row.data, { full: dmFull, memberOverrides: partyLink ? null : ov }), veil);
};

let w;
beforeAll(async () => {
  const { db } = await chainDb({ through: 225 });
  const q = async (sql, args = []) => (await db.query(sql, args)).rows;
  await q('grant select, insert, update, delete on public.settlements to anon, authenticated');
  await q('insert into auth.users(id) values ($1) on conflict do nothing', [OWNER]);
  await q('insert into public.profiles(id) values ($1) on conflict do nothing', [OWNER]);
  await q(`update public.profiles set tier = 'premium' where id = $1`, [OWNER]);
  await q(`insert into public.settlements(id, user_id, name, tier, data, gallery_importable) values ($1, $2, 'Rook Ford', 'town', $3::jsonb, true)`,
    [T, OWNER, JSON.stringify({ name: 'Rook Ford', tier: 'town', npcs: [ANA, BO] })]);
  const as = async (role, uid, fn) => {
    await db.exec(`set test.uid = '${uid}'`);
    await db.exec(`set role ${role}`);
    try { return await fn(); } finally { await db.exec('reset role'); await db.exec("set test.uid = ''"); }
  };
  const owner = (sql, args) => as('authenticated', OWNER, () => q(sql, args));
  const anon = (sql, args) => as('anon', '', () => q(sql, args));
  w = {
    q, owner,
    gallery: async (slug) => (await anon('select to_jsonb(d) as d from public.get_gallery_dossier($1) d', [slug]))[0]?.d ?? null,
    players: async (slug) => (await anon('select public.get_unlisted_dossier($1) as d', [slug]))[0]?.d ?? null,
    press: () => owner('select public.update_shared_page($1)', [T]),
    pub: async () => (await q('select public_slug from public.settlements where id = $1', [T]))[0].public_slug,
    link: async () => (await q('select unlisted_slug from public.settlements where id = $1', [T]))[0].unlisted_slug,
    lay: async (ov, dm) => owner('update public.settlements set gallery_member_overrides = $2::jsonb, gallery_share_dm = $3 where id = $1', [T, JSON.stringify(ov), dm]),
    // a copy from before: the copy taken by 225's own section 10, which writes no signal
    before: async () => {
      const sql = readFileSync(new URL('../../supabase/migrations/225_edit_mode_shared_copy.sql', import.meta.url), 'utf8');
      const at = sql.indexOf('-- ── 10.');
      await q('alter table public.settlements disable trigger trg_dossier_edits_guard');
      await q('update public.settlements set shared_copy = null where id = $1', [T]);
      await q('alter table public.settlements enable trigger trg_dossier_edits_guard');
      await q(sql.slice(at, sql.indexOf(';\n', at) + 1));
    },
  };
  H.rpc = async (fn, args) => {
    if (fn === 'get_gallery_dossier') return { data: await anon('select * from public.get_gallery_dossier($1)', [args.dossier_slug]), error: null };
    if (fn === 'get_unlisted_dossier') return { data: (await anon('select public.get_unlisted_dossier($1) as d', [args.p_slug]))[0]?.d ?? null, error: null };
    if (fn === 'preview_shared_page') return { data: (await owner('select public.preview_shared_page($1, $2) as v', [args.target_id, args.way]))[0]?.v ?? null, error: null };
    return { data: null, error: null };
  };
  await w.owner('select public.publish_settlement($1)', [T]);
}, PGLITE_BOOT_TIMEOUT_MS);

describe('G1: the readers\' pages follow the server\'s signal', () => {
  it('(a) on a pressed copy, in every state of the switch and the eyes, the Gallery page and the preview draw exactly what the read sent', async () => {
    const out = [];
    for (const [label, ov, dm] of STATES) {
      await w.lay(ov, dm);
      await w.press();
      const row = await w.gallery(await w.pub());
      expect(row.pressed, `${label}: the read says pressed`).toBe(true);
      const page = await fetchPublicDossier(await w.pub());
      const preview = await fetchSharedPagePreview(T, 'gallery');
      out.push([label, said(row.data.npcs), said(page.settlement.npcs), said(page), said(preview?.settlement?.npcs)]);
    }
    const sent = (r) => JSON.stringify(r[1]);
    expect(out.filter((r) => sent(r) !== JSON.stringify(r[2]) || sent(r) !== JSON.stringify(r[3]) || sent(r) !== JSON.stringify(r[4])), 'drawn against sent').toEqual([]);
    expect(out.find(([l]) => l === "Yes, Ana's secret's eye shown")[2], 'positive control: the secret alone').toEqual(['SECRET ANA']);
    expect(out.find(([l]) => l === 'No, no eye written')[2].length, 'positive control: at No the lines are drawn').toBe(8);
    expect(out.find(([l]) => l === 'Yes, no eye written')[2], 'positive control: at Yes with no eye, none').toEqual([]);
  });

  it('(b) the players\' page and its preview draw nothing private, pressed or not', async () => {
    await w.lay(writeShareVeil({}, [{ address: SEC_ANA, hidden: false }]), true);
    await w.owner('select public.share_settlement_unlisted($1)', [T]);
    const out = [];
    for (const pressed of [true, false]) {
      if (pressed) await w.press(); else await w.before();
      const row = await w.players(await w.link());
      expect(row.pressed, `the players' read says ${pressed ? 'pressed' : 'from before'}`).toBe(pressed);
      const page = await fetchPartyLinkDossier(await w.link());
      expect(page?.settlement?.npcs?.length, 'positive control: the people are drawn').toBe(2);
      out.push([pressed, said(row.dossier), said(page), said(pressed ? await fetchSharedPagePreview(T, 'link') : null)]);
    }
    expect(out).toEqual([[true, [], [], []], [false, [], [], []]]);
    // the page's own road holds even where a served copy carried the lines: the listed read's copy at No, laid in the players' answer
    await w.owner('select public.publish_settlement($1)', [T]);
    await w.press();
    const listed = await w.gallery(await w.pub());
    expect(said(listed.data), 'positive control: the copy laid in carries the lines').toEqual(WORDS);
    const laid = [];
    for (const pressed of [true, false, 'true']) {
      const page = await fetchPartyLinkDossier(null, { answer: { id: T, name: 'Rook Ford', tier: 'town', slug: 'x', dossier: listed.data, gallery_member_overrides: listed.gallery_member_overrides, pressed } });
      laid.push([String(pressed), said(page)]);
    }
    expect(laid).toEqual([['true', []], ['false', []], ['true', []]]);
  });

  it('(c) on a copy from before, what the page draws is equal, shape by shape, to what it drew before G1', async () => {
    const SHAPES = [
      ['an old reveal on Ana', { ...writeShareVeil({}, []), [KA]: { revealDm: true } }, false, ['GOAL ANA']],
      ["Yes, Ana's secret's eye shown", writeShareVeil({}, [{ address: SEC_ANA, hidden: false }]), false, []],
      ['No, no eye written', writeShareVeil({}, []), true, ['GOAL ANA', 'GOAL BO']],
    ];
    const out = [];
    for (const [label, ov, dm, today] of SHAPES) {
      await w.lay(ov, dm);
      await w.before();
      const row = await w.gallery(await w.pub());
      expect(row.pressed, `${label}: the read says from before`).toBe(false);
      const page = await fetchPublicDossier(await w.pub());
      out.push([label, said(page.settlement.npcs), today, JSON.stringify(page.settlement) === JSON.stringify(drawnBefore(row))]);
    }
    expect(out.filter(([, drawn, today, same]) => JSON.stringify(drawn) !== JSON.stringify(today) || !same), 'as before').toEqual([]);
  });

  it('(d) a row whose pressed is anything but true counts as from before, on both roads', async () => {
    const out = [];
    for (const [label, ov, dm] of [STATES[1], STATES[4]]) {
      await w.lay(ov, dm);
      await w.press();
      const listed = await w.gallery(await w.pub());
      expect(listed.pressed, `${label}: positive control`).toBe(true);
      const asPressed = await fetchPublicDossier(null, { answer: listed });
      expect(JSON.stringify(asPressed.settlement) === JSON.stringify(drawnBefore(listed)), `${label}: positive control, the signal moves the draw`).toBe(false);
      for (const odd of ['true', 1, {}, [true], null, undefined, false, 'yes']) {
        const page = await fetchPublicDossier(null, { answer: { ...listed, pressed: odd } });
        if (JSON.stringify(page.settlement) !== JSON.stringify(drawnBefore(listed))) out.push(['listed', label, String(JSON.stringify(odd))]);
      }
    }
    await w.owner('select public.share_settlement_unlisted($1)', [T]);
    await w.press();
    const players = await w.players(await w.link());
    for (const odd of ['true', 1, {}, null, undefined, false]) {
      const page = await fetchPartyLinkDossier(null, { answer: { ...players, pressed: odd } });
      const before = drawnBefore({ data: players.dossier, gallery_member_overrides: players.gallery_member_overrides }, { partyLink: true });
      if (JSON.stringify(page.settlement) !== JSON.stringify(before)) out.push(['players', String(JSON.stringify(odd))]);
    }
    expect(out, 'each odd signal drawn as a copy from before').toEqual([]);
    await w.owner('select public.publish_settlement($1)', [T]);
  });
});
