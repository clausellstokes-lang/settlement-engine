/**
 * tests/security/readersFace.pglite.test.js: THE READER'S FACE ON THE SERVER (migration 254), on the whole chain, as a reader reads.
 *
 * WHAT IS GUARANTEED: the server's face of a record is the browser's, word for word; every road a reader has serves it (the Gallery's
 * page, its tile, the private link, the import, a shared map); the whole share is the maker's own opening and is served as it stands;
 * and what the maker closed stays closed when the settlement's record takes its new shape.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { chainDb } from './migrationChainPglite.js';
import { hiddenHolder, hiddenHolders, pairOf } from './readersFacePair.js';
import { forged, laid, holderFor, wayAt, seatRow } from './readersFaceTowns.js';
import { closedSeat, readerFaceOf, readerFaceOverridesOf, readerSeat, seatBesideClosed } from '../../src/domain/seat/readerFace.js';
import { READER_SEAT_KEYS, toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { playersRecordAtRest } from '../../src/domain/display/playersRecordAtRest.js';
import { buildWorldExport } from '../../src/lib/worldExport.js';
import { CARD_KINDS } from '../../src/domain/display/galleryVeil.js';
import { BASE_POWER_WORDS } from '../../src/data/basePowerNames.js';
import { pluralPowerName } from '../../src/data/people/powerSentenceName.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { quarrelChoices } from '../../src/domain/townEdit/setQuarrel.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const OWNER = '00000000-0000-0000-0000-000000254001';
const READER = '00000000-0000-0000-0000-000000254002';
const clone = (v) => JSON.parse(JSON.stringify(v));
const RED = 'The Red Hand';
const FOLK = { way: 'office', box: 'folk.town.office', name: 'Town Mayor', title: 'Mayor', desc: 'The townsfolk choose a mayor.', modifier: null, modifiers: [], verdicts: { ruler: 'civic', body: false, office: null, form: {} } };
/** A town laid in the new shape. */
const TOWN = { name: 'Face Ford', tier: 'town', pressureSentence: "The Red Hand's hold is weak.", population: 1200,
  powerStructure: { governingName: RED, government: 'HOLDER GOVERNMENT', stability: 'Stable',
    seat: { v: 1, from: 'born', kind: 'criminal', sex: 'male', way: 'office', box: 'crime.town.office', name: 'HOLDER GOVERNMENT', title: 'HOLDER TITLE', desc: 'HOLDER WORDS', modifier: 'HOLDER MODIFIER', modifiers: [],
      verdicts: null, officePart: 0, crisis: null, standing: null, folk: FOLK, why: { seat: 'bad_name', way: [{ key: 'walls' }] }, vacant: false, captureState: 'HOLDER STATE' },
    factions: [{ faction: 'Merchants', power: 45, category: 'economy', desc: 'Merchant words' }, { faction: RED, power: 30, category: 'criminal', isGoverning: true, desc: 'HOLDER ROW', formerNames: ['Council of Syndics'] }, { faction: 'Religion', power: 25, category: 'religious' }],
    conflicts: [{ parties: [RED, 'Merchants'], issue: 'A well', stakes: 'Water', desc: 'The Red Hand and the Merchants are in low conflict over a well. The stakes are water.' }] },
  npcs: [{ id: 'npc_den_1', name: 'Ada', role: 'HOLDER ROLE', title: 'HOLDER ROLE', category: 'criminal', institution: { kind: 'house', key: 'Den', title: 'HOLDER ROLE', veiled: true }, memberships: [{ power: RED, rank: 1, share: 1, veiled: true }] }],
  history: { currentTensions: [{ name: 'Dues', factions: [RED, 'Merchants'], description: 'Dues are owed.' }] } };

let q;
let as;
/** A settlement of the owner's, shared the way named. */
async function shared(id, data, { way = 'gallery', overrides = {}, dm = false, tags = [], importable = false, log = null } = {}) {
  await q(`insert into public.settlements(id, user_id, name, tier, data, gallery_member_overrides, gallery_share_dm, gallery_tags, gallery_importable, campaign_state)
    values ($1, $2, 'T', 'town', $3::jsonb, $4::jsonb, $5, $6, $7, $8::jsonb)`, [id, OWNER, JSON.stringify(data), JSON.stringify(overrides), dm, tags, importable, log ? JSON.stringify(log) : null]);
  const col = way === 'gallery' ? "is_public = true, public_slug = 's-' || right(id::text, 4), visibility = 'public'" : "unlisted_slug = 'u-' || right(id::text, 4), visibility = 'unlisted'";
  await q(`update public.settlements set ${col} where id = $1`, [id]);
}
const id = (n) => `00000000-0000-0000-0000-00000025${String(n).padStart(4, '0')}`;
const page = async (n) => (await as('anon', '', () => q('select * from public.get_gallery_dossier($1)', [`s-${String(n).padStart(4, '0')}`])))[0];
const link = async (n) => (await as('anon', '', () => q('select public.get_unlisted_dossier($1) as j', [`u-${String(n).padStart(4, '0')}`])))[0].j;
const namesHolder = (v) => /Red Hand|HOLDER|Council of Syndics|criminal/.test(JSON.stringify(v));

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
    await q('insert into public.profiles(id) values ($1) on conflict do nothing', [u]);
  }
  await q("update public.profiles set tier = 'premium' where id = any($1)", [[OWNER, READER]]);
}, PGLITE_BOOT_TIMEOUT_MS);

