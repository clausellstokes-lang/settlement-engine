/**
 * tests/security/readersFaceNames.pglite.test.js: A HIDDEN POWER'S NAME THAT IS AN ORDINARY WORD, on the reader's face, in both twins
 * (domain/seat/readerFace.js and migration 254).
 *
 * WHAT IS GUARANTEED: where the maker hides the power in the seat, "the" and its name is told as the folk's in any casing, on every road
 * the record is told; the houses keep their own words, as every town's do; and the seat of a crime is told as it was.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { chainDb } from './migrationChainPglite.js';
import { forged, laid, wayAt } from './readersFaceTowns.js';
import { readerFaceOf, readerSeat } from '../../src/domain/seat/readerFace.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const clone = (v) => JSON.parse(JSON.stringify(v));
const LEVIES = 'The council has been debating market levies for three months. The merchants have stopped attending the sessions. Both sides are now acting as if the other has already lost.';
const FOLK = { way: 'office', box: 'folk.town.office', name: 'Town Mayor', title: 'Mayor', desc: 'The townsfolk choose a mayor.', modifier: null, modifiers: [], verdicts: null };
/** A town whose seat is held by the power named, which the maker hides where `hidden`; its other rows' words, its casts and its old lines as given. */
const place = (holder, kind, category, { rows = [], tie = '', cast = {}, legacy = '', stock = '', event = '', hidden = true } = {}) => ({ name: 'Word Ford', tier: 'town', population: 1200, pressureSentence: LEVIES,
  powerStructure: { governingName: holder, government: 'Holder Council', stability: 'Stable', recentConflict: LEVIES,
    seat: { v: 1, from: 'born', kind, sex: null, way: 'office', box: `${kind}.town.office`, name: 'Holder Council', title: 'Holder', desc: 'Holder words', modifier: null, modifiers: [], verdicts: null, officePart: 0, crisis: null, standing: null, folk: FOLK, why: null, vacant: false },
    factions: [{ faction: holder, power: 40, category, isGoverning: true, ...(hidden ? { hidden: true } : {}), desc: 'Holder words' }, ...rows.map((desc, i) => ({ faction: ['Artisans', 'Nobility', 'Religion'][i], power: 20, category: 'other', desc }))],
    factionRelationships: tie ? [{ pair: [holder, 'Religion'], type: 'tense', direction: 'stable', narrative: tie }] : [], conflicts: [] },
  conflicts: [], npcs: [], stress: { type: 'succession_void', cast }, institutions: [{ name: 'Warehouse', category: 'economy', desc: stock }],
  history: { historicalEvents: [{ name: 'The lean year', description: event, yearsAgo: 9 }], legacyAnnotations: legacy ? [{ annotation: legacy, eventType: 'economic' }] : [] } });
const at = (v, path) => path.split('.').reduce((x, k) => x?.[k], v);

let q;
const server = async (s) => (await q('select public._reader_face_record($1::jsonb) as j', [JSON.stringify(s)]))[0].j;
const browser = (s) => { const f = readerFaceOf(s); const ps = f.powerStructure; return clone(ps.seat ? { ...f, powerStructure: { ...ps, seat: readerSeat(ps.seat, ps.factions, ps.governingName) } } : f); };

beforeAll(async () => {
  const { db } = await chainDb();
  q = async (sql, args = []) => (await db.query(sql, args)).rows;
}, PGLITE_BOOT_TIMEOUT_MS);

