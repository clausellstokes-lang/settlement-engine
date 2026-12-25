/**
 * tests/security/readersFaceHides.pglite.test.js: WHAT THE MAKER CLOSED, ON THE READER'S FACE (migration 254), on the whole chain.
 *
 * WHAT IS GUARANTEED: a hide names a card by its true address in the maker's own record, and holds on every road a reader has: each
 * card is found where the reader's face tells it, for every kind of card, its fields and the people's own entries with it; no opening
 * lifts a closing; and the browser and the server lay the maker's hides alike, word for word.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { chainDb } from './migrationChainPglite.js';
import { hiddenHolders } from './readersFacePair.js';
import { forged, laid, holderFor, wayAt } from './readersFaceTowns.js';
import { faceAddressesOf, readerFaceOf, readerFaceOverridesOf } from '../../src/domain/seat/readerFace.js';
import { openSettlement } from '../../src/domain/openSettlement.js';
import { CARD_KINDS } from '../../src/domain/display/galleryVeil.js';
import { veilCardId, veilCardsOf } from '../../src/domain/display/unseenCaptureIds.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const OWNER = '00000000-0000-0000-0000-000000254011';
const clone = (v) => JSON.parse(JSON.stringify(v));
const RED = 'The Red Hand';
const FOLK = { way: 'office', box: 'folk.town.office', name: 'Town Mayor', title: 'Mayor', desc: 'The townsfolk choose a mayor.', modifier: null, modifiers: [], verdicts: null };
const seatOf = (kind) => ({ v: 1, from: 'born', kind, sex: null, way: 'office', box: `${kind}.town.office`, name: 'Night Court', title: 'Night Judge', desc: 'Night words', modifier: null, modifiers: [],
  verdicts: null, officePart: 0, crisis: null, standing: null, folk: FOLK, why: null, vacant: false });
const person = (id, name, power, rank = 1) => ({ ...(id ? { id } : {}), name, role: 'Judge', title: 'Judge', category: 'economy', personality: 'wry', secret: { what: `${name}'s secret` },
  institution: { kind: 'power', key: power, title: 'Judge', veiled: false }, memberships: [{ power, rank, share: 1, veiled: false }] });
/** A town that holds a card of every kind with the holder's name in it. */
const TOWN = { name: 'Hide Ford', tier: 'town', population: 1200,
  powerStructure: { governingName: RED, government: 'Night Court', stability: 'Stable', seat: seatOf('criminal'),
    factions: [{ faction: 'Merchants', power: 45, category: 'economy', desc: 'Merchant words' }, { faction: RED, power: 30, category: 'criminal', isGoverning: true, desc: 'Holder words', formerNames: ['Council of Syndics'] },
      { faction: 'Friends of the Red Hand', power: 25, category: 'other', desc: 'Friendly words' }],
    conflicts: [{ parties: [RED, 'Merchants'], issue: 'A well', stakes: 'Water', desc: 'They are at odds over a well.' }] },
  conflicts: [{ parties: [RED, 'Merchants'], issue: 'A well', stakes: 'Water', desc: 'They are at odds over a well.' }, { parties: ['Merchants', 'Friends of the Red Hand'], issue: 'A mill', stakes: 'Flour', desc: 'They are at odds over a mill.' }],
  institutions: [{ name: "The Red Hand's Hall", category: 'civic', desc: 'A hall.', tags: ['civic'] }, { name: 'Market', category: 'economy', desc: 'A market.', tags: ['trade'] }],
  npcs: [person('npc_den_1', 'Ada', RED), person('npc_well_1', 'Bea', 'Merchants'), person('', 'Cal of the Red Hand', 'Friends of the Red Hand')],
  relationships: [{ from: 'npc_den_1', to: 'npc_well_1', type: 'political', npc1Name: 'Ada', npc2Name: 'Bea', tension: 'A debt.', description: 'Owed.' }],
  history: { historicalEvents: [{ name: 'The Red Hand came', description: 'They came by night.', yearsAgo: 9 }, { description: 'A flood by the Red Hand hall.', yearsAgo: 30 }],
    currentTensions: [{ name: 'The Red Hand and its dues', factions: [RED, 'Merchants'], description: 'Dues are owed.' }] } };
