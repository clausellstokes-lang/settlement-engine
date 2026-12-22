/**
 * tests/security/readersFaceBeside.pglite.test.js: WHAT IS KEPT BESIDE THE SETTLEMENT, ON THE READER'S FACE (migration 254), on the whole chain.
 *
 * WHAT IS GUARANTEED: a narrated copy, or a frozen page, told while another power ruled names a power the maker keeps back nowhere; the
 * log's ids and lines are told as the record's are, so a line whose event the maker closed leaves with it; a hide kept at the address a
 * card is drawn by stands; and the row of the folk in a folded place has no words of the government's.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { chainDb } from './migrationChainPglite.js';
import { maskChronicleHiddenNames } from '../../src/domain/display/publicSafe.js';
import { CARD_KINDS } from '../../src/domain/display/galleryVeil.js';
import { stablePart } from '../../src/domain/worldPulse/stablePart.js';
import { readerFaceOf } from '../../src/domain/seat/readerFace.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const OWNER = '00000000-0000-0000-0000-000000254021';
const READER = '00000000-0000-0000-0000-000000254022';
const clone = (v) => JSON.parse(JSON.stringify(v));
const RED = 'The Red Hand';
const FOLK = { way: 'office', box: 'folk.town.office', name: 'Town Mayor', title: 'Mayor', desc: 'The townsfolk choose a mayor.', modifier: null, modifiers: [], verdicts: null };
const seat = (kind, more = {}) => ({ v: 1, from: 'born', kind, sex: null, way: 'office', box: `${kind}.town.office`, name: 'Town Mayor', title: 'Mayor', desc: 'They choose a mayor.', modifier: null, modifiers: [], verdicts: null,
  officePart: 0, crisis: null, standing: null, folk: FOLK, why: null, vacant: false, ...more });
/** A town whose seat is held by the row named. */
const town = (holder, kind, rows, more = {}) => ({ name: 'Beside Ford', tier: 'town', population: 1200, thesis: `${RED} hold the seat and collect the taxes.`,
  powerStructure: { governingName: holder, government: 'Town Mayor', stability: 'Stable', seat: seat(kind), factions: rows.map((f) => ({ power: 30, category: 'economy', desc: `${f.faction} words.`, ...f, ...(f.faction === holder ? { isGoverning: true } : {}) })), conflicts: [] },
  conflicts: [], institutions: [], npcs: [{ id: 'npc_1', name: 'Ada', role: 'Miller', memberships: [{ power: RED, rank: 1, share: 1, veiled: false }] }], relationships: [], history: { historicalEvents: [], currentTensions: [] }, ...more });
const [red, faith] = [{ faction: RED }, { faction: 'Religion', category: 'religious' }];
const STORED = town(RED, 'merchant', [{ ...red, hidden: true }, faith]);
/** The same place, narrated while Religion ruled and nobody was kept back. */
const NARRATED = town('Religion', 'religious', [red, faith]);

let q;
let as;
let n = 0;
/** A settlement of the owner's, listed and pressed, or on its private link, and its number. */
async function shared(data, { way = 'gallery', overrides = {}, narrated = null, log = null } = {}) {
  n += 1;
  const k = String(n).padStart(4, '0');
  const id = `00000000-0000-0000-0000-00000027${k}`;
  await q(`insert into public.settlements(id, user_id, name, tier, data, gallery_member_overrides, gallery_importable, ai_data, gallery_share_narrated, campaign_state) values ($1, $2, 'T', 'town', $3::jsonb, $4::jsonb, true, $5::jsonb, $6, $7::jsonb)`,
    [id, OWNER, JSON.stringify(data), JSON.stringify(overrides), narrated ? JSON.stringify({ aiSettlement: narrated }) : null, narrated !== null, log ? JSON.stringify({ phase: 'canon', canonizedAt: '2026-01-01T00:00:00Z', eventLog: log }) : null]);
  const col = way === 'gallery' ? "is_public = true, public_slug = 'b-' || right(id::text, 4), visibility = 'public'" : "unlisted_slug = 'k-' || right(id::text, 4), visibility = 'unlisted'";
  await q(`update public.settlements set ${col} where id = $1`, [id]);
  await as('authenticated', OWNER, () => q('select public.update_shared_page($1)', [id]));
  return k;
}
const page = async (k) => (await as('anon', '', () => q('select * from public.get_gallery_dossier($1)', [`b-${k}`])))[0];
const link = async (k) => (await as('anon', '', () => q('select public.get_unlisted_dossier($1) as j', [`k-${k}`])))[0].j;
const imported = async (k) => (await as('authenticated', READER, () => q('select * from public.import_gallery_dossier($1)', [`b-${k}`])))[0];

beforeAll(async () => {
  const { db } = await chainDb();
  q = async (sql, args = []) => (await db.query(sql, args)).rows;
  as = async (role, uid, fn) => {
    await db.exec(`set test.uid = '${uid}'`);
    await db.exec(`set role ${role}`);
    try { return await fn(); } finally { await db.exec('reset role'); await db.exec("set test.uid = ''"); }
  };
  await q('grant select, insert, update, delete on public.settlements to anon, authenticated');
  for (const u of [OWNER, READER]) {
    await q('insert into auth.users(id) values ($1) on conflict do nothing', [u]);
    await q("insert into public.profiles(id, tier) values ($1, 'premium') on conflict (id) do update set tier = 'premium'", [u]);
  }
}, PGLITE_BOOT_TIMEOUT_MS);

