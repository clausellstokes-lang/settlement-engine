/**
 * tests/security/readersFaceBeside.pglite.test.js: WHAT IS KEPT BESIDE THE SETTLEMENT, ON THE READER'S FACE (migration 254), on the whole chain.
 *
 * WHAT IS GUARANTEED: a narrated copy, or a frozen page, told while another power ruled names a power the maker keeps back nowhere; the
 * log's ids and lines are told as the record's are, so a line whose event the maker closed leaves with it; a hide kept at the address a
 * card is drawn by stands; a log is told by the settlement it is read beside; and a folded place's face is an honest folded place's.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { chainDb } from './migrationChainPglite.js';
import { sharedMapLog } from './sharedMapLog.js';
import { closedEventNewsIds, maskChronicleHiddenNames, withoutClosedEventNews } from '../../src/domain/display/publicSafe.js';
import { CARD_KINDS } from '../../src/domain/display/galleryVeil.js';
import { stablePart } from '../../src/domain/worldPulse/stablePart.js';
import { readerFaceOf } from '../../src/domain/seat/readerFace.js';
import { expectAbsentWithAnchor, expectPresentThenAbsent } from '../helpers/anchoredNegatives.js';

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
/** The log of a settlement, on the shared map's read; its own page serves none (CHRONICLE 1, D; RE-AIMED by the owner's word of 2026-12-23). */
const logOf = async (k) => {
  expect((await page(k)).chronicle, 'the page').toEqual([]);
  return sharedMapLog(q, (sql, args) => as('anon', '', () => q(sql, args)), OWNER, `00000000-0000-0000-0000-00000027${k}`);
};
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

  it('so it is where two powers are kept back and one had another name, whoever ruled when the copy was told', async () => {
    const CLOAKS = { faction: 'Grey Cloaks' };
    for (const former of [[], ['Old Name']]) for (const holder of [RED, 'Grey Cloaks', 'Religion', 'Old Name']) {
      const stored = town(RED, 'merchant', [{ ...red, hidden: true, ...(former.length ? { formerNames: former } : {}) }, faith, { ...CLOAKS, hidden: true }]);
      const copy = town(holder, holder === 'Religion' ? 'religious' : 'merchant', [holder === 'Old Name' ? { faction: 'Old Name' } : red, faith, CLOAKS], { thesis: `Here ${holder} hold the seat, and Grey Cloaks watch.` });
      if (holder === 'Old Name' && !former.length) continue;
      const { data } = await page(await shared(stored, { narrated: copy }));
      const at = `${former.join() || 'no other name'}, ${holder} ruled`;
      expect(JSON.stringify(data).match(/red.?hand|grey.?cloak|old.?name/gi), at).toBeNull();
      const ps = data.powerStructure;
      expect([ps.governingName, ps.factions.filter((f) => f.isGoverning).map((f) => f.faction)], at).toEqual(holder === 'Religion' ? ['Religion', ['Religion']] : ['Officials', ['Officials']]);
      expect(data.thesis, at).toBe({ Religion: 'Here Religion hold the seat, and an unseen interest watch.', 'Grey Cloaks': 'Here the Officials hold the seat, and the Officials watch.' }[holder] ?? 'Here the Officials hold the seat, and an unseen interest watch.');
    }
  });

  it('a log is told by the settlement it is read beside, not by one that is not sent', async () => {
    const cap = (who, to) => `t1:${to ?? stablePart(who)}`;
    const change = { name: 'The change at the council house', description: 'It changed hands by night.', type: 'political', yearsAgo: 0, campaignEventId: `campaign.faction_capture.${cap(RED)}.12` };
    const line = { id: `wizard_news.12.faction_capture.${cap(RED)}`, type: 'NOTE', timestamp: '2026-01-01T00:00:00Z', narrativeSummary: 'The Red Hand took the council house.' };
    const history = { historicalEvents: [change], currentTensions: [] };
    const open = { ...town('Religion', 'religious', [red, faith]), history }; // nobody is kept back
    const held = { ...town(RED, 'criminal', [{ ...red, category: 'criminal' }, faith]), history };
    const close = { $veil: { v: 1, deltas: [{ address: `card:event:${CARD_KINDS.event.idOf(change)}`, hidden: true }] } };
    // a narrated copy nobody shares, told while the Red Hand ruled
    const unshared = async (overrides) => {
      const k = await shared(open, { log: [line], overrides });
      await q("update public.settlements set ai_data = $2::jsonb where right(id::text, 4) = $1 and id::text like '%00000027%'", [k, JSON.stringify({ aiSettlement: held })]);
      return logOf(k);
    };
    // pressed while Religion ruled, saved since with the Red Hand in the seat
    const savedSince = async (overrides) => {
      const k = await shared(open, { log: [line], overrides });
      await as('authenticated', OWNER, () => q("update public.settlements set data = $2::jsonb where right(id::text, 4) = $1 and id::text like '%00000027%'", [k, JSON.stringify(held)]));
      return logOf(k);
    };
    // RE-AIMED (CHRONICLE 1, D): a shared map's member stands as it is saved now, so a log read beside it is told by the saved record, which keeps the
    // power back; was the page's own read, beside the copy the last press took, which kept nobody back
    const told = ['wizard_news.12.faction_capture.t1:officials', 'The Officials took the council house.'];
    for (const [name, read, want] of [['a copy nobody shares', unshared, [line.id, line.narrativeSummary]], ['saved since the press', savedSince, told]]) {
      expect((await read({})).map((e) => [e.id, e.narrativeSummary]), name).toEqual([want]);
      expect(await read(close), `${name}, the event closed`).toEqual([]);
    }
  });

  it('the id of a house that bears the power\'s name is told with the name; one of an ordinary word keeps both', async () => {
    const hall = (name, id) => ({ id, name, category: 'civic', desc: 'A hall.', tags: ['civic'] });
    const s = { ...clone(STORED), institutions: [hall('The Red Hand Hall', 'institution.the_red_hand_hall')] };
    const guild = { ...town('Merchants', 'merchant', [{ faction: 'Merchants', hidden: true }, faith], { thesis: 'A town.' }), institutions: [hall("Merchants' Hall", 'institution.merchants_hall')] };
    const close = (id) => ({ $veil: { v: 1, deltas: [{ address: `card:institution:${id}`, hidden: true }] } });
    const read = await page(await shared(s, { overrides: close('institution.the_red_hand_hall') }));
    expect(JSON.stringify([read.data.institutions, read.gallery_member_overrides]).match(/red.?hand/gi)).toBeNull();
    expect(Object.keys(read.data.institutions[0]).sort(), 'closed by its true address').toEqual(['id', 'name']);
    expect((await page(await shared(guild))).data.institutions.map((h) => [h.id, h.name])).toEqual([['institution.merchants_hall', "Merchants' Hall"]]);
    for (const place of [s, guild]) expect((await q('select public._reader_face_record($1::jsonb) -> \'institutions\' as j', [JSON.stringify(place)]))[0].j).toEqual(clone(readerFaceOf(place).institutions));
  });

  it('the log\'s ids are told as the record\'s are: a closed event\'s line leaves with it, and an open one\'s id names nobody', async () => {
    const at = `t1:${stablePart(RED)}`;
    const change = { name: 'The change at the council house', description: 'It changed hands by night.', type: 'political', yearsAgo: 0, campaignEventId: `campaign.faction_capture.${at}.12` };
    const s = { ...clone(STORED), history: { historicalEvents: [change], currentTensions: [] } };
    const log = [{ id: `wizard_news.12.faction_capture.${at}`, type: 'NOTE', timestamp: '2026-01-01T00:00:00Z', narrativeSummary: 'The council house changed hands by night, and three were killed.' }];
    const open = await logOf(await shared(s, { log }));
    expect(open.map((e) => e.id)).toEqual(['wizard_news.12.faction_capture.t1:officials']);
    expect(maskChronicleHiddenNames(log, s).map((e) => e.id), 'the browser\'s').toEqual(['wizard_news.12.faction_capture.t1:officials']);
    const deltas = [{ address: `card:event:${CARD_KINDS.event.idOf(change)}`, hidden: true }];
    expect(await logOf(await shared(s, { log, overrides: { $veil: { v: 1, deltas } } })), 'the event closed').toEqual([]);
  });

  it('two captures of one season are told of one power by one id: the event closed takes its line from the log, whoever else the season names', async () => {
    const took = (who, name) => ({ name, description: `${name}.`, type: 'political', yearsAgo: 0, campaignEventId: `campaign.faction_capture.t1:${stablePart(who)}.12` });
    const line = (who, narrativeSummary) => ({ id: `wizard_news.12.faction_capture.t1:${stablePart(who)}`, type: 'NOTE', timestamp: '2026-01-01T00:00:00Z', narrativeSummary });
    const [mine, theirs] = [took(RED, 'The change at the council house'), took('Officials', 'The quarrel of the clerks')];
    const log = [line(RED, 'The council house changed hands by night, and three were killed.'), line('Officials', 'The clerks were bought.')];
    const s = { ...town(RED, 'merchant', [{ ...red, hidden: true }, faith, { faction: 'Officials', category: 'government' }]), history: { historicalEvents: [mine, theirs], currentTensions: [] } };
    const overrides = { $veil: { v: 1, deltas: [{ address: `card:event:${CARD_KINDS.event.idOf(mine)}`, hidden: true }] } };
    const closed = (await logOf(await shared(s, { log, overrides }))).map((e) => e.narrativeSummary);
    expect(withoutClosedEventNews(maskChronicleHiddenNames(log, s), closedEventNewsIds(readerFaceOf(s), overrides)).map((e) => e.narrativeSummary), 'the browser\'s').toEqual(closed);
    const told = 'campaign.faction_capture.t1:officials.12';
    const k = await shared(s, { log });
    const [open, openLog] = [await page(k), await logOf(k)];
    expectPresentThenAbsent(openLog.map((e) => e.narrativeSummary).join(), closed.join(), 'three were killed');
    expect([open.data.history.historicalEvents.map((e) => e.campaignEventId), openLog.length], 'nothing closed').toEqual([[told, told], 2]);
    expect(readerFaceOf(s).history.historicalEvents.map((e) => e.campaignEventId), 'the browser\'s').toEqual([told, told]);
  });

  it('a power of crime kept back by hand is told, or masked, in every casing in the log', async () => {
    const guild = "Thieves' Guild";
    const s = town(guild, 'criminal', [{ faction: guild, category: 'criminal', hidden: true }, faith], { thesis: 'A town.' });
    const log = ["The thieves' guild took the council house by night.", "Only thieves' guild men were seen.", 'A quiet day.'].map((narrativeSummary, i) => ({ id: `log-${i}`, type: 'NOTE', timestamp: '2026-01-01T00:00:00Z', narrativeSummary }));
    const want = ['The Officials took the council house by night.', 'Only an unseen interest men were seen.', 'A quiet day.'];
    expect((await logOf(await shared(s, { log }))).map((e) => e.narrativeSummary)).toEqual(want);
    expect(maskChronicleHiddenNames(log, s).map((e) => e.narrativeSummary), 'the browser\'s').toEqual(want);
    // an honest power kept back by hand too, by the name it has and by one it had
    const silver = town('The Silver Exchange', 'merchant', [{ faction: 'The Silver Exchange', hidden: true, formerNames: ['Merchants'] }, faith], { thesis: 'A town.' });
    for (const place of [town('Merchants', 'merchant', [{ faction: 'Merchants', hidden: true }, faith], { thesis: 'A town.' }), silver]) {
      const lines = ['Only merchants decide here.', 'MERCHANTS RULE HERE.', 'The merchants took the hall.'].map((narrativeSummary, i) => ({ id: `log-${i}`, type: 'NOTE', timestamp: '2026-01-01T00:00:00Z', narrativeSummary }));
      const said = ['Only an unseen interest decide here.', 'an unseen interest RULE HERE.', 'The Officials took the hall.'];
      expect((await logOf(await shared(place, { log: lines }))).map((e) => e.narrativeSummary)).toEqual(said);
      expect(maskChronicleHiddenNames(lines, place).map((e) => e.narrativeSummary), 'the browser\'s').toEqual(said);
    }
  });

  it('a power\'s name is read as a whole name, not inside a longer word', async () => {
    const s = town('Garrison Command', 'military', [{ faction: 'Garrison Command', category: 'military', hidden: true }, { ...faith, desc: 'The garrison commander and Garrison Command drink with them; so do two garrison commanders.' }], { thesis: 'A town.' });
    const m = { ...town('Military', 'military', [{ faction: 'Military', category: 'military', hidden: true }, faith], { thesis: 'A town.' }), availableServices: { arms: [{ name: 'Smith', desc: 'Military-grade work for any purse.' }] } };
    expect(readerFaceOf(s).powerStructure.factions[1].desc).toBe('The garrison commander and the Officials drink with them; so do two garrison commanders.');
    expect(readerFaceOf(m).availableServices.arms[0].desc).toBe('Military-grade work for any purse.');
    for (const place of [s, m]) {
      const [{ j }] = await q('select public._reader_face_record($1::jsonb) as j', [JSON.stringify(place)]);
      expect([j.powerStructure.factions, j.availableServices]).toEqual(clone([readerFaceOf(place).powerStructure.factions, readerFaceOf(place).availableServices ?? null]).map((x) => x ?? undefined));
    }
  });

  it('a hide kept at the address a card is drawn by stands', async () => {
    const event = { name: 'The Grey Cloaks at the gate', description: 'HELD WORDS', type: 'political', yearsAgo: 2 };
    const s = { ...town(RED, 'merchant', [{ ...red, hidden: true }, faith, { faction: 'Grey Cloaks', hidden: true }]), history: { historicalEvents: [event], currentTensions: [] } };
    const overrides = { $veil: { v: 1, deltas: [{ address: 'field:event:event.the-an-unseen-interest-at-the-gate:description', hidden: true }] } };
    const drawn = (await page(await shared(s))).data.history.historicalEvents[0];
    expect([CARD_KINDS.event.idOf(drawn), drawn.description], 'the card as it is drawn').toEqual(['event.the-an-unseen-interest-at-the-gate', 'HELD WORDS']);
    expectAbsentWithAnchor(JSON.stringify((await page(await shared(s, { overrides }))).data), 'HELD WORDS', 'an unseen interest');
    expectAbsentWithAnchor(JSON.stringify(await link(await shared(s, { overrides, way: 'link' }))), 'HELD WORDS', 'an unseen interest');
  });

  it('in a folded place the government\'s words stand on the government alone, and it has no title, as an honest one', async () => {
    const s = clone(STORED);
    Object.assign(s.powerStructure.seat, { from: 'folded', officePart: 0.5 });
    const row = readerFaceOf(s).powerStructure.factions.find((f) => f.isGoverning);
    expect([row.faction, row.desc, readerFaceOf(s).powerStructure.seat.title]).toEqual(['Officials', '', null]);
    const closed = { $veil: { v: 1, deltas: [{ address: 'field:government:seat:description', hidden: true }] } };
    expect((await page(await shared(s))).data.powerStructure).toMatchObject({ seat: { desc: FOLK.desc, title: null } });
    expectAbsentWithAnchor(JSON.stringify((await page(await shared(s, { overrides: closed }))).data), FOLK.desc, 'Officials');
  });
});