describe('254: the server\'s face is the browser\'s', () => {
  it('forged places in both shapes: the same record, the same ids, the same hides, word for word', async () => {
    const apart = [];
    for (let i = 0; i < 18; i += 1) {
      const town = forged(i);
      const holder = holderFor(town);
      const shapes = [town];
      if (holder) {
        const start = clone(town);
        if (!holder.crime) start.powerStructure.factions.find((f) => f.faction === holder.name).hidden = true;
        shapes.push(laid(start, holder.name, { way: wayAt(i), from: i % 2 ? 'born' : 'folded' }));
      }
      // and a place born under the governments' law, the holder's name in every sentence of it
      if (i < 6) {
        const pair = pairOf(`pair-${[1, 3, 4, 7, 0, 10][i]}`, ['town', 'hamlet', 'metropolis', 'town', 'village', 'metropolis'][i], { holder: 'Organized Crime', kind: 'criminal', category: 'criminal' });
        if (pair) shapes.push({ ...pair.held, thesis: "What Organized Crime wants, \u27e6entity:faction.organized_crime|Organized Crime\u27e7 takes. The gap between them and Organized Crime is narrow, and Organized Crime's rule stands." });
      }
      for (const s of shapes) {
        const want = readerFaceOf(s);
        const ps = want.powerStructure;
        const browser = clone(ps.seat ? { ...want, powerStructure: { ...ps, seat: readerSeat(ps.seat, ps.factions, ps.governingName) } } : want);
        const [{ j }] = await q('select public._reader_face_record($1::jsonb) as j', [JSON.stringify(s)]);
        try { expect(j).toEqual(browser); } catch (e) { apart.push(`${i} ${town.tier}: ${String(e.message).slice(0, 200)}`); }
        const slug = CARD_KINDS.faction.idOf(seatRow(s));
        const ov = { [s.npcs[0]?.id ?? 'x']: { revealDm: false }, $veil: { v: 1, deltas: [{ address: `card:faction:${slug}`, hidden: true }, { address: `field:faction:${slug}:description`, hidden: false }, { address: 'tab:plot_hooks', hidden: true }] } };
        const [{ o }] = await q('select public._reader_face_overrides($1::jsonb, public._reader_face($2::jsonb)) as o', [JSON.stringify(ov), JSON.stringify(s)]);
        try { expect(o).toEqual(readerFaceOverridesOf(ov, s)); } catch (e) { apart.push(`${i} hides: ${String(e.message).slice(0, 200)}`); }
      }
    }
    expect(apart).toEqual([]);
  }, 180_000);

  it('places born with another power in the seat, by every way of ruling: the same record and the same ids, word for word', async () => {
    const born = [['real-199', 'town', { priorityMilitary: 95 }], ['real-28', 'city', { priorityMagic: 95 }], ['real-28', 'city', { priorityEconomy: 95 }], ['real-170', 'village', { priorityReligion: 95 }],
      ['real-2', 'hamlet', { priorityReligion: 95 }], ['real-0', 'village', { priorityReligion: 95 }], ['real-43', 'town', { priorityMilitary: 95 }], ['real-4', 'town', { priorityMagic: 95 }]].map(([seed, size, dials]) => hiddenHolder(seed, size, dials));
    const places = [...born, ...hiddenHolders(14)];
    const ruler = (s) => s.npcs.find((c) => (c.memberships ?? []).some((m) => m.power === s.powerStructure.governingName && m.rank === 1));
    expect([...new Set(places.map((s) => s.powerStructure.seat.way))].sort()).toEqual(expect.arrayContaining(['council', 'crown', 'office', 'steward']));
    expect(born.map((s) => ruler(s).id)).toEqual(['npc_seat', 'npc_royal_seat', 'npc_royal_seat', 'npc_seat', 'npc_seat', 'npc_parish_church', 'npc_town_watch', 'npc_lord_s_appointee']); // the last is real-4 since 2026-12-25: the ruler of real-255 is of the hunter's lodge now and keeps that house on the page, as an honest place's does
    const apart = [];
    for (const [n, s] of places.entries()) {
      const want = readerFaceOf(s);
      const ps = want.powerStructure;
      if (n < born.length) expect(ruler(want), n).toMatchObject({ id: 'npc_seat', category: 'government', institution: { kind: 'power', key: ps.governingName, family: null, veiled: false } });
      const [{ j }] = await q('select public._reader_face_record($1::jsonb) as j', [JSON.stringify(s)]);
      try { expect(j).toEqual(clone({ ...want, powerStructure: { ...ps, seat: readerSeat(ps.seat, ps.factions, ps.governingName) } })); } catch (e) { apart.push(`${n} ${s.tier}: ${String(e.message).slice(0, 300)}`); }
    }
    expect(apart).toEqual([]);
  }, 120_000);

  it('an old save, whose standings are words: the row in the seat keeps its own, as every other row does, in both faces', async () => {
    const words = (s) => { const old = clone(s); old.powerStructure.factions = old.powerStructure.factions.map(({ faction, power: _power, rawPower: _raw, ...rest }, i) => ({ ...rest, name: faction, power: ['dominant', 'strong', 'minor'][i % 3], rawPower: 'strong' })); return old; };
    let read = 0;
    for (const [n, s] of [TOWN, ...Array.from({ length: 24 }, (_, i) => forged(i))].entries()) {
      const old = words(s);
      const face = readerFaceOf(old);
      const ps = face.powerStructure;
      if (face === old) continue; // a place whose seat has nothing to tell stands as it is
      read += 1;
      expect(ps.factions.map((f) => [typeof f.power, typeof f.rawPower]), n).toEqual(ps.factions.map(() => ['string', 'string']));
      expect(ps.factions.find((f) => f.isGoverning), n).toMatchObject({ power: old.powerStructure.factions.find((f) => f.isGoverning).power, rawPower: 'strong' });
      const [{ j }] = await q('select public._reader_face_record($1::jsonb) as j', [JSON.stringify(old)]);
      expect(j, n).toEqual(clone(ps.seat ? { ...face, powerStructure: { ...ps, seat: readerSeat(ps.seat, ps.factions, ps.governingName) } } : face));
    }
    expect(read, 'one laid in the new shape, one nobody has opened since').toBeGreaterThan(1);
  }, 120_000);

  it('the words of the other powers\' rows, whoever stands beside the seat, in both faces', async () => {
    // each as a record made before 2026-12-24 says it, then as it is said today
    for (const NOTES of [['They are stronger than the guild, enough to keep it down but not to stamp it out.', 'They tolerate the guild\'s cut because fighting it costs more than paying it, and nobody says so aloud.'],
      ['They are stronger than the criminals, enough to keep them down but not to stamp them out.', 'They tolerate the criminals\' cut because fighting it costs more than paying it, and nobody says so aloud.']]) {
    const forgedPlace = forged(3);
    const holder = { name: 'Organized Crime', kind: 'criminal', category: 'criminal', crime: true };
    const place = (/** @type {string} */ ruler, /** @type {any} */ mark, /** @type {string | null} */ beside) => {
      const s = clone(forgedPlace);
      const rows = [{ faction: ruler, power: 40, category: 'criminal', isGoverning: true, desc: 'Their own words.', ...mark },
        { faction: 'Military', power: 30, category: 'military', desc: `Soldiers. ${NOTES[0]}` }, { faction: 'Merchants', power: 20, category: 'economy', desc: `${NOTES[1]} Traders.` },
        ...(beside ? [{ faction: beside, power: 10, category: 'criminal', desc: 'A row beside.' }] : [])];
      return { ...s, powerStructure: { ...TOWN.powerStructure, governingName: ruler, government: 'HOLDER GOVERNMENT', seat: { ...TOWN.powerStructure.seat, from: 'folded', kind: holder.kind }, factions: rows, conflicts: [], factionRelationships: [] }, conflicts: [], npcs: [], relationships: [] };
    };
    const told = async (/** @type {any} */ s) => {
      const face = readerFaceOf(s);
      const [{ j }] = await q('select public._reader_face_record($1::jsonb) as j', [JSON.stringify(s)]);
      const said = (/** @type {any} */ x) => x.powerStructure.factions.map((/** @type {any} */ f) => [f.faction, f.desc]);
      expect(said(j)).toEqual(said(clone(face)));
      return JSON.stringify(said(j));
    };
    for (const beside of [null, 'The Hidden Hand', "The Thieves' Pact"]) {
      const said = await told(place(holder.name, {}, beside));
      for (const note of NOTES) expect(said, String(beside)).not.toContain(note.slice(0, 30)); // anchored: the same telling is found to hold its other two notes on the lines below
      expect(said).toContain('Soldiers.');
      expect(said).toContain('Traders.');
    }
    for (const beside of ['Organized Crime', "Thieves' Guild"]) {
      const said = await told(place('The Red Hand', {}, beside));
      for (const note of NOTES) expect(said, beside).toContain(note);
    }
    }
  }, 60_000);

  it('a person\'s own tie is named by the person, in both faces', async () => {
    const town = clone(TOWN);
    const was = 'npc_power_red_hand';
    town.npcs[0].id = was;
    town.npcs.push({ id: 'npc_well_1', name: 'Bea', role: 'Well keeper', category: 'economy' });
    town.relationships = [{ id: `tie_${was}`, from: was, to: 'npc_well_1', type: 'friend', npc1Name: 'Ada', npc2Name: 'Bea' }, { id: 'tie_npc_well_1', from: 'npc_well_1', to: was, type: 'friend', npc1Name: 'Bea', npc2Name: 'Ada' }];
    const browser = clone(readerFaceOf(town));
    const told = browser.npcs[0].id;
    expect(told).not.toBe(was);
    expect(browser.relationships.map((t) => [t.id, t.from, t.to])).toEqual([[`tie_${told}`, told, 'npc_well_1'], ['tie_npc_well_1', 'npc_well_1', told]]);
    const [{ j }] = await q('select public._reader_face_record($1::jsonb) as j', [JSON.stringify(town)]);
    expect(j.relationships).toEqual(browser.relationships);
    for (const face of [browser, j]) expect(JSON.stringify(face)).not.toMatch(/red_hand/i); // anchored: both faces' ties are found equal above
  });

  /** A town whose seat an honest power holds, which the maker hides. @param {string} holder @param {string} kind @param {any} seat @param {any} [more] */
  const hidden = (holder, kind, seat, more = {}) => {
    const s = clone(TOWN);
    Object.assign(s.powerStructure.seat, { kind, captureState: null, crisis: null, ...seat });
    s.powerStructure.governingName = holder;
    s.powerStructure.government = seat.crisis?.government.name ?? s.powerStructure.seat.name;
    s.powerStructure.factions[1] = { faction: holder, power: 30, category: 'other', isGoverning: true, hidden: true, desc: 'HOLDER ROW' };
    s.powerStructure.conflicts = [];
    s.npcs[0].memberships[0].power = holder;
    return { ...s, history: {}, pressureSentence: 'Nobody has asked for bread.', ...more };
  };
  const facedBoth = async (/** @type {any} */ s) => {
    const f = readerFaceOf(s);
    const browser = clone({ ...f, powerStructure: { ...f.powerStructure, seat: readerSeat(f.powerStructure.seat, f.powerStructure.factions, f.powerStructure.governingName) } });
    return [(await q('select public._reader_face_record($1::jsonb) as j', [JSON.stringify(s)]))[0].j, browser];
  };

  it('a conflict between powers that its maker changed: the reader\'s face, in both faces', async () => {
    const both = async (s) => {
      const browser = clone(toPublicSafe(s));
      const [{ j }] = await q('select public._gallery_sanitize_public_json(public._reader_face_record($1::jsonb)) as j', [JSON.stringify(s)]);
      for (const at of [['conflicts'], ['powerStructure', 'conflicts']]) expect(at.reduce((v, k) => v?.[k], j), at.join('.')).toEqual(at.reduce((v, k) => v?.[k], browser));
      expect(browser.powerStructure.conflicts).toEqual(browser.conflicts);
      return browser.conflicts;
    };
    const kept = (s, name) => { const t = clone(s); t.powerStructure.factions.find((f) => f.faction === name).hidden = true; return t; };
    const met = { party: 0, seat: 0, one: 0 };
    const places = [...[1, 2, 3].map(forged), ...hiddenHolders(4)];
    for (const [n, s] of places.entries()) {
      const holder = s.powerStructure.governingName;
      for (const [at, quarrel] of s.conflicts.entries()) {
        const id = CARD_KINDS.conflict.idOf(quarrel);
        const may = quarrelChoices(s, id);
        const newcomer = may.second.find((name) => !quarrel.parties.includes(name));
        const picks = [...may.kinds.filter((k) => k.key !== may.about).filter((_, i) => i === (n + at) % 11).map((k) => ({ about: k.key, to: may.to })), ...(newcomer ? [{ about: may.about, to: newcomer }] : [])];
        for (const pick of picks) {
          const done = applyTownChange({ settlement: s }, { kind: 'set-quarrel', id, from: may.from, ...pick });
          expect(done.ok, `${n}: ${JSON.stringify(pick)}`).toBe(true);
          const after = done.town.settlement;
          const now = after.conflicts[at];
          for (const name of now.parties) {
            const told = await both(kept(after, name));
            if (name !== holder) {
              // the reader's face of the other conflicts, as beside the forged one
              const others = (await both(kept({ ...s, conflicts: s.conflicts.filter((_, i) => i !== at), powerStructure: { ...s.powerStructure, conflicts: s.powerStructure.conflicts.filter((_, i) => i !== at) } }, name)));
              expect(told, `${n}: ${now.issue}`).toEqual(others);
              met.party += 1;
            } else {
              // the reader's face of the power in the seat
              const row = told.find((c) => c.issue === now.issue);
              const folk = readerFaceOf(kept(after, name)).powerStructure.governingName;
              if (row) expect([row.parties, folk === name || !row.desc.includes(name)], `${n}: ${row.desc}`).toEqual([now.parties.map((p) => (p === name ? folk : p)), true]);
              met.seat += row ? 1 : 0;
              // the reader's face where the folk's own row stands beside it
              if (folk === name) continue;
              const beside = clone(s);
              if (!beside.powerStructure.factions.some((f) => f.faction === folk)) beside.powerStructure.factions.push({ faction: folk, category: 'government', power: 4 });
              const self = applyTownChange({ settlement: beside }, { kind: 'set-quarrel', id, from: name, to: folk, about: 'honour' });
              expect(self.ok).toBe(true);
              expect(self.town.settlement.conflicts[at].parties).toEqual([name, folk]);
              expect((await both(kept(self.town.settlement, name))).map((c) => c.issue)).not.toContain(self.town.settlement.conflicts[at].issue); // anchored: the same conflict stands in the record on the line above
              met.one += 1;
            }
          }
        }
      }
    }
    expect([met.party > 8, met.seat > 2, met.one > 2], JSON.stringify(met)).toEqual([true, true, true]);
  }, 180_000);

  it('a crisis\'s government is told as the browser tells it: where the folk\'s own could have it, and nowhere else', async () => {
    const body = { ruler: 'HOLDER', body: true, office: [], form: {} };
    const war = { kind: 'under_siege', part: 0, government: { way: 'council', box: null, name: 'War Council', title: null, desc: 'WAR WORDS', modifier: null, modifiers: [], verdicts: body } };
    const regency = { kind: 'succession_void', part: 0, government: { way: 'crown', box: null, name: 'Regency', title: 'Regent', desc: 'A regent governs.', modifier: null, modifiers: [], verdicts: body } };
    const chieftain = { ...FOLK, way: 'crown', box: 'folk.small.crown', name: 'Chieftain', title: 'Chieftain' };
    const besieged = hidden('Military', 'military', { way: 'council', title: null, crisis: war }, { pressureSentence: 'Nobody has asked the War Council for bread.' });
    const places = [besieged, hidden('Nobility', 'noble', { way: 'crown', crisis: regency, vacant: true, folk: chieftain }), hidden('Nobility', 'noble', { way: 'crown', crisis: regency, vacant: true })];
    for (const s of places) { const [server, browser] = await facedBoth(s); expect(server).toEqual(browser); }
    await shared(id(11), besieged);
    const { data } = await page(11);
    expect([data.powerStructure.government, data.powerStructure.seat.crisis, data.pressureSentence]).toEqual(['Town Mayor', null, 'Nobody has asked the Town Mayor for bread.']);
    expect(data).toEqual(clone(toPublicSafe(besieged)));
  });

  it('the title of a council\'s first is the folk\'s own, or absent, as the browser\'s is', async () => {
    const council = { ...FOLK, way: 'council', box: 'folk.town.council', name: 'Town Council', title: null };
    const firsts = [];
    for (const folk of [{ ...council, first: 'First Councillor' }, council]) {
      const [server, browser] = await facedBoth(hidden('Religion of the Well', 'religious', { way: 'council', title: null, first: 'HOLDER FIRST', folk }));
      expect(server).toEqual(browser);
      firsts.push(server.powerStructure.seat.first);
    }
    expect(firsts).toEqual(['First Councillor', undefined]);
  });

  it('the ruler\'s title in a sentence is the folk\'s, as the browser tells it and as a reader reads it', async () => {
    const said = {
      relationships: [{ id: 't1', from: 'npc_den_1', to: 'npc_well_1', type: 'rivals', description: 'Ada and Bea have fallen out, and the holder title lies awake over it.', tension: "The holder title knows what Ada owes, and the HOLDER TITLE's word stands." }],
      prominentRelationship: { npc1: 'Ada', npc2: 'Bea', phrasing: 'Ada wants more. The HOLDER TITLE says so.', full: 'Ada, the HOLDER TITLE, waits.', tension: 'The acting holder title is Ada.' },
      pressureSentence: "Face Ford's HOLDER TITLE says nothing, and the HOLDER TITLE who first saw it has gone quiet." };
    const s = hidden('Nobility', 'noble', { way: 'crown' }, said);
    s.npcs[0].goal = { short: 'See the holder title of the next town.', long: 'Let Ada be the HOLDER TITLE and no more.' };
    s.npcs.push({ id: 'npc_well_1', name: 'Bea', role: 'Well keeper', category: 'economy', goal: { short: "Get the holder title's seal from Ada, the Regent.", long: 'Drink with Ada at the Regent Arms.' } });
    // a council's first of the holder's, a title with signs of its own, and a small place whose folk's government gives no title
    const signs = hidden('Nobility', 'noble', { way: 'council', title: null, first: "Ra'is (of $1 & more)", folk: { ...FOLK, way: 'council', name: 'Town Council', title: null } }, { pressureSentence: "Ada, the Ra'is (of $1 & more), waits for the ra'is (of $1 & more)'s word." });
    const named = [['Wizard Queen', 'Queen'], ['Archmage', 'Archmage']].map(([name, title]) => hidden('Mages', 'arcane', { name, title }, { pressureSentence: `Ada, the ${title}, waits, and nobody has asked the ${name} for bread.` }));
    for (const each of [s, signs, { ...signs, tier: 'village' }, ...named]) { const [server, browser] = await facedBoth(each); expect(server).toEqual(browser); }
    expect((await facedBoth(signs))[0].pressureSentence).toBe("Ada, the First Councillor, waits for the first councillor's word.");
    const [face] = await facedBoth(s);
    expect([face.relationships[0].tension, face.prominentRelationship.full, face.prominentRelationship.tension]).toEqual(["The mayor knows what Ada owes, and the Mayor's word stands.", 'Ada, the Mayor, waits.', 'The acting mayor is Ada.']);
    expect(face.npcs.map((c) => c.goal)).toEqual([{ short: 'See the holder title of the next town.', long: 'Let Ada be the Mayor and no more.' }, { short: "Get the mayor's seal from Ada, the Acting Mayor.", long: 'Drink with Ada at the Regent Arms.' }]);
    await shared(id(12), s);
    const { data } = await page(12);
    expect(JSON.stringify(data)).not.toMatch(/holder|regent/i); // anchored: the same sentences are read on the next line
    expect([data.pressureSentence, data.relationships[0].description, data.prominentRelationship.phrasing]).toEqual(["Face Ford's Mayor says nothing, and the Mayor who first saw it has gone quiet.", 'Ada and Bea have fallen out, and the mayor lies awake over it.', 'Ada wants more. The Mayor says so.']);
  });

  it('the ruler\'s ties that speak of the trade leave, with the tie the page leads with, as the browser has it; a name is no word of the trade', async () => {
    const tie = (more) => ({ id: 't1', from: 'npc_den_1', to: 'npc_well_1', type: 'debtor_creditor', typeName: 'Money on Account', archetypeKey: 'money_on_account', npc1Name: 'Ada', npc2Name: 'Zang Gang', ...more });
    const debt = tie({ description: 'Ada pays Zang Gang a little every month.', tension: 'Zang Gang has said nothing.' });
    const bribe = tie({ typeName: 'Corrupt Arrangement', description: 'Ada takes a bribe from Zang Gang.', tension: 'Zang Gang wants more for it.' });
    const led = (t) => ({ npc1: t.npc1Name, npc2: t.npc2Name, type: t.typeName, phrasing: t.tension, full: t.description, tension: t.tension });
    const told = [];
    for (const [ties, lead] of [[[debt], debt], [[bribe], bribe], [[bribe, debt], debt], [[debt, bribe], bribe], [[{ ...bribe, from: 'npc_well_1', to: 'npc_mill_1' }], bribe]]) {
      const [server, browser] = await facedBoth(hidden('Nobility', 'noble', { way: 'crown' }, { relationships: ties, prominentRelationship: led(lead) }));
      expect(server).toEqual(browser);
      told.push([server.relationships.map((t) => t.typeName), 'prominentRelationship' in server]);
    }
    expect(told).toEqual([[['Money on Account'], true], [[], false], [['Money on Account'], true], [['Money on Account'], false], [['Corrupt Arrangement'], true]]);
  });

  it('the words, the lists of keys and the closed seats are the browser\'s', async () => {
    const names = [...Object.keys(BASE_POWER_WORDS), 'Council of Notables', 'Council of Syndics', 'Senate', "Thieves' Guild", 'Merchant Guilds', 'Religious Authorities', 'Military/Guard', 'Third Bloc (Neutrals)', 'Noble Claimant (Senior Line)', 'The Peerage', 'Town Council', 'Monster Hunters / Adventurers'];
    for (const n of names) expect((await q('select public._reader_face_many($1) as m', [n]))[0].m, n).toBe(pluralPowerName(n));
    for (const [n, w] of Object.entries(BASE_POWER_WORDS)) expect((await q('select public._reader_face_word($1) as w', [n]))[0].w, n).toBe(w.article ? 'articled' : 'bare');
    // the power of the mages by either of its names
    expect(await q("select n, public._reader_face_word(n) as w, public._reader_face_many(n) as m from unnest(array['Mages', 'Arcane']) as n")).toEqual([{ n: 'Mages', w: 'articled', m: true }, { n: 'Arcane', w: 'articled', m: false }]);
    const { seat } = TOWN.powerStructure;
    const [{ a, b }] = await q("select public._reader_seat($1::jsonb, '[]'::jsonb, null) as a, public._reader_seat_closed($1::jsonb) as b", [JSON.stringify(seat)]);
    expect(Object.keys(a).sort()).toEqual(READER_SEAT_KEYS.filter((k) => k in seat).sort());
    expect(b).toEqual(clone(closedSeat(seat)));
    const [{ k }] = await q('select public._gallery_veil_kinds() as k');
    expect(k.government).toEqual({ floor: CARD_KINDS.government.floor, fields: CARD_KINDS.government.fields });
  });

  it('the reasons are the browser\'s for every key and every standing of the rows', async () => {
    const list = (mine, others) => [{ faction: 'Religion', power: mine, category: 'religious', isGoverning: true }, ...others.map(([faction, power, more]) => ({ faction, power, category: 'economy', ...more }))];
    const standings = [list(100, []), list(60, [['Merchants', 40]]), list(40, [['Merchants', 40], ['Mages', 20]]), list(30, [['Merchants', 50], ['Artisans', 20]]), list(30, [['Mages', 50, { hidden: true }], ['Artisans', 20]]),
      list(30, [["Thieves' Guild", 50, { category: 'criminal' }], ['Artisans', 20]]), list(60, [['A movement', 70, { of: 'Merchants' }], ['Merchants', 20]]), list(22, [['Merchants', 21], ['Mages', 20], ['Artisans', 19], ['Military', 18]])];
    const way = ['far_ahead', 'many_small', 'near_equal', 'academy', 'lone_tower', 'magic_disaster', 'walls'].map((key) => ({ key }));
    const apart = [];
    for (const [n, rows] of standings.entries()) {
      for (const key of ['alone', 'strongest', 'none_stronger', 'old_order', 'good_name', 'old_order_over', 'bad_name', 'occupied', null]) {
        const seat = { ...TOWN.powerStructure.seat, kind: 'religious', why: { seat: key, way } };
        const shown = { ...TOWN.powerStructure, governingName: 'Religion', factions: rows, seat };
        const veiled = { ...shown, factions: rows.map((f) => (f.isGoverning ? { ...f, hidden: true } : f)) };
        const [{ a, b }] = await q("select public._reader_seat_why($1::jsonb, $2::jsonb, 'Religion', false) as a, public._reader_face_record($3::jsonb) #> '{powerStructure,seat,why}' as b",
          [JSON.stringify(seat.why), JSON.stringify(rows), JSON.stringify({ tier: 'town', powerStructure: veiled })]);
        try { expect(a).toEqual(readerSeat(seat, rows, 'Religion').why); } catch { apart.push(`${n} ${key} open: ${JSON.stringify(a)}`); }
        try { expect(b).toEqual(readerFaceOf({ tier: 'town', powerStructure: veiled }).powerStructure.seat.why); } catch { apart.push(`${n} ${key} faced: ${JSON.stringify(b)}`); }
      }
    }
    expect(apart).toEqual([]);
  }, 60_000);
});

