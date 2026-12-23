/**
 * tests/security/editModeSharedCopy.pglite.test.js: migration 225, EDIT MODE's stored shapes and the SHARED COPY, on the
 * WHOLE chain (EDIT MODE 1; the twenty-second chair's seating of 2026-12-17, on the owner's order of 2026-12-16).
 * The guarantees pinned here (by label; the start file holds their words):
 *   E1  a thing whose eye is closed is never sent, by any read (the listed read, the players' read, the import read).
 *   E2  nothing made since the last press, or before the first, is sent; after the press the page is the row at the press.
 *   E3  with the secrets switch on Yes, a secret is never sent, and an edit of a secret is never sent.
 *   E4  edited words hold the Description's markup alone, and a font, a size and an ink from fixed sets, on every write.
 *   E5  only the maker presses, and no client writes the copy.
 *   E7  notes are never sent.
 *   Y-4 point 2, as the owner's word of Y-5 amends it: a thing is sent only if the last press sent it and its own eye has
 *       not been closed since. A closed eye acts with no press, on every read; an opening and the secrets switch, either
 *       way, wait for the press; however the hides were ordered, what the copy hid stays hidden until the next press.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { chainDb } from './migrationChainPglite.js';
import { sharedMapLog } from './sharedMapLog.js';
import { writeShareVeil, CARD_KINDS, readShareVeil } from '../../src/domain/display/galleryVeil.js';
import { galleryMemberKey, toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { projectShareVeil, applyVeil, resolveVeil, veilChronicle, defaultVeilFor } from '../../src/domain/display/galleryVeil.js';
import { withPrintedFigures } from '../../src/domain/display/printedFigures.js';
import { isHideableHouse } from '../../src/domain/people/cardVeil.js';
import { institutionalCatalog } from '../../src/data/institutionalCatalog.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { institutionCategoryFlags } from '../../src/generators/roleCategory.js';
import { catalogIdForName } from '../../src/data/institutionalCatalog.js';
import { criminalIncomeFlags, criminalIncomeLabel, criminalIncomeDesc } from '../../src/domain/criminalIncome.js';
import { readFileSync } from 'node:fs';
import { criminalGovernanceLead } from '../../src/domain/facts/beneathTheWalls.js';
import { THEFT_NETWORK_DESC } from '../../src/generators/safetyLineTruth.js';
import { SAVED_SIEGE_HOOKS } from './heldLineForms.js';
import { isCriminalInstitution } from '../../src/domain/corruption.js';
import { crimeSignalOf } from '../../src/domain/crimeSignal.js';
import { fnv1a32 } from '../../src/kernel/proseHash.js';
import { institutionMatchesProcessor } from '../../src/domain/institutions/processorMatch.js';
import { isMaterializedCustomContent } from '../../src/domain/content/customContentSemanticAuthority.js';
import { ALL_CATALOG_NAMES } from '../../src/domain/institutions/institutionCategory.js';
import { SUPPLY_CHAIN_NEEDS } from '../../src/data/supplyChainData.js';
import { RESOURCE_CHAINS } from '../../src/data/resourceChains.js';
import { openOwnWords } from '../../src/domain/editKit/ownWords.js';
import { DOSSIER_STATE_PROSE_DEFENSE } from '../../src/data/dossierStateProse/defense.generated.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

const OWNER = '00000000-0000-0000-0000-000000002250';
const READER = '00000000-0000-0000-0000-000000002251';
const S = '00000000-0000-0000-0000-00000000225a';
const SECRET = 'DM ONLY ALPHA';
const NOTE = 'NOTE ONLY BRAVO';
const TOWN = {
  name: 'Quill Ford', tier: 'town',
  npcs: [
    { id: 'n1', name: 'Ana', role: 'Ferry warden', secret: SECRET },
    { id: 'n2', name: 'Bo', role: 'Toll keeper' },
    { id: 'n3', name: 'Cy', role: 'Ferry hand' },
  ],
  notes: NOTE,
  // (D1, EDIT MODE 7) the parts an edit names: the founding, two events, a tension
  history: {
    founding: { reason: 'Founded where the ford runs shallow.', foundedBy: 'Ferry folk' },
    historicalEvents: [{ name: 'The Flood', description: 'The river rose over the ford.', lastingEffects: ['The ferry moved upstream.'] },
      { name: 'The Toll War', description: 'TOLL WAR GOLF' }],
    currentTensions: [{ name: 'Ferry dues', description: 'The dues rise each spring.' }],
  },
};
const FLOOD = `card:event:${CARD_KINDS.event.idOf(TOWN.history.historicalEvents[0])}`;
const TOLL = `card:event:${CARD_KINDS.event.idOf(TOWN.history.historicalEvents[1])}`;
const FOUNDING = 'part:history.founding';
const HIDE_CY = writeShareVeil({}, [{ address: `card:npc:${galleryMemberKey(TOWN.npcs[2])}`, hidden: true }, { address: TOLL, hidden: true }]);
const said = (v, words) => words.filter((w) => JSON.stringify(v ?? null).includes(w));

// RE-AIMED (row 1223): the cases of the maker's words stand on the whole chain, where 248 states what a read gives of them
async function boot({ through = 225 } = {}) {
  const { db } = await chainDb({ through });
  const q = async (sql, args = []) => (await db.query(sql, args)).rows;
  // Supabase's default table privileges, which the chain does not model (row security decides the rows)
  await q('grant select, insert, update, delete on public.settlements to anon, authenticated');
  for (const id of [OWNER, READER]) {
    await q('insert into auth.users(id) values ($1) on conflict do nothing', [id]);
    await q('insert into public.profiles(id) values ($1) on conflict do nothing', [id]);
  }
  await q(`update public.profiles set tier = 'premium' where id = any($1)`, [[OWNER, READER]]);
  await q(`insert into public.settlements(id, user_id, name, tier, data, gallery_member_overrides, gallery_importable)
    values ($1, $2, 'Quill Ford', 'town', $3::jsonb, $4::jsonb, true)`, [S, OWNER, JSON.stringify(TOWN), JSON.stringify(HIDE_CY)]);
  const as = async (role, uid, fn) => {
    await db.exec(`set test.uid = '${uid}'`);
    await db.exec(`set role ${role}`);
    try { return await fn(); } finally { await db.exec('reset role'); await db.exec("set test.uid = ''"); }
  };
  const owner = (sql, args) => as('authenticated', OWNER, () => q(sql, args));
  const reader = (sql, args) => as('authenticated', READER, () => q(sql, args));
  const anon = (sql, args) => as('anon', '', () => q(sql, args));
  const tryIt = async (fn) => { try { await fn(); return null; } catch (e) { return e; } };
  const press = () => owner('select public.update_shared_page($1)', [S]);
  // (S4 of 19:47 UTC) no client writes the edits: a case lays them as the server's own write
  const edit = (edits) => q('update public.settlements set dossier_edits = $2::jsonb where id = $1', [S, JSON.stringify(edits)]);
  const gallery = async (slug) => (await anon('select to_jsonb(d) as d from public.get_gallery_dossier($1) d', [slug]))[0]?.d ?? null;
  const players = async (slug) => (await anon('select public.get_unlisted_dossier($1) as d', [slug]))[0]?.d ?? null;
  const imported = async (slug) => (await reader('select to_jsonb(d) as d from public.import_gallery_dossier($1) d', [slug]))[0]?.d ?? null;
  const tiles = async () => (await q('select id from public._gallery_public_tile_rows()')).map((r) => r.id);
  return { db, q, owner, reader, anon, tryIt, press, edit, gallery, players, imported, tiles };
}

/** THE PRESS OPENS NOTHING (the chair's message of 17:12 UTC on 2026-12-18): a press writes the retiring frozen page (X-24) away
 * from the maker's hides, and its copy holds none. A case that reads a frozen page after a press stands for a row whose copy was
 * taken, at that moment, before 225 or by a share that began (the two ways a copy still holds one): it lays the frozen page the row
 * held back into the row and the copy. With no frozen page in the row, it is the press alone. */
async function pressKeepingFrozen(w, id) {
  const before = (await w.q("select gallery_member_overrides -> '$veil' as v from public.settlements where id = $1", [id]))[0]?.v;
  await w.owner('select public.update_shared_page($1)', [id]);
  const keep = before && typeof before === 'object' ? Object.fromEntries(['snapshot', 'at', 'mode'].filter((k) => k in before).map((k) => [k, before[k]])) : {};
  if (!Object.keys(keep).length) return;
  await w.q(`update public.settlements
     set gallery_member_overrides = jsonb_set(gallery_member_overrides, '{$veil}', coalesce(gallery_member_overrides -> '$veil', '{}'::jsonb) || $2::jsonb),
         shared_copy = jsonb_set(shared_copy, '{gallery_member_overrides,$veil}', coalesce(shared_copy #> '{gallery_member_overrides,$veil}', '{}'::jsonb) || $2::jsonb)
   where id = $1`, [id, JSON.stringify(keep)]);
}

// RE-AIMED (B) (EDIT MODE 15): a copy from before is a copy without the mark of the new rules; a press, then that mark taken off
async function unpress(w, id) {
  await w.q("update public.settlements set shared_copy = shared_copy - 'pressed' where id = $1", [id]);
}
async function pressBefore(w, id) {
  await w.owner('select public.update_shared_page($1)', [id]);
  await unpress(w, id);
}

describe('225 on the whole chain', () => {
  let w;
  beforeAll(async () => { w = await boot({ through: Infinity }); }, PGLITE_BOOT_TIMEOUT_MS);

  it('PRESENCE: the chain applied 225', async () => {
    const fns = (await w.q(`select proname from pg_proc where proname in ('update_shared_page', '_shared_row', '_served_edits',
      '_dossier_edits_guard')`)).map((r) => r.proname).sort();
    expect(fns).toEqual(['_dossier_edits_guard', '_shared_row', 'update_shared_page']); // RE-AIMED (5b) (EDIT MODE 17): the helper the ruling drops is absent
  });

  it('E5 only the maker presses; no client writes the copy; another account writes no edit', async () => {
    const pub = (await w.owner('select public.publish_settlement($1) as s', [S]))[0].s;
    expect(String((await w.tryIt(() => w.reader('select public.update_shared_page($1)', [S])))?.message)).toMatch(/not owned/);
    expect(String((await w.tryIt(() => w.anon('select public.update_shared_page($1)', [S])))?.message)).toMatch(/permission denied|not authenticated/);
    for (const set of ["shared_copy = '{\"data\":{}}'::jsonb", 'shared_at = now()']) {
      expect(String((await w.tryIt(() => w.owner(`update public.settlements set ${set} where id = $1`, [S])))?.message), set)
        .toMatch(/Update shared page alone/);
    }
    const theirs = await w.reader(`update public.settlements set dossier_edits = '[{"part":"part:history.founding","field":["reason"],"html":"x"}]'::jsonb
      where id = $1 returning id`, [S]);
    expect(String((await w.tryIt(() => w.reader('select public.save_dossier_part($1, $2, $3::jsonb)', [S, FOUNDING, '[{"field":["reason"],"html":"x"}]'])))?.message),
      "(ii) another account's save of one part").toMatch(/not owned/);
    expect(String((await w.tryIt(() => w.anon('select public.save_dossier_part($1, $2, $3::jsonb)', [S, FOUNDING, '[{"field":["reason"],"html":"x"}]'])))?.message),
      '(ii) signed out').toMatch(/permission denied|not authenticated/);
    expect(theirs).toEqual([]);
    expect((await w.q('select dossier_edits from public.settlements where id = $1', [S]))[0].dossier_edits).toEqual([]);
    expect(pub).toBeTruthy();
  });

  it('E2 the first share is a press; a save or an edit after a press is not served until the next', async () => {
    const pub = (await w.q('select public_slug from public.settlements where id = $1', [S]))[0].public_slug;
    // the first share is a press: a row shared by any write takes its copy in that write
    expect((await w.q('select shared_copy is not null as c from public.settlements where id = $1', [S]))[0].c).toBe(true);
    await w.press();
    const first = await w.gallery(pub);
    expect(first?.data?.npcs?.[1]?.role, 'positive control').toBe('Toll keeper');
    expect(await w.tiles()).toContain(S);
    await w.owner(`update public.settlements set data = jsonb_set(data, '{npcs,1,role}', '"Bridge keeper"') where id = $1`, [S]);
    await w.edit([{ part: FLOOD, field: ['description'], html: 'Ferry master' }]);
    const after = await w.gallery(pub);
    expect(said(after, ['Bridge keeper', 'Ferry master']), 'a save and an edit after the press').toEqual([]);
    expect(said(after, ['dossier_edits']), 'no list on the read').toEqual([]); // RE-AIMED (5b) (EDIT MODE 17), by the chair's ruling (5b)
    await w.press();
    const pressed = await w.gallery(pub);
    expect(pressed?.data?.npcs?.[1]?.role).toBe('Bridge keeper');
    // RE-AIMED (row 1223): the press stores the edit in the copy; the read gives the words in place and sends no list
    expect((await w.q("select shared_copy -> 'dossier_edits' as e from public.settlements where id = $1", [S]))[0].e).toEqual([{ part: FLOOD, field: ['description'], html: 'Ferry master' }]);
    expect(said(pressed, ['dossier_edits', 'The river rose over the ford.'])).toEqual([]);
    expect(openOwnWords(pressed?.data).settlement.history.historicalEvents[0].description).toBe('Ferry master');
    // the players' page: the same rule
    await w.owner('select public.share_settlement_unlisted($1)', [S]);
    const link = (await w.q('select unlisted_slug from public.settlements where id = $1', [S]))[0].unlisted_slug;
    await w.edit([{ part: FLOOD, field: ['description'], html: 'Ferry lord' }]);
    const pl = await w.players(link);
    expect(pl?.dossier?.npcs?.[1]?.role, 'positive control').toBe('Bridge keeper');
    expect(said(pl, ['Ferry lord'])).toEqual([]);
    await w.press();
    // RE-AIMED (row 1223): the press stores it; the players' read gives the words in place and sends no list
    expect(JSON.stringify((await w.q("select shared_copy -> 'dossier_edits' as e from public.settlements where id = $1", [S]))[0].e)).toContain('Ferry lord');
    expect(said(await w.players(link), ['dossier_edits', 'The river rose over the ford.', 'Ferry lord'])).toEqual(['Ferry lord']);
    await w.owner('select public.publish_settlement($1)', [S]);
  });

  it('E1 E3 E7 a secret and the notes are never sent, nor an edit of them or within a closed eye, by any read', async () => {
    const pub = (await w.q('select public_slug from public.settlements where id = $1', [S]))[0].public_slug;
    // (L4, EDIT MODE 12) a person is now a kind the server holds, and its kind lists no secret: the secret's edit is refused at the
    // write (as any field a kind does not list), so it is never stored and never sent
    const secretEdit = { part: `card:npc:${galleryMemberKey(TOWN.npcs[0])}`, field: ['secret'], html: 'EDITED SECRET DELTA' };
    expect(String((await w.tryIt(() => w.edit([secretEdit])))?.message), "the secret's edit refused at the write").toMatch(/holds no words/);
    // RE-AIMED (259): the notes are no address of the one table, so their edit is refused at the write
    expect(String((await w.tryIt(() => w.edit([{ part: 'part:notes', field: ['notes'], html: 'EDITED NOTE FOXTROT' }])))?.message), "the notes' edit refused at the write").toMatch(/names a part that cannot be edited/);
    await w.edit([
      { part: TOLL, field: ['description'], html: 'EDITED HIDDEN ECHO' },
      { part: FLOOD, field: ['description'], html: 'Ferry mistress' },
    ]);
    await w.press();
    const words = [SECRET, NOTE, 'EDITED SECRET DELTA', 'EDITED HIDDEN ECHO', 'EDITED NOTE FOXTROT', 'TOLL WAR GOLF'];
    const g = await w.gallery(pub);
    // RE-AIMED (row 1223): the positive control is the edit of a served word, given in place; no read sends the list
    expect(JSON.stringify((await w.q("select shared_copy -> 'dossier_edits' as e from public.settlements where id = $1", [S]))[0].e), 'positive control: stored').toContain('Ferry mistress');
    expect(said(g, ['dossier_edits', 'Ferry mistress']), 'the listed read').toEqual(['Ferry mistress']);
    expect(said(g, words), 'the listed read').toEqual([]);
    expect(said(await w.imported(pub), words), 'the import read').toEqual([]);
    await w.owner('select public.share_settlement_unlisted($1)', [S]);
    const link = (await w.q('select unlisted_slug from public.settlements where id = $1', [S]))[0].unlisted_slug;
    const pl = await w.players(link);
    expect(said(pl, ['dossier_edits', 'Ferry mistress']), "the players' read").toEqual(['Ferry mistress']); // RE-AIMED (row 1223)
    expect(said(pl, words), "the players' read").toEqual([]);
    await w.owner('select public.publish_settlement($1)', [S]);
  });

  it('E4 the edits hold the Description\'s markup and the fixed sets alone, on every write', async () => {
    const F = { part: FOUNDING, field: ['reason'] };
    const refused = [
      { ...F, html: '<script>alert(1)</script>' },
      { ...F, html: '<img src=x onerror=alert(1)>' },
      { ...F, html: '<a href="javascript:alert(1)">x</a>' },
      { ...F, html: '<b style="color:red">x</b>' },
      { ...F, html: '<span class="x">x</span>' },
      { ...F, html: 'x', font: 'Comic Sans' },
      { ...F, html: 'x', size: '40px' },
      { ...F, html: 'x', ink: '#ff0000' },
      { ...F, html: 'x', style: 'color:red' },
      { part: FOUNDING, field: [], html: 'x' },
      { ...F, html: 'x'.repeat(4001) },
    ];
    for (const e of refused) {
      expect(await w.tryIt(() => w.edit([e])), JSON.stringify(e).slice(0, 80)).not.toBeNull();
      expect(await w.tryIt(() => w.q('update public.settlements set dossier_edits = $2::jsonb where id = $1', [S, JSON.stringify([e])])),
        `the server's own write: ${JSON.stringify(e).slice(0, 60)}`).not.toBeNull();
    }
    const kept = { ...F, html: '<p><b>Quill</b> <i>Ford</i> <a href="https://example.com/x">x</a><br></p>', font: 'nunito', size: 'large', ink: 'sepia' };
    expect(await w.tryIt(() => w.edit([kept]))).toBeNull();
    expect(await w.tryIt(() => w.owner('select public.save_dossier_part($1, $2, $3::jsonb)', [S, FOUNDING, JSON.stringify([{ field: ['reason'], html: '<script>x</script>' }])])),
      "(ii) the save of one part is judged by the same guard").not.toBeNull();
    await w.edit([]);
  });
});