describe('254: a hidden power\'s name that is an ordinary word', () => {
  it('is told as the folk\'s after its "the", in any casing; the words of a house, of a trade and of any town stand, in both twins', async () => {
    const merchants = place('Merchants', 'merchant', 'economy', {
      rows: ['The merchants consistently outvote them on pricing and labour standards, so craft masters now win what they can by adding their own conditions to each deal.',
        'The merchants are closing the gap, and the noble families are using every law and every social tie they have to slow them down.',
        "The merchants' quarter pays them, and so do the merchants-only quay and the merchants' hall; merchants come to their door, and the merchants who come stay long."],
      tie: "The Merchants and Religion want the same households' money: tithes on one side, debts and contracts on the other. Church land exemptions and the church's rules on lending are a standing grievance with the merchants.",
      cast: { roles: [{ role: 'treater', name: 'Ada', reason: "a member of the merchants' power, with the seat itself in dispute" }], stakes: [{ factionId: 'Merchants', stake: 'gains', reason: 'the merchants gain while the seat is endorsed' }] },
      legacy: 'The Debt Crisis (118 years ago) set up ways of doing things that have since changed: the merchants have mattered here ever since, and their power today was built up slowly over the years. What it left behind is still in use.',
      stock: "Storage set aside for the merchants' stock.", event: 'The merchants are getting richer and the labourers are not, and the labourers have noticed.' });
    const military = place('Military', 'military', 'military', {
      rows: ['They are roughly even with the military: the garrison can arrest their people, and the guild can make every investigation costly.',
        'They have more real pull than the military right now: officers on their payroll, and commanders who know better than to ask questions.',
        'Accused of favouritism in contract awards. Probably correct on the military decisions.'],
      cast: { roles: [{ role: 'defender', name: 'Bo', reason: 'leads the military' }], stakes: [{ factionId: 'Military', stake: 'gains', reason: 'the military gains in a vacuum of governance' }] },
      stock: 'Arms for the military and its horses.' });
    const levies = LEVIES.replace('The merchants', 'The Officials');
    const said = [
      [merchants, 'pressureSentence', levies], [merchants, 'powerStructure.recentConflict', levies],
      [merchants, 'powerStructure.factions.1.desc', 'The Officials consistently outvote them on pricing and labour standards, so craft masters now win what they can by adding their own conditions to each deal.'],
      [merchants, 'powerStructure.factions.2.desc', 'The Officials are closing the gap, and the noble families are using every law and every social tie they have to slow them down.'],
      [merchants, 'powerStructure.factions.3.desc', at(merchants, 'powerStructure.factions.3.desc')],
      [merchants, 'powerStructure.factionRelationships.0.narrative', "The Officials and Religion want the same households' money: tithes on one side, debts and contracts on the other. Church land exemptions and the church's rules on lending are a standing grievance with the Officials."],
      [merchants, 'stress.cast.roles.0.reason', "a member of the Officials' power, with the seat itself in dispute"],
      [merchants, 'stress.cast.stakes.0.reason', 'the Officials gain while the seat is endorsed'],
      [merchants, 'history.historicalEvents.0.description', 'The Officials are getting richer and the labourers are not, and the labourers have noticed.'],
      [merchants, 'history.legacyAnnotations.0.annotation', 'The Debt Crisis (118 years ago) set up ways of doing things that have since changed: the merchants lost the place they held then, and have never won it back. What it left behind is still in use.'],
      [merchants, 'institutions.0.desc', at(merchants, 'institutions.0.desc')], [military, 'institutions.0.desc', at(military, 'institutions.0.desc')], [military, 'pressureSentence', LEVIES],
      [military, 'powerStructure.factions.1.desc', 'They are roughly even with the Officials: the garrison can arrest their people, and the guild can make every investigation costly.'],
      [military, 'powerStructure.factions.2.desc', 'They have more real pull than the Officials right now: officers on their payroll, and commanders who know better than to ask questions.'],
      [military, 'powerStructure.factions.3.desc', at(military, 'powerStructure.factions.3.desc')],
      [military, 'stress.cast.roles.0.reason', 'leads the Officials'],
      [military, 'stress.cast.stakes.0.reason', 'the Officials gain in a vacuum of governance']];
    for (const [s, path, want] of said) expect(at(readerFaceOf(s), path), path).toBe(want);
    for (const s of [merchants, military]) expect(await server(s)).toEqual(browser(s));
    // where another strong power of trade stands on the page, an old event's line is the honest town's
    const beside = clone(merchants);
    Object.assign(beside.powerStructure.factions[1], { category: 'economy', powerLabel: 'Strong' });
    expect(at(readerFaceOf(beside), 'history.legacyAnnotations.0.annotation')).toBe(at(merchants, 'history.legacyAnnotations.0.annotation'));
    expect(await server(beside)).toEqual(browser(beside));
  });

  it('the power of the mages is told by either of its names, and its people stay the mages', async () => {
    const rows = ['The mages are closing the gap, and the noble families know it.', 'The arcane houses answer to them, and the arcane is dangerous in any town.', 'The Arcane Tower pays them, and so does a mage.'];
    for (const name of ['Mages', 'Arcane']) {
      const s = place(name, 'arcane', 'magic', { rows, tie: `The ${name} and Religion want the same households' money.` });
      const face = readerFaceOf(s);
      expect(face.powerStructure.factions.slice(1).map((f) => f.desc), name).toEqual([rows[0].replace('The mages', 'The Officials'), rows[1], rows[2]]);
      expect(face.powerStructure.factionRelationships[0].narrative, name).toBe("The Officials and Religion want the same households' money.");
      expect(await server(s), name).toEqual(browser(s));
    }
  });

  it('a house that bears such a power\'s name keeps its own, in the list, in a sentence and in its people\'s ids', async () => {
    const house = { id: 'h-1', name: "Mages' guild", category: 'magic', desc: "The Mages' guild teaches." };
    for (const name of ['Mages', 'Arcane']) { // one power by two names: whichever of the two the table of names holds
      const rows = ["The Mages' guild pays them, and so does the Mages' district.", 'The Mages want more.', `${name} work is dear in any town.`];
      const s = place(name, 'arcane', 'magic', { rows });
      Object.assign(s, { institutions: [house], npcs: [...(s.npcs ?? []), { id: 'npc_mages_guild', name: 'Ida', role: 'the guild archmage', category: 'magic', institution: { kind: 'house', key: "Mages' guild", title: 'the guild archmage', veiled: false } }] });
      const face = readerFaceOf(s);
      expect(face.institutions, name).toEqual([house]);
      expect(face.powerStructure.factions.slice(1).map((f) => f.desc), name).toEqual([rows[0], 'The Officials want more.', rows[2]]);
      expect([face.npcs.at(-1).id, face.npcs.at(-1).institution.key], name).toEqual(['npc_mages_guild', "Mages' guild"]);
      expect(await server(s), name).toEqual(browser(s));
    }
  });

  it('the seat of a crime, and a power nobody hides, are told as they were', async () => {
    const rows = ["The Thieves' Guild wants more. A thieves' guild is a house, and the thieves' guild has none.", 'Organized Crime waits, and organized crime is any town\'s word.', 'The merchants have mattered here.'];
    const crime = place("Thieves' Guild", 'criminal', 'criminal', { rows, hidden: false });
    const open = place('Merchants', 'merchant', 'economy', { rows, hidden: false });
    expect(readerFaceOf(crime).powerStructure.factions.slice(1).map((f) => f.desc)).toEqual(["The Officials want more. A thieves' guild is a house, and the thieves' guild has none.", rows[1], rows[2]]);
    // RE-AIMED (254, the second chair's named change of 2026-12-22): one the maker keeps back by hand is told in any casing after its "the", as every such power is (was: in its own capitals alone)
    const byHand = { ...crime, powerStructure: { ...crime.powerStructure, factions: crime.powerStructure.factions.map((f) => (f.isGoverning ? { ...f, hidden: true } : f)) } };
    expect(readerFaceOf(byHand).powerStructure.factions[1].desc, 'a crime the maker hides too').toBe("The Officials want more. A thieves' guild is a house, and the Officials have none.");
    expect(await server(byHand)).toEqual(browser(byHand));
    expect(readerFaceOf(open)).toBe(open);
    expect(await server(crime)).toEqual(browser(crime));
  });

  it('on real towns the name is told in no casing, but in the words of a house and in an old line any town may say', async () => {
    const lines = (v, path = []) => (typeof v === 'string' ? [[path, v]] : !v || typeof v !== 'object' ? [] : Object.entries(v).flatMap(([k, x]) => lines(x, [...path, k])));
    const told = [];
    const read = [];
    for (const [i, name] of [[3, 'Merchants'], [4, 'Merchants'], [9, 'Merchants'], [57, 'Merchants'], [3, 'Military'], [9, 'Military'], [22, 'Mages'], [5, 'Mages']]) {
      const town = forged(i);
      const row = town.powerStructure.factions.find((f) => f.faction === name && !f.isGoverning);
      if (!row) continue;
      row.hidden = true;
      const s = laid(town, name, { way: wayAt(i), from: 'born' });
      const names = new RegExp(`\\bthe ${name}\\b(?!-|['\u2019]s? (?:guild|district|quarter|hall)\\b| (?:who|command|commanders?|decisions?)\\b)`, 'i');
      const at = lines(readerFaceOf(s)).filter(([path, t]) => names.test(t) && !path.includes('institutions') && !path.includes('legacyAnnotations'));
      told.push(...at.map(([path, t]) => `${i} ${name} ${path.join('.')}: ${t.slice(0, 120)}`));
      if (lines(s).some(([, t]) => names.test(t))) read.push(name);
      expect(await server(s), `${i} ${name}`).toEqual(browser(s));
    }
    expect(told).toEqual([]);
    expect([read.length > 4, new Set(read).size > 1], 'the towns do say the names').toEqual([true, true]);
  }, 120_000);
});