const KINDS = Object.keys(CARD_KINDS).filter((k) => k !== 'government');
const addressesOf = (s) => [...new Set(KINDS.flatMap((k) => veilCardsOf(s, k).map((c) => `card:${k}:${veilCardId(k, c)}`)))];
const closing = (s) => ({ $veil: { v: 1, deltas: addressesOf(s).map((address) => ({ address, hidden: true })) } });
/** The keys a closed card keeps where it is sent; a quarrel and a tie are not sent, and an event of no name keeps no word of what it was. */
const KEPT = { npc: ['name'], institution: ['id', 'name'], faction: ['id', 'faction', 'name'], event: ['id', 'name', 'title'], tension: ['id', 'name'] };
const wholeIn = (record) => KINDS.flatMap((k) => veilCardsOf(record, k).filter((c) => (k === 'event' && !c.name && !c.title ? 'description' in c : !KEPT[k] || Object.keys(c).some((x) => !KEPT[k].includes(x))))
  .map((c) => `${k}:${veilCardId(k, c)}`));

let q;
let as;
let n = 0;
/** A settlement of the owner's, shared the way named, and its number. */
async function shared(data, { way = 'gallery', overrides = {} } = {}) {
  n += 1;
  const id = `00000000-0000-0000-0000-00000026${String(n).padStart(4, '0')}`;
  await q("insert into public.settlements(id, user_id, name, tier, data, gallery_member_overrides) values ($1, $2, 'T', 'town', $3::jsonb, $4::jsonb)", [id, OWNER, JSON.stringify(data), JSON.stringify(overrides)]);
  const col = way === 'gallery' ? "is_public = true, public_slug = 'h-' || right(id::text, 4), visibility = 'public'" : "unlisted_slug = 'l-' || right(id::text, 4), visibility = 'unlisted'";
  await q(`update public.settlements set ${col} where id = $1`, [id]);
  return { id, n };
}
const slug = (k) => String(k).padStart(4, '0');
const page = async (k) => (await as('anon', '', () => q('select * from public.get_gallery_dossier($1)', [`h-${slug(k)}`])))[0];
const link = async (k) => (await as('anon', '', () => q('select public.get_unlisted_dossier($1) as j', [`l-${slug(k)}`])))[0].j;
const preview = async (id) => (await as('authenticated', OWNER, () => q("select public.preview_shared_page($1, 'gallery') as j", [id])))[0].j;
const press = (id) => as('authenticated', OWNER, () => q('select public.update_shared_page($1)', [id]));
const hidesOf = async (ov, s) => (await q('select public._reader_face_overrides($1::jsonb, public._reader_face($2::jsonb)) as o', [JSON.stringify(ov), JSON.stringify(s)]))[0].o;

beforeAll(async () => {
  const { db } = await chainDb();
  q = async (sql, args = []) => (await db.query(sql, args)).rows;
  as = async (role, uid, fn) => {
    await db.exec(`set test.uid = '${uid}'`);
    await db.exec(`set role ${role}`);
    try { return await fn(); } finally { await db.exec('reset role'); await db.exec("set test.uid = ''"); }
  };
  await q('grant select, insert, update, delete on public.settlements to anon, authenticated');
  await q('insert into auth.users(id) values ($1) on conflict do nothing', [OWNER]);
  await q("insert into public.profiles(id, tier) values ($1, 'premium') on conflict (id) do update set tier = 'premium'", [OWNER]);
}, PGLITE_BOOT_TIMEOUT_MS);