describe('Y-4 point 2 and Y-5: a closed eye acts at once; an opening and the switch wait for the press', () => {
  let w;
  const T = '00000000-0000-0000-0000-00000000225b';
  const GOAL = 'GOAL ONLY KILO';
  const DESC = 'FACTION DESC LIMA';
  const TOWN2 = {
    name: 'Eye Ford', tier: 'town',
    npcs: [
      { id: 'm1', name: 'Dee', role: 'Reeve', personality: 'PERSONA JULIET', secret: SECRET },
      { id: 'm2', name: 'Eli', role: 'Miller', personality: 'PERSONA MIKE', goal: GOAL },
    ],
    powerStructure: { factions: [{ name: 'Ferrymen Guild', category: 'trade', power: 3, description: DESC }] },
  };
  const ELI = `card:npc:${galleryMemberKey(TOWN2.npcs[1])}`;
  const GUILD = CARD_KINDS.faction.idOf(TOWN2.powerStructure.factions[0]);
  const set = (sql, args = []) => w.owner(`update public.settlements set ${sql} where id = $1`, [T, ...args]);
  const veil = (deltas) => set('gallery_member_overrides = $2::jsonb', [JSON.stringify(writeShareVeil({}, deltas))]);
  const press = () => w.owner('select public.update_shared_page($1)', [T]);
  let pub;
  let link;
  /** Every road a reader takes: the listed read, the import read, the players' read. */
  const roads = async () => {
    const g = await w.gallery(pub);
    const i = await w.imported(pub);
    await w.owner('select public.share_settlement_unlisted($1)', [T]);
    link = (await w.q('select unlisted_slug from public.settlements where id = $1', [T]))[0].unlisted_slug;
    const p = await w.players(link);
    await w.owner('select public.publish_settlement($1)', [T]); // one way at a time (222): back in the Gallery, shared throughout
    return { g, i, p };
  };
  beforeAll(async () => {
    w = await boot();
    await w.q(`insert into public.settlements(id, user_id, name, tier, data, gallery_importable) values ($1, $2, 'Eye Ford', 'town', $3::jsonb, true)`,
      [T, OWNER, JSON.stringify(TOWN2)]);
    await w.owner('select public.publish_settlement($1)', [T]);
    pub = (await w.q('select public_slug from public.settlements where id = $1', [T]))[0].public_slug;
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('a closed eye acts at once on every read, with no press; it opens again only at a press', async () => {
    await veil([]);
    await press();
    const open = await roads();
    for (const [road, v] of Object.entries(open)) expect(said(v, ['PERSONA MIKE']), `positive control: ${road}`).toEqual(['PERSONA MIKE']);
    await veil([{ address: ELI, hidden: true }]);
    const closed = await roads();
    for (const [road, v] of Object.entries(closed)) {
      expect(said(v, ['PERSONA MIKE']), `${road}: the eye closed since the press`).toEqual([]);
    }
    await press();
    await veil([]);
    for (const [road, v] of Object.entries(await roads())) expect(said(v, ['PERSONA MIKE']), `${road}: the opening waits for the press`).toEqual([]);
    await press();
    for (const [road, v] of Object.entries(await roads())) expect(said(v, ['PERSONA MIKE']), `${road}: after the press`).toEqual(['PERSONA MIKE']);
  });

  it('the switch, either way, waits for the press (Y-5)', async () => {
    await veil([]);
    await set('gallery_share_dm = true');
    await press();
    const g0 = await w.gallery(pub);
    expect(said(g0, [SECRET]), 'positive control: "No" pressed sends the secret').toEqual([SECRET]);
    await set('gallery_share_dm = false');
    expect(said(await w.gallery(pub), [SECRET]), 'the listed read: "Yes" waits for the press').toEqual([SECRET]);
    expect(said(await w.imported(pub), [SECRET]), 'the import read: "Yes" waits for the press').toEqual([SECRET]);
    await press();
    expect(said(await w.gallery(pub), [SECRET, GOAL]), 'the listed read: "Yes" at the press').toEqual([]);
    expect(said(await w.imported(pub), [SECRET, GOAL]), 'the import read: "Yes" at the press').toEqual([]);
    await set('gallery_share_dm = true');
    expect(said(await w.gallery(pub), [SECRET, GOAL]), 'the listed read: "No" waits for the press').toEqual([]);
    expect(said(await w.imported(pub), [SECRET, GOAL]), 'the import read: "No" waits for the press').toEqual([]);
    await set('gallery_share_dm = false');
    await press();
  });

  // RE-AIMED by the chair's ruling by message (E1 card by card): a field taken back in an OPEN card, the class its cover
  it('however the hides were ordered, what the copy hid is not sent until the next press', async () => {
    const cover = { address: 'class:faction:description', hidden: true };
    const field = { address: `field:faction:${GUILD}:description`, hidden: false };
    const hid = { ...field, hidden: true };
    await veil([cover, field]);
    await press();
    expect(said(await w.gallery(pub), [DESC]), 'positive control: the card open, its description taken back').toEqual([DESC]);
    await veil([cover, hid]);
    expect(said(await w.gallery(pub), [DESC]), 'the description hidden again acts at once').toEqual([]);
    await press();
    await veil([cover, field]);
    const now = await roads();
    for (const [road, v] of Object.entries(now)) expect(said(v, [DESC]), `${road}: the description taken back waits for the press`).toEqual([]);
    await press();
    expect(said(await w.gallery(pub), [DESC]), 'after the press').toEqual([DESC]);
    await veil([]);
    await press();
  });
});

describe("the chair's word of 05:50 UTC: an eye reopened before the press; the frozen page; the stamp at a hide", () => {
  let w;
  const T = '00000000-0000-0000-0000-00000000225c';
  const DESC = 'FACTION DESC NOVEMBER';
  const TOWN3 = {
    name: 'Lid Ford', tier: 'town',
    npcs: [{ id: 'p1', name: 'Fen', role: 'Reeve', personality: 'PERSONA OSCAR' }, { id: 'p2', name: 'Gil', role: 'Smith', personality: 'PERSONA PAPA' }],
    powerStructure: { factions: [{ name: 'Lid Guild', category: 'trade', power: 2, description: DESC }] },
  };
  const FEN = `card:npc:${galleryMemberKey(TOWN3.npcs[0])}`;
  const GUILD = CARD_KINDS.faction.idOf(TOWN3.powerStructure.factions[0]);
  const set = (sql, args = []) => w.owner(`update public.settlements set ${sql} where id = $1`, [T, ...args]);
  const veil = (deltas, mode = {}) => set('gallery_member_overrides = $2::jsonb', [JSON.stringify(writeShareVeil({}, deltas, mode))]);
  const press = () => pressKeepingFrozen(w, T);
  let pub;
  beforeAll(async () => {
    w = await boot();
    await w.q(`insert into public.settlements(id, user_id, name, tier, data) values ($1, $2, 'Lid Ford', 'town', $3::jsonb)`, [T, OWNER, JSON.stringify(TOWN3)]);
    await w.owner('select public.publish_settlement($1)', [T]);
    pub = (await w.q('select public_slug from public.settlements where id = $1', [T]))[0].public_slug;
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('an eye closed and opened again before the press shows the thing again at once, as pressed; an edit made meanwhile waits', async () => {
    await veil([]);
    await press();
    expect(said(await w.gallery(pub), ['PERSONA OSCAR']), 'positive control').toEqual(['PERSONA OSCAR']);
    await veil([{ address: FEN, hidden: true }]);
    expect(said(await w.gallery(pub), ['PERSONA OSCAR']), 'closed').toEqual([]);
    await w.edit([{ part: FOUNDING, field: ['reason'], html: 'EDITED QUEBEC' }]);
    await veil([]);
    const g = await w.gallery(pub);
    expect(said(g, ['PERSONA OSCAR']), 'opened again, no press: as pressed').toEqual(['PERSONA OSCAR']);
    expect(said(g, ['EDITED QUEBEC']), 'the edit made meanwhile waits').toEqual([]);
    await w.edit([]);
    await press();
  });

  // RE-AIMED by the chair's ruling by message (E1 card by card): a field taken back in an OPEN card, the class its cover
  it('a frozen page is cut by the copy\'s own hides as the record is: what the press hid stays off it until the next press', async () => {
    const cover = { address: 'class:faction:description', hidden: true };
    const field = { address: `field:faction:${GUILD}:description`, hidden: false };
    const hid = { ...field, hidden: true };
    const frozen = { mode: 'snapshot', at: '2026-12-01T00:00:00.000Z', snapshot: JSON.parse(JSON.stringify(TOWN3)) };
    await veil([cover, field], frozen);
    await press();
    expect(said((await w.gallery(pub))?.gallery_member_overrides, [DESC]), 'positive control: the frozen page serves the description').toEqual([DESC]);
    await veil([cover, hid], frozen);
    await press();
    await veil([cover, field], frozen);
    const g = await w.gallery(pub);
    expect(said(g?.data, [DESC]), 'the record').toEqual([]);
    expect(said(g?.gallery_member_overrides, [DESC]), 'the frozen page').toEqual([]);
    await veil([]);
    await press();
  });

  it('the players\' stamp moves when a hide changes what the link serves from the copy, though the row as stored does not show it', async () => {
    await w.owner('select public.share_settlement_unlisted($1)', [T]);
    const link = (await w.q('select unlisted_slug from public.settlements where id = $1', [T]))[0].unlisted_slug;
    await set('party_live = true');
    await veil([]);
    await press();
    expect(said(await w.players(link), ['PERSONA PAPA']), 'positive control').toEqual(['PERSONA PAPA']);
    // the row since the press withholds Gil from the link (a covert person), the copy still serves him
    await set(`data = jsonb_set(data, '{npcs,1,covert}', 'true')`);
    const version = async () => (await w.anon('select public.get_unlisted_dossier_version($1) as v', [link]))[0].v;
    const v0 = await version();
    await veil([{ address: `card:npc:${galleryMemberKey(TOWN3.npcs[1])}`, hidden: true }]);
    expect(said(await w.players(link), ['PERSONA PAPA']), 'the eye closed').toEqual([]);
    expect(await version(), 'the stamp moves').not.toBe(v0);
    await set('party_live = false');
    await w.owner('select public.publish_settlement($1)', [T]);
  });
});

describe("the chair's ruling of 05:53 UTC: a share that begins is a press", () => {
  let w;
  const T = '00000000-0000-0000-0000-00000000225d';
  beforeAll(async () => {
    w = await boot();
    await w.q(`insert into public.settlements(id, user_id, name, tier, data, gallery_importable) values ($1, $2, 'Again Ford', 'town', $3::jsonb, true)`,
      [T, OWNER, JSON.stringify({ ...TOWN, name: 'Again Ford' })]);
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('pressed with "No", stopped, set to "Yes", shared again either way: no secret is sent', async () => {
    const set = (sql) => w.owner(`update public.settlements set ${sql} where id = $1`, [T]);
    const slugs = async () => (await w.q('select public_slug, unlisted_slug from public.settlements where id = $1', [T]))[0];
    for (const way of ['gallery', 'link']) {
      await w.owner('select public.publish_settlement($1)', [T]);
      await set('gallery_share_dm = true');
      await w.owner('select public.update_shared_page($1)', [T]);
      expect(said(await w.gallery((await slugs()).public_slug), [SECRET]), `${way}: positive control, "No" pressed`).toEqual([SECRET]);
      await w.owner('select public.unpublish_settlement($1)', [T]);
      await set('gallery_share_dm = false');
      if (way === 'gallery') {
        await w.owner('select public.publish_settlement($1)', [T]);
        const s = await slugs();
        expect(said(await w.gallery(s.public_slug), [SECRET]), 'the listed read').toEqual([]);
        expect(said(await w.imported(s.public_slug), [SECRET]), 'the import read').toEqual([]);
        await w.owner('select public.unpublish_settlement($1)', [T]);
      } else {
        await w.owner('select public.share_settlement_unlisted($1)', [T]);
        expect(said(await w.players((await slugs()).unlisted_slug), [SECRET]), "the players' read").toEqual([]);
        await w.owner('select public.revoke_settlement_unlisted($1)', [T]);
      }
    }
  });
});

describe("the chair's word of 05:53 UTC: a share that begins is a press, on every path", () => {
  let w;
  const T = '00000000-0000-0000-0000-00000000225e';
  const TOWN4 = {
    name: 'Bell Ford', tier: 'town',
    npcs: [{ id: 'q1', name: 'Hal', role: 'Reeve', secret: SECRET }, { id: 'q2', name: 'Ivo', role: 'Bell ringer', personality: 'PERSONA ROMEO' }],
  };
  const set = (sql, args = []) => w.owner(`update public.settlements set ${sql} where id = $1`, [T, ...args]);
  const press = () => w.owner('select public.update_shared_page($1)', [T]);
  const slugs = async () => (await w.q('select public_slug, unlisted_slug from public.settlements where id = $1', [T]))[0];
  /** "No" pressed and the secret sent; then Stop sharing; then the switch set to "Yes" while nothing is shared. */
  const pressedThenStopped = async () => {
    await w.owner('select public.publish_settlement($1)', [T]);
    await set('gallery_share_dm = true');
    await press();
    expect(said(await w.gallery((await slugs()).public_slug), [SECRET]), 'positive control: "No" pressed sends the secret').toEqual([SECRET]);
    await w.owner('select public.stop_sharing_settlement($1)', [T]);
    await set('gallery_share_dm = false');
  };
  beforeAll(async () => {
    w = await boot();
    await w.q(`insert into public.settlements(id, user_id, name, tier, data, gallery_importable) values ($1, $2, 'Bell Ford', 'town', $3::jsonb, true)`,
      [T, OWNER, JSON.stringify(TOWN4)]);
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('shared again by the Gallery after Stop sharing: the copy is the row at that share, not the last press before the stop', async () => {
    await pressedThenStopped();
    await w.owner('select public.publish_settlement($1)', [T]);
    const pub = (await slugs()).public_slug;
    const g = await w.gallery(pub);
    expect(g?.data?.npcs?.[0]?.role, 'positive control: the page is served').toBe('Reeve');
    expect(said(g, [SECRET]), 'the listed read').toEqual([]);
    expect(said(await w.imported(pub), [SECRET]), 'the import read').toEqual([]);
    await w.owner('select public.stop_sharing_settlement($1)', [T]);
  });

  it('shared again by the private link after Stop sharing: the copy is the row at that share, not the last press before the stop', async () => {
    await pressedThenStopped();
    // the players' page never sends a secret: what it does withhold is a person made covert while nothing was shared
    await set(`data = jsonb_set(data, '{npcs,1,covert}', 'true')`);
    await w.owner('select public.share_settlement_unlisted($1)', [T]);
    const p = await w.players((await slugs()).unlisted_slug);
    expect(said(p, ['Reeve']), "positive control: the players' page is served").toEqual(['Reeve']);
    expect(said(p, [SECRET, 'PERSONA ROMEO']), "the players' read").toEqual([]);
    await w.owner('select public.stop_sharing_settlement($1)', [T]);
    await set(`data = data #- '{npcs,1,covert}'`);
  });
});

describe('E1 card by card (Y-7 point 4): while a card\'s eye is closed, every read sends its name and nothing else of it', () => {
  let w;
  const T = '00000000-0000-0000-0000-00000000225f';
  const CARDS = {
    // the chair's ruling by message (E): a person's own id planted, so that every home that copies it is read
    npc: { id: 'MKNPCID', name: 'Ada Vell', role: 'MKNPCROLE', title: 'MKNPCTITLE', category: 'MKNPCCAT', presentation: 'MKNPCPRES', influence: 'MKNPCINFL', personality: 'MKNPCPERS', physical: 'MKNPCPHYS' },
    npc2: { name: 'Bo Nidless', role: 'MKNPCBROLE', personality: 'MKNPCBPERS' },
    // the chair's ruling by message (D.3): a person's id as the generator mints it, from the house the person fronts
    npc3: { id: 'npc_mkhouse', name: 'Cy Holt', role: 'MKNPCCROLE', institution: { kind: 'house', key: 'MKHOUSE', veiled: false } },
    institution: { name: 'Vell Mill', category: 'MKINSTCAT', priorityCategory: 'MKINSTPRIO', tier: 'MKINSTTIER', desc: 'MKINSTDESC' },
    faction: { name: 'Vell Guild', category: 'MKFACCAT', power: 3, powerLabel: 'MKFACPL', description: 'MKFACDESC', goals: ['MKFACGOAL'] },
    event: { name: 'Vell Flood', type: 'MKEVTYPE', era: 'MKEVERA', severity: 'MKEVSEV', description: 'MKEVDESC' },
    tension: { name: 'Vell Feud', type: 'MKTENTYPE', title: 'MKTENTITLE', severity: 'MKTENSEV', description: 'MKTENDESC' },
    tension2: { title: 'MKTENBTITLE', type: 'MKTENBTYPE', severity: 'MKTENBSEV', description: 'MKTENBDESC' },
    conflict: { parties: ['MKCONPARTYA', 'MKCONPARTYB'], issue: 'MKCONISSUE', intensity: 'MKCONINT', stakes: 'MKCONSTAKES' },
    relationship: { from: 'Ada Vell', to: 'Bo Nidless', type: 'mkreltype', typeName: 'MKRELTYPENAME', strength: 'MKRELSTR', description: 'MKRELDESC' },
    // the chair's ruling by message (E): ties as a generated town's are, their ends carrying each person's id and role
    relationship2: { id: 'tie_MKNPCID', from: 'MKNPCID', to: 'npc_mkhouse', type: 'mkbondtype', typeName: 'MKRELBTYPENAME', strength: 'MKRELBSTR', description: 'MKRELBDESC',
      npc1Name: 'Ada Vell', npc1Role: 'MKNPCROLE', npc2Name: 'Cy Holt', npc2Role: 'MKNPCCROLE' },
  };
  /** (E) the homes beyond the ties that copy a person's id: a cast's role and a lever's holder. */
  const STRESS = { cast: { roles: [{ role: 'treater', kind: 'npc', id: 'MKNPCID', name: 'Ada Vell', reason: 'holds the seat' }],
    levers: [{ institution: 'Vell Mill', holderId: 'MKNPCID', holderName: 'Ada Vell' }] } };
  const NAMED = { npc: 'Ada Vell', npc2: 'Bo Nidless', npc3: 'Cy Holt', institution: 'Vell Mill', faction: 'Vell Guild', event: 'Vell Flood', tension: 'Vell Feud' };
  const TOWN5 = {
    name: 'Card Ford', tier: 'town',
    npcs: [CARDS.npc, CARDS.npc2, CARDS.npc3],
    institutions: [CARDS.institution],
    powerStructure: { factions: [CARDS.faction] },
    history: { historicalEvents: [CARDS.event], currentTensions: [CARDS.tension, CARDS.tension2] },
    conflicts: [CARDS.conflict],
    relationships: [CARDS.relationship, CARDS.relationship2],
    stress: STRESS,
    stressors: STRESS,
  };
  const kindOf = (k) => k.replace(/\d$/, '');
  const address = (k) => `card:${kindOf(k)}:${kindOf(k) === 'npc' ? galleryMemberKey(CARDS[k]) : CARD_KINDS[kindOf(k)].idOf(CARDS[k])}`;
  const PEOPLE_WORDS = new Set(['npc', 'npc2', 'npc3'].flatMap((k) => JSON.stringify(CARDS[k]).match(/MK[A-Z]+/g)));
  /** Every word of the card but its name, as it stands and as any id or address would spell it; a tie's own words are those
   * not copied from its people (E). */
  const wordsOf = (k) => JSON.stringify(CARDS[k]).match(/MK[A-Z]+|mkreltype|mkbondtype/g).filter((x) => kindOf(k) !== 'relationship' || !PEOPLE_WORDS.has(x));
  const seen = (v, words) => { const s = JSON.stringify(v ?? null).toLowerCase(); return words.filter((x) => s.includes(x.toLowerCase())); };
  let pub;
  /** The reads: the listed read, the import read, the players' read (the row shared throughout), and the shared campaign
   * map's member (the chair's ruling by message, D.4: E1 reaches it, though the map's own work is tabled). */
  const reads = async () => {
    const g = await w.gallery(pub);
    const i = await w.imported(pub);
    await w.owner('select public.share_settlement_unlisted($1)', [T]);
    const p = await w.players((await w.q('select unlisted_slug from public.settlements where id = $1', [T]))[0].unlisted_slug);
    await w.owner('select public.publish_settlement($1)', [T]);
    const m = (await w.anon("select public.get_gallery_map('e1-realm') as out"))[0].out;
    return { listed: g, import: i, players: p, "the map's member": (m?.members || [])[0]?.settlement };
  };
  beforeAll(async () => {
    w = await boot();
    await w.q(`insert into public.settlements(id, user_id, name, tier, data, gallery_importable) values ($1, $2, 'Card Ford', 'town', $3::jsonb, true)`,
      [T, OWNER, JSON.stringify(TOWN5)]);
    await w.owner('select public.publish_settlement($1)', [T]);
    pub = (await w.q('select public_slug from public.settlements where id = $1', [T]))[0].public_slug;
    await w.q(`insert into public.saved_maps (user_id, name, share_kind, gallery_share_campaign, map_data, is_public, public_slug)
      values ($1, 'Realm', 'map_with_campaign', true, $2::jsonb, true, 'e1-realm')`, [OWNER, JSON.stringify({ campaign: { settlementIds: [T] } })]);
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('each kind, its eye closed alone, on every read: its name alone, or nothing where it has no name', async () => {
    const open = await reads();
    for (const [road, v] of Object.entries(open)) {
      for (const k of Object.keys(CARDS)) expect(seen(v, wordsOf(k)), `positive control: ${road}, ${k} open`).toEqual(wordsOf(k));
    }
    for (const k of Object.keys(CARDS)) {
      await w.owner('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1',
        [T, JSON.stringify(writeShareVeil({}, [{ address: address(k), hidden: true }]))]);
      for (const [road, v] of Object.entries(await reads())) {
        expect(seen(v, wordsOf(k)), `${road}: ${k} closed`).toEqual([]);
        if (NAMED[k]) expect(seen(v, [NAMED[k]]), `${road}: ${k} closed keeps its name`).toEqual([NAMED[k]]);
        // (E) an open tie keeps itself when one of its people is closed
        if (kindOf(k) === 'npc') expect(seen(v, wordsOf('relationship2')), `${road}: ${k} closed, the open tie stays`).toEqual(wordsOf('relationship2'));
      }
      await w.owner("update public.settlements set gallery_member_overrides = '{}'::jsonb where id = $1", [T]);
      await pressKeepingFrozen(w, T);
    }
  });

  // the chair's ruling by message (E1 card by card, D.1): the frozen page is a fourth road
  it('each kind, its eye closed alone, on the frozen page: its name alone, or nothing where it has no name', async () => {
    const frozen = { mode: 'snapshot', at: '2026-12-01T00:00:00.000Z', snapshot: JSON.parse(JSON.stringify(TOWN5)) };
    const veil = (deltas) => w.owner('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1',
      [T, JSON.stringify(writeShareVeil({}, deltas, frozen))]);
    const page = async () => (await w.gallery(pub))?.gallery_member_overrides?.$veil?.snapshot;
    await veil([]);
    await pressKeepingFrozen(w, T);
    const open = await page();
    for (const k of Object.keys(CARDS)) expect(seen(open, wordsOf(k)), `positive control: the frozen page, ${k} open`).toEqual(wordsOf(k));
    for (const k of Object.keys(CARDS)) {
      for (const pressed of [false, true]) {
        await veil([{ address: address(k), hidden: true }]);
        if (pressed) await pressKeepingFrozen(w, T);
        const v = await page();
        expect(v, `the frozen page is served: ${k}`).toBeTruthy();
        expect(seen(v, wordsOf(k)), `the frozen page: ${k} closed, ${pressed ? 'pressed' : 'not pressed'}`).toEqual([]);
        if (NAMED[k]) expect(seen(v, [NAMED[k]]), `the frozen page: ${k} closed keeps its name`).toEqual([NAMED[k]]);
      }
      await veil([]);
      await pressKeepingFrozen(w, T);
    }
    await w.owner("update public.settlements set gallery_member_overrides = '{}'::jsonb where id = $1", [T]);
    await pressKeepingFrozen(w, T);
  });
});

describe("the chair's ruling by message (E1 card by card): a field taken back inside a CLOSED card is not sent; the card's eye wins", () => {
  let w;
  const T = '00000000-0000-0000-0000-000000002260';
  const DESC = 'FACTION DESC SIERRA';
  const TOWN6 = {
    name: 'Wins Ford', tier: 'town',
    npcs: [{ id: 'r1', name: 'Jo', role: 'Reeve' }],
    powerStructure: { factions: [{ name: 'Wins Guild', category: 'trade', power: 2, description: DESC }] },
  };
  const GUILD = CARD_KINDS.faction.idOf(TOWN6.powerStructure.factions[0]);
  const card = { address: `card:faction:${GUILD}`, hidden: true };
  const field = { address: `field:faction:${GUILD}:description`, hidden: false };
  const set = (sql, args = []) => w.owner(`update public.settlements set ${sql} where id = $1`, [T, ...args]);
  const veil = (deltas, mode = {}) => set('gallery_member_overrides = $2::jsonb', [JSON.stringify(writeShareVeil({}, deltas, mode))]);
  const press = () => pressKeepingFrozen(w, T);
  let pub;
  const reads = async () => {
    const g = await w.gallery(pub);
    const i = await w.imported(pub);
    await w.owner('select public.share_settlement_unlisted($1)', [T]);
    const p = await w.players((await w.q('select unlisted_slug from public.settlements where id = $1', [T]))[0].unlisted_slug);
    await w.owner('select public.publish_settlement($1)', [T]);
    return { listed: g, import: i, players: p };
  };
  beforeAll(async () => {
    w = await boot();
    await w.q(`insert into public.settlements(id, user_id, name, tier, data, gallery_importable) values ($1, $2, 'Wins Ford', 'town', $3::jsonb, true)`,
      [T, OWNER, JSON.stringify(TOWN6)]);
    await w.owner('select public.publish_settlement($1)', [T]);
    pub = (await w.q('select public_slug from public.settlements where id = $1', [T]))[0].public_slug;
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('on every read, in either order, pressed or not: the description is not sent, the card\'s name is', async () => {
    await veil([]);
    await press();
    for (const [road, v] of Object.entries(await reads())) expect(said(v, [DESC]), `positive control: ${road}, the card open`).toEqual([DESC]);
    for (const order of [[card, field], [field, card]]) {
      await veil(order);
      for (const pressed of [false, true]) {
        if (pressed) await press();
        for (const [road, v] of Object.entries(await reads())) {
          const at = `${road}, ${order[0] === card ? 'card then field' : 'field then card'}, ${pressed ? 'pressed' : 'not pressed'}`;
          expect(said(v, [DESC]), at).toEqual([]);
          expect(said(v, ['Wins Guild']), `${at}: the name`).toEqual(['Wins Guild']);
        }
      }
    }
    await veil([]);
    await press();
  });

  it('on the frozen page, in either order: the description is not sent, the card\'s name is', async () => {
    const frozen = { mode: 'snapshot', at: '2026-12-01T00:00:00.000Z', snapshot: JSON.parse(JSON.stringify(TOWN6)) };
    await veil([], frozen);
    await press();
    expect(said((await w.gallery(pub))?.gallery_member_overrides, [DESC]), 'positive control: the frozen page, the card open').toEqual([DESC]);
    for (const order of [[card, field], [field, card]]) {
      await veil(order, frozen);
      for (const pressed of [false, true]) {
        if (pressed) await press();
        const page = (await w.gallery(pub))?.gallery_member_overrides;
        expect(said(page, [DESC]), `the frozen page, ${pressed ? 'pressed' : 'not pressed'}`).toEqual([]);
        expect(said(page, ['Wins Guild']), 'the frozen page keeps the name').toEqual(['Wins Guild']);
      }
    }
    await veil([]);
    await press();
  });
});

describe("the chair's ruling by message (E1 card by card, D.2): a closed house of crime and a closed hidden house send nothing, name included", () => {
  let w;
  // RE-AIMED (B) (EDIT MODE 15): its example houses are of the classes a share holds back to start with
  // (a criminal house and a clandestine one), so it reads a copy from before, every assertion kept; its twin on the pressed copy stands at its foot.
  const T = '00000000-0000-0000-0000-000000002261';
  const HOUSES = {
    crime: { name: 'Nightjar Market', category: 'criminal', description: 'MKCRIMEDESC' },
    hidden: { name: 'Underreed Vault', category: 'economic', facets: { institutionFunction: 'clandestine' }, description: 'MKHIDDENDESC' },
  };
  const TOWN7 = {
    name: 'House Ford', tier: 'town',
    npcs: [{ id: 's1', name: 'Kit', role: 'Reeve' }],
    institutions: [{ name: 'Reed Mill', category: 'economic', description: 'MKOPENMILL' }, HOUSES.crime, HOUSES.hidden],
  };
  const address = (k) => `card:institution:${CARD_KINDS.institution.idOf(HOUSES[k])}`;
  const words = (k) => [HOUSES[k].name, HOUSES[k].description];
  const frozen = { mode: 'snapshot', at: '2026-12-01T00:00:00.000Z', snapshot: JSON.parse(JSON.stringify(TOWN7)) };
  const set = (sql, args = []) => w.owner(`update public.settlements set ${sql} where id = $1`, [T, ...args]);
  const veil = (deltas, mode = {}) => set('gallery_member_overrides = $2::jsonb', [JSON.stringify(writeShareVeil({}, deltas, mode))]);
  const press = async () => { await pressKeepingFrozen(w, T); await unpress(w, T); };
  let pub;
  /** The four roads: the listed read, the import read, the players' read, the frozen page. */
  const roads = async (deltas) => {
    await veil(deltas, frozen);
    const g = await w.gallery(pub);
    const i = await w.imported(pub);
    await w.owner('select public.share_settlement_unlisted($1)', [T]);
    const p = await w.players((await w.q('select unlisted_slug from public.settlements where id = $1', [T]))[0].unlisted_slug);
    await w.owner('select public.publish_settlement($1)', [T]);
    return { listed: g?.data, import: i, players: p, 'the frozen page': g?.gallery_member_overrides?.$veil?.snapshot };
  };
  beforeAll(async () => {
    w = await boot();
    await w.q(`insert into public.settlements(id, user_id, name, tier, data, gallery_importable) values ($1, $2, 'House Ford', 'town', $3::jsonb, true)`,
      [T, OWNER, JSON.stringify(TOWN7)]);
    await w.owner('select public.publish_settlement($1)', [T]);
    pub = (await w.q('select public_slug from public.settlements where id = $1', [T]))[0].public_slug;
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('each house, its eye opened then closed, on every road: nothing of it, name included; the open house is served', async () => {
    const opened = Object.keys(HOUSES).map((k) => ({ address: address(k), hidden: false }));
    await veil(opened, frozen);
    await press();
    for (const [road, v] of Object.entries(await roads(opened))) {
      for (const k of Object.keys(HOUSES)) expect(said(v, words(k)), `positive control: ${road}, the ${k} house opened`).toEqual(words(k));
    }
    for (const k of Object.keys(HOUSES)) {
      const closed = opened.map((d) => (d.address === address(k) ? { ...d, hidden: true } : d));
      for (const pressed of [false, true]) {
        if (pressed) { await veil(closed, frozen); await press(); }
        for (const [road, v] of Object.entries(await roads(closed))) {
          expect(v, `${road} is served`).toBeTruthy();
          expect(said(v, words(k)), `${road}: the ${k} house closed, ${pressed ? 'pressed' : 'not pressed'}`).toEqual([]);
          expect(said(v, ['MKOPENMILL']), `${road}: the open house`).toEqual(['MKOPENMILL']);
        }
      }
      await veil(opened, frozen);
      await press();
    }
  });

  it('(B) (EDIT MODE 15) the twin: on the pressed copy each house, its eye written open, is not sent on any road; the open house is served', async () => {
    const opened = Object.keys(HOUSES).map((k) => ({ address: address(k), hidden: false }));
    await veil(opened, frozen);
    await pressKeepingFrozen(w, T);
    for (const [road, v] of Object.entries(await roads(opened))) {
      expect(v, `${road} is served`).toBeTruthy();
      for (const k of Object.keys(HOUSES)) expect(said(v, words(k)), `${road}: the ${k} house, written open`).toEqual([]);
      expect(said(v, ['MKOPENMILL']), `${road}: the open house`).toEqual(['MKOPENMILL']);
    }
  });
});

describe("the chair's ruling by message (G (c)): an open card that carries a closed house of crime or hidden house sends none of it", () => {
  let w;
  // RE-AIMED (B) (EDIT MODE 15): its example houses are of the classes a share holds back to start with
  // (a criminal house and a clandestine one), so it reads a copy from before, every assertion kept; its twin on the pressed copy stands at its foot.
  const T = '00000000-0000-0000-0000-000000002263';
  const HOUSES = {
    crime: { name: 'Nightjar Market', category: 'criminal', description: 'MKCRIMEDESC' },
    hidden: { name: 'Underreed Vault', category: 'economic', facets: { institutionFunction: 'clandestine' }, description: 'MKHIDDENDESC' },
  };
  /** Each house's planted spelling. */
  const SPELT = { crime: 'nightjar', hidden: 'underreed' };
  // each house carried by open cards: a person who fronts it, a tie, a power's members
  const TOWN8 = {
    name: 'Front Ford', tier: 'town',
    npcs: [
      { id: 's1', name: 'Kit', role: 'Reeve' },
      { id: 'npc_nightjar_market', name: 'Fen', role: 'Fence', title: 'the fence', institution: { kind: 'house', key: 'Nightjar Market', family: 'Nightjar Market', title: 'the fence', veiled: false } },
      { id: 'npc_underreed_vault', name: 'Wren', role: 'Keeper', institution: { kind: 'house', key: 'Underreed Vault', family: 'Underreed Vault', veiled: false } },
    ],
    institutions: [{ name: 'Reed Mill', category: 'economic', description: 'MKOPENMILL' }, HOUSES.crime, HOUSES.hidden],
    relationships: [
      { id: 'tie_npc_nightjar_market', from: 'npc_nightjar_market', to: 's1', npc1Name: 'Fen', npc1Role: 'the fence', npc2Name: 'Kit', npc2Role: 'Reeve', type: 'rivals', typeName: 'Rivals', description: 'MKFENTIE' },
      { id: 'tie_npc_underreed_vault', from: 's1', to: 'npc_underreed_vault', npc1Name: 'Kit', npc1Role: 'Reeve', npc2Name: 'Wren', npc2Role: 'Keeper', type: 'allies', typeName: 'Allies', description: 'MKWRENTIE' },
    ],
    powerStructure: { factions: [{ faction: 'Low Hands', power: 2, category: 'criminal', members: [
      { id: 'npc_nightjar_market', name: 'Fen', institution: 'Nightjar Market' }, { id: 'npc_underreed_vault', name: 'Wren', institution: 'Underreed Vault' }] }] },
  };
  const ENTRIES = { npc_nightjar_market: { allowImport: false }, npc_underreed_vault: { allowImport: false } };
  const address = (k) => `card:institution:${CARD_KINDS.institution.idOf(HOUSES[k])}`;
  const frozen = { mode: 'snapshot', at: '2026-12-01T00:00:00.000Z', snapshot: JSON.parse(JSON.stringify(TOWN8)) };
  const veil = (deltas) => w.owner('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1',
    [T, JSON.stringify(writeShareVeil(JSON.parse(JSON.stringify(ENTRIES)), deltas, frozen))]);
  const press = async () => { await pressKeepingFrozen(w, T); await unpress(w, T); };
  const seen = (v, words) => { const s = JSON.stringify(v ?? null).toLowerCase(); return words.filter((x) => s.includes(x.toLowerCase())); };
  let pub;
  /** Every road whole: the listed read (its record, its hides, its frozen page), the import read, the players' read. */
  const roads = async () => {
    const g = await w.gallery(pub);
    const i = await w.imported(pub);
    await w.owner('select public.share_settlement_unlisted($1)', [T]);
    const p = await w.players((await w.q('select unlisted_slug from public.settlements where id = $1', [T]))[0].unlisted_slug);
    await w.owner('select public.publish_settlement($1)', [T]);
    return { listed: g?.data, 'the listed hides': { ...g?.gallery_member_overrides, $veil: { ...g?.gallery_member_overrides?.$veil, snapshot: null } },
      'the frozen page': g?.gallery_member_overrides?.$veil?.snapshot, import: i, players: p };
  };
  beforeAll(async () => {
    w = await boot();
    await w.q(`insert into public.settlements(id, user_id, name, tier, data, gallery_importable) values ($1, $2, 'Front Ford', 'town', $3::jsonb, true)`,
      [T, OWNER, JSON.stringify(TOWN8)]);
    await w.owner('select public.publish_settlement($1)', [T]);
    pub = (await w.q('select public_slug from public.settlements where id = $1', [T]))[0].public_slug;
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('each house closed, pressed or not, on every road: nothing spells it; the people who front it and their ties stay, by name', async () => {
    const opened = Object.keys(HOUSES).map((k) => ({ address: address(k), hidden: false }));
    await veil(opened);
    await press();
    const open = await roads();
    for (const road of ['listed', 'the frozen page', 'import', 'players']) {
      for (const k of Object.keys(HOUSES)) expect(seen(open[road], [SPELT[k]]), `positive control: ${road}, the ${k} house opened`).toEqual([SPELT[k]]);
    }
    expect(seen(open['the listed hides'], Object.values(SPELT)), 'positive control: the listed hides, each front\'s entry').toEqual(Object.values(SPELT));
    for (const k of Object.keys(HOUSES)) {
      const closed = opened.map((d) => (d.address === address(k) ? { ...d, hidden: true } : d));
      for (const pressed of [false, true]) {
        await veil(closed);
        if (pressed) await press();
        for (const [road, v] of Object.entries(await roads())) {
          expect(seen(v, [SPELT[k]]), `${road}: the ${k} house closed, ${pressed ? 'pressed' : 'not pressed'}`).toEqual([]);
          if (road === 'the listed hides') continue;
          expect(seen(v, ['Fen', 'Wren', 'MKFENTIE', 'MKWRENTIE']), `${road}: the fronts and their ties stay`).toEqual(['Fen', 'Wren', 'MKFENTIE', 'MKWRENTIE']);
        }
      }
      await veil(opened);
      await press();
    }
  });

  it('(B) (EDIT MODE 15) the twin: on the pressed copy each house, its eye written open, is spelt on no road; the fronts and their ties stay', async () => {
    await veil(Object.keys(HOUSES).map((k) => ({ address: address(k), hidden: false })));
    await pressKeepingFrozen(w, T);
    for (const [road, v] of Object.entries(await roads())) {
      expect(seen(v, Object.values(SPELT)), `${road}: written open, pressed`).toEqual([]);
      if (road === 'the listed hides') continue;
      expect(seen(v, ['Fen', 'Wren', 'MKFENTIE', 'MKWRENTIE']), `${road}: the fronts and their ties stay`).toEqual(['Fen', 'Wren', 'MKFENTIE', 'MKWRENTIE']);
    }
  });
});

describe("the chair's ruling by message (F): no served key names a person the same read does not send, closed or not", () => {
  let w;
  const T = '00000000-0000-0000-0000-000000002264';
  const PEOPLE = [
    { id: 'c1', name: 'Ana', role: 'Reeve' },
    { name: 'Bo Plain', role: 'Carter' },
    { id: 'npc_mkcovertid', name: 'Mkcovert Hale', role: 'Spy', covert: true },
    { name: 'Mknameonly Covert', role: 'Spy', covert: true },
    { id: 'npc_mkclosedid', name: 'Dee Shut', role: 'Clerk' },
  ];
  const TOWN9 = { name: 'Key Ford', tier: 'town', npcs: PEOPLE, powerStructure: { factions: [{ faction: 'Key Guild', power: 1, members: [{ id: 'npc_mkmemberid', name: 'Mkmember Covert', covert: true }] }] } };
  const key = (n) => galleryMemberKey(n);
  // an import setting (not closed) for every person, and the last open person's eye closed by its entry
  const ENTRIES = Object.fromEntries([...PEOPLE, TOWN9.powerStructure.factions[0].members[0]].map((n) => [key(n), { allowImport: false }]));
  ENTRIES[key(PEOPLE[4])] = { revealDm: false, allowImport: false };
  const frozen = { mode: 'snapshot', at: '2026-12-01T00:00:00.000Z', snapshot: JSON.parse(JSON.stringify(TOWN9)) };
  let pub;
  /** Each road: the record it sends and the hides it sends beside it. */
  const roads = async () => {
    const g = await w.gallery(pub);
    const i = await w.imported(pub);
    await w.owner('select public.share_settlement_unlisted($1)', [T]);
    const p = await w.players((await w.q('select unlisted_slug from public.settlements where id = $1', [T]))[0].unlisted_slug);
    await w.owner('select public.publish_settlement($1)', [T]);
    return {
      listed: { records: [g?.data, g?.gallery_member_overrides?.$veil?.snapshot], hides: g?.gallery_member_overrides, whole: g },
      import: { records: [i?.data], hides: {}, whole: i },
      players: { records: [p?.dossier], hides: p?.gallery_member_overrides, whole: p },
    };
  };
  /** The people a record sends, with every key that names them (their own id, or their name). */
  const namesOf = (rec) => {
    const people = [...(rec?.npcs || []), ...(rec?.powerStructure?.factions || []).flatMap((f) => f?.members || [])].filter((n) => n && typeof n === 'object');
    return new Set(people.flatMap((n) => [galleryMemberKey(n), galleryMemberKey({ ...n, id: undefined })]));
  };
  beforeAll(async () => {
    w = await boot();
    await w.q(`insert into public.settlements(id, user_id, name, tier, data, gallery_importable, gallery_member_overrides)
      values ($1, $2, 'Key Ford', 'town', $3::jsonb, true, $4::jsonb)`, [T, OWNER, JSON.stringify(TOWN9), JSON.stringify(ENTRIES)]);
    await w.owner('select public.publish_settlement($1)', [T]);
    pub = (await w.q('select public_slug from public.settlements where id = $1', [T]))[0].public_slug;
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('a covert person with an entry that is not closed rides no key, on any road, live or frozen; an open person\'s entry still rides', async () => {
    for (const mode of [{}, frozen]) {
      await w.owner('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1',
        [T, JSON.stringify(writeShareVeil(JSON.parse(JSON.stringify(ENTRIES)), [], mode))]);
      await w.owner('select public.update_shared_page($1)', [T]);
      const r = await roads();
      expect(Object.keys(r.listed.hides || {}), `positive control: an open person's entry rides (${mode.mode || 'live'})`).toContain('c1');
      for (const [road, v] of Object.entries(r)) {
        expect(said(JSON.stringify(v.whole ?? null).toLowerCase(), ['mkcovert', 'mknameonly', 'mkmember']), `${road} (${mode.mode || 'live'}): a covert person`).toEqual([]);
      }
    }
  });

  it('the sweep: every person of the fixture, each road: a served key names a person that road sends', async () => {
    for (const mode of [{}, frozen]) {
      await w.owner('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1',
        [T, JSON.stringify(writeShareVeil(JSON.parse(JSON.stringify(ENTRIES)), [], mode))]);
      await w.owner('select public.update_shared_page($1)', [T]);
      for (const [road, v] of Object.entries(await roads())) {
        const sent = new Set(v.records.flatMap((rec) => [...namesOf(rec)]));
        for (const n of [...PEOPLE, TOWN9.powerStructure.factions[0].members[0]]) {
          const k = key(n);
          if (Object.keys(v.hides || {}).includes(k)) expect(sent.has(k), `${road} (${mode.mode || 'live'}): the key of ${n.name} names a person the road sends`).toBe(true);
        }
      }
    }
  });
});

describe('Y-7 point 6: the Sharing fields reach readers only at the press; Stop sharing acts at once', () => {
  let w;
  const T = '00000000-0000-0000-0000-000000002262';
  const FIELDS = (n) => ({ gallery_title: `TITLE ${n}`, gallery_summary: `SUMMARY ${n}`, gallery_description: `<p>DESCRIPTION ${n}</p>`,
    gallery_image_url: `https://example.com/cover-${n}.webp`, gallery_image_alt: `ALT ${n}`, gallery_tags: [`tag${n}`] });
  const write = (f) => w.owner(`update public.settlements set gallery_title = $2, gallery_summary = $3, gallery_description = $4,
    gallery_image_url = $5, gallery_image_alt = $6, gallery_tags = $7 where id = $1`,
  [T, f.gallery_title, f.gallery_summary, f.gallery_description, f.gallery_image_url, f.gallery_image_alt, f.gallery_tags]);
  let pub;
  /** What each reader serves of the Sharing fields: the listed read, the tiles (the list and the maker's other towns), the summaries read. */
  const served = async () => {
    const g = await w.gallery(pub);
    const tile = (await w.q('select name, gallery_description, gallery_image_url, gallery_image_alt, gallery_tags from public._gallery_public_tile_rows() where id = $1', [T]))[0] ?? null;
    const sum = (await w.anon('select * from public.get_gallery_summaries($1)', [[pub]]))[0] ?? null;
    return { listed: g && [g.gallery_description, g.gallery_image_url, g.gallery_image_alt, g.gallery_tags], tiles: tile, summaries: sum };
  };
  beforeAll(async () => {
    w = await boot();
    await w.q(`insert into public.settlements(id, user_id, name, tier, data) values ($1, $2, 'Field Ford', 'town', $3::jsonb)`,
      [T, OWNER, JSON.stringify({ name: 'Field Ford', tier: 'town', npcs: [] })]);
    await write(FIELDS('ONE'));
    await w.owner('select public.publish_settlement($1)', [T]);
    pub = (await w.q('select public_slug from public.settlements where id = $1', [T]))[0].public_slug;
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('each field, on every reader: as at the press until the next press; then the new; nothing once sharing stops', async () => {
    const said1 = (v, n) => said(v, Object.values(FIELDS(n)).flat());
    const first = await served();
    for (const [road, v] of Object.entries(first)) expect(said1(v, 'ONE').length, `positive control: ${road} serves the fields at the share`).toBeGreaterThan(0);
    expect(said1(first.tiles, 'ONE'), 'the tiles: every field').toEqual(['TITLE ONE', '<p>DESCRIPTION ONE</p>', 'https://example.com/cover-ONE.webp', 'ALT ONE', 'tagONE']);
    expect(said1(first.summaries, 'ONE'), 'the summaries read').toEqual(['SUMMARY ONE']);
    await write(FIELDS('TWO'));
    for (const [road, v] of Object.entries(await served())) {
      expect(said1(v, 'TWO'), `${road}: a change waits for the press`).toEqual([]);
      expect(said1(v, 'ONE'), `${road}: as at the press`).toEqual(said1(first[road], 'ONE'));
    }
    await w.owner('select public.update_shared_page($1)', [T]);
    for (const [road, v] of Object.entries(await served())) {
      expect(said1(v, 'TWO').length, `${road}: at the press`).toBeGreaterThan(0);
      expect(said1(v, 'ONE'), `${road}: the old fields leave at the press`).toEqual([]);
    }
    await w.owner('select public.stop_sharing_settlement($1)', [T]);
    const stopped = await served();
    expect(stopped, 'Stop sharing acts at once').toEqual({ listed: null, tiles: null, summaries: null });
  });
});

describe("the chair's ruling by message (G (d)): the server's test of a house the veil may hide whole equals the client's", () => {
  let w;
  beforeAll(async () => { w = await boot(); }, PGLITE_BOOT_TIMEOUT_MS);

  it('over every house the catalogue makes, every house a town is born with, and every declared spelling', async () => {
    const rows = Object.entries(institutionalCatalog).flatMap(([tier, shelves]) => Object.values(shelves)
      .flatMap((g) => Object.entries(g).map(([name, row]) => ({ name, tier, ...row }))));
    const born = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'].flatMap((settType) => [1, 2]
      .flatMap((n) => generateSettlementPipeline({ settType }, null, { seed: `g-d-${settType}-${n}`, customContent: {} }).institutions || []));
    const INFO = ['info_calibration', 'info_query', 'info_feed', 'info_plant'];
    const spellings = [
      ...['criminal', 'Criminal', 'CRIMINAL', 'economic', '', 7, null].flatMap((c) => [{ category: c }, { priorityCategory: c }]),
      ...[['clandestine', 'clandestine'], ['institutionFunction', 'clandestine'], ['subterranean', 'subterranean'],
        ['clandestine', 'open'], ['institutionFunction', 'heals'], ['subterranean', 'none'], ['clandestine', ''], ['institutionFunction', 5]]
        .flatMap(([k, v]) => [{ facets: { [k]: v } }, { tags: [`facet:${k}:${v}`] }, { facets: { [k]: '' }, tags: [`facet:${k}:${v}`] },
          { facets: { [k]: v }, tags: [`facet:${k}:other`] }, { tags: [`facet:${k}:`] }, { facets: [v] }, { tags: [`facet:${k}:${v}`, `facet:${k}:x`] }]),
      ...INFO.flatMap((key) => [
        { serviceKeys: [key], tags: ['brokerage', 'criminal'] }, { serviceKeys: [key], tags: ['brokerage'] }, { serviceKeys: [key], tags: ['criminal'] },
        { serviceKeys: [key] }, { serviceKeys: key, tags: ['brokerage', 'criminal'] }, { serviceKeys: [key, null, 3], tags: ['brokerage', 'criminal', 4] }]),
      { serviceKeys: ['info_other'], tags: ['brokerage', 'criminal'] }, { serviceKeys: [null], tags: ['brokerage', 'criminal'] },
      { tags: 'criminal' }, { facets: 'clandestine' }, {},
    ].map((x, i) => ({ name: `Spelled ${i}`, ...x }));
    const houses = [...rows, ...born, ...spellings];
    const client = houses.map((h) => isHideableHouse(h));
    expect(client.filter(Boolean).length, 'positive control: some houses may be hidden whole').toBeGreaterThan(10);
    expect(client.filter((x) => !x).length, 'positive control: some may not').toBeGreaterThan(10);
    expect(born.some((h) => isHideableHouse(h)), 'positive control: a town is born with such a house').toBe(true);
    const server = (await w.q('select public._hideable_house(h) as v from jsonb_array_elements($1::jsonb) with ordinality as t(h, n) order by n',
      [JSON.stringify(houses)])).map((r) => r.v === true);
    const differ = houses.filter((h, i) => client[i] !== server[i]).map((h) => JSON.stringify(h).slice(0, 160));
    expect(differ).toEqual([]);
  });
});

/** The safety list's label of a house of crime, read from the engine's own table (safetyProfile.js :: CRIMINAL_INST_LABELS),
 * keyed by catalogue id (the canonical name's catalogue id), else by name. Read from the source, so a label added there reds the
 * parity case below until the server's table holds it too. */
const ENGINE_CRIME_LABELS = (() => {
  const src = readFileSync(new URL('../../src/generators/safetyProfile.js', import.meta.url), 'utf8');
  const body = src.slice(src.indexOf('const CRIMINAL_INST_LABELS = {'), src.indexOf('};', src.indexOf('const CRIMINAL_INST_LABELS = {')));
  return [...body.matchAll(/^\s*(["'])(.+?)\1:\s*(["'])(.+?)\3,?\s*$/gm)].map((m) => ({ canon: m[2], label: m[4] }));
})();
const CRIME_LABELS = Object.fromEntries(ENGINE_CRIME_LABELS.map(({ canon, label }) => [catalogIdForName(canon), label.toLowerCase()]));
const labelOf = (h) => (h?.catalogId ? CRIME_LABELS[h.catalogId] : CRIME_LABELS[catalogIdForName(String(h?.name ?? ''))]) ?? null;
const SMUGGLING_HOOKS = new Set([
  'The smuggling network is moving something unusual this week, not the normal contraband. Someone wants to know what it is before it arrives.',
  'A smuggler wants one crate moved quietly and will pay well, but will not say what is in it.',
  'The smugglers have stopped moving their usual goods this week, and nobody can say why.',
  'A smuggled load went missing on the way in, and the people who paid for it are asking questions.',
  'The smugglers have gone quiet since the siege closed the roads, and someone wants to know what their last load was.',
  'The last smuggled load before the siege went missing, and the people who paid for it are asking questions.']);
const NETWORK_THEFT = 'Hunger-driven theft of food, livestock, and stored goods. Enforcement struggles to distinguish survival crime from organised theft.';
const NO_NETWORK_THEFT = 'Theft driven by economic desperation rather than organization. No criminal infrastructure: just too many people with too little, doing what they must to survive.';

describe("the chair's ruling by message on EDIT MODE 5's find: a closed house of crime or hidden house, swept over generated towns", () => {
  let w;
  // RE-AIMED (B) (EDIT MODE 15): its example houses are of the classes a share holds back to start with (the generated towns'
  // houses of crime and hidden houses), so it reads a copy from before, every assertion kept; its twin on the pressed copy stands
  // inside each town's turn.
  const isHouse = (h) => h && typeof h === 'object' && isHideableHouse(h);
  /** Generated towns of every tier, two seeds each, that hold a house the veil may hide whole. */
  const TOWNS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'].flatMap((settType) => [0, 1]
    .map((n) => generateSettlementPipeline({ settType }, null, { seed: `sweep-${settType}-${n}`, customContent: {} })))
    .filter((t) => (t.institutions || []).some(isHouse));
  const KINDS = { hasCriminalInst: ["thieves' guild", 'black market', 'smuggling', 'assassins', 'street gang', 'front business', 'gambling den', 'underground city', 'multiple criminal'],
    hasThievesGuild: ["thieves' guild chapter", "thieves' guild (powerful)"], hasBlackMarket: ['black market', 'black market bazaar'],
    hasSmuggling: ['smuggling network', 'smuggling operation'], hasGangInfra: ['multiple criminal', 'street gang'] };
  const strings = (v, out = []) => { if (v && typeof v === 'object') { for (const x of Object.values(v)) strings(x, out); } else if (typeof v === 'string') out.push(v); return out; };
  /** What a served document still tells of the closed houses: a string that is a house's name or catalogue id, a kind flag no
   * served name gives, a crime its kind alone gives. */
  const tells = (doc, houses, town) => {
    const out = [];
    // the chair's ruling by message (12:37 UTC): a service a closed house offers leaves whole; one an open house offers stays
    const shut = new Set(houses.map((h) => String(h.name).toLowerCase()));
    for (const [cat, list] of Object.entries(town?.availableServices || {})) {
      if (!Array.isArray(list)) continue;
      const key = (s) => `${s?.name}|${s?.desc}`;
      const kept = list.filter((s) => s && !shut.has(String(s.institution).toLowerCase()));
      const gone = list.filter((s) => s && shut.has(String(s.institution).toLowerCase()) && !kept.some((k) => k.name === s.name));
      for (const s of doc?.availableServices?.[cat] || []) {
        if (s && gone.some((g) => key(g) === key(s) || (s.desc != null && g.desc === s.desc && !kept.some((k) => k.desc === s.desc)))) out.push(`service: ${cat}`);
      }
    }
    const words = new Set(houses.flatMap((h) => [String(h.name).toLowerCase(), h.catalogId].filter(Boolean)));
    for (const s of strings(doc)) if (words.has(s.toLowerCase())) out.push(`string: ${s}`);
    const es = doc?.economicState;
    for (const inst of [es?.compound?.inst, es?.safetyProfile?.compound?.inst]) {
      if (!inst || typeof inst !== 'object') continue;
      const names = (inst.names || []).filter((x) => typeof x === 'string');
      for (const [flag, pats] of Object.entries(KINDS)) if (inst[flag] === true && !names.some((n) => pats.some((p) => n.includes(p)))) out.push(`kind: ${flag}`);
    }
    const sp = es?.safetyProfile?.compound?.inst;
    // the chair's ruling by message (16:02 UTC, (r)): a house of crime's label in the safety list is a copy of it, and a text
    // the closed houses alone decide reads as in a town without them
    const shown = (doc?.institutions || []).filter((h) => h && typeof h === 'object');
    const givenByShown = new Set(shown.map(labelOf).filter(Boolean));
    for (const h of houses) {
      const l = labelOf(h);
      if (l && !givenByShown.has(l) && (es?.safetyProfile?.criminalInstitutions || []).some((x) => String(x).toLowerCase() === l)) out.push(`label: ${l}`);
    }
    if (sp?.hasSmuggling !== true) for (const x of strings(doc)) if (SMUGGLING_HOOKS.has(x)) out.push('hook: smuggling');
    if (!institutionCategoryFlags(shown).hasCriminal) {
      for (const c of es?.safetyProfile?.crimeTypes || []) if (c?.type === 'Survival crime' && c?.desc === NETWORK_THEFT) out.push('survival: the network line');
    }
    for (const c of es?.safetyProfile?.crimeTypes || []) {
      if (c?.type === 'Smuggling' && sp?.hasSmuggling !== true) out.push('crime: Smuggling');
      if (c?.type === 'Street gang activity' && sp?.hasGangInfra !== true) out.push('crime: Street gang activity');
    }
    return out;
  };
  beforeAll(async () => { w = await boot(); }, PGLITE_BOOT_TIMEOUT_MS);

  it('each town, every such house closed, on every road and the frozen page; then each house closed alone: nothing tells it', async () => {
    expect(TOWNS.length, 'positive control: generated towns hold such houses').toBeGreaterThan(4);
    const listed = TOWNS.flatMap((t) => t.economicState?.safetyProfile?.criminalInstitutions || []).map((x) => String(x).toLowerCase());
    expect(listed.filter((x) => !Object.values(CRIME_LABELS).includes(x)), 'the label table covers every listed label').toEqual([]);
    expect(TOWNS.some((t) => t.institutions.some((h) => isHouse(h) && labelOf(h) && labelOf(h) !== String(h.name).toLowerCase())),
      'positive control: a house whose label is not its name').toBe(true);
    let opened = 0;
    let services = 0;
    for (const [n, town] of TOWNS.entries()) {
      const T = `00000000-0000-0000-0000-0000000027${String(n).padStart(2, '0')}`;
      const houses = town.institutions.filter(isHouse);
      const frozen = { mode: 'snapshot', at: '2026-12-01T00:00:00.000Z', snapshot: town };
      const veil = (closed) => w.owner('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [T,
        JSON.stringify(writeShareVeil({}, houses.map((h) => ({ address: `card:institution:${CARD_KINDS.institution.idOf(h)}`, hidden: closed.includes(h) })), frozen))]);
      await w.q(`insert into public.settlements(id, user_id, name, tier, data, gallery_importable) values ($1, $2, $3, 'town', $4::jsonb, true)`,
        [T, OWNER, town.name, JSON.stringify(town)]);
      await w.owner('select public.publish_settlement($1)', [T]);
      const pub = (await w.q('select public_slug from public.settlements where id = $1', [T]))[0].public_slug;
      await veil([]);
      await pressKeepingFrozen(w, T);
      // (B) (EDIT MODE 15) the twin: on the pressed copy, every such house written open, nothing tells it on the listed read
      expect(tells((await w.gallery(pub))?.data, houses, town), `${town.name}: the pressed copy, every such house written open`).toEqual([]);
      await unpress(w, T);
      const told = tells((await w.gallery(pub))?.data, houses, town);
      if (told.length) opened += 1;
      if (told.some((x) => x.startsWith('service:'))) services += 1;
      await veil(houses);
      const g = await w.gallery(pub);
      const i = await w.imported(pub);
      await w.owner('select public.share_settlement_unlisted($1)', [T]);
      const p = await w.players((await w.q('select unlisted_slug from public.settlements where id = $1', [T]))[0].unlisted_slug);
      await w.owner('select public.publish_settlement($1)', [T]);
      const roads = { listed: g?.data, 'the frozen page': g?.gallery_member_overrides?.$veil?.snapshot, import: i?.data, players: p?.dossier };
      for (const [road, doc] of Object.entries(roads)) {
        expect(doc, `${town.name}: ${road} is served`).toBeTruthy();
        expect(tells(doc, houses, town), `${town.name}: ${road}, every such house closed`).toEqual([]);
      }
      for (const h of houses) {
        await veil([h]);
        const one = await w.gallery(pub);
        for (const [road, doc] of Object.entries({ listed: one?.data, 'the frozen page': one?.gallery_member_overrides?.$veil?.snapshot })) {
          expect(tells(doc, [h], town), `${town.name}: ${road}, ${h.name} closed alone`).toEqual([]);
        }
      }
    }
    expect(opened, 'positive control: an open house is told on the listed read').toBeGreaterThan(2);
    expect(services, 'positive control: an open house\'s services are served').toBeGreaterThan(0);
    // the chair's message of 17:12 UTC (c): the towns hold a smuggling hook. The governance lead and the network survival line
    // could not be made in 1,200 generated towns: the town of every such line below holds them.
    expect(TOWNS.filter((t) => (t.economicState?.safetyProfile?.plotHooks || []).some((h) => SMUGGLING_HOOKS.has(h))).length,
      'positive control: the towns hold a smuggling hook').toBeGreaterThan(0);
  }, 900_000);
});

describe("the chair's ruling by message (16:02 UTC, (r)): what the closed houses alone decide reads as in a town without them", () => {
  let w;
  // RE-AIMED (B) (EDIT MODE 15): its example houses are of the classes a share holds back to start with
  // (three houses of crime), so it reads a copy from before, every assertion kept; its twin on the pressed copy stands at its foot.
  const GUILD = { id: 'tg', name: 'The Velvet Hand', catalogId: 'thieves_guild_powerful', category: 'criminal' };
  const GANGS = { id: 'mc', name: 'Multiple criminal factions', catalogId: 'multiple_criminal_factions', category: 'criminal' };
  const SMUG = { id: 'sn', name: 'Smuggling network', catalogId: 'smuggling_network', category: 'criminal' };
  const MILL = { id: 'ml', name: 'Grist mill', catalogId: 'grist_mill', category: 'economy' };
  const LEAD = "The criminals are the government here. The thieves' guild keeps its own kind of order: protection is bought, and those who cannot pay go without.";
  const GOV = "The thieves' guild has filled the power vacuum left by absent or failed civil authority. It provides a form of order and extracts a price for it.";
  const RICH = "The thieves' guild is rich and well run: protection rackets, smuggling, and jobs done for whoever pays. With no reliable court system to fear, operations are conducted openly enough to be an open secret.";
  const HOOK = 'Someone is looking for a legitimate authority to settle a dispute. The only "authority" here is the guild.';
  const SMUG_HOOK = 'A smuggler wants one crate moved quietly and will pay well, but will not say what is in it.';
  const ROW = { source: "Thieves' Guild Revenue", percentage: 25, isCriminal: true,
    desc: 'Guild-run fencing, extortion and black-market trade bring money in here, but it goes to the criminals who run them and the treasury sees none of it.' };
  const row = (doc) => (doc?.economicState?.incomeSources || []).find((r) => r?.isCriminal);
  const inst = (houses) => ({ names: houses.map((h) => h.name.toLowerCase()),
    hasCriminalInst: true, hasThievesGuild: false, hasSmuggling: houses.includes(SMUG), hasGangInfra: houses.includes(GANGS) });
  const TOWN = {
    name: 'Coin Hollow', tier: 'town', config: { tier: 'town' },
    institutions: [GUILD, GANGS, SMUG, MILL],
    economicState: {
      compound: { inst: { ...inst([GUILD, GANGS, SMUG, MILL]), names: ["thieves' guild (powerful)", 'multiple criminal factions', 'smuggling network', 'grist mill'], hasThievesGuild: true } },
      incomeSources: [{ source: 'Grain tithe', percentage: 60, desc: 'A tithe on the mill.' }, ROW],
      safetyProfile: {
        compound: { inst: { ...inst([GUILD, GANGS, SMUG, MILL]), names: ["thieves' guild (powerful)", 'multiple criminal factions', 'smuggling network', 'grist mill'], hasThievesGuild: true } },
        safetyDesc: LEAD,
        blackMarketCapture: 25,
        criminalInstitutions: ["Thieves' Guild (Powerful)", 'Rival Gangs', 'Smuggling Network'],
        crimeTypes: [{ type: 'Criminal governance', desc: GOV }, { type: 'Organized guild crime', desc: RICH },
          { type: 'Survival crime', desc: NETWORK_THEFT }, { type: 'Famine theft', desc: NETWORK_THEFT }],
        plotHooks: [HOOK, SMUG_HOOK, 'A miller is short of grain.'],
      },
    },
  };
  const T = '00000000-0000-0000-0000-000000002901';
  beforeAll(async () => {
    w = await boot();
    await w.q(`insert into public.settlements(id, user_id, name, tier, data, gallery_importable) values ($1, $2, 'Coin Hollow', 'town', $3::jsonb, true)`,
      [T, OWNER, JSON.stringify(TOWN)]);
    await w.owner('select public.publish_settlement($1)', [T]);
    await pressBefore(w, T);
  }, PGLITE_BOOT_TIMEOUT_MS);
  // an opening waits for the press: each case presses after it sets its eyes
  const close = async (houses) => {
    await w.owner('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [T,
      JSON.stringify(writeShareVeil({}, [GUILD, GANGS, SMUG].map((h) => ({ address: `card:institution:${CARD_KINDS.institution.idOf(h)}`, hidden: houses.includes(h) }))))]);
    await pressBefore(w, T);
  };
  const roads = async () => {
    const pub = (await w.q('select public_slug from public.settlements where id = $1', [T]))[0].public_slug;
    const g = await w.gallery(pub);
    const i = await w.imported(pub);
    await w.owner('select public.share_settlement_unlisted($1)', [T]);
    const p = await w.players((await w.q('select unlisted_slug from public.settlements where id = $1', [T]))[0].unlisted_slug);
    await w.owner('select public.publish_settlement($1)', [T]);
    // the switch on "No" (Reveal DM), pressed and pressed back: the one road that serves the plot hooks
    await w.owner('update public.settlements set gallery_share_dm = true where id = $1', [T]);
    await pressBefore(w, T);
    const dm = await w.gallery(pub);
    await w.owner('update public.settlements set gallery_share_dm = false where id = $1', [T]);
    await pressBefore(w, T);
    return { listed: g?.data, import: i?.data, players: p?.dossier, 'listed, Reveal DM': dm?.data };
  };
  /** The plot hooks, on the one road that serves them; null elsewhere (a public road serves none). */
  const hooks = (road, sp) => (road === 'listed, Reveal DM' ? sp?.plotHooks : (expect(sp?.plotHooks, road).toBeUndefined(), null));

  it('every house open: each text is served as the maker\'s town holds it (the positive control)', async () => {
    await close([]);
    for (const [road, doc] of Object.entries(await roads())) {
      const sp = doc?.economicState?.safetyProfile;
      expect(sp?.safetyDesc, road).toBe(LEAD);
      expect(sp?.criminalInstitutions, road).toEqual(["Thieves' Guild (Powerful)", 'Rival Gangs', 'Smuggling Network']);
      expect(sp?.crimeTypes?.map((c) => c.desc), road).toEqual([GOV, RICH, NETWORK_THEFT, NETWORK_THEFT]);
      if (hooks(road, sp)) expect(sp.plotHooks, road).toEqual([HOOK, SMUG_HOOK, 'A miller is short of grain.']);
      expect(row(doc), road).toEqual(ROW);
    }
  });

  it('every house of crime closed: the guild\'s lines read as in a town without it, its row and the smuggling hook leave, the label leaves, the survival line has no network', async () => {
    await close([GUILD, GANGS, SMUG]);
    for (const [road, doc] of Object.entries(await roads())) {
      const sp = doc?.economicState?.safetyProfile;
      expect(sp?.safetyDesc, road).toBe('The criminals are the government here. Organized crime keeps its own kind of order: protection is bought, and those who cannot pay go without.');
      expect(sp?.criminalInstitutions ?? [], road).toEqual([]);
      // the chair's ruling A (16:30 UTC): the row stays, as computed, with the words a town without the houses reads
      expect(row(doc), road).toEqual({ ...ROW, source: 'Shadow Economy (untaxed)',
        desc: 'Untaxed trade, fencing and theft bring money in here, but none of it reaches the treasury.' });
      expect(sp?.crimeTypes, road).toEqual([
        { type: 'Criminal governance', desc: GOV.replace("The thieves' guild", 'Organized crime') },
        { type: 'Survival crime', desc: NO_NETWORK_THEFT }, { type: 'Famine theft', desc: NETWORK_THEFT }]);
      if (hooks(road, sp)) expect(sp.plotHooks, road).toEqual(['Someone is looking for a legitimate authority to settle a dispute. The only "authority" here is whoever holds this quarter.',
        'A miller is short of grain.']);
    }
  });

  it('the gangs closed alone: their label leaves (a label that is not the house\'s name); the guild\'s lines and the network line stay', async () => {
    await close([GANGS]);
    for (const [road, doc] of Object.entries(await roads())) {
      const sp = doc?.economicState?.safetyProfile;
      expect(sp?.criminalInstitutions, road).toEqual(["Thieves' Guild (Powerful)", 'Smuggling Network']);
      expect(row(doc), road).toEqual(ROW);
      expect(sp?.safetyDesc, road).toBe(LEAD);
      expect(sp?.crimeTypes?.map((c) => c.desc), road).toEqual([GOV, RICH, NETWORK_THEFT, NETWORK_THEFT]);
      if (hooks(road, sp)) expect(sp.plotHooks, road).toEqual([HOOK, SMUG_HOOK, 'A miller is short of grain.']);
    }
  });

  it('the guild closed alone, renamed by its maker: its label leaves by its catalogue id; the smuggling hook stays', async () => {
    await close([GUILD]);
    for (const [road, doc] of Object.entries(await roads())) {
      const sp = doc?.economicState?.safetyProfile;
      expect(sp?.criminalInstitutions, road).toEqual(['Rival Gangs', 'Smuggling Network']);
      expect(row(doc), road).toEqual({ ...ROW, source: 'Smuggling Network Revenue',
        desc: 'Smuggling, contraband and protection rackets bring money in here, but it goes to the criminals who run them and the treasury sees none of it.' });
      if (hooks(road, sp)) expect(sp.plotHooks, road).toEqual(['Someone is looking for a legitimate authority to settle a dispute. The only "authority" here is whoever holds this quarter.',
        SMUG_HOOK, 'A miller is short of grain.']);
      expect(sp?.crimeTypes?.map((c) => c.type), road).toEqual(['Criminal governance', 'Survival crime', 'Famine theft']);
      expect(sp?.crimeTypes?.[1]?.desc, road).toBe(NETWORK_THEFT);
    }
  });

  it("parity: the server's table of a house of crime's spellings is the engine's, row for row", async () => {
    expect(ENGINE_CRIME_LABELS.length, 'positive control: the engine table is read').toBeGreaterThan(10);
    for (const { canon, label } of ENGINE_CRIME_LABELS) {
      const id = catalogIdForName(canon);
      expect(id, canon).toBeTruthy();
      for (const h of [{ catalogId: id, name: 'Renamed by its maker' }, { name: canon.toUpperCase() }]) {
        const got = (await w.q('select public._crime_house_spellings($1::jsonb) as v', [JSON.stringify(h)]))[0].v;
        expect([...got].sort(), JSON.stringify(h)).toEqual([...new Set([canon, label.toLowerCase()])].sort());
      }
    }
    const sql = readFileSync(new URL('../../supabase/migrations/225_edit_mode_shared_copy.sql', import.meta.url), 'utf8');
    const fn = sql.slice(sql.search(/^create or replace function public\._crime_house_spellings/m), sql.indexOf('revoke all on function public._crime_house_spellings'));
    expect([...fn.matchAll(/\('([a-z_]+)', '/g)].length, 'the server table holds no row the engine lacks').toBe(ENGINE_CRIME_LABELS.length);
  });

  it("parity: the criminal income row's words are the engine's rule over the labels left (the chair's ruling A)", async () => {
    const pool = ["Thieves' Guild Chapter", 'Black Market', 'Underground City', 'Smuggling Network', 'Front Businesses', 'Gambling Den', "Assassins' Guild"];
    const seen = new Set();
    for (let mask = 0; mask < (1 << pool.length); mask += 1) {
      const labels = pool.filter((_, i) => mask & (1 << i));
      for (const bmc of [11, 19, 20, 35]) {
        const flags = criminalIncomeFlags(labels);
        const want = { source: criminalIncomeLabel(flags, bmc), desc: criminalIncomeDesc(flags, bmc, labels.length > 0) };
        const got = (await w.q('select public._closed_income_words($1::text[], $2::numeric) as v', [labels.map((l) => l.toLowerCase()), bmc]))[0].v;
        expect(got, JSON.stringify({ labels, bmc })).toEqual(want);
        seen.add(want.source);
      }
    }
    expect(seen.size, 'positive control: every label the rule gives is met').toBe(5);
  });

  it("the chair's message of 17:12 UTC (b): the tier rule that ends the guild's hook is the engine's, over every tier", async () => {
    const src = readFileSync(new URL('../../src/generators/safetyProfile.js', import.meta.url), 'utf8');
    const m = src.match(/const crimeTurf = (\[[^\]]*\])\.includes\(tier\)\s*\?\s*'([^']+)'\s*:\s*'([^']+)';/);
    expect(m, 'the engine\'s rule is read').toBeTruthy();
    const quarterTiers = JSON.parse(m[1].replace(/'/g, '"'));
    await close([GUILD]);
    for (const tier of ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']) {
      await w.q("update public.settlements set data = jsonb_set(jsonb_set(data, '{tier}', to_jsonb($2::text)), '{config,tier}', to_jsonb($2::text)) where id = $1", [T, tier]);
      await pressBefore(w, T);
      const dm = (await roads())['listed, Reveal DM'];
      expect(dm?.economicState?.safetyProfile?.plotHooks?.[0], tier)
        .toBe(`Someone is looking for a legitimate authority to settle a dispute. The only "authority" here is ${quarterTiers.includes(tier) ? m[2] : m[3]}.`);
    }
    await w.q("update public.settlements set data = jsonb_set(jsonb_set(data, '{tier}', '\"town\"'), '{config,tier}', '\"town\"') where id = $1", [T]);
    await pressBefore(w, T);
  });

  it('(B) (EDIT MODE 15) the twin: on the pressed copy every house written open: no house of crime, no row (B) takes, no sentence naming one is sent', async () => {
    await w.owner('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [T,
      JSON.stringify(writeShareVeil({}, [GUILD, GANGS, SMUG].map((h) => ({ address: `card:institution:${CARD_KINDS.institution.idOf(h)}`, hidden: false }))))]);
    await w.owner('select public.update_shared_page($1)', [T]);
    const pub = (await w.q('select public_slug from public.settlements where id = $1', [T]))[0].public_slug;
    const g = (await w.gallery(pub))?.data;
    const i = (await w.imported(pub))?.data;
    await w.owner('select public.share_settlement_unlisted($1)', [T]);
    const p = (await w.players((await w.q('select unlisted_slug from public.settlements where id = $1', [T]))[0].unlisted_slug))?.dossier;
    await w.owner('select public.publish_settlement($1)', [T]);
    for (const [road, doc] of Object.entries({ listed: g, import: i, players: p })) {
      const sp = doc?.economicState?.safetyProfile;
      expect(doc, road).toBeTruthy();
      expect(said(doc, [GUILD.name, GANGS.name, SMUG.name, "thieves' guild"]), road).toEqual([]);
      expect(sp?.criminalInstitutions, road).toBeUndefined();
      expect(sp?.crimeTypes, road).toBeUndefined();
      expect(sp?.blackMarketCapture, road).toBeUndefined();
      expect(row(doc), road).toBeUndefined();
      expect(sp?.safetyDesc, road).toBe('The criminals are the government here. Organized crime keeps its own kind of order: protection is bought, and those who cannot pay go without.');
    }
    await pressBefore(w, T);
  });
});

describe("the chair's message of 17:12 UTC (a): SENTENCE PARITY, every sentence 225's cut matches or writes is the engine's, letter for letter", () => {
  const sql = readFileSync(new URL('../../supabase/migrations/225_edit_mode_shared_copy.sql', import.meta.url), 'utf8');
  const fn = (name) => {
    const at = sql.search(new RegExp(`^create or replace function public\\.${name}\\(`, 'm'));
    expect(at, name).toBeGreaterThan(0);
    return sql.slice(at, sql.indexOf('\n$$;', at));
  };
  const lit = (text) => `'${text.replace(/'/g, "''")}'`;
  const src = readFileSync(new URL('../../src/generators/safetyProfile.js', import.meta.url), 'utf8');
  const constOf = (name) => {
    const m = src.match(new RegExp(`const ${name} =\\s*'((?:[^'\\\\]|\\\\.)*)';`));
    expect(m, name).toBeTruthy();
    return m[1].replace(/\\'/g, "'");
  };
  const hooks = (() => {
    const body = src.slice(src.indexOf('const SMUGGLING_HOOKS = Object.freeze(['), src.indexOf('].map(', src.indexOf('const SMUGGLING_HOOKS = Object.freeze([')));
    return [...body.matchAll(/^\s*'((?:[^'\\]|\\.)*)',?\s*$/gm)].map((x) => x[1].replace(/\\'/g, "'"));
  })();
  const guildRef = src.match(/const crimeRef = inst\.hasThievesGuild \? "([^"]+)" : '([^']+)';/);
  const vacuum = src.match(/desc: `\$\{crimeRef\} (has filled the power vacuum)[^`]*`/);
  const hookLine = src.match(/plotHooks\.push\(`(Someone is looking for a legitimate authority to settle a dispute\. The only "authority" here is )\$\{crimeRef\}\.`\);/);
  const hookRef = src.match(/const crimeRef = inst\.hasThievesGuild \? '([^']+)' : crimeTurf;/);
  const turf = src.match(/const crimeTurf = \[[^\]]*\]\.includes\(tier\)\s*\?\s*'([^']+)'\s*:\s*'([^']+)';/);
  const type = (t) => expect(src.includes(`type: '${t}'`), t).toBe(true);

  it('the engine\'s sentences are read (the positive control)', () => {
    expect(hooks.length).toBe(4);
    for (const x of [guildRef, vacuum, hookLine, hookRef, turf]) expect(x).toBeTruthy();
  });

  it('_closed_kinds_cut holds each sentence it matches or writes as the engine writes it', () => {
    const cut = fn('_closed_kinds_cut');
    const want = [
      criminalGovernanceLead(true), criminalGovernanceLead(false),
      `${guildRef[1]} ${vacuum[1]}`, guildRef[2], guildRef[1],
      `${hookLine[1]}${hookRef[1]}.`, hookLine[1], turf[1], turf[2],
      ...hooks, ...SAVED_SIEGE_HOOKS,
      constOf('DESPERATION_THEFT_DESC'), constOf('SURVIVAL_NO_NETWORK_DESC'),
      'Organized guild crime', 'Survival crime'];
    expect(SAVED_SIEGE_HOOKS.length, 'positive control: the siege sentences of saved towns').toBe(2);
    type('Organized guild crime'); type('Survival crime');
    for (const t of want) expect(cut.includes(lit(t)), t).toBe(true);
  });

  it('_closed_houses_cut holds the row types it takes out and the criminal income labels it swaps as the engine writes them', () => {
    const cut = fn('_closed_houses_cut');
    type('Smuggling'); type('Street gang activity');
    for (const t of ['Smuggling', 'Street gang activity']) expect(cut.includes(lit(t)), t).toBe(true);
    const labels = new Set();
    for (const g of [false, true]) for (const m of [false, true]) for (const sm of [false, true]) for (const bmc of [11, 25]) {
      labels.add(criminalIncomeLabel({ hasGuild: g, hasMarket: m, hasSmuggling: sm }, bmc));
    }
    expect(labels.size, 'positive control: the five labels').toBe(5);
    for (const t of labels) expect(cut.includes(lit(t)), t).toBe(true);
  });
});

describe("the chair's message of 18:57 UTC (B (4)): the server's test of a house of crime left open is the engine's, behind the survival line", () => {
  let w;
  beforeAll(async () => { w = await boot(); }, PGLITE_BOOT_TIMEOUT_MS);

  it('over every row of the catalogue, as born, renamed by its maker, and with its tags changed: the server says criminal exactly where the engine does', async () => {
    // each row as a town is born with it (assembleInstitutions: its shelf as category, the row, its catalogue id)
    const seen = new Set();
    const rows = Object.values(institutionalCatalog).flatMap((shelves) => Object.entries(shelves)
      .flatMap(([shelf, g]) => Object.entries(g).map(([name, row]) => ({ category: shelf, name, ...row, source: 'generated', catalogId: catalogIdForName(name) }))))
      .filter((h) => !seen.has(`${h.category}/${h.name}`) && seen.add(`${h.category}/${h.name}`));
    const houses = rows.flatMap((h) => [h, { ...h, name: 'The Quiet House' },
      { ...h, tags: [...(h.tags || []), 'criminal'] }, { ...h, tags: [] }, { ...h, name: 'The Quiet House', tags: [] }]);
    // the engine's own tests: the line's last word reads a house by `isCriminalInstitution` (crimeSignal.js, the settle of
    // safetyProfile.js); the line as first drawn, by the Institutions tab's mark (institutionCategoryFlags)
    const engine = houses.map((h) => isCriminalInstitution(h));
    const drawn = houses.map((h) => institutionCategoryFlags([h]).hasCriminal);
    expect(engine.filter(Boolean).length, 'positive control: some houses are criminal').toBeGreaterThan(20);
    expect(engine.filter((x) => !x).length, 'positive control: some are not').toBeGreaterThan(100);
    expect(drawn, "the engine's two tests agree on the catalogue").toEqual(engine);
    // the server's test, read where it acts: one house left open, a house not in the record closed, the network line served
    const served = houses.map((h) => ({ institutions: [h], economicState: { safetyProfile: { crimeTypes: [{ type: 'Survival crime', desc: NETWORK_THEFT }] } } }));
    const server = (await w.q(`select public._closed_houses_cut(t.r, array['a house not in this record']) #>> '{economicState,safetyProfile,crimeTypes,0,desc}' as v
      from jsonb_array_elements($1::jsonb) with ordinality as t(r, n) order by n`, [JSON.stringify(served)])).map((r) => r.v === NETWORK_THEFT);
    expect(server.filter((x) => !x).length, 'positive control: the line reads as without a network where no house of crime is open').toBeGreaterThan(100);
    const differ = houses.filter((h, i) => server[i] !== engine[i]).map((h) => `${h.category}/${h.name} ${JSON.stringify(h.tags)}`);
    expect(differ).toEqual([]);
  });

  it("S5 (2) of 19:47 UTC, the powers: an open criminal power the read sends keeps the network line, as the engine's own signal counts it", async () => {
    // the powers of generated towns of every tier, and each with its category changed, as a seat the engine reads
    const born = ['village', 'town', 'city', 'metropolis'].flatMap((settType) => (generateSettlementPipeline({ settType }, null,
      { seed: `powers-${settType}`, customContent: {} }).powerStructure?.factions || []).filter((f) => f && typeof f === 'object'));
    const seats = born.flatMap((f) => [f, { ...f, category: 'criminal' }, { ...f, category: 'Criminal' }, { ...f, category: 'government' },
      { ...f, category: undefined }, { ...f, category: 7 }, { ...f, faction: 'The Quiet Ring' }]);
    const engine = seats.map((f) => crimeSignalOf({ seats: [f], estate: [] }).present);
    expect(engine.filter(Boolean).length, 'positive control: some powers are criminal').toBeGreaterThan(5);
    expect(engine.filter((x) => !x).length, 'positive control: some are not').toBeGreaterThan(5);
    // each power alone in what a read sends, in either home of the powers, a house not in the record closed, the network line served
    for (const home of ['powerStructure', 'factions']) {
      const served = seats.map((f) => ({ ...(home === 'powerStructure' ? { powerStructure: { factions: [f] } } : { factions: [f] }),
        economicState: { safetyProfile: { crimeTypes: [{ type: 'Survival crime', desc: NETWORK_THEFT }] } } }));
      const server = (await w.q(`select public._closed_houses_cut(t.r, array['a house not in this record']) #>> '{economicState,safetyProfile,crimeTypes,0,desc}' as v
        from jsonb_array_elements($1::jsonb) with ordinality as t(r, n) order by n`, [JSON.stringify(served)])).map((r) => r.v === NETWORK_THEFT);
      const differ = seats.filter((f, i) => server[i] !== engine[i]).map((f) => `${home}: ${f.faction ?? f.name} ${JSON.stringify(f.category)}`);
      expect(differ, home).toEqual([]);
    }
  });
});

describe("S5 (2) of 19:47 UTC: the survival line stands on what readers are sent: an open criminal power keeps the network line, a closed one does not", () => {
  let w;
  // RE-AIMED (B) (EDIT MODE 15): its example houses are of the classes a share holds back to start with
  // (a house of crime), so it reads a copy from before, every assertion kept; its twin on the pressed copy stands at its foot.
  const GUILD = { id: 'tg', name: 'The Velvet Hand', catalogId: 'thieves_guild_powerful', category: 'criminal' };
  const RING = { faction: 'The Black Circle', category: 'criminal', power: 30 };
  const HALL = { faction: 'Town Council', category: 'government', power: 60 };
  const TOWN = { name: 'Ring Ford', tier: 'town', config: { tier: 'town' }, institutions: [GUILD, { id: 'ml', name: 'Grist mill', category: 'economy' }],
    powerStructure: { factions: [RING, HALL] },
    economicState: { safetyProfile: { crimeTypes: [{ type: 'Survival crime', desc: NETWORK_THEFT }] } } };
  const T = '00000000-0000-0000-0000-000000002905';
  const HOUSE = `card:institution:${CARD_KINDS.institution.idOf(GUILD)}`;
  const POWER = `card:faction:${CARD_KINDS.faction.idOf(RING)}`;
  beforeAll(async () => {
    w = await boot();
    await w.q(`insert into public.settlements(id, user_id, name, tier, data, gallery_importable) values ($1, $2, 'Ring Ford', 'town', $3::jsonb, true)`,
      [T, OWNER, JSON.stringify(TOWN)]);
    await w.owner('select public.publish_settlement($1)', [T]);
  }, PGLITE_BOOT_TIMEOUT_MS);
  const set = async (hides) => {
    await w.owner('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [T,
      JSON.stringify(writeShareVeil({}, [HOUSE, POWER].map((address) => ({ address, hidden: hides.includes(address) }))))]);
    await pressBefore(w, T);
  };
  const lines = async () => {
    const pub = (await w.q('select public_slug from public.settlements where id = $1', [T]))[0].public_slug;
    const g = (await w.gallery(pub))?.data;
    const i = (await w.imported(pub))?.data;
    await w.owner('select public.share_settlement_unlisted($1)', [T]);
    const p = (await w.players((await w.q('select unlisted_slug from public.settlements where id = $1', [T]))[0].unlisted_slug))?.dossier;
    await w.owner('select public.publish_settlement($1)', [T]);
    const of = (doc) => (doc?.economicState?.safetyProfile?.crimeTypes || []).find((c) => c?.type === 'Survival crime')?.desc;
    return { listed: of(g), import: of(i), players: of(p) };
  };

  it('the house closed, the power open: the network line stays on every road (the power is sent, criminal)', async () => {
    await set([HOUSE]);
    expect(await lines()).toEqual({ listed: NETWORK_THEFT, import: NETWORK_THEFT, players: NETWORK_THEFT });
  });

  it('the house and the power closed: the line has no network on every road (a closed power is not counted)', async () => {
    await set([HOUSE, POWER]);
    expect(await lines()).toEqual({ listed: NO_NETWORK_THEFT, import: NO_NETWORK_THEFT, players: NO_NETWORK_THEFT });
  });

  it('(B) (EDIT MODE 15) the twin: on the pressed copy the house written open: the house and the crime list (B) takes are sent on no road', async () => {
    await w.owner('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [T,
      JSON.stringify(writeShareVeil({}, [HOUSE, POWER].map((address) => ({ address, hidden: false }))))]);
    await w.owner('select public.update_shared_page($1)', [T]);
    expect(await lines()).toEqual({ listed: undefined, import: undefined, players: undefined });
    const pub = (await w.q('select public_slug from public.settlements where id = $1', [T]))[0].public_slug;
    expect(said((await w.gallery(pub))?.data, [GUILD.name]), 'the house').toEqual([]);
    await pressBefore(w, T);
  });
});

// the chair's find of 22:01 UTC: a forged person's secret is an object (what, stakes: npcGenerator.js), an old save's a string; both
for (const shape of ['string', 'object']) describe(`S2 (b) of 19:47 UTC: a secret served by its own eye while the switch says Yes: that secret alone, on the listed and import reads (the ${shape} shape)`, () => {
  let w;
  const secretOf = (words) => (shape === 'string' ? words : { what: words, stakes: `${words} STAKES` });
  const ANA = { id: 'sa', name: 'Ana Reed', role: 'Ferry warden', secret: secretOf('SECRET ANA'), dmNotes: 'DM NOTE ANA' };
  const BO = { id: 'sb', name: 'Bo Vale', role: 'Toll keeper', secret: secretOf('SECRET BO') };
  const T = shape === 'string' ? '00000000-0000-0000-0000-000000002909' : '00000000-0000-0000-0000-00000000290a';
  const SEC_ANA = `field:npc:${galleryMemberKey(ANA)}:secret`;
  const SEC_BO = `field:npc:${galleryMemberKey(BO)}:secret`;
  const CARD_ANA = `card:npc:${galleryMemberKey(ANA)}`;
  beforeAll(async () => {
    w = await boot();
    await w.q(`insert into public.settlements(id, user_id, name, tier, data, gallery_importable) values ($1, $2, 'Eye Ford', 'town', $3::jsonb, true)`,
      [T, OWNER, JSON.stringify({ name: 'Eye Ford', tier: 'town', npcs: [ANA, BO] })]);
    await w.owner('select public.publish_settlement($1)', [T]);
  }, PGLITE_BOOT_TIMEOUT_MS);
  const eye = (address, closed) => w.owner('select public.set_dossier_eye($1, $2, $3) as v', [T, address, closed]);
  const press = () => w.owner('select public.update_shared_page($1)', [T]);
  const fresh = async (dm) => {
    await w.q("update public.settlements set gallery_member_overrides = '{}'::jsonb, gallery_share_dm = $2 where id = $1", [T, dm]);
    await press();
  };
  const pub = async () => (await w.q('select public_slug from public.settlements where id = $1', [T]))[0].public_slug;
  const roads = async () => ({ listed: await w.gallery(await pub()), import: await w.imported(await pub()) });
  const WORDS = ['SECRET ANA', 'SECRET BO', 'DM NOTE ANA'];
  const told = async () => Object.fromEntries(Object.entries(await roads()).map(([r, v]) => [r, said(v, WORDS)]));
  const both = (x) => ({ listed: x, import: x });

  it('Yes, one eye shown: nothing before the press; after it, that secret alone, never another secret nor the person\'s other words', async () => {
    await fresh(false);
    expect(await told(), 'positive control: Yes sends no secret').toEqual(both([]));
    await eye(SEC_ANA, false);
    expect(await told(), 'an opening waits for the press').toEqual(both([]));
    await press();
    expect(await told()).toEqual(both(['SECRET ANA']));
    const npc = (await w.gallery(await pub())).data.npcs.find((n) => n.name === 'Ana Reed');
    expect(npc.secret, 'in its own field, as the record holds it').toEqual(ANA.secret);
    // a person whose entry withholds import takes none on the import read
    await w.owner(`update public.settlements set gallery_member_overrides = gallery_member_overrides || jsonb_build_object($2::text, '{"allowImport": false}'::jsonb) where id = $1`,
      [T, galleryMemberKey(ANA)]);
    await press();
    expect(await told()).toEqual({ listed: ['SECRET ANA'], import: [] });
  });

  it('Yes, shown and pressed, then closed: not sent, at once; opened again before a press: sent as pressed', async () => {
    await fresh(false);
    await eye(SEC_ANA, false);
    await press();
    await eye(SEC_ANA, true);
    expect(await told(), 'closed: at once').toEqual(both([]));
    await eye(SEC_ANA, false);
    expect(await told(), 'opened again before a press').toEqual(both(['SECRET ANA']));
  });

  it("Yes, shown and pressed, the person's card closed: the card's eye wins, at once and after a press", async () => {
    await fresh(false);
    await eye(SEC_ANA, false);
    await press();
    await eye(CARD_ANA, true);
    expect(await told(), 'at once').toEqual(both([]));
    await press();
    expect(await told(), 'pressed').toEqual(both([]));
  });

  it('No, one eye hidden: that secret alone is not sent (the switch sends the rest)', async () => {
    await fresh(true);
    expect(await told(), 'positive control: No sends both secrets').toEqual(both(['SECRET ANA', 'SECRET BO', 'DM NOTE ANA']));
    await eye(SEC_BO, true);
    await press();
    expect(await told()).toEqual(both(['SECRET ANA', 'DM NOTE ANA']));
  });

  it('the private link never sends a secret, whatever the eye; the preview equals the read after the press', async () => {
    await fresh(false);
    await eye(SEC_ANA, false);
    const preview = (await w.owner('select public.preview_shared_page($1, $2) as v', [T, 'gallery']))[0].v;
    await press();
    const read = await w.gallery(await pub());
    const strip = (v) => JSON.parse(JSON.stringify(v, (k, x) => (k === 'updated_at' || k === 'published_at' ? undefined : x)));
    expect(said(preview, WORDS), 'the preview').toEqual(['SECRET ANA']);
    expect(strip(preview)).toEqual(strip(read));
    await w.owner('select public.share_settlement_unlisted($1)', [T]);
    const slug = (await w.q('select unlisted_slug from public.settlements where id = $1', [T]))[0].unlisted_slug;
    expect(said(await w.players(slug), WORDS), 'the private link').toEqual([]);
    await w.owner('select public.publish_settlement($1)', [T]);
  });
});

describe("the chair's question of 21:32 UTC (5): a person the town editor adds (npc_added_<n>) is found by every address check and every cut", () => {
  let w;
  const ADDED = { id: 'npc_added_1', name: 'Mira Added', role: 'Ferry clerk', secret: { what: 'SECRET MIRA', stakes: 'STAKES MIRA' }, description: 'DESC MIRA' };
  const BORN = { id: 'npc_3', name: 'Tam Born', role: 'Boatwright', secret: 'SECRET TAM', description: 'DESC TAM' };
  const T = '00000000-0000-0000-0000-00000000290b';
  const KEY = galleryMemberKey(ADDED);
  beforeAll(async () => {
    w = await boot();
    await w.q(`insert into public.settlements(id, user_id, name, tier, data, gallery_importable, gallery_share_dm) values ($1, $2, 'Added Ford', 'town', $3::jsonb, true, true)`,
      [T, OWNER, JSON.stringify({ name: 'Added Ford', tier: 'town', npcs: [BORN, ADDED] })]);
    await w.owner('select public.publish_settlement($1)', [T]);
  }, PGLITE_BOOT_TIMEOUT_MS);
  const roads = async () => {
    const pub = (await w.q('select public_slug from public.settlements where id = $1', [T]))[0].public_slug;
    const g = await w.gallery(pub);
    const i = await w.imported(pub);
    await w.owner('select public.share_settlement_unlisted($1)', [T]);
    const p = await w.players((await w.q('select unlisted_slug from public.settlements where id = $1', [T]))[0].unlisted_slug);
    await w.owner('select public.publish_settlement($1)', [T]);
    return { listed: g, import: i, players: p };
  };

  it('the secret\'s eye writes and withholds that secret alone; the card\'s eye closes it to its name on every road, as a born person', async () => {
    const r0 = await roads();
    expect(said(r0.listed, ['SECRET MIRA', 'DESC MIRA', 'SECRET TAM']), 'positive control: "No" sends the added person whole').toEqual(['SECRET MIRA', 'DESC MIRA', 'SECRET TAM']);
    const ov = (await w.owner('select public.set_dossier_eye($1, $2, true) as v', [T, `field:npc:${KEY}:secret`]))[0].v;
    expect(readShareVeil(ov).deltas, 'the secret\'s eye is written').toEqual([{ address: `field:npc:${KEY}:secret`, hidden: true }]);
    for (const [road, v] of Object.entries(await roads())) {
      if (road === 'players') continue;
      expect(said(v, ['SECRET MIRA', 'DESC MIRA', 'SECRET TAM']), `${road}: that secret alone withheld, at once`).toEqual(['DESC MIRA', 'SECRET TAM']);
    }
    await w.owner('select public.set_dossier_eye($1, $2, true)', [T, `card:npc:${KEY}`]);
    await w.owner('select public.set_dossier_eye($1, $2, true)', [T, `card:npc:${galleryMemberKey(BORN)}`]);
    for (const [road, v] of Object.entries(await roads())) {
      const doc = road === 'players' ? v?.dossier : v?.data;
      const mira = (doc?.npcs || []).find((n) => n?.name === 'Mira Added');
      const tam = (doc?.npcs || []).find((n) => n?.name === 'Tam Born');
      expect(mira, `${road}: the added person by its name alone`).toEqual({ name: 'Mira Added' });
      expect(tam, `${road}: as the born person`).toEqual({ name: 'Tam Born' });
      expect(said(v, ['SECRET MIRA', 'DESC MIRA', 'npc_added_1']), `${road}: nothing else of it, nor its id`).toEqual([]);
    }
  });
});

describe("THE LINE WHOLE (20:44 UTC): (r) for a closed power; every form of the survival line; the chains the closed houses alone run", () => {
  let w;
  // RE-AIMED (B) (EDIT MODE 15): its example houses are of the classes a share holds back to start with
  // (houses of crime and a clandestine one), so it reads a copy from before, every assertion kept; its twin on the pressed copy stands at its foot.
  const CHAPTER = { id: 'ch', name: "Thieves' guild chapter", catalogId: 'thieves_guild_chapter', category: 'criminal' };
  const DEN = { id: 'gd', name: 'Gambling den', catalogId: 'gambling_den', category: 'criminal' };
  const MILL = { id: 'ml', name: 'Grist mill', catalogId: 'grist_mill', category: 'economy' };
  const RING = { faction: 'The Black Circle', category: 'criminal', power: 30 };
  const HALL = { faction: 'Town Council', category: 'government', power: 60 };
  const chain = (chainId, label, procs) => ({ chainId, label, needKey: 'criminal_economy', status: 'operational', processingInstitutions: procs });
  const CHAINS = [chain('c1', 'Organised Crime', ["Thieves' guild (powerful)"]), chain('c2', 'Gaming', ['Gambling den']),
    chain('c3', 'Fencing', ['Front businesses', 'Gambling den', "Thieves' guild (powerful)"])];
  const town = (name, institutions) => ({ name, tier: 'town', config: { tier: 'town' }, institutions, powerStructure: { factions: [RING, HALL] },
    economicState: { activeChains: CHAINS, safetyProfile: { crimeTypes: [{ type: 'Survival crime', desc: THEFT_NETWORK_DESC }] } } });
  const A = '00000000-0000-0000-0000-000000002907';
  const B = '00000000-0000-0000-0000-000000002908';
  // (the chair's find of 22:33 UTC, A1 and A2) a town whose chains list, as the engine does, the patterns its houses run
  const C = '00000000-0000-0000-0000-000000002909';
  const BAZAAR = { id: 'bz', name: 'Black market bazaar', catalogId: 'black_market_bazaar', category: 'criminal' };
  const FENCE = { id: 'lf', name: 'Local fence', catalogId: 'local_fence', category: 'criminal' };
  const GANG = { id: 'sg', name: 'Street gang', catalogId: 'street_gang', category: 'criminal' };
  const SAW = { id: 'sw', name: 'Sawmill', category: 'economy' };
  const CELLAR = { id: 'mc', name: 'Mill cellar', category: 'economy', facets: { clandestine: 'clandestine' } };
  const C_CHAINS = [chain('black_market', 'Black Market', ['Local fence', 'Black market']), chain('guild_crime', 'Guild Crime', ['Street gang']),
    chain('river_milling', 'River Milling', ['Mill'])];
  const addr = (kind, card) => `card:${kind}:${CARD_KINDS[kind].idOf(card)}`;
  const ALL = [addr('institution', CHAPTER), addr('institution', DEN), addr('faction', RING)];
  const C_ALL = [BAZAAR, FENCE, GANG, CELLAR].map((h) => addr('institution', h));
  const C_CLOSED = [BAZAAR, GANG, CELLAR].map((h) => addr('institution', h));
  beforeAll(async () => {
    w = await boot();
    const c = { ...town('Bazaar Reach', [BAZAAR, FENCE, GANG, SAW, CELLAR]), powerStructure: { factions: [HALL] } };
    c.economicState = { ...c.economicState, activeChains: C_CHAINS };
    for (const [id, t] of [[A, town('Line Ford', [CHAPTER, DEN, MILL])], [B, town('Ring Hollow', [MILL])], [C, c]]) {
      await w.q(`insert into public.settlements(id, user_id, name, tier, data, gallery_importable) values ($1, $2, $3, 'town', $4::jsonb, true)`,
        [id, OWNER, t.name, JSON.stringify(t)]);
      await w.owner('select public.publish_settlement($1)', [id]);
    }
  }, PGLITE_BOOT_TIMEOUT_MS);
  const set = async (id, hides) => {
    await w.owner('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [id,
      JSON.stringify(writeShareVeil({}, ALL.map((address) => ({ address, hidden: hides.includes(address) }))))]);
    await pressBefore(w, id);
  };
  const roads = async (id) => {
    const pub = (await w.q('select public_slug from public.settlements where id = $1', [id]))[0].public_slug;
    const g = (await w.gallery(pub))?.data;
    const i = (await w.imported(pub))?.data;
    await w.owner('select public.share_settlement_unlisted($1)', [id]);
    const p = (await w.players((await w.q('select unlisted_slug from public.settlements where id = $1', [id]))[0].unlisted_slug))?.dossier;
    await w.owner('select public.publish_settlement($1)', [id]);
    const of = (doc) => ({ line: (doc?.economicState?.safetyProfile?.crimeTypes || []).find((c) => c?.type === 'Survival crime')?.desc,
      chains: (doc?.economicState?.activeChains || []).map((c) => c?.chainId) });
    return { listed: of(g), import: of(i), players: of(p) };
  };
  const every = (want) => ({ listed: want, import: want, players: want });
  const setC = async (hides) => {
    await w.owner('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [C,
      JSON.stringify(writeShareVeil({}, C_ALL.map((address) => ({ address, hidden: hides.includes(address) }))))]);
    await pressBefore(w, C);
  };
  const chainsOf = async () => {
    const pub = (await w.q('select public_slug from public.settlements where id = $1', [C]))[0].public_slug;
    const g = (await w.gallery(pub))?.data;
    const i = (await w.imported(pub))?.data;
    await w.owner('select public.share_settlement_unlisted($1)', [C]);
    const p = (await w.players((await w.q('select unlisted_slug from public.settlements where id = $1', [C]))[0].unlisted_slug))?.dossier;
    await w.owner('select public.publish_settlement($1)', [C]);
    const of = (doc) => Object.fromEntries((doc?.economicState?.activeChains || []).map((x) => [x?.chainId, x?.processingInstitutions]));
    return { listed: of(g), import: of(i), players: of(p) };
  };

  it('all open: the line and every chain as the town holds them (the positive control)', async () => {
    await set(A, []);
    expect(await roads(A)).toEqual(every({ line: THEFT_NETWORK_DESC, chains: ['c1', 'c2', 'c3'] }));
    await set(B, []);
    expect(await roads(B)).toEqual(every({ line: THEFT_NETWORK_DESC, chains: ['c1', 'c2', 'c3'] }));
  });

  it('(r) for a closed power: the only counted thing a criminal power, closed alone, the line reads as in a town without it', async () => {
    await set(B, [addr('faction', RING)]);
    expect((await roads(B)).listed.line).toBe(NO_NETWORK_THEFT);
    expect(Object.values(await roads(B)).map((r) => r.line)).toEqual([NO_NETWORK_THEFT, NO_NETWORK_THEFT, NO_NETWORK_THEFT]);
  });

  it('(r) for a closed power: the same with a house of crime left open, the line stays', async () => {
    await set(A, [addr('faction', RING)]);
    expect(await roads(A)).toEqual(every({ line: THEFT_NETWORK_DESC, chains: ['c1', 'c2', 'c3'] }));
  });

  it('the chains: one the closed houses alone run leaves; one an open house also runs stays', async () => {
    await set(A, [addr('institution', CHAPTER)]);
    expect(await roads(A)).toEqual(every({ line: THEFT_NETWORK_DESC, chains: ['c2', 'c3'] }));
  });

  it('every counted thing closed: the line has no network (the form without hunger) and no chain the closed houses ran is sent', async () => {
    await set(A, ALL);
    expect(await roads(A)).toEqual(every({ line: NO_NETWORK_THEFT, chains: [] }));
  });

  it("A1 parity: the server's join of a house to a chain's pattern is the engine's, over every pattern of the two chain tables and every catalogue name", async () => {
    const chains = [];
    const walk = (v) => {
      if (Array.isArray(v)) v.forEach(walk);
      else if (v && typeof v === 'object') {
        if (v.processingInstitutions || v.processingInstitutionsByResource) chains.push(v); else Object.values(v).forEach(walk);
      }
    };
    walk(SUPPLY_CHAIN_NEEDS); walk(RESOURCE_CHAINS);
    const patterns = [...new Set(chains.flatMap((c) => [...(c.processingInstitutions || []), ...Object.values(c.processingInstitutionsByResource || {}).flat()]))];
    const names = [...new Set(Object.values(institutionalCatalog).flatMap((shelves) => Object.values(shelves).flatMap((g) => Object.keys(g))))];
    expect(patterns.length, 'positive control: every pattern of the two tables').toBeGreaterThan(150);
    expect(names.length, 'positive control: every catalogue name').toBeGreaterThan(250);
    const engine = names.map((n) => patterns.map((p) => institutionMatchesProcessor({ name: n, catalogId: catalogIdForName(n) }, p)));
    expect(engine.flat().filter(Boolean).length, 'positive control: some pairs join').toBeGreaterThan(100);
    expect(engine.flat().filter((x) => !x).length, 'positive control: most do not').toBeGreaterThan(10000);
    const rows = await w.q(`select array_agg(public._runs_pattern(n, p) order by po) as v
      from unnest($1::text[]) with ordinality as a(n, no) cross join unnest($2::text[]) with ordinality as b(p, po) group by no order by no`, [names, patterns]);
    const differ = names.flatMap((n, i) => patterns.filter((p, j) => rows[i].v[j] !== engine[i][j]).map((p) => `${n} / ${p}`));
    expect(differ).toEqual([]);
  });

  it('A1 and A2, all open: every chain and its list as the town holds them (the positive control)', async () => {
    await setC([]);
    expect(await chainsOf()).toEqual(every({ black_market: ['Local fence', 'Black market'], guild_crime: ['Street gang'], river_milling: ['Mill'] }));
  });

  it("A1: a chain an open house runs by the engine's join stays, though a closed house shares its pattern's first word", async () => {
    await setC([addr('institution', CELLAR)]);
    expect((await chainsOf()).listed.river_milling).toEqual(['Mill']);
    expect(Object.values(await chainsOf()).map((r) => r.river_milling)).toEqual([['Mill'], ['Mill'], ['Mill']]);
  });

  it('A2: in a chain that stays, a pattern the closed houses alone run leaves its list; the open house\'s pattern stays; a chain the closed houses alone run leaves', async () => {
    await setC(C_CLOSED);
    expect(await chainsOf()).toEqual(every({ black_market: ['Local fence'], river_milling: ['Mill'] }));
  });

  it("every form of the survival line the engine writes beside a network, read from the engine's source, is swapped for its form without one", async () => {
    const src = readFileSync(new URL('../../src/generators/safetyProfile.js', import.meta.url), 'utf8');
    const truth = readFileSync(new URL('../../src/generators/safetyLineTruth.js', import.meta.url), 'utf8');
    const constOf = (name) => {
      for (const text of [src, truth]) {
        const m = text.match(new RegExp(`const ${name} =\\s*'((?:[^'\\\\]|\\\\.)*)';`));
        if (m) return m[1].replace(/\\'/g, "'");
      }
      throw new Error(`no constant ${name}`);
    };
    // the engine's two writers of the line: its birth, and the settle that reads the final signal
    const birth = src.match(/type: 'Survival crime',\s*desc: institutionCategoryFlags\(institutions\)\.hasCriminal\s*\?\s*([A-Z_]+)\s*:\s*([A-Z_]+),/);
    const settle = src.match(/'Survival crime': infrastructure \? \(hunger \? ([A-Z_]+) : ([A-Z_]+)\) : ([A-Z_]+),/);
    expect(birth, 'the birth is read').toBeTruthy();
    expect(settle, 'the settle is read').toBeTruthy();
    expect(src.includes('entry.desc.endsWith(ENFORCEMENT_STRUGGLES)'), 'the enforcement clause is cut where no force stands').toBe(true);
    const cut = constOf('ENFORCEMENT_STRUGGLES');
    const none = constOf(settle[3]);
    expect(constOf(birth[2]), 'one form without a network').toBe(none);
    const networked = [...new Set([birth[1], settle[1], settle[2]].map(constOf))];
    const forms = [...new Set(networked.flatMap((f) => [f, f.endsWith(cut) ? f.slice(0, -cut.length) : f]))];
    expect(forms.length, 'the forms (the positive control)').toBe(4);
    expect(none.endsWith(cut), 'the form without a network carries no enforcement clause').toBe(false);
    const doc = (desc, institutions) => ({ institutions, economicState: { safetyProfile: { crimeTypes: [{ type: 'Survival crime', desc }] } } });
    const run = async (docs) => (await w.q(`select public._closed_houses_cut(t.r, array['a house not in this record']) #>> '{economicState,safetyProfile,crimeTypes,0,desc}' as v
      from jsonb_array_elements($1::jsonb) with ordinality as t(r, n) order by n`, [JSON.stringify(docs)])).map((r) => r.v);
    expect(await run(forms.map((f) => doc(f, []))), 'nothing open: each form reads as without a network').toEqual(forms.map(() => none));
    expect(await run(forms.map((f) => doc(f, [DEN]))), 'a house of crime open: each form stays').toEqual(forms);
  });

  it('(B) (EDIT MODE 15) the twin: on the pressed copy every house written open reads as on a copy from before with every held house closed, less the line (B) takes', async () => {
    for (const id of [A, B]) {
      await w.owner('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [id,
        JSON.stringify(writeShareVeil({}, [CHAPTER, DEN].map((h) => ({ address: addr('institution', h), hidden: true }))))]);
      await pressBefore(w, id);
      const closed = await roads(id);
      await set(id, []);
      await w.owner('select public.update_shared_page($1)', [id]);
      const open = await roads(id);
      for (const road of Object.keys(open)) expect(open[road], `${id} ${road}`).toEqual({ line: undefined, chains: closed[road].chains });
    }
    await setC(C_ALL);
    const cClosed = await chainsOf();
    await w.owner('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [C,
      JSON.stringify(writeShareVeil({}, C_ALL.map((address) => ({ address, hidden: false }))))]);
    await w.owner('select public.update_shared_page($1)', [C]);
    expect(await chainsOf(), 'A1 and A2 on the pressed copy').toEqual(cClosed);
    await setC([]);
  });

  it('(B) (EDIT MODE 15) the pressed road keeps its cover: a written hide of a house of a class the share sends closes its depth alone; the line and the chains read as with it open', async () => {
    await set(A, []);
    await w.owner('select public.update_shared_page($1)', [A]);
    const open = await roads(A);
    await w.owner('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [A,
      JSON.stringify(writeShareVeil({}, [{ address: addr('institution', MILL), hidden: true }]))]);
    await w.owner('select public.update_shared_page($1)', [A]);
    expect(await roads(A)).toEqual(open);
    const pub = (await w.q('select public_slug from public.settlements where id = $1', [A]))[0].public_slug;
    expect(said((await w.gallery(pub))?.data, [MILL.name]), 'the house is sent by its name').toEqual([MILL.name]);
    const cOpen = await (async () => { await w.owner('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [C, JSON.stringify(writeShareVeil({}, []))]); await w.owner('select public.update_shared_page($1)', [C]); return chainsOf(); })();
    await w.owner('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [C,
      JSON.stringify(writeShareVeil({}, [{ address: addr('institution', SAW), hidden: true }]))]);
    await w.owner('select public.update_shared_page($1)', [C]);
    expect(await chainsOf(), 'A1 and A2: the sawmill hidden').toEqual(cOpen);
    await set(A, []);
    await setC([]);
  });
});

describe("L5 of 20:44 UTC: a locked town begins no share and changes no way of sharing; a share can always be ended", () => {
  let w;
  const T = '00000000-0000-0000-0000-000000002906';
  const BEGIN = ['publish_settlement', 'share_settlement_unlisted', 'rotate_settlement_unlisted_slug'];
  const END = ['unpublish_settlement', 'revoke_settlement_unlisted', 'stop_sharing_settlement'];
  beforeAll(async () => {
    w = await boot();
    await w.q(`insert into public.settlements(id, user_id, name, tier, data) values ($1, $2, 'Lock Ford', 'town', $3::jsonb)`,
      [T, OWNER, JSON.stringify({ name: 'Lock Ford', tier: 'town' })]);
  }, PGLITE_BOOT_TIMEOUT_MS);
  const row = async () => (await w.q(`select is_public, public_slug, unlisted_slug, parked_unlisted_slug, visibility, shared_copy, shared_at
    from public.settlements where id = $1`, [T]))[0];
  /** The town brought, while active, to a way of sharing ('none', 'public' with a parked link, or 'link'), then set to a state. */
  const at = async (way, state) => {
    await w.q("update public.settlements set access_state = 'active' where id = $1", [T]);
    await w.owner('select public.stop_sharing_settlement($1)', [T]);
    if (way !== 'none') await w.owner('select public.share_settlement_unlisted($1)', [T]);
    if (way === 'public') await w.owner('select public.publish_settlement($1)', [T]);
    await w.q('update public.settlements set access_state = $2 where id = $1', [T, state]);
  };
  const call = (fn) => w.tryIt(() => w.owner(`select public.${fn}($1)`, [T]));

  it('locked, each state: every function that begins a share or changes its way is refused as a town not found, and the row is unchanged', async () => {
    for (const state of ['inactive_plan', 'pending_delete']) {
      for (const [way, fns] of [['none', ['publish_settlement', 'share_settlement_unlisted']], ['link', ['publish_settlement', 'rotate_settlement_unlisted_slug']],
        ['public', ['share_settlement_unlisted']]]) {
        for (const fn of fns) {
          await at(way, state);
          const r0 = await row();
          expect(String((await call(fn))?.message), `${state}, ${way}: ${fn}`).toBe('Not found or not owned by caller');
          expect(await row(), `${state}, ${way}: ${fn} leaves the row`).toEqual(r0);
        }
      }
    }
  });

  it('locked, each state: every function that ends a share still ends it', async () => {
    for (const state of ['inactive_plan', 'pending_delete']) {
      for (const [way, fn, after] of [['public', 'unpublish_settlement', { is_public: false, parked_unlisted_slug: null }],
        ['link', 'revoke_settlement_unlisted', { unlisted_slug: null, parked_unlisted_slug: null }],
        ['public', 'stop_sharing_settlement', { is_public: false, unlisted_slug: null, parked_unlisted_slug: null }],
        ['link', 'stop_sharing_settlement', { is_public: false, unlisted_slug: null, parked_unlisted_slug: null }]]) {
        await at(way, state);
        expect(await call(fn), `${state}, ${way}: ${fn}`).toBeNull();
        expect(await row(), `${state}, ${way}: ${fn} ended it`).toMatchObject(after);
      }
    }
  });

  it('active: each begins and changes as before (the positive control)', async () => {
    await at('none', 'active');
    expect(await call('share_settlement_unlisted')).toBeNull();
    const link = (await row()).unlisted_slug;
    expect(link).toBeTruthy();
    expect(await call('rotate_settlement_unlisted_slug')).toBeNull();
    expect((await row()).unlisted_slug).not.toBe(link);
    expect(await call('publish_settlement')).toBeNull();
    expect(await row()).toMatchObject({ is_public: true, unlisted_slug: null });
    expect(await call('share_settlement_unlisted')).toBeNull();
    expect(await row()).toMatchObject({ is_public: false });
  });

  it('parity: each of the three equals its last writer\'s text (222, 222, 209) but for the test, and the chain serves 225\'s', async () => {
    const fnText = (file, name) => {
      const txt = readFileSync(`supabase/migrations/${file}`, 'utf8');
      const head = `create or replace function public.${name}(`;
      const at0 = txt.lastIndexOf(head);
      expect(at0, `${file}: ${name}`).toBeGreaterThan(-1);
      return txt.slice(at0, txt.indexOf('\n$$;', at0) + 4);
    };
    const TEST = " and access_state = 'active'";
    for (const [name, file] of [['publish_settlement', '222_share_one_way.sql'], ['share_settlement_unlisted', '222_share_one_way.sql'],
      ['rotate_settlement_unlisted_slug', '209_party_link_independent_idempotent_veiled.sql']]) {
      const mine = fnText('225_edit_mode_shared_copy.sql', name);
      expect(mine.split(TEST).length - 1, `${name}: the test, once`).toBe(1);
      expect(mine.replace(TEST, ''), `${name}: equal to its last writer but for the test`).toBe(fnText(file, name));
      const live = (await w.q(`select prosrc from pg_proc where proname = $1`, [name]))[0].prosrc;
      expect(live.includes(TEST), `${name}: the chain serves 225's`).toBe(true);
    }
    for (const name of END) {
      const live = (await w.q(`select prosrc from pg_proc where proname = $1`, [name]))[0].prosrc;
      expect(live.includes('access_state'), `${name}: an end takes no test`).toBe(false);
    }
    expect(BEGIN.length + END.length).toBe(6);
  });
});

describe("the chair's message of 18:57 UTC (D, C 1 (b)): the maker's words named by the part, with the refusal; one part's words saved", () => {
  let w;
  const R = '00000000-0000-0000-0000-000000002b01';
  const EV = [{ name: 'The Raid', description: 'RAID WORDS', lastingEffects: ['RAID LASTING'], yearsAgo: 40 },
    { name: 'The Fair', description: 'FAIR WORDS' }, { name: 'The Drought', description: 'DROUGHT WORDS' }];
  const at = (e) => `card:event:${CARD_KINDS.event.idOf(e)}`;
  const [RAID, FAIR, DROUGHT] = EV.map(at);
  const TOWNR = {
    name: 'Part Reach', tier: 'town',
    institutions: [{ id: 'ml', name: 'Grist mill', category: 'economy', desc: 'MILL DESC' }],
    history: { founding: { reason: 'FOUNDING WORDS' }, historicalEvents: EV, currentTensions: [{ name: 'Dues', description: 'DUES WORDS' }] },
    // (N1, N2) the Compendium's foundations and a power's description, stored on the record, of no kind
    culturalIdentity: { key: 'latin', label: 'Latin-inspired', scope: 'CULTURE SCOPE', foodways: 'CULTURE FOOD' },
    stress: { type: 'plague', label: 'Plague', description: 'CALAMITY WORDS' },
    config: { magicLevel: 'medium' },
    powerStructure: { factions: [{ faction: 'Reach Council', category: 'government', power: 3, desc: 'POWER KIND WORDS' }] },
  };
  const MILL = `card:institution:${CARD_KINDS.institution.idOf(TOWNR.institutions[0])}`;
  const set = (sql, args = []) => w.owner(`update public.settlements set ${sql} where id = $1`, [R, ...args]);
  const edits = (list) => w.q('update public.settlements set dossier_edits = $2::jsonb where id = $1', [R, JSON.stringify(list)]);
  const column = async () => (await w.q('select dossier_edits from public.settlements where id = $1', [R]))[0].dossier_edits;
  const save = async (part, entries) => (await w.owner('select public.save_dossier_part($1, $2, $3::jsonb) as v', [R, part, JSON.stringify(entries)]))[0].v;
  const served = async () => {
    await w.owner('select public.update_shared_page($1)', [R]);
    return w.gallery((await w.q('select public_slug from public.settlements where id = $1', [R]))[0].public_slug);
  };
  beforeAll(async () => {
    w = await boot({ through: Infinity });
    await w.q(`insert into public.settlements(id, user_id, name, tier, data) values ($1, $2, 'Part Reach', 'town', $3::jsonb)`, [R, OWNER, JSON.stringify(TOWNR)]);
    await w.owner('select public.publish_settlement($1)', [R]);
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('D (a), (d): an entry is {part, field, html, font, size, ink}; the guard judges the part, the field and the sets; the refusal reads the part', async () => {
    const accepted = [
      [{ part: 'part:history.founding', field: ['reason'], html: 'F' }],
      [{ part: RAID, field: ['description'], html: 'R', font: 'lora', size: 'small', ink: 'red' }, { part: RAID, field: ['lastingEffects', 0], html: 'L' }],
      [{ part: `card:tension:${CARD_KINDS.tension.idOf(TOWNR.history.currentTensions[0])}`, field: ['description'], html: 'T' }],
      // (c) a part not in the record is kept: it applies nowhere
      [{ part: 'card:event:event.no-such-event', field: ['description'], html: 'KEPT' }, { part: 'item:economicState.incomeSources:0a1b2c3d', field: ['desc'], html: 'K' }], // RE-AIMED (259): a list of the one table
    ];
    for (const list of accepted) expect(await w.tryIt(() => edits(list)), JSON.stringify(list).slice(0, 90)).toBeNull();
    const refused = [
      ['the old shape', { path: ['history', 'founding', 'reason'], html: 'x' }],
      ['no part', { field: ['reason'], html: 'x' }],
      ['a part by a number in a list', { part: 'history.historicalEvents.0', field: ['description'], html: 'x' }],
      ['a card of no kind', { part: 'card:dragon:x', field: ['description'], html: 'x' }],
      ['an item with no mark', { part: 'item:history.notes', field: ['text'], html: 'x' }],
      ['an item of a list the table does not name (259)', { part: 'item:history.notes:0a1b2c3d', field: ['text'], html: 'x' }],
      ['a single part named by a position', { part: 'part:history.0', field: ['reason'], html: 'x' }],
      ['a field that starts with a position', { part: RAID, field: [0], html: 'x' }],
      ['no field', { part: RAID, field: [], html: 'x' }],
      ["an institution's card (Y-11)", { part: MILL, field: ['desc'], html: 'x' }],
      ['a field its kind does not list', { part: RAID, field: ['yearsAgo'], html: 'x' }],
      ['a field that holds no words in the record', { part: 'part:history.founding', field: ['stressNote'], html: 'x' }],
      ['a position past the list', { part: RAID, field: ['lastingEffects', 3], html: 'x' }],
    ];
    for (const [why, e] of refused) {
      expect(await w.tryIt(() => edits([e])), why).not.toBeNull();
    }
    expect(await w.tryIt(() => edits([{ part: RAID, field: ['description'], html: 'a' }, { part: RAID, field: ['description'], html: 'b' }])),
      'a field named twice').not.toBeNull();
    await edits([]);
  });

  it("L2 of 19:37 UTC: one field, one name: a key after the first is a name or a JSON number, never a text that reads as a position", async () => {
    for (const k of ['0', '+0', ' 0', '00', '-1', '1e0', 'a-b', '9x']) {
      expect(await w.tryIt(() => edits([{ part: RAID, field: ['lastingEffects', k], html: 'x' }])), JSON.stringify(k)).not.toBeNull();
    }
    expect(await w.tryIt(() => edits([{ part: RAID, field: ['lastingEffects', 0], html: 'x' }])), 'the number kept').toBeNull();
    await edits([]);
  });

  // RE-AIMED (259, the chair's named ruling): a part of no kind is refused at the write, and one a row holds from before is sent by no read; a
  // power's description is a text of the one table now, given in the maker's words
  it('N1, N2 of 19:37 UTC: a part of no kind (the culture, the calamity, the magic) is refused, and never sent, by any read; a power\'s description is given', async () => {
    const council = `card:faction:${CARD_KINDS.faction.idOf(TOWNR.powerStructure.factions[0])}`;
    const mine = [
      { part: 'part:culturalIdentity', field: ['scope'], html: 'MAKER CULTURE ONE' },
      { part: 'part:culturalIdentity', field: ['foodways'], html: 'MAKER CULTURE TWO' },
      { part: 'part:stress', field: ['description'], html: 'MAKER CALAMITY' },
      { part: 'part:config', field: ['magicLevel'], html: 'MAKER MAGIC' },
      { part: council, field: ['desc'], html: 'MAKER POWER KIND' },
      { part: FAIR, field: ['description'], html: 'MAKER FAIR' },
    ];
    for (const e of mine.slice(0, 4)) expect(String((await w.tryIt(() => edits([e])))?.message), e.html).toMatch(/names a part that cannot be edited/);
    await w.q('alter table public.settlements disable trigger trg_dossier_edits_check'); // a row from before the refusal
    await edits(mine);
    await w.q('alter table public.settlements enable trigger trg_dossier_edits_check');
    expect(await column(), 'held from before').toEqual(mine);
    const g = await served();
    await w.owner('select public.share_settlement_unlisted($1)', [R]);
    await w.owner('select public.update_shared_page($1)', [R]);
    const p = await w.players((await w.q('select unlisted_slug from public.settlements where id = $1', [R]))[0].unlisted_slug);
    await w.owner('select public.publish_settlement($1)', [R]);
    expect(JSON.stringify((await w.q("select shared_copy -> 'dossier_edits' as e from public.settlements where id = $1", [R]))[0].e), 'the copy holds them').toContain('MAKER FAIR'); // RE-AIMED (5b) (EDIT MODE 17), by the chair's ruling (5b)
    for (const [road, v] of [['listed', g], ["players'", p]]) {
      expect(said(v, ['dossier_edits', 'MAKER POWER KIND', 'MAKER FAIR', 'POWER KIND WORDS']), `positive control, ${road}: the words of a kind are given, and no list`).toEqual(['MAKER POWER KIND', 'MAKER FAIR']); // RE-AIMED (row 1223; 259)
      expect(said(v, mine.slice(0, 4).map((e) => e.html)), road).toEqual([]);
    }
    await edits([]);
  });

  it("S4 of 19:47 UTC: a client's direct write of the edits is refused, on an insert and an update; save_dossier_part's write lands", async () => {
    const one = [{ part: FAIR, field: ['description'], html: 'DIRECT' }];
    expect(String((await w.tryIt(() => w.owner('update public.settlements set dossier_edits = $2::jsonb where id = $1', [R, JSON.stringify(one)])))?.message),
      'the maker\'s direct update').toMatch(/save of a part alone/);
    expect(String((await w.tryIt(() => w.owner(`insert into public.settlements(id, user_id, name, tier, data, dossier_edits)
      values ('00000000-0000-0000-0000-000000002b02', $1, 'Direct', 'town', '{}'::jsonb, $2::jsonb)`, [OWNER, JSON.stringify(one)])))?.message),
      'an insert that carries edits').toMatch(/save of a part alone/);
    expect(await w.tryIt(() => w.owner(`insert into public.settlements(id, user_id, name, tier, data) values ('00000000-0000-0000-0000-000000002b03', $1, 'Plain', 'town', '{}'::jsonb)`, [OWNER])),
      'positive control: an insert with none').toBeNull();
    expect(await column(), 'nothing written').toEqual([]);
    expect(await save(FAIR, [{ field: ['description'], html: 'BY THE SAVE' }]), "the function's write lands").toEqual([{ part: FAIR, field: ['description'], html: 'BY THE SAVE' }]);
    await edits([]);
  });

  it('L1 of 19:37 UTC: a locked town is read-only: the three writes refused and the row unchanged; the two reads answer; Stop sharing works', async () => {
    await w.owner('select public.update_shared_page($1)', [R]);
    for (const state of ['inactive_plan', 'pending_delete']) {
      await w.q('update public.settlements set access_state = $2 where id = $1', [R, state]);
      const row = async () => (await w.q('select to_jsonb(s) - \'updated_at\' as r from public.settlements s where id = $1', [R]))[0].r;
      const r0 = await row();
      for (const [why, sql, args] of [
        ['the save of one part', 'select public.save_dossier_part($1, $2, $3::jsonb)', [R, FAIR, '[{"field":["description"],"html":"LOCKED"}]']],
        ['the eye', 'select public.set_dossier_eye($1, $2, true)', [R, FAIR]],
        ['the press', 'select public.update_shared_page($1)', [R]]]) {
        expect(String((await w.tryIt(() => w.owner(sql, args)))?.message), `${state}: ${why}`).toMatch(/[Nn]ot found/);
      }
      expect(await row(), `${state}: the row is unchanged`).toEqual(r0);
      expect((await w.owner('select public.preview_shared_page($1, $2) as v', [R, 'gallery']))[0].v, `${state}: the preview answers`).toBeTruthy();
      expect((await w.owner('select public.shared_page_status($1) as v', [R]))[0].v, `${state}: the status answers`).toMatchObject({ shared: true });
      expect(await row(), `${state}: the reads wrote nothing`).toEqual(r0);
    }
    expect(await w.tryIt(() => w.owner('select public.stop_sharing_settlement($1)', [R])), 'Stop sharing works on a locked town (a pin)').toBeNull();
    expect((await w.q('select is_public, unlisted_slug from public.settlements where id = $1', [R]))[0]).toMatchObject({ is_public: false, unlisted_slug: null });
    await w.q("update public.settlements set access_state = 'active' where id = $1", [R]);
    await w.owner('select public.publish_settlement($1)', [R]);
  });

  it('D (f): a list reordered, then a list that loses an item: every entry lands on its own part or on none', async () => {
    const mine = [{ part: RAID, field: ['description'], html: 'MAKER RAID' }, { part: DROUGHT, field: ['description'], html: 'MAKER DROUGHT' }];
    await edits(mine);
    const told = async () => { const v = await served(); expect(said(v, ['dossier_edits'])).toEqual([]); return Object.fromEntries(openOwnWords(v.data).settlement.history.historicalEvents.map((e) => [e.name, e.description])); }; // RE-AIMED (row 1223)
    const words = (list) => Object.fromEntries(list.map((e) => [e.name, e === EV[0] ? 'MAKER RAID' : e === EV[2] ? 'MAKER DROUGHT' : e.description]));
    expect(await told(), 'as born: both land').toEqual(words(EV)); // RE-AIMED (row 1223)
    // reordered: the drought first, the raid last
    await set(`data = jsonb_set(data, '{history,historicalEvents}', $2::jsonb)`, [JSON.stringify([EV[2], EV[1], EV[0]])]);
    const pathOf = async (e) => (await w.q('select public._edit_field_path(data, $2, $3::jsonb) as p from public.settlements where id = $1',
      [R, e.part, JSON.stringify(e.field)]))[0].p;
    expect(await pathOf(mine[0]), 'the raid is found where it now stands').toEqual(['history', 'historicalEvents', '2', 'description']);
    expect(await pathOf(mine[1]), 'the drought too').toEqual(['history', 'historicalEvents', '0', 'description']);
    expect(await told(), 'reordered: both land on their own parts').toEqual(words(EV)); // RE-AIMED (row 1223)
    // the raid lost: its entry lands nowhere and is sent to no one, and is kept
    await set(`data = jsonb_set(data, '{history,historicalEvents}', $2::jsonb)`, [JSON.stringify([EV[2], EV[1]])]);
    expect(await pathOf(mine[0]), 'the lost raid is found nowhere').toBeNull();
    expect(await told(), 'the lost part\'s entry is sent to no one').toEqual(words([EV[2], EV[1]])); // RE-AIMED (row 1223)
    expect(await column(), 'and kept').toEqual(mine);
    await set(`data = jsonb_set(data, '{history,historicalEvents}', $2::jsonb)`, [JSON.stringify(EV)]);
    await edits([]);
  });

  it("D (b): the mark of an item with no id of its own is the page's fnv1a32 over its words, eight hex figures", async () => {
    const words = ['', 'a', 'Ferry dues', 'The river rose over the ford.', 'na\u00efve caf\u00e9', '\u{1D50A}ate of the \u{1F5E1}\uFE0F', 'x'.repeat(500), 'Tab\tand\nline'];
    const server = (await w.q('select public._edit_item_mark(x) as m from unnest($1::text[]) with ordinality as t(x, n) order by n', [words])).map((r) => r.m);
    expect(server).toEqual(words.map((x) => fnv1a32(x).toString(16).padStart(8, '0')));
    expect(new Set(server).size, 'positive control: the marks differ').toBe(words.length);
  });

  it("C 1 (b): save_dossier_part replaces exactly that part's entries on the row as it stands, returns the whole list; an empty list puts the part back", async () => {
    const A = { part: RAID, field: ['description'], html: 'A ONE' };
    const C = { part: DROUGHT, field: ['description'], html: 'C ONE' };
    const F = { part: 'part:history.founding', field: ['reason'], html: 'F ONE' };
    await edits([A, C, F]);
    const after = await save(RAID, [{ field: ['name'], html: 'A NAME' }, { field: ['lastingEffects', 0], html: 'A LASTING', ink: 'sepia' }]);
    const want = [C, F, { part: RAID, field: ['name'], html: 'A NAME' }, { part: RAID, field: ['lastingEffects', 0], html: 'A LASTING', ink: 'sepia' }];
    expect(after, 'the whole list after the write').toEqual(want);
    expect(await column(), 'as stored').toEqual(want);
    expect(await save(DROUGHT, []), 'an empty list puts the part back').toEqual([F, want[2], want[3]]);
    expect(await w.tryIt(() => save(FAIR, [{ part: RAID, field: ['description'], html: 'x' }])), 'an entry carries no part of its own').not.toBeNull();
    expect(await w.tryIt(() => save(FAIR, { field: ['description'], html: 'x' })), 'not a list').not.toBeNull();
    expect(await w.tryIt(() => save(MILL, [{ field: ['desc'], html: 'x' }])), "an institution's card, refused by the guard").not.toBeNull();
    expect(await column(), 'a refused save writes nothing').toEqual([F, want[2], want[3]]);
    await edits([]);
  });

  it('C 1 (b), THE TWO WRITERS: two pages start from one old list, each saves a different part, and both parts end as saved', async () => {
    const old = [{ part: RAID, field: ['description'], html: 'OLD RAID' }, { part: FAIR, field: ['description'], html: 'OLD FAIR' }];
    // positive control: two whole lists written from the old list, as the page wrote them before, lose the first page's save
    await edits(old);
    await edits([{ ...old[0], html: 'PAGE ONE RAID' }, old[1]]);
    await edits([old[0], { ...old[1], html: 'PAGE TWO FAIR' }]);
    expect((await column()).map((e) => e.html), 'positive control: the whole list written twice loses a save').toEqual(['OLD RAID', 'PAGE TWO FAIR']);
    await edits(old);
    await save(RAID, [{ field: ['description'], html: 'PAGE ONE RAID' }]);
    await save(FAIR, [{ field: ['description'], html: 'PAGE TWO FAIR' }]);
    const end = await column();
    expect(end.find((e) => e.part === RAID)?.html, "page one's part").toBe('PAGE ONE RAID');
    expect(end.find((e) => e.part === FAIR)?.html, "page two's part").toBe('PAGE TWO FAIR');
    await edits([]);
  });
});

/** THE KIT'S EYE WRITER: the kit's own `closedCardAddresses` and `overridesAfterEye` (src/components/editKit/editKitState.js), imported
 * in place of the copy that stood here (EDIT TABS 5, by the chair's word: the import is the one branch of Edit mode's to change). */
import { closedCardAddresses as kitClosedCardAddresses, overridesAfterEye as kitOverridesAfterEye } from '../../src/components/editKit/editKitState.js';
/** The kit's eye moved THAT WAY: unchanged where it already stands so (set_dossier_eye's `closed` is never a toggle). */
const kitMove = (ov, address, closed) => (kitClosedCardAddresses(ov).has(address) === closed ? ov : kitOverridesAfterEye(ov, address));

describe("the chair's message of 18:57 UTC (C 1 (a), (m), E3b): one eye moved, on the row as it stands; a secret's own eye", () => {
  let w;
  const E = '00000000-0000-0000-0000-000000002c01';
  const TOWNE = {
    name: 'Eye Reach', tier: 'town',
    npcs: [{ id: 'e1', name: 'Una', role: 'Reeve', secret: 'SECRET UNIFORM' }, { id: 'e2', name: 'Vic', role: 'Smith', secret: 'SECRET VICTOR' }],
    history: { historicalEvents: [{ name: 'The Storm', description: 'STORM WORDS' }, { name: 'The Wake', description: 'WAKE WORDS' }] },
  };
  const UNA = galleryMemberKey(TOWNE.npcs[0]);
  const VIC = galleryMemberKey(TOWNE.npcs[1]);
  const STORM = `card:event:${CARD_KINDS.event.idOf(TOWNE.history.historicalEvents[0])}`;
  const WAKE = `card:event:${CARD_KINDS.event.idOf(TOWNE.history.historicalEvents[1])}`;
  const hides = async () => (await w.q('select gallery_member_overrides as o from public.settlements where id = $1', [E]))[0].o;
  const eye = async (address, closed) => (await w.owner('select public.set_dossier_eye($1, $2, $3) as v', [E, address, closed]))[0].v;
  beforeAll(async () => {
    w = await boot();
    await w.q(`insert into public.settlements(id, user_id, name, tier, data, gallery_importable) values ($1, $2, 'Eye Reach', 'town', $3::jsonb, true)`,
      [E, OWNER, JSON.stringify(TOWNE)]);
  }, PGLITE_BOOT_TIMEOUT_MS);

  it("parity: over a table of rows and addresses, either way, the server writes exactly what the kit's overridesAfterEye writes", async () => {
    const npc = `card:npc:${UNA}`;
    const big = Array.from({ length: 2001 }, (_, i) => ({ address: `field:faction:f${i}:goals`, hidden: i % 2 === 0 }));
    const rows = [
      null, {}, { [UNA]: { revealDm: false } }, { [UNA]: { revealDm: false, allowImport: false }, x: 3, $veil: { v: 1, deltas: [] } },
      { $veil: { v: 1, deltas: [{ address: STORM, hidden: true }, { address: 'class:npc:secret', hidden: true }, { address: 'tab:plot_hooks', hidden: false }] } },
      { $veil: { v: 1, deltas: [{ address: STORM, hidden: true }, { address: STORM, hidden: false }, { address: 'bad', hidden: true },
        { address: WAKE, hidden: 'yes' }, { address: 'card:event:a:b', hidden: true }, { address: npc, hidden: true }], extra: 1 } },
      { [VIC]: { allowImport: false }, $veil: { v: 1, mode: 'snapshot', at: '2026-12-01T00:00:00.000Z', snapshot: { name: 'Frozen' }, deltas: [{ address: npc, hidden: false }] } },
      { $veil: { v: 1, mode: 'later', at: 'not a time', snapshot: { name: 'x' }, deltas: [{ address: `field:npc:${UNA}:secret`, hidden: true }] } },
      { $veil: { v: 1, mode: 'live', snapshot: { name: 'live drops it' }, deltas: big } },
    ];
    const addresses = [npc, `card:npc:${VIC}`, STORM, WAKE, 'card:event:a:b', 'card:institution:inst.mill'];
    const cases = rows.flatMap((ov) => addresses.flatMap((a) => [true, false].map((closed) => ({ ov, a, closed }))));
    const server = (await w.q('select public._eye_after(c -> \'ov\', c ->> \'a\', (c -> \'closed\')::boolean) as v from jsonb_array_elements($1::jsonb) with ordinality as t(c, n) order by n',
      [JSON.stringify(cases)])).map((r) => r.v);
    const want = cases.map(({ ov, a, closed }) => JSON.parse(JSON.stringify(kitMove(ov, a, closed) ?? null)));
    const differ = cases.map((c, i) => [c, server[i], want[i]]).filter(([, g, x]) => JSON.stringify(sortKeys(g)) !== JSON.stringify(sortKeys(x)))
      .map(([c]) => `${JSON.stringify(c.ov)?.slice(0, 60)} ${c.a} ${c.closed}`);
    expect(differ).toEqual([]);
    expect(cases.filter((c, i) => JSON.stringify(sortKeys(want[i])) !== JSON.stringify(sortKeys(c.ov ?? null))).length, 'positive control: most moves change the row').toBeGreaterThan(40);
  });

  it('the maker alone; an eye is a card or a secret, closed or open; the same call twice changes nothing', async () => {
    expect(String((await w.tryIt(() => w.reader('select public.set_dossier_eye($1, $2, true)', [E, STORM])))?.message), 'another account').toMatch(/not owned/);
    expect(String((await w.tryIt(() => w.anon('select public.set_dossier_eye($1, $2, true)', [E, STORM])))?.message), 'signed out').toMatch(/permission denied|not authenticated/);
    for (const [a, c] of [['class:npc:secret', true], ['tab:plot_hooks', true], ['field:faction:f:goals', true], ['card:event', true], [STORM, null]]) {
      expect(await w.tryIt(() => w.owner('select public.set_dossier_eye($1, $2, $3)', [E, a, c])), `${a} ${c}`).not.toBeNull();
    }
    const once = await eye(STORM, true);
    expect(once, 'returns the row\'s hides').toEqual(await hides());
    expect(await eye(STORM, true), 'twice: nothing changes').toEqual(once);
    expect(await eye(STORM, false)).toEqual(await hides());
    expect(kitClosedCardAddresses(await hides()).has(STORM), 'opened').toBe(false);
  });

  it('THE TWO WRITERS: two pages from one old state each move a different eye, and both end as pressed', async () => {
    await w.owner("update public.settlements set gallery_member_overrides = '{}'::jsonb where id = $1", [E]);
    const old = await hides();
    // positive control: the whole hides written twice from the old state, as the page wrote them, lose the first page's eye
    await w.owner('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [E, JSON.stringify(kitOverridesAfterEye(old, STORM))]);
    await w.owner('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [E, JSON.stringify(kitOverridesAfterEye(old, WAKE))]);
    expect([...kitClosedCardAddresses(await hides())], 'positive control: one eye lost').toEqual([WAKE]);
    await w.owner('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [E, JSON.stringify(old)]);
    await eye(STORM, true);
    await eye(`card:npc:${VIC}`, true);
    const end = kitClosedCardAddresses(await hides());
    expect(end.has(STORM) && end.has(`card:npc:${VIC}`), 'both eyes as pressed').toBe(true);
    await w.owner("update public.settlements set gallery_member_overrides = '{}'::jsonb where id = $1", [E]);
  });

  it("S2 (a) of 19:47 UTC: a secret's eye has three states: opened with no writing, it is written shown; each way twice changes nothing", async () => {
    const SEC = `field:npc:${VIC}:secret`;
    await w.owner("update public.settlements set gallery_member_overrides = '{}'::jsonb where id = $1", [E]);
    const shown = await eye(SEC, false);
    expect(readShareVeil(shown).deltas, 'opened with no writing: written shown').toEqual([{ address: SEC, hidden: false }]);
    expect(await eye(SEC, false), 'twice: nothing changes').toEqual(shown);
    const hid = await eye(SEC, true);
    expect(readShareVeil(hid).deltas, 'closed: written hidden').toEqual([{ address: SEC, hidden: true }]);
    expect(await eye(SEC, true), 'twice: nothing changes').toEqual(hid);
    await w.owner("update public.settlements set gallery_member_overrides = '{}'::jsonb where id = $1", [E]);
  });

  it("E3b, (m): a secret's own eye is a mark of its own, never the person's switch; closed, that secret alone is not sent, at once", async () => {
    const SEC = `field:npc:${UNA}:secret`;
    await w.owner("update public.settlements set gallery_member_overrides = '{}'::jsonb, gallery_share_dm = true where id = $1", [E]);
    await w.owner('select public.publish_settlement($1)', [E]);
    await w.owner('select public.update_shared_page($1)', [E]);
    const pub = (await w.q('select public_slug from public.settlements where id = $1', [E]))[0].public_slug;
    const roads = async () => ({ listed: await w.gallery(pub), import: await w.imported(pub) });
    for (const [road, v] of Object.entries(await roads())) {
      expect(said(v, ['SECRET UNIFORM', 'SECRET VICTOR']), `positive control, ${road}: with "No" pressed both secrets are sent`).toEqual(['SECRET UNIFORM', 'SECRET VICTOR']);
    }
    const ov = await eye(SEC, true);
    expect(ov[UNA], "the person's own entry is not written").toBeUndefined();
    expect(readShareVeil(ov).deltas, 'the mark of its own').toEqual([{ address: SEC, hidden: true }]);
    for (const [road, v] of Object.entries(await roads())) {
      expect(said(v, ['SECRET UNIFORM']), `${road}: the closed secret, at once`).toEqual([]);
      expect(said(v, ['SECRET VICTOR', 'Una', 'Reeve']), `${road}: the other secret and the person stay`).toEqual(['SECRET VICTOR', 'Una', 'Reeve']);
    }
    await eye(SEC, false);
    expect(said((await roads()).listed, ['SECRET UNIFORM']), 'opened again before a press: sent at once, as the last press sent it (Y-7 point 3)').toEqual(['SECRET UNIFORM']);
    await eye(SEC, true);
    await w.owner('select public.update_shared_page($1)', [E]);
    await eye(SEC, false);
    expect(said((await roads()).listed, ['SECRET UNIFORM']), 'opened after a press that did not send it: it waits for the press').toEqual([]);
    await w.owner('select public.update_shared_page($1)', [E]);
    expect(said((await roads()).listed, ['SECRET UNIFORM']), 'pressed: sent').toEqual(['SECRET UNIFORM']);
  });
});

describe("E-R (EDIT MODE 12): the server reads a card's eye as the maker's page reads it, on every row", () => {
  let w;
  const ANA = { id: 'era', name: 'Ana Moss', role: 'ROLE ANA', secret: 'SECRET ANA', goal: 'GOAL ANA' };
  const BO = { id: 'erb', name: 'Bo Moss', role: 'ROLE BO', secret: 'SECRET BO', goal: 'GOAL BO' };
  const KA = galleryMemberKey(ANA);
  const KB = galleryMemberKey(BO);
  const CA = `card:npc:${KA}`;
  const CB = `card:npc:${KB}`;
  const eyeAfter = async (ov, address, closed) => (await w.q('select public._eye_after($1::jsonb, $2, $3) as v', [JSON.stringify(ov), address, closed]))[0].v;
  const same = (a, b) => JSON.stringify(sortKeys(a ?? null)) === JSON.stringify(sortKeys(b ?? null));
  beforeAll(async () => { w = await boot(); }, PGLITE_BOOT_TIMEOUT_MS);

  it('(a) that row, open pressed: the row after equals the kit\'s overridesAfterEye of it', async () => {
    const row = { [KA]: { revealDm: false } };
    expect(kitClosedCardAddresses(row).has(CA), "the kit reads the card closed").toBe(true);
    const got = await eyeAfter(row, CA, false);
    expect(sortKeys(got)).toEqual(sortKeys(JSON.parse(JSON.stringify(kitOverridesAfterEye(row, CA)))));
    expect(kitClosedCardAddresses(got).has(CA), 'opened').toBe(false);
  });

  it('(b) that row, close pressed: the row is as it was', async () => {
    for (const row of [{ [KA]: { revealDm: false } }, { [KA]: { revealDm: false, allowImport: false }, x: 3 }]) {
      expect(await eyeAfter(row, CA, true)).toEqual(row);
    }
  });

  it('(c) a row with two such entries: opening one leaves the other closed, before and after', async () => {
    const row = { [KA]: { revealDm: false }, [KB]: { revealDm: false } };
    expect(kitClosedCardAddresses(row).has(CB), 'before').toBe(true);
    const got = await eyeAfter(row, CA, false);
    expect(same(got, kitOverridesAfterEye(row, CA)), "the kit's writing").toBe(true);
    expect(kitClosedCardAddresses(got).has(CA), 'the one opened').toBe(false);
    expect(kitClosedCardAddresses(got).has(CB), 'the other, after').toBe(true);
    expect(await eyeAfter(got, CB, true), 'the other, as the server reads it after: closed').toEqual(got);
  });

  it('(d) THE CROSSING HOLDS: on a share from before the new rules, the maker opens that eye; the read changes only at the update, then the person is sent open', async () => {
    const SQL = readFileSync(new URL('../../supabase/migrations/225_edit_mode_shared_copy.sql', import.meta.url), 'utf8');
    const S10 = (() => { const at = SQL.indexOf('-- ── 10.'); return SQL.slice(at, SQL.indexOf(';\n', at) + 1); })();
    const WORDS = ['Ana Moss', 'ROLE ANA', 'SECRET ANA', 'GOAL ANA', 'Bo Moss', 'ROLE BO', 'SECRET BO', 'GOAL BO'];
    const rows = [];
    let n = 0;
    for (const dm of [false, true]) for (const way of ['gallery', 'link']) {
      n += 1;
      const id = `00000000-0000-0000-0000-0000000${String(7100 + n).padStart(5, '0')}`;
      const slug = `er-${n}`;
      await w.q(`insert into public.settlements(id, user_id, name, tier, data, gallery_importable, gallery_member_overrides, gallery_share_dm, is_public, public_slug, unlisted_slug, visibility)
        values ($1, $2, 'Moss', 'town', $3::jsonb, true, $4::jsonb, $5, $6, $7, $8, $9)`,
      [id, OWNER, JSON.stringify({ name: 'Moss', tier: 'town', npcs: [ANA, BO] }), JSON.stringify({ [KA]: { revealDm: false } }), dm, way === 'gallery',
        way === 'gallery' ? slug : null, way === 'link' ? slug : null, way === 'gallery' ? 'public' : 'unlisted']);
      rows.push({ id, slug, way, dm });
    }
    await w.q('alter table public.settlements disable trigger trg_dossier_edits_guard');
    await w.q("update public.settlements set shared_copy = null where name = 'Moss'");
    await w.q('alter table public.settlements enable trigger trg_dossier_edits_guard');
    await w.q(S10);
    const served = async (r) => (r.way === 'gallery'
      ? { listed: said((await w.gallery(r.slug))?.data, WORDS), import: said((await w.imported(r.slug))?.data, WORDS) }
      : { players: said((await w.players(r.slug))?.dossier, WORDS) });
    // Ana's words served, spelled as Bo's: an open person is served as Bo is
    const asBo = (v) => Object.fromEntries(Object.entries(v).map(([k, l]) => [k, l.filter((x) => x.startsWith('Ana') || x.endsWith('ANA')).map((x) => x.replace('Ana', 'Bo').replace('ANA', 'BO'))]));
    const onlyBo = (v) => Object.fromEntries(Object.entries(v).map(([k, l]) => [k, l.filter((x) => x.startsWith('Bo') || x.endsWith('BO'))]));
    for (const r of rows) {
      const tag = `${r.way}, switch at ${r.dm ? 'No' : 'Yes'}`;
      const before = await served(r);
      expect((await w.q("select shared_copy ? 'before_225' as b from public.settlements where id = $1", [r.id]))[0].b, `${tag}: a copy from before`).toBe(true);
      expect(Object.values(asBo(before)).every((l) => l.length === 1), `${tag}: positive control, the person is sent closed (name alone) before`).toBe(true);
      await w.owner('select public.set_dossier_eye($1, $2, false)', [r.id, CA]);
      const ov = (await w.q('select gallery_member_overrides as o from public.settlements where id = $1', [r.id]))[0].o;
      expect(kitClosedCardAddresses(ov).has(CA), `${tag}: the press of open moved the eye`).toBe(false);
      expect(await served(r), `${tag}: no change until the update`).toEqual(before);
      await w.owner('select public.update_shared_page($1)', [r.id]);
      const after = await served(r);
      expect(asBo(after), `${tag}: after the update, sent as an open person is`).toEqual(onlyBo(after));
    }
  });
});

describe("L4 (EDIT MODE 12): a part written by the maker is held back from readers exactly as the forged words at the same place are held back; writing a part opens nothing", () => {
  let w;
  // the four kinds the kit holds beside the three: a person, a tie, the arrival, the origin. F- the forged words, W- the written
  const ANA = { id: 'l4a', name: 'Ana Fen', role: 'Reeve', activeConstraint: 'F-ANA-LINE' };
  const BO = { id: 'l4b', name: 'Bo Fen', role: 'Smith', activeConstraint: 'F-BO-LINE' };
  const CY = { id: 'l4c', name: 'Cy Fen', role: 'Miller', activeConstraint: 'F-CY-LINE' };
  const DEE = { id: 'l4d', name: 'Dee Fen', role: 'Carter' };
  const tie = (id, a, b, type, tag) => ({ id, from: a.name, to: b.name, npc1Id: a.id, npc2Id: b.id, npc1Name: a.name, npc2Name: b.name, type,
    description: `F-${tag}-DESC`, tension: `F-${tag}-TENSION` });
  const T1 = tie('l4t1', ANA, DEE, 'rivals', 'T1'); // both ends open
  const T2 = tie('l4t2', ANA, BO, 'rivals', 'T2'); // one end (Bo) closed, the tie still sent
  const T3 = tie('l4t3', ANA, DEE, 'rivals', 'T3'); // its own card closed: the read cuts its depth
  const T4 = tie('l4t4', CY, DEE, 'debtor_creditor', 'T4'); // its own card closed: the read cuts it whole
  const TOWNL = { name: 'Fen Ford', tier: 'town', npcs: [ANA, BO, CY, DEE], relationships: [T1, T2, T3, T4],
    arrivalScene: 'F-ARRIVAL', settlementReason: 'F-ORIGIN' };
  const card = (kind, c) => `card:${kind}:${CARD_KINDS[kind].idOf(c)}`;
  const PERSON = (c) => card('npc', c);
  const TIE = (c) => card('relationship', c);
  const ARRIVAL = 'part:overview.arrival';
  const ORIGIN = 'part:overview.origin';
  // every part written, each field with its own marker
  const WRITES = [
    ...[ANA, BO, CY].map((c) => [PERSON(c), [{ field: ['activeConstraint'], html: `W-${c.name.split(' ')[0].toUpperCase()}-LINE` }]]),
    ...[['T1', T1], ['T2', T2], ['T3', T3], ['T4', T4]].map(([tag, c]) => [TIE(c), [{ field: ['description'], html: `W-${tag}-DESC` }, { field: ['tension'], html: `W-${tag}-TENSION` }]]),
    [ARRIVAL, [{ field: ['arrivalScene'], html: 'W-ARRIVAL' }]],
    [ORIGIN, [{ field: ['settlementReason'], html: 'W-ORIGIN' }]],
  ];
  // the plants of (e): the tab and block addresses written hidden (no address holds the arrival or the origin today)
  const PLANTED = ['tab:overview', 'tab:settlement', 'block:overview.arrival', 'block:overview.origin', 'block:settlement.origin'];
  const HIDDEN = writeShareVeil({}, [{ address: PERSON(BO), hidden: true }, { address: TIE(T3), hidden: true }, { address: TIE(T4), hidden: true },
    ...PLANTED.map((address) => ({ address, hidden: true }))]);
  const rows = {};
  const has = (v, m) => JSON.stringify(v ?? null).includes(m);
  const save = (id, part, entries) => w.owner('select public.save_dossier_part($1, $2, $3::jsonb) as v', [id, part, JSON.stringify(entries)]);
  // the whole answer of each road
  const answers = async (r) => (r.way === 'gallery'
    ? { listed: await w.gallery(r.slug), import: await w.imported(r.slug) }
    : { players: await w.players(r.slug) });
  /** What each road sends of the row with no part written (the copy's edits set aside for the read). RE-AIMED (row 1223) */
  const forgedOf = async (r) => {
    const copy = (await w.q('select shared_copy as c from public.settlements where id = $1', [r.id]))[0].c;
    await w.q("update public.settlements set shared_copy = shared_copy - 'dossier_edits' where id = $1", [r.id]);
    try { return await answers(r); } finally { await w.q('update public.settlements set shared_copy = $2::jsonb where id = $1', [r.id, JSON.stringify(copy)]); }
  };
  beforeAll(async () => {
    w = await boot({ through: Infinity });
    let n = 0;
    for (const [shape, ov] of [['clean', {}], ['hidden', HIDDEN]]) for (const way of ['gallery', 'link']) {
      n += 1;
      const id = `00000000-0000-0000-0000-0000000${String(7400 + n).padStart(5, '0')}`;
      const slug = `l4-${n}`;
      await w.q(`insert into public.settlements(id, user_id, name, tier, data, gallery_importable, gallery_member_overrides, gallery_share_dm, is_public, public_slug, unlisted_slug, visibility)
        values ($1, $2, 'Fen Ford', 'town', $3::jsonb, true, $4::jsonb, false, $5, $6, $7, $8)`,
      [id, OWNER, JSON.stringify(TOWNL), JSON.stringify(ov), way === 'gallery', way === 'gallery' ? slug : null, way === 'link' ? slug : null, way === 'gallery' ? 'public' : 'unlisted']);
      for (const [part, entries] of WRITES) await save(id, part, entries);
      await w.owner('select public.update_shared_page($1)', [id]);
      rows[`${shape} ${way}`] = { id, slug, way, shape };
    }
    // a person sent by the name alone: Cy's card closed after the press, on the hidden rows (a closed eye acts at once)
    for (const r of Object.values(rows)) if (r.shape === 'hidden') await w.owner('select public.set_dossier_eye($1, $2, true)', [r.id, PERSON(CY)]);
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('(a) the tie\'s description, the arrival and the origin, written on a thing sent whole: the read gives the written words in place of the forged, on every road', async () => {
    for (const r of Object.values(rows).filter((x) => x.shape === 'clean')) {
      for (const [road, v] of Object.entries(await answers(r))) {
        for (const [forged, written, part, field] of [['F-T1-DESC', 'W-T1-DESC', TIE(T1), 'description'], ['F-ARRIVAL', 'W-ARRIVAL', ARRIVAL, 'arrivalScene'], ['F-ORIGIN', 'W-ORIGIN', ORIGIN, 'settlementReason']]) {
          expect(said(v, ['dossier_edits', forged, written]), `${road} ${part} ${field}`).toEqual([written]); // RE-AIMED (row 1223)
        }
      }
    }
  });

  it('(b) a person whose card is closed, and a person sent by the name alone: no word of what the maker wrote is anywhere in the answer', async () => {
    for (const r of Object.values(rows).filter((x) => x.shape === 'hidden')) {
      for (const [road, v] of Object.entries(await answers(r))) {
        expect(has(v, 'Bo Fen') && has(v, 'Cy Fen'), `${road}: positive control, both sent by name`).toBe(true);
        expect(['W-BO-LINE', 'W-CY-LINE'].filter((m) => has(v, m)), `${road} ${r.way}`).toEqual([]);
      }
    }
  });

  it("(c) where a reader's copy never carries the field (a person's line, a tie's tension), the written words are not sent either: the person open and nothing hidden", async () => {
    for (const r of Object.values(rows)) {
      for (const [road, v] of Object.entries(await answers(r))) {
        expect(has(v, 'Ana Fen'), `${road}: positive control, the person sent`).toBe(true);
        expect(['F-ANA-LINE', 'F-T1-TENSION'].filter((m) => has(v, m)), `${road} ${r.shape}: no road carries the forged field`).toEqual([]);
        expect(['W-ANA-LINE', 'W-T1-TENSION', 'W-T2-TENSION'].filter((m) => has(v, m)), `${road} ${r.shape} ${r.way}`).toEqual([]);
      }
    }
  });

  it('(d1) a tie the read cuts (its own card closed: its depth, or whole): no word of what was written on it anywhere in the answer', async () => {
    for (const r of Object.values(rows).filter((x) => x.shape === 'hidden')) {
      for (const [road, v] of Object.entries(await answers(r))) {
        expect(['F-T3-DESC', 'F-T4-DESC'].filter((m) => has(v, m)), `${road}: positive control, the forged words cut`).toEqual([]);
        expect(['W-T3-DESC', 'W-T3-TENSION', 'W-T4-DESC', 'W-T4-TENSION'].filter((m) => has(v, m)), `${road} ${r.way}`).toEqual([]);
      }
    }
  });

  it('(d2) a tie one of whose ends is closed and which the read still sends: its written description is sent on exactly the roads its forged description is', async () => {
    let sent = 0;
    for (const r of Object.values(rows)) {
      const written = await answers(r);
      const forged = await forgedOf(r); // RE-AIMED (row 1223): what each road sends with no part written
      for (const [road, v] of Object.entries(written)) {
        if (has(forged[road], 'F-T2-DESC')) sent += 1;
        expect(has(v, 'dossier_edits') || has(v, 'F-T2-DESC'), `${road} ${r.shape} ${r.way}: no list, no forged word`).toBe(false);
        expect(has(v, 'W-T2-DESC'), `${road} ${r.shape} ${r.way}: as the forged words`).toBe(has(forged[road], 'F-T2-DESC')); // RE-AIMED (row 1223)
      }
    }
    expect(sent, 'positive control: the forged description is sent on some road').toBeGreaterThan(0);
  });

  it('(e) the arrival and the origin, the tab and block addresses written hidden: the written words are sent exactly where the forged words are, on every road', async () => {
    for (const r of Object.values(rows).filter((x) => x.shape === 'hidden')) {
      const plain = await forgedOf(r); // RE-AIMED (row 1223)
      for (const [road, v] of Object.entries(await answers(r))) {
        expect(has(v, 'dossier_edits'), `${road}: no list`).toBe(false);
        for (const [forged, written] of [['F-ARRIVAL', 'W-ARRIVAL'], ['F-ORIGIN', 'W-ORIGIN']]) {
          expect(has(v, written), `${road} ${r.way} ${written}: as the forged words`).toBe(has(plain[road], forged)); // RE-AIMED (row 1223)
        }
      }
    }
  });

  it('(f) a copy from before the new rules (225\'s section 10) is served as before, with no new press, whatever parts are written', async () => {
    const SQL = readFileSync(new URL('../../supabase/migrations/225_edit_mode_shared_copy.sql', import.meta.url), 'utf8');
    const S10 = (() => { const at = SQL.indexOf('-- ── 10.'); return SQL.slice(at, SQL.indexOf(';\n', at) + 1); })();
    const olds = [];
    for (const way of ['gallery', 'link']) {
      const id = `00000000-0000-0000-0000-0000000${String(7450 + olds.length).padStart(5, '0')}`;
      const slug = `l4-old-${way}`;
      await w.q(`insert into public.settlements(id, user_id, name, tier, data, gallery_importable, gallery_member_overrides, gallery_share_dm, is_public, public_slug, unlisted_slug, visibility)
        values ($1, $2, 'Fen Old', 'town', $3::jsonb, true, '{}'::jsonb, false, $4, $5, $6, $7)`,
      [id, OWNER, JSON.stringify(TOWNL), way === 'gallery', way === 'gallery' ? slug : null, way === 'link' ? slug : null, way === 'gallery' ? 'public' : 'unlisted']);
      olds.push({ id, slug, way });
    }
    await w.q('alter table public.settlements disable trigger trg_dossier_edits_guard');
    await w.q("update public.settlements set shared_copy = null where name = 'Fen Old'");
    await w.q('alter table public.settlements enable trigger trg_dossier_edits_guard');
    await w.q(S10);
    for (const r of olds) {
      expect((await w.q("select shared_copy ? 'before_225' as b from public.settlements where id = $1", [r.id]))[0].b, 'a copy from before').toBe(true);
      const before = await answers(r);
      for (const [part, entries] of WRITES) await save(r.id, part, entries);
      const after = await answers(r);
      const moved = Object.entries(after).flatMap(([road, v]) => Object.keys({ ...v, ...before[road] }).filter((k) => JSON.stringify(v?.[k]) !== JSON.stringify(before[road]?.[k])).map((k) => `${road}.${k}`));
      // the row's own time moves at any save of the row, a part of the three kinds as of the four (the listed read serves it as today)
      expect(moved.filter((k) => k !== 'listed.updated_at'), `${r.way}: as before`).toEqual([]);
      for (const [road, v] of Object.entries(before)) expect(has(v, 'W-'), `${road}: nothing written is sent`).toBe(false);
    }
  });

  it('(g) save_dossier_part answers the four kinds as the three: a field the kind does not list, a part not in the record, words past the limits', async () => {
    const id = rows['clean gallery'].id;
    const refusal = async (part, entries) => String((await w.tryIt(() => save(id, part, entries)))?.message ?? 'kept');
    const ev = { name: 'The Fen Flood', description: 'FEN FLOOD' };
    await w.q("update public.settlements set data = jsonb_set(data, '{history}', $2::jsonb) where id = $1", [id, JSON.stringify({ historicalEvents: [ev] })]);
    const EV = card('event', ev);
    const long = 'x'.repeat(4001);
    const want = {
      unlisted: await refusal(EV, [{ field: ['yearsAgo'], html: 'W' }]),
      missing: await refusal('card:event:nobody', [{ field: ['description'], html: 'W' }]),
      long: await refusal(EV, [{ field: ['description'], html: long }]),
      markup: await refusal(EV, [{ field: ['description'], html: '<script>W</script>' }]),
    };
    expect(want.unlisted, 'positive control: the three refuse a field their kind does not list').toMatch(/holds no words/);
    expect(want.long, 'positive control: the limit').toMatch(/4,000/);
    for (const [part, unlisted] of [[PERSON(ANA), 'name'], [TIE(T1), 'type'], [ARRIVAL, 'name'], [ORIGIN, 'tier']]) {
      expect(await refusal(part, [{ field: [unlisted], html: 'W' }]), `${part}: a field the kind does not list`).toBe(want.unlisted);
      const field = part === ARRIVAL ? 'arrivalScene' : part === ORIGIN ? 'settlementReason' : part.startsWith('card:npc') ? 'activeConstraint' : 'description';
      expect(await refusal(part, [{ field: [field], html: long }]), `${part}: past the limit`).toBe(want.long);
      expect(await refusal(part, [{ field: [field], html: '<script>W</script>' }]), `${part}: markup`).toBe(want.markup);
    }
    for (const part of ['card:npc:nobody', 'card:relationship:nobody']) {
      expect(await refusal(part, [{ field: ['description'], html: 'W' }]), `${part}: a part not in the record`).toBe(want.missing);
    }
    // the record's tail restored for the other cases
    await w.q("update public.settlements set data = $2::jsonb where id = $1", [id, JSON.stringify(TOWNL)]);
    for (const [part, entries] of WRITES) await save(id, part, entries);
  });

  it('(h) the eyes act on these cards as on any card: no new address, no new eye', async () => {
    const E = rows['clean gallery'].id;
    for (const a of [ARRIVAL, ORIGIN]) {
      expect(await w.tryIt(() => w.owner('select public.set_dossier_eye($1, $2, true)', [E, a])), `${a}: no eye`).not.toBeNull();
    }
    for (const a of [PERSON(ANA), TIE(T1)]) for (const closed of [true, false]) {
      const before = (await w.q('select gallery_member_overrides as o from public.settlements where id = $1', [E]))[0].o;
      const got = (await w.owner('select public.set_dossier_eye($1, $2, $3) as v', [E, a, closed]))[0].v;
      expect(sortKeys(got), `${a} ${closed}`).toEqual(sortKeys(JSON.parse(JSON.stringify(kitMove(before, a, closed)))));
    }
  });
});

/** Object keys sorted, for comparing two JSON values whose key order differs (jsonb keeps none). */
function sortKeys(v) {
  if (Array.isArray(v)) return v.map(sortKeys);
  if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).sort().map((k) => [k, sortKeys(v[k])]));
  return v;
}

describe("the chair's message of 16:16 UTC (S1, S2) and of 17:12 UTC ((1), (2)): the preview, the status, the press opens nothing", () => {
  let w;
  const T = '00000000-0000-0000-0000-000000002a01';
  const N = '00000000-0000-0000-0000-000000002a02';
  const CREST = { id: 'cr', name: 'Nightjar Market', catalogId: 'black_market', category: 'criminal', desc: 'CREST DESC' };
  const TOWNP = {
    name: 'Preview Reach', tier: 'town',
    npcs: [{ id: 'p1', name: 'Ida', role: 'Reeve', secret: 'SECRET INDIA' }, { id: 'p2', name: 'Jon', role: 'Smith', desc: 'JON DESC' },
      { id: 'p3', name: 'Kit', role: 'Spy', desc: 'KIT DESC' }],
    institutions: [CREST, { id: 'ml', name: 'Grist mill', category: 'economy' }],
    powerStructure: { factions: [{ name: 'Reach Guild', category: 'trade', power: 2, description: 'GUILD DESC', goal: 'GUILD GOAL',
      members: [{ id: 'npc_kemember', name: 'Ke Member', covert: true }] }] },
    history: { historicalEvents: [{ name: 'The Raid', description: 'Raiders came.' }, { name: 'The Fair', description: 'A fair was held.' }] },
  };
  const GUILDP = CARD_KINDS.faction.idOf(TOWNP.powerStructure.factions[0]);
  const RAID = `card:event:${CARD_KINDS.event.idOf(TOWNP.history.historicalEvents[0])}`;
  const FAIR = `card:event:${CARD_KINDS.event.idOf(TOWNP.history.historicalEvents[1])}`;
  const card = (kind, c, hidden) => ({ address: `card:${kind}:${CARD_KINDS[kind].idOf(c)}`, hidden });
  const set = (sql, args = []) => w.owner(`update public.settlements set ${sql} where id = $1`, [T, ...args]);
  const hides = (deltas) => set('gallery_member_overrides = $2::jsonb', [JSON.stringify(writeShareVeil({}, deltas))]);
  const timesAside = (d) => { if (!d) return d; const { updated_at: _u, published_at: _p, ...rest } = d; return rest; };
  const slugs = async (id = T) => (await w.q('select public_slug, unlisted_slug from public.settlements where id = $1', [id]))[0];
  const reader = async (way, id = T) => (way === 'gallery' ? w.gallery((await slugs(id)).public_slug) : w.players((await slugs(id)).unlisted_slug));
  const preview = async (way, id = T) => (await w.owner('select public.preview_shared_page($1, $2) as v', [id, way]))[0].v;
  const status = async (id = T) => (await w.owner('select public.shared_page_status($1) as v', [id]))[0].v;
  const share = (way, id = T) => w.owner(`select public.${way === 'gallery' ? 'publish_settlement' : 'share_settlement_unlisted'}($1)`, [id]);
  const press = (id = T) => w.owner('select public.update_shared_page($1)', [id]);
  const EDIT = { part: RAID, field: ['description'], html: 'EDITED ROLE' };
  const putEdits = (list) => w.q('update public.settlements set dossier_edits = $2::jsonb where id = $1', [T, JSON.stringify(list)]);

  beforeAll(async () => {
    w = await boot({ through: Infinity });
    for (const id of [T, N]) {
      await w.q(`insert into public.settlements(id, user_id, name, tier, data, gallery_importable) values ($1, $2, 'Preview Reach', 'town', $3::jsonb, true)`,
        [id, OWNER, JSON.stringify(TOWNP)]);
    }
    await share('gallery');
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('S1: on each way and either switch, the preview taken before a press equals the reader\'s read after it, times aside, over every kind of cut', async () => {
    let differs = 0;
    for (const way of ['gallery', 'link']) {
      await share(way);
      for (const dm of [false, true]) {
        // every kind of cut at once, all made since the last press: a closed card, a closed house, a field taken back, the switch,
        // an edit; the covert person rides the record
        await hides([card('npc', TOWNP.npcs[2], true), card('institution', CREST, true),
          { address: 'class:faction:description', hidden: true }, { address: `field:faction:${GUILDP}:description`, hidden: false }]);
        await set('gallery_share_dm = $2', [dm]);
        await putEdits([EDIT, { part: FAIR, field: ['description'], html: 'EDITED KIT' }]);
        const before = await reader(way);
        const pre = await preview(way);
        if (JSON.stringify(timesAside(pre)) !== JSON.stringify(timesAside(before))) differs += 1;
        await press();
        const after = await reader(way);
        expect(after, `${way}, ${dm ? 'No' : 'Yes'}: the reader is served`).toBeTruthy();
        expect(timesAside(pre), `${way}, ${dm ? 'No' : 'Yes'}`).toEqual(timesAside(after));
        expect(said(pre, ['dossier_edits', 'EDITED ROLE', 'EDITED KIT']), `${way}, ${dm ? 'No' : 'Yes'}: the preview gives the words and sends no list`).toEqual(['EDITED ROLE', 'EDITED KIT']); // RE-AIMED (row 1223)
        // back to a plain town for the next round
        await hides([]);
        await set('gallery_share_dm = false');
        await putEdits([]);
        await press();
      }
    }
    // RE-AIMED (row 1223): the edits wait for the press in every round
    expect(differs, 'positive control: what waited for the press changed what is sent').toBe(4);
  });

  it('S1: a town never shared previews its first share (its address aside, which the share mints)', async () => {
    for (const way of ['gallery', 'link']) {
      const row = async () => (await w.q('select is_public, unlisted_slug, shared_copy from public.settlements where id = $1', [N]))[0];
      const r0 = await row();
      expect(r0, 'positive control: the town is not shared').toMatchObject({ is_public: false, unlisted_slug: null });
      const pre = await preview(way, N);
      expect(await row(), 'the preview shared nothing').toEqual(r0);
      await share(way, N);
      const after = await reader(way, N);
      const aside = (d) => { const { public_slug: _a, slug: _b, ...rest } = timesAside(d); return rest; };
      expect(aside(pre), way).toEqual(aside(after));
      await w.owner(`select public.${way === 'gallery' ? 'unpublish_settlement' : 'stop_sharing_settlement'}($1)`, [N]);
    }
  });

  it('S1: the preview writes nothing and moves no stamp; anyone but the maker is refused, signed out included', async () => {
    await share('link');
    await set('party_live = true');
    await press();
    await putEdits([EDIT]);
    const row = async () => (await w.q('select to_jsonb(s) as r from public.settlements s where id = $1', [T]))[0].r;
    const stamp = async () => (await w.q('select version from public.settlement_party_live where settlement_id = $1', [T]))[0]?.version ?? null;
    const [r0, s0] = [await row(), await stamp()];
    expect(s0, 'positive control: the town has a stamp').toBeTruthy();
    for (const way of ['gallery', 'link']) await preview(way);
    expect(await row(), 'the row is as it was').toEqual(r0);
    expect(await stamp(), 'the stamp is as it was').toBe(s0);
    expect(await w.tryIt(() => w.reader('select public.preview_shared_page($1, $2)', [T, 'gallery'])), 'another account').toBeTruthy();
    expect(await w.tryIt(() => w.anon('select public.preview_shared_page($1, $2)', [T, 'link'])), 'signed out').toBeTruthy();
    expect(await w.tryIt(() => w.owner('select public.preview_shared_page($1, $2)', [T, 'elsewhere'])), 'no such way').toBeTruthy();
    await set('party_live = false');
    await putEdits([]);
    await share('gallery');
    await press();
  });

  it('S2: the status, for each change the page names: up to date exactly when a press now would change nothing readers are sent', async () => {
    await press();
    let st = await status();
    const sharedAt = (await w.q('select shared_at from public.settlements where id = $1', [T]))[0].shared_at;
    expect(st, 'just pressed').toMatchObject({ shared: true, way: 'gallery', up_to_date: true, unsent_edits: [], switch_differs: false });
    expect(new Date(st.shared_at).getTime(), 'the time of the last press').toBe(new Date(sharedAt).getTime());
    await hides([card('npc', TOWNP.npcs[1], true)]);
    expect((await status()).up_to_date, 'one eye closed since the press (it acted at once)').toBe(true);
    await hides([card('npc', TOWNP.npcs[1], false)]);
    expect((await status()).up_to_date, 'that eye opened again').toBe(true);
    await putEdits([EDIT]);
    st = await status();
    expect(st.up_to_date, 'an edit').toBe(false);
    expect(st.unsent_edits, 'the edit readers are not yet sent, as it stands').toEqual([EDIT]);
    await press();
    expect(await status(), 'pressed').toMatchObject({ up_to_date: true, unsent_edits: [] });
    await putEdits([]);
    st = await status();
    expect(st.up_to_date, 'a rewind').toBe(false);
    expect(st.unsent_edits, 'the part readers still see edited (D1 (e): by part and field)').toEqual([{ part: EDIT.part, field: EDIT.field, removed: true }]);
    await hides([card('npc', TOWNP.npcs[1], true)]);
    await press();
    await hides([card('npc', TOWNP.npcs[1], false)]);
    expect((await status()).up_to_date, 'an opening of a thing the last press did not send').toBe(false);
    await press();
    for (const dm of [true, false]) {
      await set('gallery_share_dm = $2', [dm]);
      st = await status();
      expect(st, `the switch to ${dm ? 'No' : 'Yes'}`).toMatchObject({ up_to_date: false, switch_differs: true });
      await press();
      expect(await status(), 'pressed').toMatchObject({ up_to_date: true, switch_differs: false });
    }
    await set("gallery_summary = 'A SUMMARY TYPED'");
    expect((await status()).up_to_date, 'a Sharing field typed').toBe(false);
    await press();
    expect((await status()).up_to_date, 'pressed').toBe(true);
    expect(await status(N), 'a town not shared').toMatchObject({ shared: false, way: null, up_to_date: null });
    expect(await w.tryIt(() => w.reader('select public.shared_page_status($1)', [T])), 'another account').toBeTruthy();
    expect(await w.tryIt(() => w.anon('select public.shared_page_status($1)', [T])), 'signed out').toBeTruthy();
  });

  it('(1) THE PRESS OPENS NOTHING: it writes the frozen page away from the hides and the copy, and keeps every hide', async () => {
    const deltas = [card('npc', TOWNP.npcs[2], true), { address: 'class:faction:description', hidden: true }];
    const ov = writeShareVeil({ [galleryMemberKey(TOWNP.npcs[0])]: { allowImport: false } }, deltas,
      { mode: 'snapshot', at: '2026-12-01T00:00:00.000Z', snapshot: JSON.parse(JSON.stringify(TOWNP)) });
    await set('gallery_member_overrides = $2::jsonb', [JSON.stringify(ov)]);
    expect((await w.q("select gallery_member_overrides #> '{$veil,snapshot}' as f from public.settlements where id = $1", [T]))[0].f,
      'positive control: the row holds a frozen page').toBeTruthy();
    await press();
    const r = (await w.q('select gallery_member_overrides as o, shared_copy -> \'gallery_member_overrides\' as c from public.settlements where id = $1', [T]))[0];
    const { snapshot: _s, at: _a, mode: _m, ...kept } = ov.$veil;
    for (const [where, o] of [['the row', r.o], ['the copy', r.c]]) {
      expect(o.$veil, where).toEqual(kept);
      expect(o[galleryMemberKey(TOWNP.npcs[0])], `${where}: a person's entry kept`).toEqual({ allowImport: false });
    }
    expect((await w.gallery((await slugs()).public_slug))?.gallery_member_overrides?.$veil?.snapshot, 'no frozen page is served').toBeUndefined();
  });
});

describe("S3 of 22:01 UTC: the old per-person reveal is the secret's eye written shown, and no more, from the first press under 225", () => {
  let w;
  const T = '00000000-0000-0000-0000-000000002d01';
  const ANA = { id: 's3a', name: 'Ana Vale', role: 'Reeve', secret: 'SECRET ANA', goal: 'GOAL ANA' };
  const BO = { id: 's3b', name: 'Bo Vale', role: 'Smith', secret: 'SECRET BO', goal: 'GOAL BO' };
  const KA = galleryMemberKey(ANA);
  const SEC_ANA = `field:npc:${KA}:secret`;
  const REVEAL = { ...writeShareVeil({}, []), [KA]: { revealDm: true } };
  const WORDS = ['SECRET ANA', 'GOAL ANA', 'SECRET BO', 'GOAL BO'];
  beforeAll(async () => {
    w = await boot();
    await w.q(`insert into public.settlements(id, user_id, name, tier, data, gallery_importable) values ($1, $2, 'Vale Ford', 'town', $3::jsonb, true)`,
      [T, OWNER, JSON.stringify({ name: 'Vale Ford', tier: 'town', npcs: [ANA, BO] })]);
    await w.owner('select public.publish_settlement($1)', [T]);
  }, PGLITE_BOOT_TIMEOUT_MS);
  const press = () => w.owner('select public.update_shared_page($1)', [T]);
  const hides = async () => (await w.q('select gallery_member_overrides as o from public.settlements where id = $1', [T]))[0].o;
  const lay = async (ov) => {
    await w.owner('update public.settlements set gallery_member_overrides = $2::jsonb, gallery_share_dm = false where id = $1', [T, JSON.stringify(ov)]);
    await press();
  };
  const pub = async () => (await w.q('select public_slug from public.settlements where id = $1', [T]))[0].public_slug;
  const told = async () => ({ listed: said(await w.gallery(await pub()), WORDS), import: said(await w.imported(await pub()), WORDS) });
  const both = (x) => ({ listed: x, import: x });

  it('under a copy a press took, an old reveal sends that secret alone, in its own field, and no other withheld word', async () => {
    await lay(writeShareVeil({}, []));
    expect(await told(), 'positive control: Yes sends no secret').toEqual(both([]));
    await lay(REVEAL);
    expect(await told()).toEqual(both(['SECRET ANA']));
    const npc = (await w.gallery(await pub())).data.npcs.find((n) => n.name === 'Ana Vale');
    expect(npc.secret, 'in its own field').toBe('SECRET ANA');
  });

  it("the secret's eye closed stops it at once and leaves no reveal behind; the writing taken away leaves the eye not written", async () => {
    await lay(REVEAL);
    const ov = (await w.owner('select public.set_dossier_eye($1, $2, true) as v', [T, SEC_ANA]))[0].v;
    expect(ov[KA], 'no reveal is left on the entry').toBeUndefined();
    expect(readShareVeil(ov).deltas, 'one spelling: the eye written hidden').toEqual([{ address: SEC_ANA, hidden: true }]);
    expect(await told(), 'at once').toEqual(both([]));
    // the writing taken away (a client's direct write of the hides): the eye is not written, and the old reveal does not show it again
    await w.owner('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [T, JSON.stringify(writeShareVeil(await hides(), []))]);
    await press();
    expect(await told()).toEqual(both([]));
    // opened by the eye on a row that still carries the old reveal: one spelling again
    await lay(REVEAL);
    const opened = (await w.owner('select public.set_dossier_eye($1, $2, false) as v', [T, SEC_ANA]))[0].v;
    expect(opened[KA], 'opened: no reveal left').toBeUndefined();
    expect(readShareVeil(opened).deltas).toEqual([{ address: SEC_ANA, hidden: false }]);
  });

  it('the preview equals the read after the press; the import read where the entry and the town allow it; the players\' read never', async () => {
    await lay(writeShareVeil({}, []));
    await w.owner('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [T, JSON.stringify(REVEAL)]);
    const preview = (await w.owner('select public.preview_shared_page($1, $2) as v', [T, 'gallery']))[0].v;
    await press();
    const read = await w.gallery(await pub());
    const strip = (v) => JSON.parse(JSON.stringify(v, (k, x) => (k === 'updated_at' || k === 'published_at' ? undefined : x)));
    expect(said(preview, WORDS), 'the preview').toEqual(['SECRET ANA']);
    expect(strip(preview)).toEqual(strip(read));
    await lay({ ...REVEAL, [KA]: { revealDm: true, allowImport: false } });
    expect(await told(), 'an entry withholding import takes none there').toEqual({ listed: ['SECRET ANA'], import: [] });
    await lay(REVEAL);
    await w.owner('select public.share_settlement_unlisted($1)', [T]);
    const slug = (await w.q('select unlisted_slug from public.settlements where id = $1', [T]))[0].unlisted_slug;
    expect(said(await w.players(slug), WORDS), 'the private link').toEqual([]);
    await w.owner('select public.publish_settlement($1)', [T]);
  });

  it('a copy section 10 took (shared before 225, no press since) serves as before 225: the person whole', async () => {
    const sql = readFileSync(new URL('../../supabase/migrations/225_edit_mode_shared_copy.sql', import.meta.url), 'utf8');
    const at = sql.indexOf('-- ── 10.');
    const section10 = sql.slice(at, sql.indexOf(';\n', at) + 1);
    expect(section10, 'section 10 is read from the migration').toMatch(/update public\.settlements s/);
    await lay(REVEAL);
    await w.q('alter table public.settlements disable trigger trg_dossier_edits_guard');
    await w.q('update public.settlements set shared_copy = null where id = $1', [T]);
    await w.q('alter table public.settlements enable trigger trg_dossier_edits_guard');
    await w.q(section10);
    const t = await told();
    expect(t.listed, 'the person whole, as before 225').toEqual(['SECRET ANA', 'GOAL ANA']);
    expect(t.import, 'the person whole, as before 225').toEqual(['SECRET ANA', 'GOAL ANA']);
    await press();
    expect(await told(), 'from the first press under 225: the secret alone').toEqual(both(['SECRET ANA']));
  });
});

describe("K6-S of 21:32 UTC: when a town's people are regenerated, what the maker hid stays hidden, and what the maker showed passes to no other person", () => {
  let w;
  const T = '00000000-0000-0000-0000-000000002d02';
  const people = (...names) => names.map((name, i) => ({ id: `p${i + 1}`, name, role: 'Hand', secret: `SECRET ${name.toUpperCase()}` }));
  const SEC = (k) => `field:npc:${k}:secret`;
  const START = writeShareVeil({}, [{ address: SEC('p1'), hidden: false }, { address: 'card:npc:p2', hidden: true }]);
  beforeAll(async () => {
    w = await boot();
    await w.q(`insert into public.settlements(id, user_id, name, tier, data) values ($1, $2, 'Kept Ford', 'town', $3::jsonb)`,
      [T, OWNER, JSON.stringify({ name: 'Kept Ford', tier: 'town', npcs: people('Ana', 'Bo', 'Cy') })]);
  }, PGLITE_BOOT_TIMEOUT_MS);
  const reset = async (ov = START) => w.q('update public.settlements set data = $2::jsonb, gallery_member_overrides = $3::jsonb where id = $1',
    [T, JSON.stringify({ name: 'Kept Ford', tier: 'town', npcs: people('Ana', 'Bo', 'Cy') }), JSON.stringify(ov)]);
  const hides = async () => (await w.q('select gallery_member_overrides as o from public.settlements where id = $1', [T]))[0].o;
  // the keys whose secret's eye reads shown (S3 (iii)): the last writing at the secret's own address, else an entry's old reveal
  const shown = async () => {
    const ov = await hides();
    const last = new Map();
    for (const d of (ov?.$veil?.deltas || [])) if (/^field:npc:.+:secret$/.test(d?.address) && typeof d.hidden === 'boolean') last.set(d.address, d.hidden);
    const keys = [...last].filter(([, h]) => h === false).map(([a]) => a.slice('field:npc:'.length, -':secret'.length));
    for (const [k, e] of Object.entries(ov || {})) {
      if (k !== '$veil' && e && typeof e === 'object' && e.revealDm != null && e.revealDm !== false && !last.has(SEC(k))) keys.push(k);
    }
    return [...new Set(keys)].sort();
  };
  const closed = async () => [...kitClosedCardAddresses(await hides())].sort();
  const regen = (names, ov) => (ov
    ? w.owner('update public.settlements set data = $2::jsonb, gallery_member_overrides = $3::jsonb where id = $1', [T, JSON.stringify({ name: 'Kept Ford', tier: 'town', npcs: people(...names) }), JSON.stringify(ov)])
    : w.owner('update public.settlements set data = $2::jsonb where id = $1', [T, JSON.stringify({ name: 'Kept Ford', tier: 'town', npcs: people(...names) })]));

  it('an update that replaces the people and leaves the hides (an old tab): the showing is gone, and the moved hidden person is hidden', async () => {
    await reset();
    expect(await shown(), 'positive control: Ana shown').toEqual(['p1']);
    await regen(['Dee', 'Ana', 'Bo']);
    expect(await shown(), 'no showing passes to Dee').toEqual([]);
    expect(await closed(), 'Bo hidden at his new key; the old key stays hidden').toEqual(['card:npc:p2', 'card:npc:p3']);
    // the old reveal on the entry is a showing too (S3 (v))
    await reset({ ...writeShareVeil({}, []), p1: { revealDm: true } });
    expect(await shown(), 'positive control: the old reveal reads shown').toEqual(['p1']);
    await regen(['Dee', 'Ana', 'Bo']);
    expect((await hides()).p1, 'the old reveal taken out').toBeUndefined();
    expect(await shown()).toEqual([]);
  });

  it("an update that writes both together (the page's carry): the kept person's showing stands at the new key, the old key has none", async () => {
    await reset();
    const carried = writeShareVeil({}, [{ address: SEC('p2'), hidden: false }, { address: 'card:npc:p2', hidden: true }, { address: 'card:npc:p3', hidden: true }]);
    await regen(['Dee', 'Ana', 'Bo'], carried);
    expect(await shown()).toEqual(['p2']);
    expect(await closed()).toEqual(['card:npc:p2', 'card:npc:p3']);
  });

  it('a rename takes the showing back; the hide stays', async () => {
    await reset();
    await regen(['Anna', 'Bo', 'Cy']);
    expect(await shown()).toEqual([]);
    expect(await closed()).toEqual(['card:npc:p2']);
  });

  it('nothing to guard: the row is written byte for byte as before', async () => {
    await reset(writeShareVeil({}, [{ address: 'card:event:e1', hidden: true }]));
    const before = JSON.stringify(await hides());
    await regen(['Dee', 'Eve', 'Fay']);
    expect(JSON.stringify(await hides()), 'no hide of a person and no showing').toBe(before);
    await reset();
    const kept = JSON.stringify(await hides());
    await w.owner(`update public.settlements set data = jsonb_set(data, '{npcs,0,role}', '"Warden"') where id = $1`, [T]);
    expect(JSON.stringify(await hides()), 'no one moved').toBe(kept);
  });

  it('A2 (00:19 UTC): on a row the veil never marked, a member\'s entry that hides the person is a hide; G2 carries it in the entry\'s spelling, the row stays unmarked; an old reveal passes to no other person', async () => {
    await reset({ p1: { revealDm: true }, p2: { revealDm: false } });
    await regen(['Dee', 'Ana', 'Bo']);
    const ov = await hides();
    expect(ov.$veil, 'the row still reads unmarked').toBeUndefined();
    expect(ov.p3, 'Bo hidden at his new key, in the entry\'s spelling').toEqual({ revealDm: false });
    expect(ov.p2, 'the old key stays hidden').toEqual({ revealDm: false });
    expect(ov.p1, 'the old reveal passes to no other person').toBeUndefined();
  });

  it('A3 (00:19 UTC): the people and the hides in two writes, the people first: the hides as sent stand', async () => {
    await reset();
    await regen(['Dee', 'Ana', 'Bo']);
    const carried = writeShareVeil({}, [{ address: SEC('p2'), hidden: false }, { address: 'card:npc:p2', hidden: true }, { address: 'card:npc:p3', hidden: true }]);
    await w.owner('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [T, JSON.stringify(carried)]);
    expect(await shown()).toEqual(['p2']);
    expect(await closed()).toEqual(['card:npc:p2', 'card:npc:p3']);
  });

  it('A3 (00:19 UTC): the hides first, then the people: the showing at the new key is taken out (a showing is lost, never passed)', async () => {
    await reset();
    const carried = writeShareVeil({}, [{ address: SEC('p2'), hidden: false }, { address: 'card:npc:p2', hidden: true }, { address: 'card:npc:p3', hidden: true }]);
    await w.owner('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [T, JSON.stringify(carried)]);
    await regen(['Dee', 'Ana', 'Bo']);
    expect(await shown()).toEqual([]);
    expect(await closed()).toEqual(['card:npc:p2', 'card:npc:p3']);
  });

  it('A1 (00:19 UTC): a share that begins in the write that moves the people copies the kept hides (the trigger runs before the guard)', async () => {
    await reset();
    await w.q("update public.settlements set is_public = false, public_slug = null, unlisted_slug = null, shared_copy = null, shared_at = null where id = $1", [T]);
    const before = (await w.q('select shared_copy from public.settlements where id = $1', [T]))[0].shared_copy;
    expect(before, 'positive control: not shared').toBeNull();
    // the one write, the maker's own: the people moved, and the share begun
    await w.owner(`update public.settlements set data = $2::jsonb, unlisted_slug = 'a1-kept-slug', visibility = 'unlisted' where id = $1`,
      [T, JSON.stringify({ name: 'Kept Ford', tier: 'town', npcs: people('Dee', 'Ana', 'Bo') })]);
    const copy = (await w.q('select shared_copy from public.settlements where id = $1', [T]))[0].shared_copy;
    expect(copy, 'the share began in that write').not.toBeNull();
    const cov = copy.gallery_member_overrides;
    expect(readShareVeil(cov).deltas.some((d) => d.address === SEC('p1') && d.hidden === false), 'the copy holds no showing on Dee').toBe(false);
    expect([...kitClosedCardAddresses(cov)].sort(), 'the copy holds the moved hidden person hidden').toEqual(['card:npc:p2', 'card:npc:p3']);
    await w.q("update public.settlements set unlisted_slug = null, visibility = 'public', shared_copy = null, shared_at = null where id = $1", [T]);
  });

  it('set_dossier_eye before and after a regeneration moves its eye as today', async () => {
    await reset();
    await w.owner('select public.set_dossier_eye($1, $2, true)', [T, SEC('p1')]);
    expect(await shown()).toEqual([]);
    await regen(['Dee', 'Ana', 'Bo']);
    await w.owner('select public.set_dossier_eye($1, $2, false)', [T, SEC('p2')]);
    expect(await shown()).toEqual(['p2']);
    expect(readShareVeil(await hides()).deltas.filter((d) => d.address === SEC('p2'))).toEqual([{ address: SEC('p2'), hidden: false }]);
  });
});

describe("the chair's ruling of 22:54 UTC: a stamped house joins a chain's pattern by its catalogue id alone, as the simulator joins it", () => {
  let w;
  // RE-AIMED (B) (EDIT MODE 15): its example houses are of the classes a share holds back to start with
  // (stamped houses of crime), so it reads a copy from before, every assertion kept; its twin on the pressed copy stands at its foot.
  const BAZAAR = { id: 'bz', name: 'Black market bazaar', catalogId: 'black_market_bazaar', category: 'criminal' };
  const FENCE = { id: 'lf', name: 'Local fence', catalogId: 'local_fence', category: 'criminal' };
  const chain = (chainId, procs) => ({ chainId, label: chainId, needKey: 'criminal_economy', status: 'operational', processingInstitutions: procs });
  const BM = chain('black_market', ['Local fence', 'Black market']);
  const TOWNS = {
    // (1) a closed stamped house renamed: its pattern leaves a chain that stays; the chain it alone runs leaves
    d1: { houses: [{ ...BAZAAR, name: 'The Inkwell' }, FENCE, { id: 'sg', name: 'The Lads', catalogId: 'street_gang', category: 'criminal' }],
      chains: [BM, chain('guild_crime', ['Street gang'])], close: ['bz', 'sg'], want: { black_market: ['Local fence'] } },
    // (2) an open stamped house renamed onto a pattern whose true runner is closed: the pattern leaves
    d2: { houses: [BAZAAR, FENCE, { id: 'st', name: 'Black market stall', catalogId: 'blacksmith', category: 'economy' }],
      chains: [BM], close: ['bz'], want: { black_market: ['Local fence'] } },
    // (3) an open stamped house renamed away from its pattern: the chain it runs stays
    d3: { houses: [BAZAAR, { ...FENCE, name: 'The Quiet Shop' }], chains: [BM], close: ['bz'], want: { black_market: ['Local fence'] } },
    // (4) an open house of custom content whose name holds the pattern joins nothing (the simulator's mark: isCustom)
    d4: { houses: [BAZAAR, { id: 'cx', name: 'Black market annex', isCustom: true, category: 'economy' }], chains: [chain('black_market', ['Black market'])],
      close: ['bz'], want: {} },
  };
  const ID = { d1: '00000000-0000-0000-0000-000000002e01', d2: '00000000-0000-0000-0000-000000002e02', d3: '00000000-0000-0000-0000-000000002e03', d4: '00000000-0000-0000-0000-000000002e04' };
  const addrOf = (houses, id) => `card:institution:${CARD_KINDS.institution.idOf(houses.find((h) => h.id === id))}`;
  beforeAll(async () => {
    w = await boot();
    for (const [k, d] of Object.entries(TOWNS)) {
      const rec = { name: `Town ${k}`, tier: 'town', config: { tier: 'town' }, institutions: d.houses, economicState: { activeChains: d.chains } };
      await w.q(`insert into public.settlements(id, user_id, name, tier, data, gallery_importable) values ($1, $2, $3, 'town', $4::jsonb, true)`, [ID[k], OWNER, rec.name, JSON.stringify(rec)]);
      await w.owner('select public.publish_settlement($1)', [ID[k]]);
    }
  }, PGLITE_BOOT_TIMEOUT_MS);
  const set = async (k, closed) => {
    const d = TOWNS[k];
    await w.owner('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [ID[k],
      JSON.stringify(writeShareVeil({}, d.close.map((id) => ({ address: addrOf(d.houses, id), hidden: closed }))))]);
    await pressBefore(w, ID[k]);
  };
  const chainsOf = async (k) => {
    const pub = (await w.q('select public_slug from public.settlements where id = $1', [ID[k]]))[0].public_slug;
    const g = (await w.gallery(pub))?.data;
    const i = (await w.imported(pub))?.data;
    await w.owner('select public.share_settlement_unlisted($1)', [ID[k]]);
    const p = (await w.players((await w.q('select unlisted_slug from public.settlements where id = $1', [ID[k]]))[0].unlisted_slug))?.dossier;
    await w.owner('select public.publish_settlement($1)', [ID[k]]);
    const of = (doc) => Object.fromEntries((doc?.economicState?.activeChains || []).map((x) => [x?.chainId, x?.processingInstitutions]));
    return { listed: of(g), import: of(i), players: of(p) };
  };
  const every = (x) => ({ listed: x, import: x, players: x });

  it('(5) all open: every town\'s chains as it holds them (the control)', async () => {
    for (const k of Object.keys(TOWNS)) {
      await set(k, false);
      expect(await chainsOf(k), k).toEqual(every(Object.fromEntries(TOWNS[k].chains.map((c) => [c.chainId, c.processingInstitutions]))));
    }
  });

  for (const [k, label] of [['d1', '(1) a closed stamped house renamed: its pattern leaves a chain that stays; the chain it alone runs leaves'],
    ['d2', '(2) an open stamped house renamed onto a pattern whose true runner is closed: the pattern leaves'],
    ['d3', '(3) an open stamped house renamed away from its pattern: the chain it runs stays'],
    ['d4', '(4) an open house of custom content whose name holds the pattern joins nothing']]) {
    it(label, async () => {
      await set(k, true);
      expect(await chainsOf(k)).toEqual(every(TOWNS[k].want));
    });
  }

  it("parity: every pattern of the two chain tables (and the empty one) against every catalogue id on a stamped house, and every name on an unstamped one, equals institutionMatchesProcessor; custom content by the simulator's own marks", async () => {
    const chains = [];
    const walk = (v) => {
      if (Array.isArray(v)) v.forEach(walk);
      else if (v && typeof v === 'object') {
        if (v.processingInstitutions || v.processingInstitutionsByResource) chains.push(v); else Object.values(v).forEach(walk);
      }
    };
    walk(SUPPLY_CHAIN_NEEDS); walk(RESOURCE_CHAINS);
    const patterns = [...new Set([...chains.flatMap((c) => [...(c.processingInstitutions || []), ...Object.values(c.processingInstitutionsByResource || {}).flat()]), ''])];
    const ids = [...new Set(ALL_CATALOG_NAMES.map((n) => catalogIdForName(n)).filter(Boolean)), 'an_id_the_catalogue_lacks'];
    const names = [...ALL_CATALOG_NAMES];
    expect(patterns.length, 'positive control: every pattern').toBeGreaterThan(150);
    expect(ids.length, 'positive control: every catalogue id').toBeGreaterThan(200);
    const houses = [...ids.map((catalogId) => ({ name: 'A Name The Maker Chose', catalogId })), ...names.map((name) => ({ name }))];
    const engine = houses.map((h) => patterns.map((p) => institutionMatchesProcessor(h, p)));
    expect(engine.flat().filter(Boolean).length, 'positive control: some pairs join').toBeGreaterThan(200);
    const rows = await w.q(`select array_agg(public._house_runs(h, p, false) order by po) as v
      from jsonb_array_elements($1::jsonb) with ordinality as a(h, ho) cross join unnest($2::text[]) with ordinality as b(p, po) group by ho order by ho`,
    [JSON.stringify(houses), patterns]);
    const differ = houses.flatMap((h, i) => patterns.filter((p, j) => rows[i].v[j] !== engine[i][j]).map((p) => `${JSON.stringify(h)} / ${p}`));
    expect(differ).toEqual([]);
    // the marks of custom content the server reads are the simulator's own (isMaterializedCustomContent)
    const marks = [{ isCustom: true }, { isCustom: 'true' }, { custom: true }, { custom: 1 }, { source: 'custom' }, { source: 'Custom' }, { customDefinitionId: 'x' },
      { customDefinitionId: 3 }, { customDefinitionCategory: '' }, { customDefinitionCategory: null }, {}, { isCustom: false, custom: false }].map((m) => ({ name: 'Black market annex', ...m }));
    const server = (await w.q('select public._custom_house(h) as v from jsonb_array_elements($1::jsonb) with ordinality as t(h, n) order by n', [JSON.stringify(marks)])).map((r) => r.v);
    expect(server).toEqual(marks.map((m) => isMaterializedCustomContent(m)));
    expect(server.filter(Boolean).length, 'positive control: some are custom').toBeGreaterThan(3);
  }, 120_000); // 10 seconds on a busy machine of four

  it('(B) (EDIT MODE 15) the twin: on the pressed copy every house written open: no chain or pattern a held house runs is sent', async () => {
    for (const k of Object.keys(TOWNS)) {
      const d = TOWNS[k];
      await w.owner('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [ID[k],
        JSON.stringify(writeShareVeil({}, d.close.map((id) => ({ address: addrOf(d.houses, id), hidden: false }))))]);
      await w.owner('select public.update_shared_page($1)', [ID[k]]);
      expect(await chainsOf(k), k).toEqual(every({}));
    }
  });

  it('(B) (EDIT MODE 15) the pressed road keeps its cover: a written hide of a house of a class the share sends joins its patterns as with it open', async () => {
    const k = 'd2';
    await w.owner('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [ID[k], JSON.stringify(writeShareVeil({}, []))]);
    await w.owner('select public.update_shared_page($1)', [ID[k]]);
    const open = await chainsOf(k);
    await w.owner('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [ID[k],
      JSON.stringify(writeShareVeil({}, [{ address: addrOf(TOWNS[k].houses, 'st'), hidden: true }]))]);
    await w.owner('select public.update_shared_page($1)', [ID[k]]);
    expect(await chainsOf(k)).toEqual(open);
  });
});

// B1 to B3 (the chair's message of 01:46 UTC on 2026-12-19; EDIT MODE 10). B1: the read says which rules its copy was pressed under,
// by a positive signal that only a press or a share begun under the new rules writes. B2: on a copy so pressed, the page keeps of what
// the switch governs exactly what the server's rule gives; on a copy from before, the projection as it stands. `pageDraws` is the
// page's projection as `src/lib/gallery.js :: sanitizeDossier` composes it, with the one argument its builder adds (`pressed`, the
// read's own signal): toPublicSafe, then projectShareVeil over the row's veil (an unmarked row read as marked with the default set).
describe("B1 to B3 of 01:46 UTC: the read says which rules its copy was pressed under; the page's twin follows the server on such a copy", () => {
  let w;
  const T = '00000000-0000-0000-0000-000000002e01';
  const ANA = { id: 'b1a', name: 'Ana Rook', role: 'Reeve', secret: 'SECRET ANA', goal: 'GOAL ANA', plotHooks: ['HOOK ANA'], allegiance: 'ALLEGIANCE ANA' };
  const BO = { id: 'b1b', name: 'Bo Rook', role: 'Smith', secret: 'SECRET BO', goal: 'GOAL BO', plotHooks: ['HOOK BO'], allegiance: 'ALLEGIANCE BO' };
  const KA = galleryMemberKey(ANA);
  const SEC_ANA = `field:npc:${KA}:secret`;
  const WORDS = ['SECRET ANA', 'GOAL ANA', 'HOOK ANA', 'ALLEGIANCE ANA', 'SECRET BO', 'GOAL BO', 'HOOK BO', 'ALLEGIANCE BO'];
  const pageDraws = (row, { partyLink = false } = {}) => {
    const dmFull = !partyLink && row.gallery_share_dm === true;
    const overrides = row.gallery_member_overrides && typeof row.gallery_member_overrides === 'object' ? row.gallery_member_overrides : null;
    const veil = !readShareVeil(overrides).marked ? writeShareVeil(overrides, []) : overrides;
    const pressed = row.pressed === true;
    return projectShareVeil(toPublicSafe(row.data, { full: dmFull, memberOverrides: partyLink ? null : overrides, pressed }), veil, { pressed, full: dmFull });
  };
  beforeAll(async () => {
    w = await boot();
    await w.q(`insert into public.settlements(id, user_id, name, tier, data, gallery_importable) values ($1, $2, 'Rook Ford', 'town', $3::jsonb, true)`,
      [T, OWNER, JSON.stringify({ name: 'Rook Ford', tier: 'town', npcs: [ANA, BO] })]);
  }, PGLITE_BOOT_TIMEOUT_MS);
  const press = () => w.owner('select public.update_shared_page($1)', [T]);
  const pub = async () => (await w.q('select public_slug from public.settlements where id = $1', [T]))[0].public_slug;
  const lay = async (ov, dm) => {
    await w.owner('update public.settlements set gallery_member_overrides = $2::jsonb, gallery_share_dm = $3 where id = $1', [T, JSON.stringify(ov), dm]);
    await press();
  };
  const section10 = async () => {
    const sql = readFileSync(new URL('../../supabase/migrations/225_edit_mode_shared_copy.sql', import.meta.url), 'utf8');
    const at = sql.indexOf('-- ── 10.');
    await w.q('alter table public.settlements disable trigger trg_dossier_edits_guard');
    await w.q('update public.settlements set shared_copy = null where id = $1', [T]);
    await w.q('alter table public.settlements enable trigger trg_dossier_edits_guard');
    await w.q(sql.slice(at, sql.indexOf(';\n', at) + 1));
  };

  it('B1: a share that begins and a press say so on the listed and the players\' reads and in the preview; a copy section 10 took does not', async () => {
    await w.owner('select public.publish_settlement($1)', [T]);
    expect((await w.gallery(await pub())).pressed, 'a share that begins, the listed read').toBe(true);
    await section10();
    expect((await w.gallery(await pub())).pressed, 'a copy section 10 took: the positive control').toBe(false);
    await press();
    expect((await w.gallery(await pub())).pressed, 'a press, the listed read').toBe(true);
    expect((await w.owner('select public.preview_shared_page($1, $2) as v', [T, 'gallery']))[0].v.pressed, 'the preview, the Gallery way').toBe(true);
    await w.owner('select public.share_settlement_unlisted($1)', [T]);
    const slug = (await w.q('select unlisted_slug from public.settlements where id = $1', [T]))[0].unlisted_slug;
    await section10();
    expect((await w.players(slug)).pressed, 'the players\' read, a copy section 10 took').toBe(false);
    await press();
    expect((await w.players(slug)).pressed, 'the players\' read, after a press').toBe(true);
    expect((await w.owner('select public.preview_shared_page($1, $2) as v', [T, 'link']))[0].v.pressed, 'the preview, the link').toBe(true);
    await w.owner('select public.publish_settlement($1)', [T]);
  });

  // each state: [label, the hides, the switch at No]; under a pressed copy the page draws exactly what the read sent of the switch's lines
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
  it('B2: on a pressed copy, in every state of the switch and the eyes, the page draws of the switch\'s lines exactly what the listed read sent', async () => {
    const out = [];
    for (const [label, ov, dm] of STATES) {
      await lay(ov, dm);
      const row = await w.gallery(await pub());
      expect(row.pressed, label).toBe(true);
      out.push([label, said(pageDraws(row).npcs, WORDS), said(row.data.npcs, WORDS)]);
    }
    expect(out.filter(([, drawn, sent]) => JSON.stringify(drawn) !== JSON.stringify(sent)), 'drawn against sent').toEqual([]);
    expect(out.find(([l]) => l === "Yes, Ana's secret's eye shown")[1], 'positive control: the secret alone').toEqual(['SECRET ANA']);
    expect(out.find(([l]) => l === 'No, no eye written')[1].length, 'positive control: at No the lines are drawn').toBe(8);
  });

  it("B2: the players' read sends none of the switch's lines and its page draws none, pressed or not", async () => {
    await lay(writeShareVeil({}, [{ address: SEC_ANA, hidden: false }]), true);
    await w.owner('select public.share_settlement_unlisted($1)', [T]);
    const slug = (await w.q('select unlisted_slug from public.settlements where id = $1', [T]))[0].unlisted_slug;
    const row = await w.players(slug);
    const page = pageDraws({ data: row.dossier, gallery_member_overrides: row.gallery_member_overrides, pressed: row.pressed }, { partyLink: true });
    expect([said(row.dossier, WORDS), said(page, WORDS)]).toEqual([[], []]);
    await w.owner('select public.publish_settlement($1)', [T]);
  });

  it('B2, B3: on a copy from before (section 10), the projection is as it stands: shape by shape, what it draws today', async () => {
    // as measured on the lane before B2 (EDIT MODE 10's message of 01:30 UTC): an old reveal draws the goal alone; at No the goal alone
    const SHAPES = [
      ['an old reveal on Ana', { ...writeShareVeil({}, []), [KA]: { revealDm: true } }, false, ['GOAL ANA']],
      ["Yes, Ana's secret's eye shown", writeShareVeil({}, [{ address: SEC_ANA, hidden: false }]), false, []],
      ['No, no eye written', writeShareVeil({}, []), true, ['GOAL ANA', 'GOAL BO']],
    ];
    const out = [];
    for (const [label, ov, dm, today] of SHAPES) {
      await w.owner('update public.settlements set gallery_member_overrides = $2::jsonb, gallery_share_dm = $3 where id = $1', [T, JSON.stringify(ov), dm]);
      await section10();
      const row = await w.gallery(await pub());
      expect(row.pressed, label).toBe(false);
      const without = projectShareVeil(toPublicSafe(row.data, { full: row.gallery_share_dm === true, memberOverrides: row.gallery_member_overrides }), row.gallery_member_overrides);
      out.push([label, said(pageDraws(row).npcs, WORDS), today, JSON.stringify(pageDraws(row)) === JSON.stringify(without)]);
    }
    expect(out.filter(([, drawn, today, same]) => JSON.stringify(drawn) !== JSON.stringify(today) || !same), 'as it stands').toEqual([]);
  });
});

// B4 (the chair's message of 03:25 UTC on 2026-12-19; EDIT MODE 10): THE CROSSING. What a share's readers could not see before the new
// rules, they cannot see after them until the maker, on the new site, opens it and then updates the shared page. 225's step 10b, read
// from the migration and run here as it runs there, once, after section 10.
describe("B4 of 03:25 UTC: the crossing; 225's step closes every old opening once, and nothing widens at the step or at the first press", () => {
  let w;
  const ANA = { id: 'b4a', name: 'Ana Rook', role: 'Reeve', secret: 'SECRET ANA', goal: 'GOAL ANA', plotHooks: ['HOOK ANA'], allegiance: 'ALLEGIANCE ANA' };
  const BO = { id: 'b4b', name: 'Bo Rook', role: 'Smith', secret: 'SECRET BO', goal: 'GOAL BO', plotHooks: ['HOOK BO'], allegiance: 'ALLEGIANCE BO' };
  const CY = { id: 'b4c', name: 'Cy Rook', role: 'Ferry hand', secret: 'SECRET CY' };
  const KA = galleryMemberKey(ANA);
  const KC = galleryMemberKey(CY);
  const SEC = `field:npc:${KA}:secret`;
  const WORDS = ['SECRET ANA', 'GOAL ANA', 'HOOK ANA', 'ALLEGIANCE ANA', 'SECRET BO', 'GOAL BO', 'HOOK BO', 'ALLEGIANCE BO', 'SECRET CY'];
  const SQL = readFileSync(new URL('../../supabase/migrations/225_edit_mode_shared_copy.sql', import.meta.url), 'utf8');
  const S10 = (() => { const at = SQL.indexOf('-- ── 10.'); return SQL.slice(at, SQL.indexOf(';\n', at) + 1); })();
  const STEP = (() => {
    const at = SQL.indexOf('-- ── 10b.');
    const endMark = 'enable trigger set_updated_at_settlements;';
    return SQL.slice(at, SQL.indexOf(endMark, at) + endMark.length);
  })();
  // each shape: [label, the entries, the deltas, the switch at No, marked by the veil]; Cy's card is closed and Cy's secret's eye written
  // hidden on every marked row (hides that must stay)
  const SHAPES = [
    ['(i) an old reveal, Yes', { [KA]: { revealDm: true } }, [], false, true],
    ["(ii) a secret's eye written shown, Yes", {}, [{ address: SEC, hidden: false }], false, true],
    ['(iii) the switch at No', {}, [], true, true],
    ['(iv) an old reveal, No', { [KA]: { revealDm: true } }, [], true, true],
    ['the unmarked row, an old reveal, Yes', { [KA]: { revealDm: true } }, [], false, false],
    ['the unmarked row, the switch at No', {}, [], true, false],
    ['the unmarked row, an old reveal, No', { [KA]: { revealDm: true } }, [], true, false],
  ];
  const rows = [];
  beforeAll(async () => {
    w = await boot();
    let n = 0;
    for (const [label, entries, deltas, dm, marked] of SHAPES) for (const way of ['gallery', 'link']) {
      n += 1;
      const id = `00000000-0000-0000-0000-0000000${String(5000 + n).padStart(5, '0')}`;
      const ov = marked ? writeShareVeil({ ...entries, [KC]: { revealDm: false } }, [...deltas, { address: `field:npc:${KC}:secret`, hidden: true }]) : { ...entries };
      await w.q(`insert into public.settlements(id, user_id, name, tier, data, gallery_importable, gallery_member_overrides, gallery_share_dm, is_public, public_slug, unlisted_slug, visibility)
        values ($1, $2, 'Rook', 'town', $3::jsonb, true, $4::jsonb, $5, $6, $7, $8, $9)`,
      [id, OWNER, JSON.stringify({ name: 'Rook', tier: 'town', npcs: [ANA, BO, CY] }), JSON.stringify(ov), dm, way === 'gallery',
        way === 'gallery' ? `b4g-${n}` : null, way === 'link' ? `b4l-${n}` : null, way === 'gallery' ? 'public' : 'unlisted']);
      rows.push({ id, label: `${label}, ${way}`, way, slug: way === 'gallery' ? `b4g-${n}` : `b4l-${n}`, marked });
    }
    // a row not shared now that holds all three: it must begin on Yes
    await w.q(`insert into public.settlements(id, user_id, name, tier, data, gallery_importable, gallery_member_overrides, gallery_share_dm)
      values ($1, $2, 'Rook Unshared', 'town', $3::jsonb, true, $4::jsonb, true)`,
    ['00000000-0000-0000-0000-000000005999', OWNER, JSON.stringify({ name: 'Rook Unshared', tier: 'town', npcs: [ANA, BO, CY] }),
      JSON.stringify(writeShareVeil({ [KA]: { revealDm: true } }, [{ address: SEC, hidden: false }]))]);
    // the copies section 10 takes: every row shared before 225
    await w.q('alter table public.settlements disable trigger trg_dossier_edits_guard');
    await w.q("update public.settlements set shared_copy = null where name = 'Rook'");
    await w.q('alter table public.settlements enable trigger trg_dossier_edits_guard');
    await w.q(S10);
  }, PGLITE_BOOT_TIMEOUT_MS);
  const served = async (r) => (r.way === 'gallery'
    ? [said((await w.gallery(r.slug))?.data, WORDS), said((await w.imported(r.slug))?.data, WORDS)]
    : [said((await w.players(r.slug))?.dossier, WORDS), []]);
  const stored = async (id) => (await w.q('select gallery_share_dm as dm, gallery_member_overrides as ov, updated_at::text as at, shared_copy as c from public.settlements where id = $1', [id]))[0];

  it('(d) nothing widens at the step: on every shape and the unmarked row, each road serves after the step what it served before, or less; the copy is untouched', async () => {
    const before = [];
    for (const r of rows) before.push({ r, s: await served(r), row: await stored(r.id) });
    expect(before.some(({ s }) => s[0].length), 'positive control: a copy from before serves some private line').toBe(true);
    await w.db.exec(STEP);
    const wider = [];
    for (const { r, s, row } of before) {
      const after = await served(r);
      const now = await stored(r.id);
      if (after.some((road, i) => road.some((x) => !s[i].includes(x)))) wider.push(r.label);
      expect(now.c, `${r.label}: the copy is not touched`).toEqual(row.c);
      expect(String(now.at), `${r.label}: the time of the row's last change is not touched`).toBe(String(row.at));
    }
    expect(wider).toEqual([]);
  });

  it('(a), (c): the switch is at Yes, no old reveal and no written show of a secret stands, every hide stays; run again, the step changes nothing', async () => {
    const ids = [...rows.map((r) => r.id), '00000000-0000-0000-0000-000000005999'];
    const once = [];
    for (const id of ids) once.push(await stored(id));
    for (const [i, row] of once.entries()) {
      const label = rows[i]?.label ?? 'the row not shared now';
      expect(row.dm, `${label}: the switch`).toBe(false);
      expect(Object.entries(row.ov ?? {}).filter(([k, v]) => k !== '$veil' && v && v.revealDm !== undefined && v.revealDm !== false), `${label}: no old reveal`).toEqual([]);
      expect(readShareVeil(row.ov).deltas.filter((d) => /^field:npc:.+:secret$/.test(d.address) && d.hidden === false), `${label}: no written show`).toEqual([]);
      if (rows[i]?.marked) {
        expect(row.ov[KC], `${label}: Cy's closed card stays`).toEqual({ revealDm: false });
        expect(readShareVeil(row.ov).deltas, `${label}: Cy's hidden secret stays`).toContainEqual({ address: `field:npc:${KC}:secret`, hidden: true });
      }
    }
    await w.db.exec(STEP);
    for (const [i, id] of ids.entries()) expect(await stored(id), `run again: ${rows[i]?.label ?? 'the row not shared now'}`).toEqual(once[i]);
  });

  it("(e) after the first press, at Yes, nothing private is sent on any shape, on the listed, import and players' reads; the row not shared now begins on Yes", async () => {
    const told = [];
    for (const r of rows) {
      await w.owner('select public.update_shared_page($1)', [r.id]);
      const s = await served(r);
      if (s.some((road) => road.length)) told.push([r.label, s]);
    }
    expect(told).toEqual([]);
    await w.owner('select public.publish_settlement($1)', ['00000000-0000-0000-0000-000000005999']);
    const slug = (await w.q('select public_slug from public.settlements where id = $1', ['00000000-0000-0000-0000-000000005999']))[0].public_slug;
    expect([said((await w.gallery(slug)).data, WORDS), said((await w.imported(slug)).data, WORDS)], 'the row not shared now, begun').toEqual([[], []]);
  });

  it("(f) the maker's form can tell: the status says whether the copy served was taken under the new rules", async () => {
    const T = '00000000-0000-0000-0000-000000005a01';
    await w.q(`insert into public.settlements(id, user_id, name, tier, data) values ($1, $2, 'Rook Status', 'town', $3::jsonb)`,
      [T, OWNER, JSON.stringify({ name: 'Rook Status', tier: 'town', npcs: [ANA] })]);
    const status = async () => (await w.owner('select public.shared_page_status($1) as v', [T]))[0].v;
    expect((await status()).pressed, 'not shared').toBeNull();
    await w.owner('select public.publish_settlement($1)', [T]);
    expect((await status()).pressed, 'a share that begins').toBe(true);
    await w.q('alter table public.settlements disable trigger trg_dossier_edits_guard');
    await w.q('update public.settlements set shared_copy = null where id = $1', [T]);
    await w.q('alter table public.settlements enable trigger trg_dossier_edits_guard');
    await w.q(S10);
    expect(await status(), 'a copy from before: not up to date until the press').toMatchObject({ pressed: false, up_to_date: false });
    await w.owner('select public.update_shared_page($1)', [T]);
    expect((await status()).pressed, 'after the press').toBe(true);
  });
});

// F2-B and F2-B2 (EDIT MODE 11; the chair's orders by message of 04:02 and 05:29 UTC on 2026-12-19): while any power's card is
// closed, the read sends no power's share and no power's standing word, and the powers stand A to Z; in every other list a card
// sent by its name alone stands after the others. Every road: the listed read, the import read, the players' read, the preview of
// each way; a copy from before as it stands (B3); then the page's twin.
describe("F2-B of 04:02 UTC and F2-B2 of 05:29 UTC: while any power's card is closed, the read sends no power's share and no power's standing word, and the powers stand A to Z; in every other list a card sent by its name alone stands after the others", () => {
  let w;
  const T = '00000000-0000-0000-0000-00000000f2b1';
  const HALL = { faction: 'Town Council', category: 'government', power: 50, rawPower: 45, powerLabel: 'Dominant', isGoverning: true, desc: 'HALL WORDS' };
  const RING = { faction: 'Salt Ring', category: 'guild', power: 30, rawPower: 28, powerLabel: 'Strong', desc: 'RING WORDS' };
  const ARK = { faction: 'Ark Wardens', category: 'religious', power: 20, rawPower: 19, powerLabel: 'Significant', desc: 'ARK WORDS' };
  const PEOPLE = [{ id: 'f2a', name: 'Cy Moss', role: 'Reeve' }, { id: 'f2b', name: 'Ada Moss', role: 'Smith' }, { id: 'f2c', name: 'Bo Moss', role: 'Miller' }];
  const EVENTS = [{ name: 'The Flood', description: 'FLOOD WORDS' }, { name: 'Ash Fair', description: 'FAIR WORDS' }, { name: 'The Burning', description: 'BURN WORDS' }];
  const TENSIONS = [{ name: 'Mill dues', description: 'DUES WORDS' }, { name: 'Bridge toll', description: 'TOLL WORDS' }, { name: 'Ale tax', description: 'ALE WORDS' }];
  const HOUSES = [{ id: 'f2h1', name: 'Wool Hall', category: 'economy' }, { id: 'f2h2', name: 'Bakery', category: 'economy' }, { id: 'f2h3', name: 'Chapel', category: 'religious' }];
  const CONFLICTS = [{ parties: ['Town Council', 'Salt Ring'], issue: 'Tolls', intensity: 'low' }, { parties: ['Ark Wardens', 'Salt Ring'], issue: 'Tithes', intensity: 'low' },
    { parties: ['Town Council', 'Ark Wardens'], issue: 'Bells', intensity: 'low' }];
  const SHARE_NOTE = { type: 'power_economic', severity: 'notable', tab: 'economics', note: 'The Salt Ring holds 30% of power in this transit hub.' };
  const PLAIN_NOTE = { type: 'history', severity: 'minor', tab: 'overview', note: 'The ford moved upstream.' };
  const TOWN = { name: 'Share Ford', tier: 'town', npcs: PEOPLE, institutions: HOUSES, conflicts: CONFLICTS,
    history: { historicalEvents: EVENTS, currentTensions: TENSIONS },
    powerStructure: { factions: [HALL, RING, ARK], governingName: 'Town Council',
      factionRelationships: [{ pair: ['Town Council', 'Salt Ring'], type: 'tense', direction: 'stable', ratio: 0.6, narrative: 'They quarrel.' }] },
    coherenceNotes: [SHARE_NOTE, PLAIN_NOTE] };
  const card = (kind, c) => `card:${kind}:${kind === 'npc' ? galleryMemberKey(c) : CARD_KINDS[kind].idOf(c)}`;
  const pageDraws = (row, { partyLink = false } = {}) => {
    const dmFull = !partyLink && row.gallery_share_dm === true;
    const overrides = row.gallery_member_overrides && typeof row.gallery_member_overrides === 'object' ? row.gallery_member_overrides : null;
    const veil = !readShareVeil(overrides).marked ? writeShareVeil(overrides, []) : overrides;
    const pressed = row.pressed === true;
    return projectShareVeil(toPublicSafe(row.data, { full: dmFull, memberOverrides: partyLink ? null : overrides, pressed }), veil, { pressed, full: dmFull });
  };
  const slugs = async () => (await w.q('select public_slug, unlisted_slug from public.settlements where id = $1', [T]))[0];
  const setCopy = async (sql) => {
    await w.q('alter table public.settlements disable trigger trg_dossier_edits_guard');
    try { await w.q(`update public.settlements set shared_copy = ${sql} where id = $1`, [T]); } finally { await w.q('alter table public.settlements enable trigger trg_dossier_edits_guard'); }
  };
  // every road, each as the page is handed it
  const roads = async ({ preview = true } = {}) => {
    const out = {};
    out.listed = await w.gallery((await slugs()).public_slug);
    out.import = await w.imported((await slugs()).public_slug);
    if (preview) {
      out.previewGallery = (await w.owner('select public.preview_shared_page($1, $2) as v', [T, 'gallery']))[0].v;
      const link = (await w.owner('select public.preview_shared_page($1, $2) as v', [T, 'link']))[0].v;
      out.previewLink = { ...link, data: link.dossier };
    }
    await w.owner('select public.share_settlement_unlisted($1)', [T]);
    const p = await w.players((await slugs()).unlisted_slug);
    out.players = { ...p, data: p.dossier };
    await w.owner('select public.publish_settlement($1)', [T]);
    return out;
  };
  const set = async (closedCards) => {
    await w.owner('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [T,
      JSON.stringify(writeShareVeil({}, closedCards.map((address) => ({ address, hidden: true }))))]);
    await w.owner('select public.update_shared_page($1)', [T]);
  };
  const facs = (rec) => rec.data.powerStructure.factions;
  const names = (list, key = 'name') => (list || []).map((c) => c[key] ?? c.faction);
  beforeAll(async () => {
    w = await boot();
    await w.q(`insert into public.settlements(id, user_id, name, tier, data, gallery_importable) values ($1, $2, 'Share Ford', 'town', $3::jsonb, true)`,
      [T, OWNER, JSON.stringify(TOWN)]);
    await w.owner('select public.publish_settlement($1)', [T]);
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('(1) one power of three closed, on every road', async () => {
    await set([card('faction', RING)]);
    const all = await roads();
    expect(Object.keys(all).sort()).toEqual(['import', 'listed', 'players', 'previewGallery', 'previewLink']);
    for (const [road, rec] of Object.entries(all)) {
      if (road !== 'import') expect(rec.pressed, `${road}: a pressed copy`).toBe(true);
      expect(facs(rec).map((f) => Object.keys(f).filter((k) => k === 'power' || k === 'rawPower')), `${road} (1a)`).toEqual([[], [], []]);
      expect(facs(rec).map((f) => [f.faction, f.powerLabel ?? null]), `${road} (1b)`)
        .toEqual([['Ark Wardens', null], ['Salt Ring', null], ['Town Council', null]]);
      expect(facs(rec)[1], `${road} (1c)`).toEqual({ faction: 'Salt Ring' });
      expect(rec.data.powerStructure.factionRelationships.map((r) => 'ratio' in r), `${road} (1d)`).toEqual([false]);
      expect(rec.data.powerStructure.factionRelationships[0].narrative, `${road} (1e)`).toBe('They quarrel.');
      expect(JSON.stringify(rec.data), `${road} (1f)`).not.toMatch(/"(power|rawPower|powerLabel|ratio)":|% of power/); // anchored: the same record is found to hold the narrative on the line above
    }
  });

  it('(2) two powers closed, on every road', async () => {
    await set([card('faction', RING), card('faction', HALL)]);
    for (const [road, rec] of Object.entries(await roads())) {
      expect(facs(rec).map((f) => [f.faction, Object.keys(f).sort()]), road).toEqual([
        ['Ark Wardens', ['category', 'desc', 'faction']], ['Salt Ring', ['faction']], ['Town Council', ['faction']]]);
    }
  });

  it('(3) no power closed (none closed; a person closed): the pin, to the byte', async () => {
    for (const closed of [[], [card('npc', PEOPLE[0])]]) {
      await set(closed);
      const now = await roads({ preview: false });
      await setCopy("shared_copy - 'pressed'");
      const before = await roads({ preview: false });
      await w.owner('select public.update_shared_page($1)', [T]);
      for (const road of Object.keys(now)) {
        if (road !== 'import') expect(now[road].pressed, road).toBe(true);
        expect(JSON.stringify(now[road].data.powerStructure), `${closed.length} closed, ${road} (3a)`).toBe(JSON.stringify(before[road].data.powerStructure));
        // RE-AIMED (B) (EDIT MODE 15): the new expected value is the old less exactly what (B) takes: the coherence notes (housekeeping)
        expect(before[road].data.coherenceNotes, `${closed.length} closed, ${road} (3b), the copy from before`).toBeTruthy();
        expect(JSON.stringify(now[road].data.coherenceNotes), `${closed.length} closed, ${road} (3b)`).toBe(undefined);
        if (!closed.length) expect(JSON.stringify(now[road].data), `${road} (3c)`).toBe(JSON.stringify((({ coherenceNotes, ...rest }) => rest)(before[road].data)));
      }
      expect(facs(now.listed).map((f) => [f.faction, f.power, f.rawPower]), `${closed.length} closed (3d)`).toEqual([['Town Council', 50, 45], ['Salt Ring', 30, 28], ['Ark Wardens', 20, 19]]);
    }
  });

  it('(4) a closed card of each other kind, on every road', async () => {
    const want = {
      npcs: [['npc', PEOPLE[0], ['Ada Moss', 'Bo Moss', 'Cy Moss']], ['npc', PEOPLE[1], ['Cy Moss', 'Bo Moss', 'Ada Moss']]],
      event: [['event', EVENTS[0], ['Ash Fair', 'The Burning', 'The Flood']], ['event', EVENTS[1], ['The Flood', 'The Burning', 'Ash Fair']]],
      tension: [['tension', TENSIONS[0], ['Bridge toll', 'Ale tax', 'Mill dues']]],
      house: [['institution', HOUSES[0], ['Bakery', 'Chapel', 'Wool Hall']], ['institution', HOUSES[1], ['Wool Hall', 'Chapel', 'Bakery']]],
    };
    const listOf = { npc: (d) => names(d.npcs), event: (d) => names(d.history.historicalEvents), tension: (d) => names(d.history.currentTensions), institution: (d) => names(d.institutions) };
    for (const cases of Object.values(want)) for (const [kind, c, order] of cases) {
      await set([card(kind, c)]);
      for (const [road, rec] of Object.entries(await roads())) expect(listOf[kind](rec.data), `${kind} ${c.name}, ${road}`).toEqual(order);
    }
    await set([card('event', EVENTS[0]), card('event', EVENTS[1])]);
    for (const [road, rec] of Object.entries(await roads())) expect(listOf.event(rec.data), `(4b) ${road}`).toEqual(['The Burning', 'Ash Fair', 'The Flood']);
    await set([card('conflict', CONFLICTS[0])]);
    for (const [road, rec] of Object.entries(await roads())) expect(rec.data.conflicts.map((c) => c.issue), `(4c) ${road}`).toEqual(['Tithes', 'Bells']);
  });

  it('(5) a copy from before, as it stands', async () => {
    await set([card('faction', RING), card('event', EVENTS[0])]);
    await setCopy("(shared_copy - 'pressed') || '{\"before_225\": true}'::jsonb");
    const all = await roads({ preview: false });
    await w.owner('select public.update_shared_page($1)', [T]);
    for (const [road, rec] of Object.entries(all)) {
      if (road !== 'import') expect(rec.pressed, road).toBe(false);
      expect(facs(rec).map((f) => [f.faction, f.power ?? null, f.rawPower ?? null]), road).toEqual([['Town Council', 50, 45], ['Salt Ring', null, null], ['Ark Wardens', 20, 19]]);
      expect(names(rec.data.history.historicalEvents), road).toEqual(['The Flood', 'Ash Fair', 'The Burning']);
      expect('ratio' in rec.data.powerStructure.factionRelationships[0], road).toBe(true);
    }
  });

  it('(6) the page\'s twin, from each read', async () => {
    for (const closed of [[card('faction', RING)], [card('faction', RING), card('faction', HALL)], [card('faction', RING), card('npc', PEOPLE[0])]]) {
      await set(closed);
      for (const [road, rec] of Object.entries(await roads())) {
        const drawn = withPrintedFigures(pageDraws(rec, { partyLink: road === 'players' || road === 'previewLink' }));
        expect(drawn.powerStructure.factions, `${closed.length} closed, ${road} (6a)`).toEqual(facs(rec));
        expect(drawn.powerStructure.factionRelationships, `${road} (6b)`).toEqual(rec.data.powerStructure.factionRelationships);
        expect(names(drawn.npcs), `${road} (6c)`).toEqual(names(rec.data.npcs));
      }
    }
  });
});

describe('THE CHRONICLE (EDIT MODE 13): one more consequence the server matches; a house the cut removes is named by no line of a read\'s chronicle', () => {
  let w;
  // RE-AIMED (B) (EDIT MODE 15): its example houses are of the classes a share holds back to start with
  // (a criminal house), so it reads a copy from before, every assertion kept; its twin on the pressed copy stands at its foot.
  const T = '00000000-0000-0000-0000-0000000013c1';
  const HELD = { id: 'c13h1', name: 'Night Market', category: 'criminal', desc: 'MARKET WORDS' };
  const OPEN = { id: 'c13h2', name: 'Wool Hall', category: 'economy' };
  const LOG = [
    { id: 'e1', appliedAt: '2026-01-01T00:00:00.000Z', narrativeSummary: 'The Night Market was raided by the watch.' },
    { id: 'e2', appliedAt: '2026-01-02T00:00:00.000Z', narrativeSummary: 'night market prices rose.' },
    { id: 'e3', appliedAt: '2026-01-03T00:00:00.000Z', narrativeSummary: 'The Wool Hall held a fair.' },
    { id: 'e4', appliedAt: '2026-01-04T00:00:00.000Z', narrativeSummary: 'Rain fell for a week.' },
    { id: 'e5', appliedAt: '2026-01-05T00:00:00.000Z', narrativeSummary: 'The Night Marketeers sang.' },
  ];
  const TOWN = { name: 'Chronicle Ford', tier: 'town', npcs: [{ id: 'c13n', name: 'Ada', role: 'Reeve' }], institutions: [HELD, OPEN] };
  const slugs = async () => (await w.q('select public_slug, unlisted_slug from public.settlements where id = $1', [T]))[0];
  const lines = (chron) => (chron || []).map((e) => e.narrativeSummary);
  beforeAll(async () => {
    w = await boot();
    await w.q(`insert into public.settlements(id, user_id, name, tier, data, gallery_member_overrides, campaign_state, gallery_importable)
      values ($1, $2, 'Chronicle Ford', 'town', $3::jsonb, $4::jsonb, $5::jsonb, true)`,
      [T, OWNER, JSON.stringify(TOWN), JSON.stringify(writeShareVeil({}, [{ address: `card:institution:${CARD_KINDS.institution.idOf(HELD)}`, hidden: true }])),
        JSON.stringify({ phase: 'canon', eventLog: LOG })]);
    await w.owner('select public.publish_settlement($1)', [T]);
    await pressBefore(w, T);
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('a house closed by a written hide: on every road no line of the chronicle names it; every other line stays, in order', async () => {
    const listed = await w.gallery((await slugs()).public_slug);
    const preview = (await w.owner('select public.preview_shared_page($1, $2) as v', [T, 'gallery']))[0].v;
    const keep = ['The Wool Hall held a fair.', 'Rain fell for a week.', 'The Night Marketeers sang.'];
    // RE-AIMED (CHRONICLE 1, D; the owner's word of 2026-12-23): no shared page serves a chronicle; the shared map's read serves the lines kept
    expect([listed.chronicle, preview.chronicle], 'the listed read, and its preview').toEqual([[], []]);
    expect(lines(await sharedMapLog(w.q, w.anon, OWNER, T)), "the shared map's member").toEqual(keep);
    const imported = await w.imported((await slugs()).public_slug);
    await w.owner('select public.share_settlement_unlisted($1)', [T]);
    const players = await w.players((await slugs()).unlisted_slug);
    await w.owner('select public.publish_settlement($1)', [T]);
    for (const [road, v] of Object.entries({ listed, preview, players, imported })) {
      expect(said(v, ['Night Market was', 'night market prices', 'MARKET WORDS']), road).toEqual([]);
    }
    // the control: the house open, the lines naming it are sent
    await w.owner('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [T, JSON.stringify(writeShareVeil({}, []))]);
    await pressBefore(w, T);
    const open = await w.gallery((await slugs()).public_slug);
    expect(open.chronicle).toEqual([]);
    expect(lines(await sharedMapLog(w.q, w.anon, OWNER, T)).length, 'nothing closed: every line').toBe(LOG.length);
    await w.owner('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [T,
      JSON.stringify(writeShareVeil({}, [{ address: `card:institution:${CARD_KINDS.institution.idOf(HELD)}`, hidden: true }]))]);
    await pressBefore(w, T);
  });

  // (EDIT MODE 14, THE CHRONICLE WIDENED: the parity case becomes inclusion) every line the page hides, the server drops; the lines
  // naming no closed house stay
  it('inclusion: every line the page\'s veilChronicle hides, given the whole record, the server drops', async () => {
    const listed = await w.gallery((await slugs()).public_slug);
    const pageVeiled = applyVeil(toPublicSafe(TOWN), resolveVeil([], [{ address: `card:institution:${CARD_KINDS.institution.idOf(HELD)}`, hidden: true }]));
    const pageKeeps = veilChronicle(pageVeiled, LOG).map((e) => e.narrativeSummary);
    const pageHides = LOG.map((e) => e.narrativeSummary).filter((s) => !pageKeeps.includes(s));
    expect(pageHides.length, 'the page hides some line').toBeGreaterThan(0);
    expect(listed.chronicle).toEqual([]);
    const served = lines(await sharedMapLog(w.q, w.anon, OWNER, T));
    expect(pageHides.filter((s) => served.includes(s))).toEqual([]);
    expect(served, 'the lines naming no closed house').toEqual(['The Wool Hall held a fair.', 'Rain fell for a week.', 'The Night Marketeers sang.']);
  });

  it('(B) (EDIT MODE 15) the twin: on the pressed copy the house written open: no line of the chronicle names it; every other line stays, in order', async () => {
    await w.owner('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [T, JSON.stringify(writeShareVeil({}, [
      { address: `card:institution:${CARD_KINDS.institution.idOf(HELD)}`, hidden: false }]))]);
    await w.owner('select public.update_shared_page($1)', [T]);
    const listed = await w.gallery((await slugs()).public_slug);
    expect(listed.chronicle).toEqual([]);
    expect(lines(await sharedMapLog(w.q, w.anon, OWNER, T))).toEqual(['The Wool Hall held a fair.', 'Rain fell for a week.', 'The Night Marketeers sang.']);
    expect(said(listed, ['Night Market was', 'night market prices', 'MARKET WORDS'])).toEqual([]);
    await w.owner('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [T,
      JSON.stringify(writeShareVeil({}, [{ address: `card:institution:${CARD_KINDS.institution.idOf(HELD)}`, hidden: true }]))]);
    await pressBefore(w, T);
  });
});

describe('THE CHRONICLE WIDENED (EDIT MODE 14): on every road the server drops at least every line of the chronicle the page drops', () => {
  let w;
  const T = '00000000-0000-0000-0000-0000000014c1';
  const H = {
    market: { id: 'c14h1', name: 'Night Market', category: 'criminal' },
    rook: { id: 'c14h2', name: 'Rook+Crown [Ltd] $1.*', category: 'criminal' },
    cafe: { id: 'c14h3', name: 'Café Noir', category: 'criminal' },
    dock: { id: 'inst.smugglers_cove', name: 'The Quiet Dock', category: 'criminal' },
    lords: { id: 'c14h5', name: 'Gutter Lords (powerful)', category: 'criminal' },
    lamp: { id: 'c14h7', name: 'Lamp Exchange', category: 'criminal' },
  };
  const SHADOW = { id: 'c14h6', name: 'Shadow Watch', category: 'criminal' };
  const OPEN = { id: 'c14o', name: 'Wool Hall', category: 'economy' };
  const TOWN = { name: 'Widened Ford', tier: 'town', npcs: [{ id: 'c14n', name: 'Ada', role: 'Reeve' }],
    institutions: [...Object.values(H), OPEN], defenseProfile: { institutions: { watch: [SHADOW] } } };
  // the narrated copy: the same houses, one renamed by the narration
  const NARRATED = { ...TOWN, institutions: TOWN.institutions.map((h) => (h.id === H.lamp.id ? { ...h, name: 'Moth Exchange' } : h)) };
  // one row each (the order's (d)); `server: true` where the server drops the line
  const ROWS = [
    { row: 'a name inside a longer word (kept by both)', line: 'The Night Marketeers sang.', server: false },
    { row: 'a name holding characters a pattern treats specially', line: 'Rook+Crown [Ltd] $1.* paid its dues.', server: true },
    { row: 'an accented name, the line in another case', line: 'CAFÉ NOIR burned at dawn.', server: true },
    { row: 'the house printed from its id', line: 'Smugglers cove went dark.', server: true },
    { row: 'the house\'s name less its bracket', line: 'The Gutter Lords struck.', server: true },
    { row: 'a house in a defence list only', line: 'Shadow Watch marched at night.', server: true },
    { row: 'a narrated copy whose house name differs from the stored record\'s', line: 'The Moth Exchange closed its doors.', server: true, narrated: true },
  ];
  const CONTROL = ['The Wool Hall held a fair.', 'Rain fell for a week.'];
  const LOG = [...ROWS.map((r) => r.line), ...CONTROL].map((s, i) => ({ id: `c14e${i}`, appliedAt: `2026-02-${String(i + 1).padStart(2, '0')}T00:00:00.000Z`, narrativeSummary: s }));
  const HIDES = [...Object.values(H), SHADOW].map((h) => ({ address: `card:institution:${CARD_KINDS.institution.idOf(h)}`, hidden: true }));
  const lines = (chron) => (chron || []).map((e) => e.narrativeSummary);
  const pageDrops = (rec) => {
    const keeps = veilChronicle(applyVeil(toPublicSafe(rec), resolveVeil([], HIDES)), LOG).map((e) => e.narrativeSummary);
    return LOG.map((e) => e.narrativeSummary).filter((s) => !keeps.includes(s));
  };
  const roads = async () => {
    const slug = (await w.q('select public_slug from public.settlements where id = $1', [T]))[0].public_slug;
    const listed = await w.gallery(slug);
    const preview = (await w.owner('select public.preview_shared_page($1, $2) as v', [T, 'gallery']))[0].v;
    const map = ((await w.anon("select public.get_gallery_map('c14-realm') as out"))[0].out?.members || [])[0];
    // RE-AIMED (CHRONICLE 1, D; the owner's word of 2026-12-23): no shared page serves a chronicle; the lines are the shared map's member's
    expect([listed.chronicle, preview.chronicle], 'the listed read, and its preview').toEqual([[], []]);
    return { "the map's member": lines(map?.chronicle) };
  };
  beforeAll(async () => {
    w = await boot();
    await w.q(`insert into public.settlements(id, user_id, name, tier, data, ai_data, gallery_share_narrated, gallery_member_overrides, campaign_state)
      values ($1, $2, 'Widened Ford', 'town', $3::jsonb, $4::jsonb, true, $5::jsonb, $6::jsonb)`,
      [T, OWNER, JSON.stringify(TOWN), JSON.stringify({ aiSettlement: NARRATED }), JSON.stringify(writeShareVeil({}, HIDES)),
        JSON.stringify({ phase: 'canon', eventLog: LOG })]);
    await w.owner('select public.publish_settlement($1)', [T]);
    await w.owner('select public.update_shared_page($1)', [T]);
    await w.q(`insert into public.saved_maps (user_id, name, share_kind, gallery_share_campaign, map_data, is_public, public_slug)
      values ($1, 'Realm', 'map_with_campaign', true, $2::jsonb, true, 'c14-realm')`, [OWNER, JSON.stringify({ campaign: { settlementIds: [T] } })]);
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('each row: the server drops its line on every road that serves the record it names; the controls stay, in order', async () => {
    for (const [road, got] of Object.entries(await roads())) {
      // the map's member read serves the stored record alone, never the narrated copy
      const served = road === "the map's member" ? ROWS.filter((r) => !r.narrated) : ROWS;
      for (const r of served) expect.soft(got.includes(r.line), `${road}: ${r.row}`).toBe(!r.server);
      expect(got.filter((s) => CONTROL.includes(s)), `${road}: the controls`).toEqual(CONTROL);
    }
  });

  it('inclusion: every line the page hides, given each record the road serves or forges from, the server drops', async () => {
    const byRoad = { listed: [TOWN, NARRATED], 'the preview of the Gallery\'s page': [TOWN, NARRATED], "the map's member": [TOWN] };
    const got = await roads();
    for (const [road, recs] of Object.entries(byRoad)) {
      const hidden = [...new Set(recs.flatMap(pageDrops))];
      expect(hidden.length, `${road}: the page hides some line (the control of the case)`).toBeGreaterThan(0);
      expect(hidden.filter((s) => got[road].includes(s)), `${road}: a line the page hides is sent`).toEqual([]);
    }
    // the row both keep: the page keeps it too
    expect(pageDrops(TOWN).concat(pageDrops(NARRATED)).includes(ROWS[0].line), 'the page keeps a name inside a longer word').toBe(false);
  });
});


describe('(B) (EDIT MODE 15): what a share holds back to start with is not sent by the server, on any road, exactly as what the page holds back is not drawn', () => {
  let w;
  const T = '00000000-0000-0000-0000-0000000015b1';
  const HELD = { id: 'b15h', name: 'Lantern Cellar', catalogId: 'black_market', category: 'criminal', description: 'MKB15HELD' };
  const OPEN = { id: 'b15o', name: 'Tallow Hall', category: 'economy', description: 'MKB15OPEN' };
  const TOWN = {
    name: 'Lantern Ford', tier: 'town', config: { tier: 'town' },
    npcs: [{ id: 'b15n', name: 'Ida', role: 'Reeve', secret: 'MKB15SECRET' }],
    institutions: [OPEN, HELD],
    availableServices: { criminal: [{ name: 'Fencing', desc: 'MKB15SVC', institution: '(covert)' }], trade: [{ name: 'Candles', desc: 'MKB15TRADE', institution: 'Tallow Hall' }] },
    economicState: {
      safetyProfile: { crimeTypes: [{ type: 'Smuggling', desc: 'MKB15CRIME' }], criminalInstitutions: ['Lantern Cellar'], blackMarketCapture: 12, safetyDesc: 'MKB15SAFE' },
      incomeSources: [{ source: 'Grain tithe', percentage: 60, desc: 'MKB15TITHE' }, { source: 'Shadow Economy (untaxed)', percentage: 12, isCriminal: true, desc: 'MKB15SHADOW' }],
    },
    powerStructure: { factions: [{ faction: 'Town Council', category: 'government', power: 60, desc: 'MKB15COUNCIL',
      impairments: [{ description: 'Propagated from institution "Lantern Cellar" MKB15LINE' }] }] },
    coherenceNotes: [{ type: 'history', severity: 'minor', tab: 'overview', note: 'MKB15NOTE' }],
    structuralSuggestions: [{ note: 'MKB15SUGG' }],
  };
  const MARKS = ['Lantern Cellar', 'MKB15HELD', 'MKB15OPEN', 'MKB15SECRET', 'MKB15SVC', 'MKB15TRADE', 'MKB15CRIME', 'MKB15SAFE', 'MKB15TITHE', 'MKB15SHADOW',
    'MKB15COUNCIL', 'MKB15LINE', 'MKB15NOTE', 'MKB15SUGG'];
  const slugs = async () => (await w.q('select public_slug, unlisted_slug from public.settlements where id = $1', [T]))[0];
  /** What the page's door draws of a row as the server would send it whole (lib/gallery.js :: sanitizeDossier's projection). */
  const door = (data, full) => projectShareVeil(toPublicSafe(data, { full, memberOverrides: null, pressed: true }), writeShareVeil({}, []), { pressed: true, full });
  const roads = async () => {
    const out = {};
    out.listed = (await w.gallery((await slugs()).public_slug))?.data;
    out.import = (await w.imported((await slugs()).public_slug))?.data;
    out.previewGallery = (await w.owner('select public.preview_shared_page($1, $2) as v', [T, 'gallery']))[0].v?.data;
    await w.owner('select public.share_settlement_unlisted($1)', [T]);
    out.previewLink = (await w.owner('select public.preview_shared_page($1, $2) as v', [T, 'link']))[0].v?.dossier;
    out.players = (await w.players((await slugs()).unlisted_slug))?.dossier;
    await w.owner('select public.publish_settlement($1)', [T]);
    return out;
  };
  const press = async (dm = false) => {
    await w.owner('update public.settlements set gallery_share_dm = $2, gallery_member_overrides = $3::jsonb where id = $1', [T, dm,
      JSON.stringify(writeShareVeil({}, [{ address: `card:institution:${CARD_KINDS.institution.idOf(HELD)}`, hidden: false }]))]);
    await w.owner('select public.update_shared_page($1)', [T]);
  };
  beforeAll(async () => {
    w = await boot();
    await w.q(`insert into public.settlements(id, user_id, name, tier, data, gallery_importable) values ($1, $2, 'Lantern Ford', 'town', $3::jsonb, true)`,
      [T, OWNER, JSON.stringify(TOWN)]);
    await w.owner('select public.publish_settlement($1)', [T]);
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('(a) a held house, its eye written open: not sent on any road, by its name or its words', async () => {
    await press();
    const all = await roads();
    expect(Object.keys(all).sort()).toEqual(['import', 'listed', 'players', 'previewGallery', 'previewLink']);
    for (const [road, v] of Object.entries(all)) {
      expect(v, `${road} is served`).toBeTruthy();
      expect(said(v, ['Lantern Cellar', 'MKB15HELD']), road).toEqual([]);
    }
  });

  it('(b) a house of a class the share sends: sent as today (the positive control)', async () => {
    await press();
    for (const [road, v] of Object.entries(await roads())) expect(said(v, ['Tallow Hall', 'MKB15OPEN']), road).toEqual(['Tallow Hall', 'MKB15OPEN']);
  });

  it('(c) at No: the rows the switch governs give way as the door gives them; the held house stands held', async () => {
    await press(true);
    const listed = (await roads()).listed;
    expect(said(listed, ['MKB15SECRET']), 'the secret, at No').toEqual(['MKB15SECRET']);
    expect(said(listed, ['Lantern Cellar', 'MKB15HELD']), 'the held house, at No').toEqual([]);
    expect(said(listed, MARKS), 'every mark as the door draws it at No').toEqual(said(door(TOWN, true), MARKS));
    await press(false);
  });

  it('(d) every consequence the door gives a held thing, on every road: the marks sent are the marks the door draws', async () => {
    await press();
    const drawn = said(door(TOWN, false), MARKS);
    expect(drawn, 'positive control: the door keeps the open marks').toEqual(expect.arrayContaining(['MKB15OPEN', 'MKB15TRADE', 'MKB15TITHE', 'MKB15COUNCIL']));
    for (const [road, v] of Object.entries(await roads())) {
      for (const m of ['MKB15SVC', 'MKB15CRIME', 'MKB15SHADOW', 'MKB15LINE', 'MKB15NOTE', 'MKB15SUGG', 'Lantern Cellar']) expect(said(v, [m]), `${road}: ${m}`).toEqual([]);
      expect(said(v, MARKS).filter((m) => !drawn.includes(m)), `${road}: nothing the door drops`).toEqual([]);
      expect(v?.economicState?.safetyProfile?.blackMarketCapture, `${road}: the capture share`).toBeUndefined();
    }
  });

  it('(e) a copy from before: served as before until its maker\'s next press', async () => {
    await press();
    await unpress(w, T);
    const listed = (await w.gallery((await slugs()).public_slug))?.data;
    expect(said(listed, ['Lantern Cellar', 'MKB15HELD', 'MKB15SVC', 'MKB15CRIME']), 'the copy from before').toEqual(['Lantern Cellar', 'MKB15HELD', 'MKB15SVC', 'MKB15CRIME']);
    await press();
    expect(said((await w.gallery((await slugs()).public_slug))?.data, ['Lantern Cellar', 'MKB15SVC']), 'after the next press').toEqual([]);
  });

  it("(f) parity: the server's default set equals the page's defaultVeilFor, row for row, over a table of settlements", async () => {
    const kinds = { npcs: [{ id: 'k1', name: 'Bo', role: 'Fence', allegiance: { power: 'x' }, plotHooks: ['h'] }],
      history: { historicalEvents: [{ name: 'Flood', plotHooks: ['h'] }], currentTensions: [{ name: 'Tolls', plotHooks: ['h'] }] },
      conflicts: [{ parties: ['A', 'B'], issue: 'Water', plotHooks: ['h'] }],
      relationships: [{ from: 'k1', to: 'k2', npc1Name: 'Bo', npc2Name: 'Al', type: 'debtor_creditor', tension: 't' }, { from: 'k2', to: 'k1', npc1Name: 'Al', npc2Name: 'Bo', type: 'political' },
        { from: 'k1', to: 'k3', npc1Name: 'Bo', npc2Name: 'Cy', type: 'rivals', plotHooks: ['h'] }],
      powerStructure: { factions: [{ faction: 'The Low Hand', category: 'Criminal', members: [{ id: 'k1', name: 'Bo', plotHooks: ['h'] }] }] } };
    const several = { name: 'Many', institutions: [HELD, OPEN, { id: 'w1', name: 'Whisper market', serviceKeys: ['info_query'], tags: ['brokerage', 'criminal'] },
      { id: 'u1', name: 'Under-reed', category: 'economy', facets: { subterranean: 'subterranean' } }, { id: 'u2', name: 'Old cut', tags: ['facet:clandestine:clandestine'] },
      { id: 'c1', name: 'Den', priorityCategory: 'CRIMINAL' }] };
    const table = [TOWN, { name: 'None', institutions: [OPEN] }, several, { name: 'Kinds', ...kinds },
      ...['village', 'city'].map((settType) => JSON.parse(JSON.stringify(generateSettlementPipeline({ settType, priorityCriminal: 80 }, null, { seed: `b15-${settType}`, customContent: {} }))))];
    const covered = new Set();
    for (const rec of table) {
      const page = defaultVeilFor(rec);
      page.forEach((d) => covered.add(d.cls));
      const server = (await w.q('select public._default_veil($1::jsonb) as a', [JSON.stringify(rec)]))[0].a;
      expect([...server].sort(), rec.name).toEqual(page.map((d) => d.address).sort());
    }
    expect([...covered].sort(), 'positive control: every class of the page\'s set is met').toEqual(['clandestine-institution', 'covert-brokerage', 'criminal-faction',
      'criminal-institution', 'criminal-services', 'defense-criminal-architecture', 'defense-vulnerabilities', 'housekeeping', 'npc-corruption', 'npc-secret',
      'plot-hooks', 'power-capture', 'rumor-truth', 'tie-debt-leverage', 'tie-tension', 'war-truth']);
  });

  it('(g) the private link: no secret, at Yes and at No, as today', async () => {
    for (const dm of [false, true]) {
      await press(dm);
      const all = await roads();
      expect(said(all.players, ['MKB15SECRET']), `players, ${dm ? 'No' : 'Yes'}`).toEqual([]);
      expect(said(all.previewLink, ['MKB15SECRET']), `the link's preview, ${dm ? 'No' : 'Yes'}`).toEqual([]);
    }
    await press(false);
  });
});

describe("THE REMOVAL'S HELD LINES (EDIT MODE 16): removing a house from a town frees nothing that was held back while it stood", () => {
  let w;
  const T = '00000000-0000-0000-0000-0000000016a1';
  // the gone houses, as the town editor's removal keeps them (`goneInstitutions`, the house's record as it stood); each carries a
  // mark held only in that list
  const WRITTEN = { id: 'r16w', name: 'Night Cellar', category: 'criminal', description: 'R16GONEW' }; // closed by a written hide
  const CLASS = { id: 'inst.black_market', name: 'Moonlit Exchange', facets: { clandestine: 'clandestine' }, description: 'R16GONEC' }; // held to start with
  const OPENED = { id: 'r16o', name: 'Wool Hall', category: 'economy', description: 'R16GONEO' }; // a gone house that was open
  const STANDING = { id: 'r16s', name: 'Mill House', category: 'economy' };
  const FAIR = { name: 'The Fair', description: 'Rain fell on the green.' };
  const TOWN = { name: 'Gone Ford', tier: 'town', npcs: [{ id: 'r16n', name: 'Ada', role: 'Reeve' }], institutions: [STANDING],
    goneInstitutions: [WRITTEN, CLASS, OPENED],
    history: { founding: { reason: 'Founded where the Night Cellar once stood.', foundedBy: 'Ferry folk' },
      historicalEvents: [{ name: 'The Raid', description: 'The Moonlit Exchange burned.' }, { name: 'The Opening', description: 'The Wool Hall held its first fair.' }, FAIR] } };
  const LOG = ['The Night Cellar paid its dues.', 'The Moonlit Exchange closed its doors.', 'The Wool Hall opened.', 'Rain fell for a week.']
    .map((s, i) => ({ id: `r16e${i}`, appliedAt: `2026-03-${String(i + 1).padStart(2, '0')}T00:00:00.000Z`, narrativeSummary: s }));
  const HIDES = [{ address: `card:institution:${CARD_KINDS.institution.idOf(WRITTEN)}`, hidden: true }];
  const roads = async () => {
    const slug = (await w.q('select public_slug from public.settlements where id = $1', [T]))[0].public_slug;
    const out = {};
    out.listed = await w.gallery(slug);
    out.import = await w.imported(slug);
    out.previewGallery = (await w.owner('select public.preview_shared_page($1, $2) as v', [T, 'gallery']))[0].v;
    out.map = ((await w.anon("select public.get_gallery_map('r16-realm') as out"))[0].out?.members || [])[0];
    out.tiles = (await w.q('select to_jsonb(r) as r from public._gallery_public_tile_rows() r where r.id = $1', [T]))[0]?.r;
    out.summaries = (await w.anon('select to_jsonb(r) as r from public.get_gallery_summaries($1) r', [[slug]]))[0]?.r;
    await w.owner('select public.share_settlement_unlisted($1)', [T]);
    out.previewLink = (await w.owner('select public.preview_shared_page($1, $2) as v', [T, 'link']))[0].v;
    out.players = await w.players((await w.q('select unlisted_slug from public.settlements where id = $1', [T]))[0].unlisted_slug);
    await w.owner('select public.publish_settlement($1)', [T]);
    return out;
  };
  const press = async () => { await w.owner('select public.update_shared_page($1)', [T]); };
  beforeAll(async () => {
    w = await boot();
    await w.q(`insert into public.settlements(id, user_id, name, tier, data, gallery_member_overrides, campaign_state, gallery_importable)
      values ($1, $2, 'Gone Ford', 'town', $3::jsonb, $4::jsonb, $5::jsonb, true)`,
    [T, OWNER, JSON.stringify(TOWN), JSON.stringify(writeShareVeil({}, HIDES)), JSON.stringify({ phase: 'canon', eventLog: LOG })]);
    await w.owner('select public.publish_settlement($1)', [T]);
    await press();
    await w.q(`insert into public.saved_maps (user_id, name, share_kind, gallery_share_campaign, map_data, is_public, public_slug)
      values ($1, 'Realm', 'map_with_campaign', true, $2::jsonb, true, 'r16-realm')`, [OWNER, JSON.stringify({ campaign: { settlementIds: [T] } })]);
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('(i) a gone house closed by a written hide: no line naming it on any road (a copy from before, where the written hide alone holds it)', async () => {
    await pressBefore(w, T);
    const all = await roads();
    expect(said(all.listed, ['Moonlit Exchange']), 'positive control: a house held only to start with is sent on a copy from before').toEqual(['Moonlit Exchange']);
    for (const [road, v] of Object.entries(all)) expect(said(v, ['Night Cellar']), road).toEqual([]);
    await press();
  });

  it('(ii) a gone house of a class held back to start with: no line naming it on any road', async () => {
    await press();
    for (const [road, v] of Object.entries(await roads())) expect(said(v, ['Moonlit Exchange', 'Night Cellar']), road).toEqual([]);
  });

  it('(iii) the list of gone houses is sent on no road: neither its key nor anything only it holds', async () => {
    for (const before of [false, true]) {
      if (before) await pressBefore(w, T); else await press();
      for (const [road, v] of Object.entries(await roads())) {
        expect(said(v, ['goneInstitutions', 'R16GONEW', 'R16GONEC', 'R16GONEO']), `${road}${before ? ', a copy from before' : ''}`).toEqual([]);
      }
    }
    await press();
  });

  it('(iv) a gone house that was open withholds nothing: its lines are drawn as before (the control)', async () => {
    await press();
    const all = await roads();
    for (const road of ['listed', 'import', 'previewGallery', 'previewLink', 'players', 'map']) {
      expect(said(all[road], ['The Wool Hall held its first fair.']), road).toEqual(['The Wool Hall held its first fair.']);
    }
    for (const road of ['listed', 'previewGallery', 'map']) expect(said(all[road], ['The Wool Hall opened.']), `${road}: the chronicle`).toEqual(['The Wool Hall opened.']);
  });
});

describe("(c1) (EDIT MODE 17): a finding sent by message, cured under the line rule's guarantee", () => {
  let w;
  const T = '00000000-0000-0000-0000-0000000017c1';
  const NAME = "O'Hara Ford";
  const FRONT = 'What goes wrong at ' + NAME + ' goes wrong one thing at a time and belongs to whoever did it.';
  const OPEN = { id: 'c17o', name: 'Tallow Hall', category: 'economy' };
  const pool = (key) => DOSSIER_STATE_PROSE_DEFENSE['DS-DEF-4'].pools[key].map((v) => v.text.replaceAll('{settlement}', NAME));
  const ROWS = [
    ['FIXTURE: black market', { id: 'c17a', name: 'Lantern Cellar', catalogId: 'black_market', category: 'criminal' }],
    ['FIXTURE: black market', { id: 'c17b', name: 'Black market', category: 'criminal' }],
    ["FIXTURE: thieves' guild", { id: 'c17c', name: 'Quiet Hands', catalogId: 'thieves_guild_chapter', category: 'criminal' }],
    ['FIXTURE: smuggling', { id: 'c17d', name: 'Smuggling operation', category: 'criminal' }],
    ['FIXTURE: smuggling', { id: 'c17e', name: 'Tide Runners', catalogId: 'smuggling_network', category: 'criminal' }],
    ['FIXTURE: gangs', { id: 'c17f', name: 'Red Knives', catalogId: 'street_gang', category: 'criminal' }],
  ];
  const town = (house, line) => ({ name: NAME, tier: 'town', npcs: [{ id: 'c17n', name: 'Ida', role: 'Reeve' }], institutions: [OPEN, house],
    publicProse: { v: '1', blocks: { 'defense:criminal': { structure: { glance: '', sentence: `${FRONT} ${line}`, detail: [] }, capture: null } } } });
  const OPENED = writeShareVeil({}, [{ address: 'block:defense.criminalStructure', hidden: false }]);
  const lay = async (house, line) => {
    await w.q('update public.settlements set data = $2::jsonb where id = $1', [T, JSON.stringify(town(house, line))]);
  };
  const roads = async () => {
    const slug = (await w.q('select public_slug from public.settlements where id = $1', [T]))[0].public_slug;
    const out = {};
    out.listed = await w.gallery(slug);
    out.import = await w.imported(slug);
    out.previewGallery = (await w.owner('select public.preview_shared_page($1, $2) as v', [T, 'gallery']))[0].v;
    out.map = ((await w.anon("select public.get_gallery_map('c17-realm') as out"))[0].out?.members || [])[0];
    out.tiles = (await w.q('select to_jsonb(r) as r from public._gallery_public_tile_rows() r where r.id = $1', [T]))[0]?.r;
    out.summaries = (await w.anon('select to_jsonb(r) as r from public.get_gallery_summaries($1) r', [[slug]]))[0]?.r;
    await w.owner('select public.share_settlement_unlisted($1)', [T]);
    out.previewLink = (await w.owner('select public.preview_shared_page($1, $2) as v', [T, 'link']))[0].v;
    out.players = await w.players((await w.q('select unlisted_slug from public.settlements where id = $1', [T]))[0].unlisted_slug);
    await w.owner('select public.publish_settlement($1)', [T]);
    return out;
  };
  beforeAll(async () => {
    w = await boot();
    await w.q(`insert into public.settlements(id, user_id, name, tier, data, gallery_member_overrides, gallery_importable)
      values ($1, $2, $3, 'town', $4::jsonb, $5::jsonb, true)`, [T, OWNER, NAME, JSON.stringify(town(ROWS[0][1], pool(ROWS[0][0])[0])), JSON.stringify(OPENED)]);
    await w.owner('select public.publish_settlement($1)', [T]);
    await w.owner('select public.update_shared_page($1)', [T]);
    await w.q(`insert into public.saved_maps (user_id, name, share_kind, gallery_share_campaign, map_data, is_public, public_slug)
      values ($1, 'Realm', 'map_with_campaign', true, $2::jsonb, true, 'c17-realm')`, [OWNER, JSON.stringify({ campaign: { settlementIds: [T] } })]);
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('(1) held back whole: no variant of its line on any road; the rest of the rung stays', async () => {
    for (const [key, house] of ROWS) {
      for (const line of pool(key)) {
        await lay(house, line);
        await w.owner('select public.update_shared_page($1)', [T]);
        const all = await roads();
        for (const [road, v] of Object.entries(all)) expect(said(v, pool(key)), `${house.name}: ${road}`).toEqual([]);
        for (const road of ['listed', 'import', 'previewGallery', 'previewLink', 'players']) {
          expect(said(all[road], [FRONT]), `${house.name}: ${road}, the rest of the rung`).toEqual([FRONT]);
        }
      }
    }
  });

  it('(2) the control: a copy from before keeps it', async () => {
    for (const [key, house] of ROWS) {
      const line = pool(key)[0];
      await lay(house, line);
      await pressBefore(w, T);
      const all = await roads();
      for (const road of ['listed', 'import', 'players']) { // the previews show the copy a press would take now
        expect(said(all[road], [line]), `${house.name}: ${road}`).toEqual([line]);
      }
    }
    await w.owner('select public.update_shared_page($1)', [T]);
  });
});

describe("(5b) (EDIT MODE 17): a finding sent by message, cured under the guarantee of the server's held unit (B)", () => {
  let w;
  const T = '00000000-0000-0000-0000-0000000017b5';
  const OPEN = { id: 'b17o', name: 'Tallow Hall', category: 'economy' };
  const HELD = { id: 'b17h', name: 'Lantern Cellar', catalogId: 'black_market', category: 'criminal' };
  const FAIR = { name: 'The Fair', description: 'A fair was held.' };
  const TOWN = { name: 'Held Ford', tier: 'town', npcs: [{ id: 'b17n', name: 'Ida', role: 'Reeve' }], institutions: [OPEN, HELD],
    history: { founding: { reason: 'Founded at the ford.', foundedBy: 'Ferry folk' }, historicalEvents: [FAIR] } };
  const NAMED = { part: 'part:history.founding', field: ['reason'], html: 'Founded beside the Lantern Cellar.' };
  const PLAIN = { part: `card:event:${CARD_KINDS.event.idOf(FAIR)}`, field: ['description'], html: 'B17 PLAIN WORDS' };
  const roads = async () => {
    const slug = (await w.q('select public_slug from public.settlements where id = $1', [T]))[0].public_slug;
    const out = {};
    out.listed = await w.gallery(slug);
    out.import = await w.imported(slug);
    out.previewGallery = (await w.owner('select public.preview_shared_page($1, $2) as v', [T, 'gallery']))[0].v;
    out.map = ((await w.anon("select public.get_gallery_map('b17-realm') as out"))[0].out?.members || [])[0];
    out.tiles = (await w.q('select to_jsonb(r) as r from public._gallery_public_tile_rows() r where r.id = $1', [T]))[0]?.r;
    out.summaries = (await w.anon('select to_jsonb(r) as r from public.get_gallery_summaries($1) r', [[slug]]))[0]?.r;
    await w.owner('select public.share_settlement_unlisted($1)', [T]);
    out.previewLink = (await w.owner('select public.preview_shared_page($1, $2) as v', [T, 'link']))[0].v;
    out.players = await w.players((await w.q('select unlisted_slug from public.settlements where id = $1', [T]))[0].unlisted_slug);
    await w.owner('select public.publish_settlement($1)', [T]);
    return out;
  };
  beforeAll(async () => {
    w = await boot({ through: Infinity });
    await w.q(`insert into public.settlements(id, user_id, name, tier, data, gallery_importable) values ($1, $2, 'Held Ford', 'town', $3::jsonb, true)`,
      [T, OWNER, JSON.stringify(TOWN)]);
    await w.owner('select public.publish_settlement($1)', [T]);
    await w.q('update public.settlements set dossier_edits = $2::jsonb where id = $1', [T, JSON.stringify([NAMED, PLAIN])]);
    await w.owner('select public.update_shared_page($1)', [T]);
    await w.q(`insert into public.saved_maps (user_id, name, share_kind, gallery_share_campaign, map_data, is_public, public_slug)
      values ($1, 'Realm', 'map_with_campaign', true, $2::jsonb, true, 'b17-realm')`, [OWNER, JSON.stringify({ campaign: { settlementIds: [T] } })]);
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('(1) an edit whose words name a held house: sent on no road', async () => {
    const all = await roads();
    expect(Object.keys(all).length).toBe(8);
    for (const [road, v] of Object.entries(all)) expect(said(v, ['dossier_edits', NAMED.html]), road).toEqual([]);
  });

  it('(2) the control, a plain edit: its words given in place on every road that serves the record as pressed, and no list', async () => { // RE-AIMED (row 1223)
    const pressed = ['listed', 'import', 'previewGallery', 'previewLink', 'players', 'map']; // RE-AIMED (259): a shared map's member too
    for (const [road, v] of Object.entries(await roads())) expect(said(v, ['dossier_edits', PLAIN.html]), road).toEqual(pressed.includes(road) ? [PLAIN.html] : []);
  });

  it("(3) the maker's own read still holds both, and the copy the press took holds both", async () => {
    expect((await w.owner('select dossier_edits from public.settlements where id = $1', [T]))[0].dossier_edits).toEqual([NAMED, PLAIN]);
    expect((await w.q("select shared_copy -> 'dossier_edits' as e from public.settlements where id = $1", [T]))[0].e).toEqual([NAMED, PLAIN]);
  });
});

describe('(7) (EDIT MODE 17): what the rule of weight writes is held back as the house is', () => {
  let w;
  const T = '00000000-0000-0000-0000-0000000017f1';
  const T2 = '00000000-0000-0000-0000-0000000017f2';
  const AT = '2026-12-01T00:00:00.000Z';
  // the rule of weight's shape, built by hand (its builder's lane): a power of a house's own and an income line of its own
  const HOUSE = { id: 'w17h', name: 'Night Market', category: 'criminal', facets: { clandestine: 'clandestine' } };
  const FORGED = { id: 'w17f', name: 'Lantern Cellar', catalogId: 'black_market', category: 'criminal' };
  const MILL = { id: 'w17m', name: 'Great Mill', category: 'economy' };
  const town = (house, person, forged) => ({
    name: 'Weight Ford', tier: 'town', npcs: [{ id: 'w17n', name: 'Ida', role: 'Reeve' }],
    institutions: [{ id: 'w17o', name: 'Tallow Hall', category: 'economy' }, house, ...(forged ? [FORGED] : [])],
    powerStructure: { factions: [{ faction: 'Town Council', category: 'government', power: 50 }, { faction: 'Abbey of Lys', category: 'religious', power: 20 },
      { faction: house.name, power: 30, own: true, institution: house.name, person }] },
    economicState: { incomeSources: [{ source: 'Grain tithe', percentage: 64 }, { source: house.name, percentage: 25, institution: house.name },
      ...(forged ? [{ source: 'Black Market Revenue', percentage: 11, isCriminal: true, desc: 'Untaxed trade, fencing and theft bring money in here, but it goes to the criminals who run them and the treasury sees none of it.' }] : [])] },
  });
  const TOWN = town(HOUSE, 'Mara Vane', true);
  const OPEN = town(MILL, 'Ida Reeve', false);
  const HIDE = (h) => ({ address: `card:institution:${CARD_KINDS.institution.idOf(h)}`, hidden: true });
  const POWER = { address: `card:faction:${CARD_KINDS.faction.idOf(TOWN.powerStructure.factions[0])}`, hidden: true };
  const set = (id, deltas, frozenOf) => w.q('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1',
    [id, JSON.stringify(writeShareVeil({}, deltas, { mode: 'snapshot', at: AT, snapshot: JSON.parse(JSON.stringify(frozenOf)) }))]);
  const roads = async (id, realm) => {
    const slug = (await w.q('select public_slug from public.settlements where id = $1', [id]))[0].public_slug;
    const g = await w.gallery(slug);
    const out = { listed: g?.data, frozen: g?.gallery_member_overrides?.$veil?.snapshot, import: (await w.imported(slug))?.data };
    out.previewGallery = (await w.owner('select public.preview_shared_page($1, $2) as v', [id, 'gallery']))[0].v?.data;
    out.map = ((await w.anon('select public.get_gallery_map($1) as out', [realm]))[0].out?.members || [])[0];
    await w.owner('select public.share_settlement_unlisted($1)', [id]);
    out.previewLink = (await w.owner('select public.preview_shared_page($1, $2) as v', [id, 'link']))[0].v?.dossier;
    out.players = (await w.players((await w.q('select unlisted_slug from public.settlements where id = $1', [id]))[0].unlisted_slug))?.dossier;
    await w.owner('select public.publish_settlement($1)', [id]);
    return out;
  };
  const powersOf = (v) => {
    const r = v && typeof v === 'object' && v.settlement && typeof v.settlement === 'object' ? v.settlement : v;
    return r?.powerStructure?.factions ?? null;
  };
  const incomeOf = (v) => {
    const r = v && typeof v === 'object' && v.settlement && typeof v.settlement === 'object' ? v.settlement : v;
    return r?.economicState?.incomeSources ?? null;
  };
  beforeAll(async () => {
    w = await boot();
    for (const [id, data, realm] of [[T, TOWN, 'w17-realm'], [T2, OPEN, 'w17-open']]) {
      await w.q(`insert into public.settlements(id, user_id, name, tier, data, gallery_importable) values ($1, $2, 'Weight Ford', 'town', $3::jsonb, true)`,
        [id, OWNER, JSON.stringify(data)]);
      await w.owner('select public.publish_settlement($1)', [id]);
      await w.q(`insert into public.saved_maps (user_id, name, share_kind, gallery_share_campaign, map_data, is_public, public_slug)
        values ($1, 'Realm', 'map_with_campaign', true, $2::jsonb, true, $3)`, [OWNER, JSON.stringify({ campaign: { settlementIds: [id] } }), realm]);
    }
  }, PGLITE_BOOT_TIMEOUT_MS);

  const press = async (id, deltas, data) => { await set(id, deltas, data); await pressKeepingFrozen(w, id); };
  const held = async (deltas) => {
    await press(T, deltas, TOWN);
    const all = await roads(T, 'w17-realm');
    expect(Object.keys(all).sort()).toEqual(['frozen', 'import', 'listed', 'map', 'players', 'previewGallery', 'previewLink']);
    for (const [road, v] of Object.entries(all)) {
      expect(v, `${road} is served`).toBeTruthy();
      expect(said(v, ['Mara Vane', 'Night Market']), road).toEqual([]);
      const powers = powersOf(v);
      expect(powers.filter((f) => f && typeof f === 'object' && ('own' in f || 'person' in f || 'institution' in f)), `${road}: no entry of a house's own`).toEqual([]);
      expect(powers.length, `${road}: the town's own powers stay`).toBe(2);
      const income = incomeOf(v);
      expect(income.filter((r) => r?.percentage === 25 || 'institution' in (r || {})), `${road}: no line of the house's own`).toEqual([]);
      expect(income.filter((r) => r?.percentage === 11), `${road}: the forged held house's line is cut whole here, so this one is`).toEqual([]);
      expect(income.filter((r) => r?.percentage === 64), `${road}: positive control, the town's own line`).toHaveLength(1);
      if (road === 'map') continue;
      expect(powers.filter((f) => ['power', 'rawPower', 'powerLabel'].some((k) => k in (f || {}))), `${road}: no share, no standing word`).toEqual([]);
      expect(powers.map((f) => f.faction), `${road}: A to Z`).toEqual(['Abbey of Lys', 'Town Council']);
    }
    return all;
  };

  it('(i), (ii) a held house: its own power, its person and its income line are sent on no road; the power rule engages where it stands', async () => {
    const all = await held([HIDE(HOUSE)]);
    expect(powersOf(all.map).map((f) => [f.faction, f.power]), 'the map keeps its own cut').toEqual([['Town Council', 50], ['Abbey of Lys', 20]]);
  });

  it('(i), (ii) a held house with a power\'s card closed: the same; the map drops the entry whole', async () => {
    const all = await held([HIDE(HOUSE), POWER]);
    expect(powersOf(all.map).map((f) => f.faction), 'the map keeps its own cut').toEqual(['Town Council', 'Abbey of Lys']);
  });

  it('(iii) the open case stays whole on every road', async () => {
    await press(T2, [], OPEN);
    for (const [road, v] of Object.entries(await roads(T2, 'w17-open'))) {
      expect(powersOf(v), road).toEqual(OPEN.powerStructure.factions);
      expect(incomeOf(v), road).toEqual(OPEN.economicState.incomeSources);
    }
  });
});

describe('(7b) (EDIT MODE 17): a small widening of (7), by message', () => {
  let w;
  const T = '00000000-0000-0000-0000-0000000017f3';
  const T2 = '00000000-0000-0000-0000-0000000017f4';
  const HOUSE = { id: 'w17r', name: 'Moon Cellar', catalogId: 'black_market', category: 'criminal' };
  const MILL = { id: 'w17q', name: 'Great Mill', category: 'economy' };
  const town = (house, under, person) => ({
    name: 'Rename Ford', tier: 'town', npcs: [{ id: 'w17p', name: 'Ida', role: 'Reeve' }],
    institutions: [{ id: 'w17s', name: 'Tallow Hall', category: 'economy' }, house],
    powerStructure: { factions: [{ faction: 'Town Council', category: 'government', power: 70 },
      { faction: under, power: 30, own: true, institution: under, person }] },
    economicState: { incomeSources: [{ source: 'Grain tithe', percentage: 64 }, { source: under, percentage: 25 }, { source: under, percentage: 11, institution: under }] },
  });
  const HELD = town(HOUSE, 'Black market', 'Rosa Quill');
  const OPEN = town(MILL, 'Great Mill', 'Ida Reeve');
  const roads = async (id) => {
    const slug = (await w.q('select public_slug from public.settlements where id = $1', [id]))[0].public_slug;
    const out = { listed: (await w.gallery(slug))?.data, import: (await w.imported(slug))?.data };
    out.previewGallery = (await w.owner('select public.preview_shared_page($1, $2) as v', [id, 'gallery']))[0].v?.data;
    await w.owner('select public.share_settlement_unlisted($1)', [id]);
    out.previewLink = (await w.owner('select public.preview_shared_page($1, $2) as v', [id, 'link']))[0].v?.dossier;
    out.players = (await w.players((await w.q('select unlisted_slug from public.settlements where id = $1', [id]))[0].unlisted_slug))?.dossier;
    await w.owner('select public.publish_settlement($1)', [id]);
    return out;
  };
  beforeAll(async () => {
    w = await boot();
    for (const [id, data] of [[T, HELD], [T2, OPEN]]) {
      await w.q(`insert into public.settlements(id, user_id, name, tier, data, gallery_importable) values ($1, $2, 'Rename Ford', 'town', $3::jsonb, true)`,
        [id, OWNER, JSON.stringify(data)]);
      await w.owner('select public.publish_settlement($1)', [id]);
      await w.owner('select public.update_shared_page($1)', [id]);
    }
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('a held house renamed by its maker, what the rule of weight wrote under its catalogue name: sent on no road', async () => {
    for (const [road, v] of Object.entries(await roads(T))) {
      expect(v, `${road} is served`).toBeTruthy();
      expect(said(v, ['Rosa Quill', 'Moon Cellar']), road).toEqual([]);
      expect(v.powerStructure.factions.filter((f) => f && typeof f === 'object' && ('own' in f || 'person' in f || 'institution' in f)), road).toEqual([]);
      expect(v.economicState.incomeSources.filter((r) => r?.percentage === 25 || r?.percentage === 11), road).toEqual([]);
      expect(v.economicState.incomeSources.filter((r) => r?.percentage === 64), `${road}: positive control`).toHaveLength(1);
    }
  });

  it('the open row stays whole on every road', async () => {
    for (const [road, v] of Object.entries(await roads(T2))) {
      expect(v.powerStructure.factions, road).toEqual(OPEN.powerStructure.factions);
      expect(v.economicState.incomeSources, road).toEqual(OPEN.economicState.incomeSources);
    }
  });
});