describe('254: every road a reader has', () => {
  it('the Gallery\'s page and its tile, the tags among them', async () => {
    await shared(id(1), TOWN, { tags: ['town', 'Council of Syndics'], log: { phase: 'canon', eventLog: [{ id: 'e1', narrativeSummary: 'The Red Hand took the seat.' }] } });
    const row = await page(1);
    expect(namesHolder(row), JSON.stringify(row).match(/.{60}(?:Red Hand|HOLDER|Council of Syndics|criminal).{60}/)?.[0]).toBe(false);
    expect(row.data.powerStructure.factions.map((f) => [f.faction, f.power, f.category])).toEqual([['Merchants', 45, 'economy'], ['Officials', 30, 'government'], ['Religion', 25, 'religious']]);
    expect(row.data.powerStructure.seat).toMatchObject({ kind: 'government', name: 'Town Mayor', title: 'Mayor', officePart: 0, why: { seat: 'old_order_over', way: [{ key: 'walls' }] } });
    expect(row.data.powerStructure.conflicts[0].desc).toBe('The Officials and the Merchants are in low conflict over a well. The stakes are water.');
    expect(row.data.npcs[0]).toMatchObject({ id: 'npc_power_officials', role: 'Mayor', memberships: [{ power: 'Officials', rank: 1 }] });
    expect(row.data).toEqual(clone(toPublicSafe(TOWN)));
    const [tile] = await q('select gallery_tile as t from public.settlements where id = $1', [id(1)]);
    expect(tile.t).toMatchObject({ government_type: 'Town Mayor', tags: ['town', 'Town Mayor'] });
  });

  it('a read of a page tells the face once, however many columns the row has', async () => {
    await q('select pg_stat_reset()');
    await q("set track_functions = 'all'");
    try { await page(1); } finally { await q("set track_functions = 'none'"); }
    await q('select pg_stat_force_next_flush()');
    const calls = await q("select calls::int as n from pg_stat_user_functions where funcname in ('_reader_faced_row', '_shared_row_as_laid')");
    expect(calls.map((c) => c.n)).toEqual([1, 1]);
  });

  it('the private link, whatever the switch of the whole share says; the whole share is the maker\'s own opening', async () => {
    await shared(id(2), TOWN, { way: 'link', dm: true });
    const read = await link(2);
    expect(namesHolder(read.dossier)).toBe(false);
    expect(read.dossier.powerStructure.governingName).toBe('Officials');
    await shared(id(3), TOWN, { dm: true });
    expect((await page(3)).data.powerStructure.governingName, 'the whole share').toBe(RED);
  });

  it('the import, and a shared map\'s member', async () => {
    await shared(id(4), TOWN, { importable: true });
    const [got] = await as('authenticated', READER, () => q('select * from public.import_gallery_dossier($1)', ['s-0004']));
    expect(got.data.powerStructure.governingName).toBe('Officials');
    expect(namesHolder(got)).toBe(false);
    await q(`insert into public.saved_maps(user_id, name, map_data, is_public, public_slug, share_kind, gallery_share_campaign)
      values ($1, 'M', $2::jsonb, true, 'm-1', 'map_with_campaign', true)`, [OWNER, JSON.stringify({ campaign: { settlementIds: [id(3), id(4)] } })]);
    const [{ m }] = await as('anon', '', () => q("select public.get_gallery_map('m-1') as m"));
    expect(m.members.map((x) => x.settlement.powerStructure.governingName)).toEqual(['Officials', 'Officials']);
    expect(namesHolder(m.members)).toBe(false);
  });

  it('a shared map asks for the faces of its own members alone', async () => {
    for (let n = 40; n < 80; n += 1) await q("insert into public.settlements(id, user_id, name, tier, data) values ($1, $2, $3, 'town', $4::jsonb)", [id(n), OWNER, n < 42 ? 'Member' : 'Another', JSON.stringify(TOWN)]);
    await q('analyze public.settlements');
    await q(`insert into public.saved_maps(user_id, name, map_data, is_public, public_slug, share_kind, gallery_share_campaign) values ($1, 'M', $2::jsonb, true, 'm-few', 'map_with_campaign', true)`,
      [OWNER, JSON.stringify({ campaign: { settlementIds: [id(40), id(41)], mapState: {} } })]);
    await q('begin');
    try {
      await q('create sequence public.faces_asked');
      await q('grant all on sequence public.faces_asked to public');
      await q('alter function public._reader_faced_row(public.settlements, boolean) rename to _reader_faced_row_itself');
      await q(`create function public._reader_faced_row(s public.settlements, always boolean) returns public.settlements language plpgsql stable set search_path = public, pg_temp
        as $f$ begin perform nextval('public.faces_asked'); return public._reader_faced_row_itself(s, always); end $f$`);
      await q('set local join_collapse_limit = 1'); // whatever order the planner would choose
      const [{ m }] = await q("select public.get_gallery_map('m-few') as m");
      expect(m.members.map((x) => x.name)).toEqual(['Member', 'Member']);
      expect(Number((await q('select last_value as n from public.faces_asked'))[0].n)).toBe(2);
    } finally { await q('rollback'); }
  });

  it('a record nobody has opened since', async () => {
    const old = { name: 'Old Ford', tier: 'city', powerStructure: { governingName: 'Council of Syndics', government: 'Council of Syndics', factions: [
      { faction: 'Council of Syndics', power: 60, category: 'criminal', isGoverning: true, desc: 'HOLDER ROW' }, { faction: 'Merchants', power: 40, category: 'economy' }] } };
    await shared(id(5), old);
    const ps = (await page(5)).data.powerStructure;
    expect(ps.factions.map((f) => [f.faction, f.category])).toEqual([['City Council', 'government'], ['Merchants', 'economy']]);
    expect([ps.governingName, ps.government, 'seat' in ps]).toEqual(['City Council', 'City Council', false]);
    const [tile] = await q('select gallery_tile as t from public.settlements where id = $1', [id(5)]);
    expect(tile.t.government_type).toBe('City Council');
  });

  it('the reader\'s face in every copy made for readers, all laid together: the seat\'s kind, its box, its title and its sentence', async () => {
    const places = hiddenHolders(14);
    const kinds = new Set(places.map((s) => s.powerStructure.seat.kind));
    expect([places.length, kinds.size > 3], [...kinds].join(', ')).toEqual([14, true]);
    const found = [];
    for (const [n, s] of places.entries()) {
      const { folk, ...own } = s.powerStructure.seat;
      await shared(id(100 + n), s);
      const file = buildWorldExport({ name: 'Realm', settlements: [{ id: 's', name: s.name, settlement: s }] }, { variant: 'player' }).settlements[0];
      const copies = { 'the copy for readers': toPublicSafe(s), 'the players\' page': playersRecordAtRest(s), 'the file for players': file.dossier, 'the served row': (await page(100 + n)).data };
      const words = [own.box, own.desc, own.name !== folk.name && own.name, own.crisis && own.title].filter(Boolean);
      for (const [road, r] of Object.entries(copies)) {
        const { kind, box, title, desc } = r.powerStructure.seat;
        if (JSON.stringify([kind, box, title, desc]) !== JSON.stringify(['government', folk.box, folk.title, folk.desc])) found.push(`${n} ${road}: ${JSON.stringify([kind, box, title])}`);
        for (const w of words) if (JSON.stringify(r).includes(JSON.stringify(w).slice(1, -1))) found.push(`${n} ${road}: ${own.kind}, ${w}`);
      }
      for (const w of words) if (JSON.stringify(file.government).includes(JSON.stringify(w).slice(1, -1))) found.push(`${n} the file's head: ${w}`);
      if (file.government.how !== (s.powerStructure.seat.crisis?.government?.desc ?? folk.desc)) found.push(`${n} the file's head: ${file.government.how}`);
    }
    expect(found).toEqual([]);
  }, 120_000);

  it('the reasons rest on the rows of the reader\'s own page', async () => {
    const seat = { ...TOWN.powerStructure.seat, kind: 'religious', name: 'Temple Council', desc: 'Temple words', title: null, modifier: null, captureState: null, box: 'religion.town.council', why: { seat: 'good_name', way: [{ key: 'near_equal' }, { key: 'walls' }] } };
    const s = { name: 'Above', tier: 'town', powerStructure: { governingName: 'Religion', government: 'Temple Council', seat,
      factions: [{ faction: 'Mages', power: 50, category: 'magic', hidden: true }, { faction: 'Religion', power: 30, category: 'religious', isGoverning: true }, { faction: 'Merchants', power: 20, category: 'economy' }] } };
    await shared(id(6), s);
    const ps = (await page(6)).data.powerStructure;
    expect(ps.factions.map((f) => f.faction)).toEqual(['Religion', 'Merchants']);
    expect(ps.seat.why).toEqual({ seat: 'strongest', way: [{ key: 'walls' }] });
    expect(ps.seat).toEqual(clone(toPublicSafe(s).powerStructure.seat));
  });
});