describe('254: a hide holds at the card\'s true address', () => {
  it('each kind of card, its fields and the people\'s entries go where the face tells the card, in both twins', async () => {
    const moved = faceAddressesOf(TOWN);
    expect(Object.fromEntries(moved)).toMatchObject({
      'card:npc:npc_den_1': 'card:npc:npc_power_officials', 'card:faction:faction.the_red_hand': 'card:faction:faction.officials',
      'card:faction:faction.friends_of_the_red_hand': 'card:faction:faction.friends_of_the_officials', 'card:conflict:conflict.the-red-hand-merchants-a-well': 'card:conflict:conflict.officials-merchants-a-well',
      'card:conflict:conflict.merchants-friends-of-the-red-hand-a-mill': 'card:conflict:conflict.merchants-friends-of-the-officials-a-mill',
      'card:event:event.the-red-hand-came': 'card:event:event.the-officials-came', 'card:tension:tension.the-red-hand-and-its-dues': 'card:tension:tension.the-officials-and-its-dues' });
    // every card of the face is told once, from the card it was; what does not move is not in the map
    const face = readerFaceOf(TOWN);
    const onFace = new Set(addressesOf(face));
    expect([...moved].filter(([from, to]) => from === to || !onFace.has(to) || !addressesOf(TOWN).includes(from))).toEqual([]);
    expect(addressesOf(TOWN).map((a) => moved.get(a) ?? a).sort()).toEqual([...onFace].sort());
    expect(new Set([...moved.keys()].map((a) => a.split(':')[1]))).toEqual(new Set(KINDS));
    const fields = { npc: 'secret', institution: 'description', faction: 'description', event: 'description', tension: 'description', conflict: 'stakes', relationship: 'tension' };
    const ov = { npc_den_1: { revealDm: false }, 'npc.cal_of_the_red_hand': { allowImport: false }, npc_well_1: { revealDm: false }, $veil: { v: 1, deltas: [
      { address: 'tab:plot_hooks', hidden: true }, ...addressesOf(TOWN).flatMap((a) => [{ address: a, hidden: true }, { address: `${a.replace('card:', 'field:')}:${fields[a.split(':')[1]]}`, hidden: true }]), { address: 'class:npc:secret', hidden: true }] } };
    const browser = readerFaceOverridesOf(ov, TOWN);
    expect(browser.$veil.deltas.map((d) => d.address)).toEqual(ov.$veil.deltas.map(({ address }) => {
      const card = address.replace(/^field:(.*):[^:]+$/, 'card:$1');
      return moved.has(card) ? moved.get(card).replace('card:', address.startsWith('field:') ? 'field:' : 'card:') + (address.startsWith('field:') ? address.slice(card.length + 1) : '') : address;
    }));
    expect(Object.keys(browser).sort()).toEqual(['$veil', 'npc.cal_of_the_officials', 'npc_power_officials', 'npc_well_1']);
    expect(await hidesOf(ov, TOWN)).toEqual(clone(browser));
    // where the seat may be read as it stands nothing moves, and the maker's list is handed back as it is
    const open = { ...TOWN, powerStructure: { ...TOWN.powerStructure, seat: seatOf('merchant'), governingName: 'Merchants', factions: TOWN.powerStructure.factions.map((f) => ({ ...f, isGoverning: f.faction === 'Merchants' })) } };
    expect([faceAddressesOf(open).size, readerFaceOverridesOf(ov, open) === ov]).toEqual([0, true]);
  });

  // RE-KEYED BY IDENTITY 2026-12-23 (d4c98b156a, the cultures): the same four births; the third, hidden-holder-8, is Garin-kuka now and was Ackerleiten
  // RE-KEYED BY IDENTITY 2026-12-25 (the join): the same four births; hidden-holder-8 is Gidan Giginya now and was Garin-kuka, and one more birth before them holds a hidden power, so seven are asked for and not six
  const places = { 'the towns born with a hidden power': () => [['a town of every kind', TOWN], ...hiddenHolders(7).filter((s) => ['Qadā al-Zāgh', 'Gidan Giginya', 'Krivagory', 'Gyeongwon'].includes(s.name)).map((s) => [s.name, s]),
    ...[15, 27].map((i) => [`forged ${i}`, forged(i)])], 'the towns laid with one': () => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap((i) => {
    const town = forged(i);
    const holder = holderFor(town);
    if (!holder) return [];
    if (!holder.crime) town.powerStructure.factions.find((f) => f.faction === holder.name).hidden = true;
    return [[`laid ${i}`, laid(town, holder.name, { way: wayAt(i), from: 'born' })]];
  }) };
  for (const [which, of] of Object.entries(places)) {
    it(`every card closed at its true address: no whole card on the listed read, the page's own copy and the private link (${which})`, async () => {
      const found = [];
      const towns = of();
      let told = 0;
      for (const [name, s] of towns) {
        const overrides = closing(s);
        const stand = new Set(readerFaceOverridesOf(overrides, s).$veil.deltas.map((d) => d.address));
        found.push(...addressesOf(readerFaceOf(s)).filter((a) => !stand.has(a)).map((a) => `${name}, the browser: ${a}`));
        const listed = await shared(s, { overrides });
        const linked = await shared(s, { overrides, way: 'link' });
        const row = await page(listed.n);
        const roads = { 'the listed read': row.data, 'the page\'s own copy': (await preview(listed.id)).data, 'the private link': (await link(linked.n)).dossier };
        for (const [road, record] of Object.entries(roads)) found.push(...wholeIn(record).map((c) => `${name}, ${road}: ${c}`));
        told += row.data.npcs.length;
      }
      expect(found).toEqual([]);
      expect([towns.length > 6, told > 20], 'the towns are read, and their people are told by their names').toEqual([true, true]);
    }, 170_000);
  }

  it('the seat passed on, to a hidden power or an open one: what was closed is closed, and no other person, on the copy as pressed and after the next press', async () => {
    const seat = (s, holder, kind, hidden) => ({ ...clone(s), powerStructure: { ...clone(s.powerStructure), governingName: holder, seat: seatOf(kind),
      factions: clone(s.powerStructure.factions).map((f) => ({ ...f, isGoverning: f.faction === holder, ...(f.faction === 'Merchants' ? { hidden } : {}) })) } });
    const [crime, veiled, open] = [seat(TOWN, RED, 'criminal', true), seat(TOWN, 'Merchants', 'merchant', true), seat(TOWN, 'Merchants', 'merchant', false)];
    // the two rulers are told by one id, each on the face of their own time
    expect([crime, veiled, open].map((s) => ['npc_den_1', 'npc_well_1'].filter((k) => faceAddressesOf(s).get(`card:npc:${k}`) === 'card:npc:npc_power_officials'))).toEqual([['npc_den_1'], ['npc_well_1'], []]);
    const [ada, bea] = [['npc_den_1', 'Ada'], ['npc_well_1', 'Bea']];
    for (const [before, after] of [[crime, veiled], [crime, open], [open, crime]]) {
      for (const [[shut, name], [shown, other]] of [[ada, bea], [bea, ada]]) {
        const deltas = [[`card:npc:${shut}`, true], ['card:conflict:conflict.the-red-hand-merchants-a-well', true], ['card:faction:faction.the_red_hand', true], [`field:npc:${shown}:secret`, false]].map(([address, hidden]) => ({ address, hidden }));
        const { id, n: k } = await shared(before, { overrides: { $veil: { v: 1, deltas } } });
        await press(id);
        await as('authenticated', OWNER, () => q('update public.settlements set data = $2::jsonb where id = $1', [id, JSON.stringify(after)]));
        for (const when of ['as pressed', 'pressed again']) {
          if (when === 'pressed again') await press(id);
          const { data } = await page(k);
          const at = `${name} closed, ${when}`;
          expect(data.npcs.filter((c) => Object.keys(c).length === 1), at).toEqual([{ name }]);
          expect(data.npcs.filter((c) => 'secret' in c).map((c) => c.name), at).toEqual([other]);
          expect([...data.conflicts, ...data.powerStructure.conflicts].filter((c) => c.issue === 'A well'), at).toEqual([]);
          const told = (when === 'as pressed' ? before : after) === crime ? 'Officials' : RED;
          expect(data.powerStructure.factions.filter((f) => f.faction === told), at).toEqual([{ faction: told }]);
        }
      }
    }
  }, 120_000);

  it('a copy shared before the governments: what closes the power in the seat, or the old council\'s description, closes that council\'s words at once', async () => {
    const words = /COUNCIL WORDS|COMPROMISED|CONTESTED/;
    // the folk's own council, and one another power of the list holds
    for (const [name, holder] of [['Town Council', 'Officials'], ['Merchant oligarchy', 'Merchants']]) {
      const council = { faction: name, power: 40, category: 'other', isGoverning: true, desc: 'COUNCIL WORDS', modifier: 'COMPROMISED', modifiers: ['CONTESTED'] };
      const { seat: _seat, ...ps } = clone(TOWN.powerStructure);
      const old = { ...clone(TOWN), powerStructure: { ...ps, governingName: name, government: name,
        factions: [council, { faction: 'Merchants', power: 35, category: 'economy', desc: 'Merchant words' }, { faction: 'Artisans', power: 25, category: 'craft', desc: 'Artisan words' }] } };
      const now = clone(openSettlement(old));
      expect([now.powerStructure.governingName, now.powerStructure.seat.name, now.powerStructure.seat.desc]).toEqual([holder, name, 'COUNCIL WORDS']);
      for (const way of ['gallery', 'link']) {
        const read = async (k) => (way === 'gallery' ? (await page(k)).data : (await link(k)).dossier).powerStructure;
        const at = (more) => `${name}, ${way}, ${more}`;
        // saved in the new shape since, and not pressed since: each eye that closes the government
        for (const address of [`card:faction:${veilCardId('faction', { faction: holder })}`, 'card:government:seat', 'field:government:seat:description']) {
          const { id, n: k } = await shared(old, { way });
          await as('authenticated', OWNER, () => q('update public.settlements set data = $2::jsonb where id = $1', [id, JSON.stringify(now)]));
          expect(JSON.stringify(await read(k)), at(`${address} open`)).toMatch(words);
          await as('authenticated', OWNER, () => q('select public.set_dossier_eye($1, $2, true)', [id, address]));
          const told = await read(k);
          expect([told.seat, told.factions.filter((f) => f.faction === name).length], at(`${address}: the old copy, its council by its name`)).toEqual([undefined, 1]);
          expect(JSON.stringify(told), at(`${address} closed`)).not.toMatch(words); // anchored: the same reading is found to hold its row by name on the line above
        }
        // the old council's own description, closed on a place nobody has saved since; another power's eye takes nothing of the council's
        const closed = async (address) => JSON.stringify(await read((await shared(old, { way, overrides: { $veil: { v: 1, deltas: [{ address, hidden: true }] } } })).n));
        const told = await closed(`field:faction:${veilCardId('faction', council)}:description`);
        expect(told, `${name}, ${way}: its description`).toContain(name);
        expect(told, `${name}, ${way}: its description`).not.toMatch(words); // anchored: the same reading is found to hold the council's name on the line above
        expect(await closed('card:faction:faction.artisans'), `${name}, ${way}: another power's`).toMatch(/COUNCIL WORDS/);
      }
    }
  }, 170_000);

  it('a hide on a quarrel the face does not tell stays as it is in the maker\'s list, and is not sent', async () => {
    const s = clone(TOWN);
    s.conflicts.push({ parties: [RED, 'Merchants'], issue: 'Stolen goods', stakes: 'Contraband', desc: 'They are at odds over stolen goods.' });
    const untold = 'conflict.the-red-hand-merchants-stolen-goods';
    expect([addressesOf(s).includes(`card:conflict:${untold}`), faceAddressesOf(s).has(`card:conflict:${untold}`)]).toEqual([true, false]);
    const list = { $veil: { v: 1, deltas: [{ address: `field:conflict:${untold}:stakes`, hidden: true }, { address: `field:conflict:${untold}:description`, hidden: false }] } };
    expect([readerFaceOverridesOf(list, s), await hidesOf(list, s)]).toEqual([list, list]);
    const overrides = { $veil: { v: 1, deltas: addressesOf(s).map((a) => ({ address: `${a.replace('card:', 'field:')}:description`, hidden: true })) } };
    const row = await page((await shared(s, { overrides })).n);
    const served = await link((await shared(s, { overrides, way: 'link' })).n);
    for (const [road, sent, record] of [['the listed read', row.gallery_member_overrides, row.data], ['the private link', served.gallery_member_overrides, served.dossier]]) {
      expect(sent.$veil.deltas.length, road).toBeGreaterThan(5);
      expect([JSON.stringify(sent).match(/red.hand/gi), JSON.stringify(record).match(/red.hand|stolen|\$card/gi)], road).toEqual([null, null]);
    }
  });

  it('no opening lifts a closing where two addresses become one, in both twins', async () => {
    const s = clone(TOWN);
    // an honest quarrel that stands at the very address the holder's is told at
    s.conflicts.push({ parties: ['Officials', 'Merchants'], issue: 'A well', stakes: 'Rope', desc: 'They are at odds over a rope.' });
    const [holders, honest] = ['conflict.the-red-hand-merchants-a-well', 'conflict.officials-merchants-a-well'];
    expect(faceAddressesOf(s).get(`card:conflict:${holders}`)).toBe(`card:conflict:${honest}`);
    const lists = [[[`card:conflict:${holders}`, true], [`card:conflict:${honest}`, false]], [[`card:conflict:${honest}`, true], [`card:conflict:${holders}`, false]],
      [[`field:conflict:${holders}:stakes`, true], [`card:conflict:${honest}`, false], [`field:conflict:${honest}:stakes`, false]], [[`card:conflict:${holders}`, true], [`field:conflict:${honest}:stakes`, false]],
      [['card:faction:faction.council_of_syndics', true], ['card:faction:faction.the_red_hand', false], ['field:faction:faction.the_red_hand:description', false]],
      [['field:faction:faction.council_of_syndics:description', true], ['card:faction:faction.the_red_hand', false]]];
    for (const list of lists) {
      const ov = { $veil: { v: 1, deltas: list.map(([address, hidden]) => ({ address, hidden })) } };
      const browser = readerFaceOverridesOf(ov, s);
      expect(browser.$veil.deltas.map((d) => d.hidden), JSON.stringify(list)).toEqual([true]);
      expect(await hidesOf(ov, s), JSON.stringify(list)).toEqual(clone(browser));
    }
    // the maker's own last word on one card stands, opening or closing
    for (const [words, want] of [[[true, false], [true, false]], [[false, true], [true]]]) {
      const ov = { $veil: { v: 1, deltas: words.map((hidden) => ({ address: 'card:event:event.the-red-hand-came', hidden })) } };
      const browser = readerFaceOverridesOf(ov, s);
      expect(browser.$veil.deltas).toEqual(want.map((hidden) => ({ address: 'card:event:event.the-officials-came', hidden })));
      expect(await hidesOf(ov, s)).toEqual(clone(browser));
    }
  });
});