describe('254: what is kept beside the settlement', () => {
  it('a narrated copy, and a frozen page, told while another power ruled name the power kept back nowhere', async () => {
    expect(JSON.stringify(NARRATED).match(/Red Hand/g).length, 'the copies say it').toBeGreaterThan(3);
    const listed = await shared(STORED, { narrated: NARRATED });
    const linked = await shared(STORED, { narrated: NARRATED, way: 'link' });
    const frozen = await shared(STORED, { overrides: { $veil: { v: 1, mode: 'snapshot', at: '2026-01-01T00:00:00Z', snapshot: NARRATED, deltas: [] } } });
    // a press writes the retiring frozen page away: it is laid back, as a row from before holds it (servedRecordPglite.js)
    for (const at of ['gallery_member_overrides', 'shared_copy']) {
      const path = at === 'shared_copy' ? '{gallery_member_overrides,$veil}' : '{$veil}';
      await q(`update public.settlements set ${at} = jsonb_set(${at}, '${path}', coalesce(${at} #> '${path}', '{}'::jsonb) || $2::jsonb) where public_slug = $1`, [`b-${frozen}`, JSON.stringify({ mode: 'snapshot', at: '2026-01-01T00:00:00Z', snapshot: NARRATED })]);
    }
    const roads = { page: (await page(listed)).data, link: (await link(linked)).dossier, import: (await imported(listed)).data, 'the frozen page': await page(frozen) };
    for (const [road, sent] of Object.entries(roads)) {
      expect(JSON.stringify(sent), road).toContain('Religion');
      expect(JSON.stringify(sent).match(/red.?hand/gi), road).toBeNull();
    }
  });

  it('the log\'s ids are told as the record\'s are: a closed event\'s line leaves with it, and an open one\'s id names nobody', async () => {
    const at = `t1:${stablePart(RED)}`;
    const change = { name: 'The change at the council house', description: 'It changed hands by night.', type: 'political', yearsAgo: 0, campaignEventId: `campaign.faction_capture.${at}.12` };
    const s = { ...clone(STORED), history: { historicalEvents: [change], currentTensions: [] } };
    const log = [{ id: `wizard_news.12.faction_capture.${at}`, type: 'NOTE', timestamp: '2026-01-01T00:00:00Z', narrativeSummary: 'The council house changed hands by night, and three were killed.' }];
    const open = await page(await shared(s, { log }));
    expect(open.chronicle.map((e) => e.id)).toEqual(['wizard_news.12.faction_capture.t1:officials']);
    expect(maskChronicleHiddenNames(log, s).map((e) => e.id), 'the browser\'s').toEqual(['wizard_news.12.faction_capture.t1:officials']);
    const deltas = [{ address: `card:event:${CARD_KINDS.event.idOf(change)}`, hidden: true }];
    expect((await page(await shared(s, { log, overrides: { $veil: { v: 1, deltas } } }))).chronicle, 'the event closed').toEqual([]);
  });

  it('a power of crime kept back by hand is told, or masked, in every casing in the log', async () => {
    const guild = "Thieves' Guild";
    const s = town(guild, 'criminal', [{ faction: guild, category: 'criminal', hidden: true }, faith], { thesis: 'A town.' });
    const log = ["The thieves' guild took the council house by night.", "Only thieves' guild men were seen.", 'A quiet day.'].map((narrativeSummary, i) => ({ id: `log-${i}`, type: 'NOTE', timestamp: '2026-01-01T00:00:00Z', narrativeSummary }));
    const want = ['The Officials took the council house by night.', 'Only an unseen interest men were seen.', 'A quiet day.'];
    expect((await page(await shared(s, { log }))).chronicle.map((e) => e.narrativeSummary)).toEqual(want);
    expect(maskChronicleHiddenNames(log, s).map((e) => e.narrativeSummary), 'the browser\'s').toEqual(want);
  });

  it('a hide kept at the address a card is drawn by stands', async () => {
    const event = { name: 'The Grey Cloaks at the gate', description: 'HELD WORDS', type: 'political', yearsAgo: 2 };
    const s = { ...town(RED, 'merchant', [{ ...red, hidden: true }, faith, { faction: 'Grey Cloaks', hidden: true }]), history: { historicalEvents: [event], currentTensions: [] } };
    const overrides = { $veil: { v: 1, deltas: [{ address: 'field:event:event.the-an-unseen-interest-at-the-gate:description', hidden: true }] } };
    const drawn = (await page(await shared(s))).data.history.historicalEvents[0];
    expect([CARD_KINDS.event.idOf(drawn), drawn.description], 'the card as it is drawn').toEqual(['event.the-an-unseen-interest-at-the-gate', 'HELD WORDS']);
    expect(JSON.stringify((await page(await shared(s, { overrides }))).data)).not.toContain('HELD WORDS');
    expect(JSON.stringify(await link(await shared(s, { overrides, way: 'link' })))).not.toContain('HELD WORDS');
  });

  it('in a folded place the government\'s words stand on the government alone, as an honest one has them', async () => {
    const s = clone(STORED);
    Object.assign(s.powerStructure.seat, { from: 'folded', officePart: 0.5 });
    const row = readerFaceOf(s).powerStructure.factions.find((f) => f.isGoverning);
    expect([row.faction, row.desc]).toEqual(['Officials', '']);
    const closed = { $veil: { v: 1, deltas: [{ address: 'field:government:seat:description', hidden: true }] } };
    expect((await page(await shared(s))).data.powerStructure).toMatchObject({ seat: { desc: FOLK.desc } });
    expect(JSON.stringify((await page(await shared(s, { overrides: closed }))).data)).not.toContain(FOLK.desc);
  });
});