describe('254: what the maker closed stays closed', () => {
  const eye = (n, address, closed = true) => as('authenticated', OWNER, () => q('select public.set_dossier_eye($1, $2, $3)', [id(n), address, closed]));

  it('a hide of the seat\'s card leaves the government its name and its title', async () => {
    await shared(id(7), TOWN);
    await eye(7, `card:faction:${CARD_KINDS.faction.idOf({ faction: RED })}`);
    const row = await page(7);
    const ps = row.data.powerStructure;
    expect(ps.factions.find((f) => f.faction === 'Officials')).toEqual({ faction: 'Officials' });
    expect(ps.seat).toEqual(clone(closedSeat(readerFaceOf(TOWN).powerStructure.seat)));
    expect([ps.government, ps.seat.title]).toEqual(['Town Mayor', 'Mayor']);
    expect(namesHolder(row)).toBe(false);
  });

  it('the government\'s own card and its two fields; another power\'s closed card takes the reasons that weigh the powers', async () => {
    const weighed = clone(TOWN);
    weighed.powerStructure.seat.why = { seat: 'bad_name', way: [{ key: 'near_equal' }, { key: 'walls' }] };
    weighed.powerStructure.factions[1].power = 45;
    await shared(id(8), weighed);
    await eye(8, 'field:government:seat:description');
    let { seat } = (await page(8)).data.powerStructure;
    expect(['desc', 'modifier', 'modifiers'].filter((k) => k in seat)).toEqual([]);
    expect(seat.why).toEqual({ seat: 'old_order', way: [{ key: 'near_equal' }, { key: 'walls' }] });
    await eye(8, 'card:government:seat');
    ({ seat } = (await page(8)).data.powerStructure);
    expect([seat.name, seat.title, 'desc' in seat, 'why' in seat]).toEqual(['Town Mayor', 'Mayor', false, false]);
    await eye(8, 'card:government:seat', false);
    await eye(8, 'field:government:seat:description', false);
    await eye(8, 'card:faction:faction.merchants');
    ({ seat } = (await page(8)).data.powerStructure);
    expect(seat).toEqual(clone(seatBesideClosed(toPublicSafe(weighed).powerStructure.seat)));
    expect(seat.why).toEqual({ seat: null, way: [{ key: 'walls' }] });
  });

  it('a hide on an old council\'s card follows the settlement into its new shape, and a hide on its words closes the government\'s', async () => {
    const old = { name: 'Fold Ford', tier: 'town', powerStructure: { governingName: 'Town Council', government: 'Town Council',
      factions: [{ faction: 'Town Council', power: 40, category: 'government', isGoverning: true, desc: 'COUNCIL WORDS' }, { faction: 'Military', power: 60, category: 'military', desc: 'MILITARY WORDS' }] } };
    const opened = { name: 'Fold Ford', tier: 'town', powerStructure: { governingName: 'Military', government: 'Town Council',
      seat: { ...TOWN.powerStructure.seat, from: 'folded', kind: 'military', name: 'Town Council', title: null, desc: 'COUNCIL WORDS', modifier: null, why: null, captureState: null },
      factions: [{ faction: 'Military', power: 100, category: 'military', isGoverning: true, desc: 'MILITARY WORDS', formerNames: ['Town Council'] }] } };
    const last = async (n) => Object.fromEntries((await q('select gallery_member_overrides as o from public.settlements where id = $1', [id(n)]))[0].o.$veil.deltas.map((d) => [d.address, d.hidden]));
    await shared(id(9), old);
    await eye(9, 'card:faction:faction.town_council');
    await as('authenticated', OWNER, () => q('update public.settlements set data = $2::jsonb where id = $1', [id(9), JSON.stringify(opened)]));
    expect(await last(9)).toMatchObject({ 'card:faction:faction.military': true, 'card:government:seat': true });
    await as('authenticated', OWNER, () => q('select public.update_shared_page($1)', [id(9)]));
    expect(JSON.stringify((await page(9)).data)).not.toMatch(/COUNCIL WORDS|MILITARY WORDS/); // anchored: the government's name is read on the next line
    expect((await page(9)).data.powerStructure.government).toBe('Town Council');
    await shared(id(10), old);
    await eye(10, 'field:faction:faction.town_council:description');
    await as('authenticated', OWNER, () => q('update public.settlements set data = $2::jsonb where id = $1', [id(10), JSON.stringify(opened)]));
    expect(await last(10)).toMatchObject({ 'field:government:seat:description': true });
  });

  it('no reader calls any of it by itself', async () => {
    const open = await q(`select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and (p.proname like '\\_reader\\_%' or p.proname like '%\\_as\\_laid')
        and (has_function_privilege('anon', p.oid, 'execute') or has_function_privilege('authenticated', p.oid, 'execute'))`);
    expect(open).toEqual([]);
  });
});
