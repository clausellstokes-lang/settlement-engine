/**
 * tests/security/hiddenPowerAnyCase.pglite.test.js — A HIDDEN POWER'S NAME, IN ANY LETTER CASE, ON THE SERVED ROAD
 * (SERVER-VEIL, units 2 and 4; migration 217).
 *
 * The guarantees:
 *   (unit 2) no string of the served record or of the served chronicle names a hidden power in any letter case, and the
 *     server's pass and the client's twin apply one rule (`publicSafe.js :: CASE_FOLD`, `foldCase`, `maskText`; 217 ::
 *     `_gallery_fold_case`, `_gallery_mask_text`);
 *   (unit 4) a hidden power's name is a row's `faction`, else its `name` (a save of the old roster shape), on the record
 *     and in the log alike (`publicSafe.js :: hiddenPowerNamesOf`, `maskChronicleHiddenNames`; 217 ::
 *     `_gallery_hidden_power_names`, `_gallery_public_chronicle_json`);
 *   (unit 4, SERVER-VEIL 2: the chair's ruling (b)) a power's name is read by ONE rule on both sides, the estate's one
 *     reader's (`factionRefs.js :: factionDisplayNameOf`; 217 :: `_gallery_power_name`): `faction` trimmed by JavaScript's
 *     trim, else `name` trimmed; a finite number as its text; an empty answer masks nothing. Pinned by execution: every
 *     character of the Basic Multilingual Plane at either end of a name, the empty and blank `faction` beside a `name`,
 *     and every form JSON.stringify writes for a finite number of size 1e-6 up to (not including) 1e21 on a sample.
 * Pinned here on the WHOLE chain (216, the base, beside the head), as anon, through the roads a players' page reads
 * (`servedRecordPglite.js`): the gallery dossier and a shared map's member; the fold table equal on both sides over the
 * Basic Multilingual Plane; the text mask equal on both sides over a case set; a town with nothing hidden byte-equal to
 * 216 on every road; the owner's "Reveal DM" share served as before.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { readdirSync } from 'node:fs';
import { chainDb, MIGRATIONS_DIR } from './migrationChainPglite.js';
import { servedRoads, atRestOfRoad } from './servedRecordPglite.js';
import { CASE_FOLD, foldCase, maskText, hiddenPowerNamesOf, maskChronicleHiddenNames, toPublicSafe, HIDDEN_POWER_MASK } from '../../src/domain/display/publicSafe.js';
import { factionDisplayNameOf } from '../../src/domain/factionRefs.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget — never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const MASK = HIDDEN_POWER_MASK;
const files = readdirSync(MIGRATIONS_DIR).filter((f) => /^\d+.*\.sql$/.test(f)).sort();
const NOW = '2026-12-01T10:00:00.000Z';
/** Any letter case, by the fold the guarantee names (the scan's own reading, not the twin's code). */
const anyCase = (text, name) => text.toLowerCase().includes(name.toLowerCase());
function stringsOf(v, out = []) {
  if (typeof v === 'string') out.push(v);
  else if (Array.isArray(v)) for (const x of v) stringsOf(x, out);
  else if (v && typeof v === 'object') for (const x of Object.values(v)) stringsOf(x, out);
  return out;
}
const line = (id, text, extra = {}) => ({ id, appliedAt: NOW, narrativeSummary: text, cause: text, event: { id, type: 'ADD_NPC', cause: text }, ...extra });

/** A town hiding "The Quiet Hand", its record and its log naming it in other letter cases. */
const QUIET = () => ({
  name: 'Quayside', tier: 'town',
  powerStructure: { factions: [
    { faction: 'Town Council', category: 'civic', power: 60, isGoverning: true, desc: 'The council fears THE QUIET HAND and the quiet hand alike.' },
    { faction: 'The Quiet Hand', category: 'other', power: 40, hidden: true, desc: 'Its presence is not known.' },
  ] },
  history: { historicalEvents: [{ type: 'political', name: 'A Quiet Bargain', description: 'The toll-keeper took coin from tHE qUIET hAND.', yearsAgo: 2, severity: 'minor' }] },
});
const QUIET_LOG = [line('q1', 'the quiet hand lost standing.'), line('q2', 'The Harbour mill was damaged.')];
/** The old roster shape: rows keyed `name`, their standing a word. */
const OLD = () => ({
  name: 'Oldford', tier: 'village',
  powerStructure: { factions: [
    { name: 'Village Elders', power: 'strong', isGoverning: true, desc: 'The elders watch the Ashen Circle.' },
    { name: 'Ashen Circle', power: 'weak', hidden: true, desc: 'Its presence is not known.' },
    { name: 'Mill Guild', power: 'moderate', desc: 'The guild grinds the grain.' },
  ] },
});
const OLD_LOG = [line('o1', 'The Ashen Circle met at night.'), line('o2', 'The Mill Guild met at noon.'),
  { id: 'o3', appliedAt: NOW, narrativeSummary: 'Mill Guild recovered.', event: { id: 'o3', type: 'RESTORE_FACTION', targetId: 'Mill Guild' } }];
/** A hidden power whose stored name is padded (a no-break space before it, a space after): its bare name is what is masked. */
const PADDED = () => ({
  name: 'Padwick', tier: 'town',
  powerStructure: { factions: [
    { faction: 'Town Council', category: 'civic', power: 70, isGoverning: true, desc: 'Black Hand agents sit in the council.' },
    { faction: '\u00a0Black Hand ', category: 'criminal', power: 30, hidden: true, desc: 'Its presence is not known.' },
  ] },
  history: { historicalEvents: [{ type: 'political', name: 'Black Hand\'s bargain', description: 'BLACK HAND coin.', yearsAgo: 1, severity: 'minor' }] },
});
const PADDED_LOG = [line('d1', 'Black Hand\'s men were seen.')];
/** A hidden power whose `faction` is empty beside a `name` (and one whose `faction` is blank): the `name` is what is masked. */
const EMPTY = () => ({
  name: 'Emptyvale', tier: 'village',
  powerStructure: { factions: [
    { faction: 'Village Elders', category: 'civic', power: 60, isGoverning: true, desc: 'The elders fear the Ashen Circle and the Grey Lantern.' },
    { faction: '', name: 'Ashen Circle', category: 'other', power: 25, hidden: true, desc: 'Its presence is not known.' },
    { faction: ' \t', name: 'Grey Lantern', category: 'other', power: 15, hidden: true, desc: 'Its presence is not known.' },
    { faction: 'Grey Lantern ', category: 'other', power: 5, desc: 'A row not stamped hidden, under a hidden power\'s name.' },
    { faction: '', name: 'Mill Guild', category: 'economic', power: 10, desc: 'A shown power of the old shape.' },
  ] },
});
const EMPTY_LOG = [line('m1', 'Ashen Circle and grey lantern met.'),
  { id: 'm2', appliedAt: NOW, narrativeSummary: 'Mill Guild recovered.', event: { id: 'm2', type: 'RESTORE_FACTION', targetId: 'Mill Guild' } }];
/** A hidden power whose stored name is a number: its text is what is masked. */
const NUMBERED = () => ({
  name: 'Numberby', tier: 'village',
  powerStructure: { factions: [
    { faction: 'Village Elders', power: 80, isGoverning: true, desc: 'The elders owe 1234.5 crowns.' },
    { faction: 1234.5, power: 20, hidden: true },
  ] },
});
/** Nothing hidden. */
const PLAIN = () => ({ name: 'Plainby', tier: 'town', powerStructure: { factions: [{ faction: 'Town Council', power: 70, isGoverning: true, desc: 'The QUIET HAND is a tavern song.' }, { faction: 'Mill Guild', power: 30 }] } });

describe('217 on the whole chain, as anon, beside 216', () => {
  let base;
  let head;
  beforeAll(async () => { base = await servedRoads((await chainDb({ through: 216 })).db); }, PGLITE_BOOT_TIMEOUT_MS);
  beforeAll(async () => { head = await servedRoads((await chainDb()).db); }, PGLITE_BOOT_TIMEOUT_MS);

  it('the head has a 217', () => {
    expect(files.find((f) => f.startsWith('217_'))).toBeTruthy();
  });

  it('THE FOLD: the server\'s table is the client\'s, letter for letter, over the Basic Multilingual Plane', async () => {
    expect(CASE_FOLD.upper.length, 'anchored: the table holds the Latin, Greek and Cyrillic capitals').toBeGreaterThan(250);
    const plane = Array.from({ length: 0xd800 - 0x20 }, (_, i) => String.fromCodePoint(0x20 + i)).join('');
    const sql = (await head.q('select public._gallery_fold_case($1) as f', [plane]))[0].f;
    expect(sql === foldCase(plane), 'the fold of every character U+0020..U+D7FF').toBe(true);
    expect(foldCase('ÆØÅ ĆIRKEL ΣΟΦΙΑ МОСТ'), 'anchored: the table folds beyond ASCII').toBe('æøå ćirkel σοφια мост');
  });

  it('THE TEXT MASK: the server\'s and the client\'s apply one rule, on a case set', async () => {
    const CASES = [
      ['The QUIET hand met the Quiet Hand; quiet handle.', ['The Quiet Hand', 'Quiet Hand']],
      ['Bloc and the INDEPENDENT BLOC met.', ['Bloc', 'The Independent Bloc']],
      ['Ørsted ØRSTED øRSTED', ['Ørsted']],
      ['100% _WOLVES_ \\ A.B*C(D) rode', ['100% _Wolves_ \\ a.b*c(d)']],
      ['Twin and TWIN and twin', ['Twin', 'twin', 'TWIN']],
      ['an unseen interest, INTEREST', ['Interest']],
      ['nothing here', []],
      ['', ['Shade']],
      ['ﬁre and FIRE', ['fire']],
      ['ΣΟΦΙΑ σοφια', ['Σοφια']],
    ];
    for (const [text, names] of CASES) {
      const sql = (await head.q('select public._gallery_mask_text($1, $2::text[]) as m', [text, names]))[0].m;
      expect(sql, JSON.stringify([text, names])).toBe(maskText(text, names));
    }
    expect(maskText('The QUIET hand met the Quiet Hand; quiet handle.', ['The Quiet Hand', 'Quiet Hand']), 'anchored: the mask is case-blind')
      .toBe(`${MASK} met ${MASK}; ${MASK}le.`);
  });

  it('UNIT 2: the served record and the served chronicle name the hidden power in no letter case (216 served it)', async () => {
    const [was, now] = [await base.roads(QUIET(), QUIET_LOG), await head.roads(QUIET(), QUIET_LOG)];
    const found = (served) => stringsOf([served.gallery.data, served.gallery.chronicle, served.member.settlement, served.member.chronicle]).filter((t) => anyCase(t, 'The Quiet Hand'));
    expect(found(was).length, 'anchored: 216 served the other-case forms').toBeGreaterThanOrEqual(4);
    expect(found(now)).toEqual([]);
    const page = atRestOfRoad('gallery', now.gallery);
    expect(stringsOf(page).filter((t) => anyCase(t, 'The Quiet Hand')), 'the page cut from it').toEqual([]);
    expect(page.chronicle.map((e) => e.narrativeSummary)).toEqual([`${MASK} lost standing.`, 'The Harbour mill was damaged.']);
  });

  it('UNIT 4: an old save\'s hidden power (keyed `name`) is masked in the record and the log; a shown power\'s line stays', async () => {
    const [was, now] = [await base.roads(OLD(), OLD_LOG), await head.roads(OLD(), OLD_LOG)];
    const found = (served) => stringsOf([served.gallery.data, served.gallery.chronicle, served.member.settlement, served.member.chronicle]).filter((t) => anyCase(t, 'Ashen Circle'));
    expect(found(was).length, 'anchored: 216 served the old shape\'s hidden name').toBeGreaterThan(0);
    expect(found(now)).toEqual([]);
    expect(now.gallery.chronicle.map((e) => e.narrativeSummary)).toEqual([`The ${MASK} met at night.`, 'The Mill Guild met at noon.', 'Mill Guild recovered.']);
    expect(now.gallery.data.powerStructure.factions.map((f) => f.name), 'the hidden row leaves; the shown rows stay').toEqual(['Village Elders', 'Mill Guild']);
  });

  it('the client twin: the record the client projects equals the server\'s, and the log it masks equals the server\'s', async () => {
    for (const [town, log] of [[QUIET(), QUIET_LOG], [OLD(), OLD_LOG], [PLAIN(), []]]) {
      const served = await head.roads(town, log);
      expect(JSON.parse(JSON.stringify(toPublicSafe(town))), town.name).toEqual(served.gallery.data);
      const pick = (e) => JSON.parse(JSON.stringify({ id: e.id, appliedAt: e.appliedAt, narrativeSummary: e.narrativeSummary, cause: e.cause, event: e.event && { id: e.event.id, type: e.event.type, cause: e.event.cause } }));
      expect(maskChronicleHiddenNames(log.map(pick), town, log), town.name).toEqual(served.gallery.chronicle.map(pick));
    }
    expect(hiddenPowerNamesOf(OLD()), 'anchored: the old shape\'s hidden name is read').toEqual(['Ashen Circle']);
  });

  it('a town with nothing hidden is byte-equal to 216 on every road; the owner\'s "Reveal DM" share is served as before', async () => {
    const [was, now] = [await base.roads(PLAIN(), [line('p1', 'The QUIET HAND is sung.')]), await head.roads(PLAIN(), [line('p1', 'The QUIET HAND is sung.')])];
    const untimed = ({ published_at: _p, updated_at: _u, author_name: _n, id: _i, public_slug: _s, ...rest }) => rest;
    expect(JSON.stringify(untimed(now.gallery))).toBe(JSON.stringify(untimed(was.gallery)));
    expect(JSON.stringify({ ...now.member, old_id: 0, public_slug: 0 })).toBe(JSON.stringify({ ...was.member, old_id: 0, public_slug: 0 }));
    expect(JSON.stringify(now.link.dossier)).toBe(JSON.stringify(was.link.dossier));
    for (const w of [base, head]) await w.q("update public.settlements set gallery_share_dm = true where name = 'Quayside'");
    const reveal = async (w) => {
      const [{ slug }] = await w.q("select public_slug as slug from public.settlements where name = 'Quayside' order by public_slug limit 1");
      return untimed((await w.anon(async () => w.q('select * from public.get_gallery_dossier($1)', [slug])))[0]);
    };
    const [r0, r1] = [await reveal(base), await reveal(head)];
    expect(JSON.stringify(r1.data), 'anchored: the revealed record names the power').toContain('The Quiet Hand');
    expect(JSON.stringify(r1)).toBe(JSON.stringify(r0));
  });

  it('UNIT 4 (the one reader): a padded hidden name and an empty or blank `faction` beside a `name` are masked in the record and the log', async () => {
    const forms = { Padwick: ['Black Hand'], Emptyvale: ['Ashen Circle', 'Grey Lantern'] };
    for (const [town, log] of [[PADDED(), PADDED_LOG], [EMPTY(), EMPTY_LOG]]) {
      const now = await head.roads(town, log);
      const found = stringsOf([now.gallery.data, now.gallery.chronicle, now.member.settlement, now.member.chronicle, now.link.dossier])
        .filter((t) => forms[town.name].some((n) => anyCase(t, n)));
      expect(found, town.name).toEqual([]);
      expect(stringsOf(atRestOfRoad('gallery', now.gallery)).filter((t) => forms[town.name].some((n) => anyCase(t, n))), `${town.name}: the page`).toEqual([]);
    }
    const pad = await head.roads(PADDED(), PADDED_LOG);
    expect(pad.gallery.chronicle.map((e) => e.narrativeSummary), 'anchored: the bare name is masked where a string begins').toEqual([`${MASK}'s men were seen.`]);
    expect(hiddenPowerNamesOf(EMPTY()), 'anchored: the client reads the name beside an empty or blank faction').toEqual(['Ashen Circle', 'Grey Lantern']);
    const empty = await head.roads(EMPTY(), EMPTY_LOG);
    expect(empty.gallery.data.powerStructure.factions.map((f) => factionDisplayNameOf(f)), 'a row named (by the one rule) as a hidden power leaves too').toEqual(['Village Elders', 'Mill Guild']);
    expect(empty.gallery.chronicle.map((e) => e.narrativeSummary), 'a shown power of the old shape keeps its line').toEqual([`${MASK} and ${MASK} met.`, 'Mill Guild recovered.']);
  });

  it('UNIT 4 (the one reader): the client twin equals the server on these towns, a hidden name that is a number included', async () => {
    for (const [town, log] of [[PADDED(), PADDED_LOG], [EMPTY(), EMPTY_LOG], [NUMBERED(), [line('n1', 'Paid 1234.5 crowns.')]]]) {
      const served = await head.roads(town, log);
      expect(JSON.parse(JSON.stringify(toPublicSafe(town))), town.name).toEqual(served.gallery.data);
      const pick = (e) => JSON.parse(JSON.stringify({ id: e.id, appliedAt: e.appliedAt, narrativeSummary: e.narrativeSummary, cause: e.cause, event: e.event && { id: e.event.id, type: e.event.type, cause: e.event.cause } }));
      expect(maskChronicleHiddenNames(log.map(pick), town, log), town.name).toEqual(served.gallery.chronicle.map(pick));
    }
    const num = await head.roads(NUMBERED(), []);
    expect(num.gallery.data.powerStructure.factions[0].desc, 'anchored: a number\'s text is masked').toBe(`The elders owe ${MASK} crowns.`);
  });

  /** The server's name of each row (`_gallery_power_name`), in order, one call. */
  const serverNames = async (rows) => (await head.q(
    'select coalesce(array_agg(public._gallery_power_name(r.e) order by r.o), \'{}\') as n from jsonb_array_elements($1::jsonb) with ordinality as r(e, o)',
    [JSON.stringify(rows)]))[0].n;

  it('THE TWIN ON STRINGS: the server\'s name of a row is the client\'s, every character of the plane at either end and inside', async () => {
    const plane = [];
    // U+0001..U+FFFF but the surrogates (a database text holds no U+0000, so no stored name can carry one)
    for (let c = 1; c <= 0xffff; c += 1) if (c < 0xd800 || c > 0xdfff) plane.push(String.fromCharCode(c));
    const trimmed = plane.filter((ch) => `${ch}a${ch}`.trim() === 'a');
    expect(trimmed.length, 'anchored: JavaScript trims 25 characters of the plane').toBe(25);
    const rows = [
      ...plane.flatMap((ch) => [{ faction: `${ch}Ash${ch}` }, { faction: `Ash${ch}Hand` }, { faction: ch, name: `${ch}Old${ch}` }]),
      ...trimmed.map((ch) => ({ faction: `${ch}${ch}`, name: 'Under' })),
      { faction: '', name: 'Ashen Circle' }, { faction: ' ', name: ' Ashen ' }, { faction: 'Both', name: 'Set' },
      {}, { faction: null }, { name: '' }, { faction: '　 ', name: '\t﻿' }, { faction: true, name: 'Flag' },
      { faction: { a: 1 }, name: 'Obj' }, { faction: ['x'], name: 'Arr' }, { faction: null, name: 7 },
    ];
    const sql = await serverNames(rows);
    const js = rows.map((r) => factionDisplayNameOf(r));
    const differ = js.map((n, i) => (n === sql[i] ? null : [rows[i], n, sql[i]])).filter(Boolean);
    expect(differ.slice(0, 5)).toEqual([]);
    expect(js.slice(-11), 'anchored: the empty and blank faction fall to the name; neither, or blanks only, is no name')
      .toEqual(['Ashen Circle', 'Ashen', 'Both', '', '', '', '', 'Flag', 'Obj', 'Arr', '7']);
  });

  it('THE TWIN ON NUMBERS: every finite number a record can hold reads as one text on both sides (the reader\'s proof 3)', async () => {
    let seed = 0x217b4;
    const rand = () => { seed = (seed + 0x6d2b79f5) | 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const view = new DataView(new ArrayBuffer(8));
    /** A double from its sign, its biased exponent (0: subnormal) and 52 random mantissa bits. */
    const double = (neg, exp) => { view.setUint32(0, ((neg ? 0x80000000 : 0) | (exp << 20) | Math.floor(rand() * 0x100000)) >>> 0); view.setUint32(4, Math.floor(rand() * 0x100000000)); return view.getFloat64(0); };
    const nums = [0, -0, 5e-324, -5e-324, 2.2250738585072014e-308, Number.MAX_VALUE, -Number.MAX_VALUE, 1e21, 1e-7, 1e-6, 123e-20, 0.1 + 0.2, 2 ** 53 + 2];
    for (let exp = 0; exp <= 2046; exp += 1) for (const neg of [false, true]) nums.push(double(neg, exp), double(neg, exp));
    for (let e = -30; e <= 30; e += 1) for (let k = 0; k < 20; k += 1) nums.push(Number(`${Number((1 + rand() * 9).toPrecision(1 + (k % 17)))}e${e}`));
    expect(nums.every(Number.isFinite) && nums.length > 9000, 'anchored: every exponent of the double, both signs, subnormals').toBe(true);
    const rows = nums.map((n) => ({ faction: n }));
    const sql = await serverNames(rows);
    const js = rows.map((r) => factionDisplayNameOf(r));
    const differ = js.map((n, i) => (n === sql[i] ? null : [nums[i], n, sql[i]])).filter(Boolean);
    expect(differ.slice(0, 5)).toEqual([]);
    expect([factionDisplayNameOf({ faction: 1e21 }), factionDisplayNameOf({ faction: 1e-7 }), factionDisplayNameOf({ faction: -0 })], 'anchored: the exponent forms and negative zero')
      .toEqual(['1e+21', '1e-7', '0']);
    // a stored text no JSON.stringify writes, read by the client through JSON.parse: the same text on both sides
    const TEXTS = ['1.0', '-0', '0.10', '1E2', '1e+21', '1.50e-7', '0.1000000000000000055511151231257827', '123456789012345678901234567890', '1e400', '-1e-400', '1e-400'];
    const raw = `[${TEXTS.map((t) => `{"faction":${t},"name":"Under"}`).join(',')}]`;
    const sqlRaw = (await head.q('select coalesce(array_agg(public._gallery_power_name(r.e) order by r.o), \'{}\') as n from jsonb_array_elements($1::jsonb) with ordinality as r(e, o)', [raw]))[0].n;
    expect(sqlRaw, 'the stored texts').toEqual(JSON.parse(raw).map((r) => factionDisplayNameOf(r)));
    expect(sqlRaw, 'anchored: the forms are the client\'s (an overflow is no number: the name)').toEqual(['1', '0', '0.1', '100', '1e+21', '1.5e-7', '0.1', '1.2345678901234568e+29', 'Under', '0', '0']);
  });

  it('THE TRIM AND THE FALL (the reader\'s proofs 1 and 2): one explicit class on both sides; every kind of `faction` reads alike', async () => {
    const BLANKS = [' ', ' ', ' ', ' ', '　', '﻿', ' ', ' ', ' ', ' ', ' ', '\t', '\n', '\v', '\f', '\r', ' '];
    const rows = [...BLANKS.map((b) => ({ faction: `${b}Ash${b}` })), ...BLANKS.map((b) => ({ faction: b, name: 'Fall' })),
      { faction: null, name: 'Fall' }, { faction: true, name: 'Fall' }, { faction: false, name: 'Fall' }, { faction: { a: 1 }, name: 'Fall' },
      { faction: [], name: 'Fall' }, { faction: ['Ash'], name: 'Fall' }, { faction: 0, name: 'Fall' }, { faction: -2.5, name: 'Fall' }, { name: 'Fall' }];
    const sql = await serverNames(rows);
    expect(sql).toEqual(rows.map((r) => factionDisplayNameOf(r)));
    expect(sql, 'anchored: each blank stripped; a blank, null, boolean, object or array faction falls to the name; a number is its own text')
      .toEqual([...BLANKS.map(() => 'Ash'), ...BLANKS.map(() => 'Fall'), 'Fall', 'Fall', 'Fall', 'Fall', 'Fall', 'Fall', '0', '-2.5', 'Fall']);
    const [{ d }] = await head.q("select btrim(E'\\u00a0Ash\\u3000') as d");
    expect(d, "anchored: the database's default trim strips none of them (so the list is the rule)").toBe(' Ash　');
  });

  /** A roster of the current shape, of the old shape, and mixed: each hides a power, each shows one. */
  const ROSTERS = {
    new: [{ faction: 'Town Watch', power: 60, isGoverning: true, desc: 'The watch hunts the Night Ledger.' }, { faction: ' Night Ledger', power: 40, hidden: true }],
    old: [{ name: 'Town Watch', power: 'strong', isGoverning: true, desc: 'The watch hunts the Night Ledger.' }, { name: 'Night Ledger ', power: 'weak', hidden: true }],
    mixed: [{ faction: '', name: 'Town Watch', power: 60, isGoverning: true, desc: 'The watch hunts the NIGHT LEDGER.' }, { faction: '　', name: 'Night Ledger', power: 40, hidden: true }, { faction: 'Salt Guild', power: 0 }],
  };
  const rosterTown = (shape) => ({ name: `Roster ${shape}`, tier: 'town', powerStructure: { factions: JSON.parse(JSON.stringify(ROSTERS[shape])) },
    history: { historicalEvents: [{ type: 'political', name: 'A ledger', description: 'Night Ledger coin.', yearsAgo: 1, severity: 'minor' }] } });
  const rosterLog = [line('r1', 'night ledger agents were seen.'),
    { id: 'r2', appliedAt: NOW, narrativeSummary: 'Town Watch recovered.', event: { id: 'r2', type: 'RESTORE_FACTION', targetId: 'Town Watch' } }];

  it('ONE READER ON EVERY ROAD, over a new, an old and a mixed roster (the reader\'s proofs 5 and 6)', async () => {
    const pick = (e) => JSON.parse(JSON.stringify({ id: e.id, appliedAt: e.appliedAt, narrativeSummary: e.narrativeSummary, cause: e.cause, event: e.event && { id: e.event.id, type: e.event.type, cause: e.event.cause } }));
    for (const shape of Object.keys(ROSTERS)) {
      const town = rosterTown(shape);
      const served = await head.roads(town, rosterLog);
      const [{ names }] = await head.q('select public._gallery_hidden_power_names($1::jsonb) as names', [JSON.stringify(town)]);
      expect(names, `${shape}: the server's hidden names are the one reader's`).toEqual(hiddenPowerNamesOf(town));
      expect(names, `${shape}: anchored`).toEqual(['Night Ledger']);
      // the root pass: the hidden row leaves, its name is masked, the shown rows stay (the client's twin projects the same record)
      expect(JSON.parse(JSON.stringify(toPublicSafe(town))), `${shape}: the client's twin of the root pass`).toEqual(served.gallery.data);
      expect(served.gallery.data.powerStructure.factions.map((f) => factionDisplayNameOf(f)), `${shape}: the rows`).toEqual(ROSTERS[shape].filter((f) => !f.hidden).map((f) => factionDisplayNameOf(f)));
      // the log's mask and its public names (a shown power's line is kept), and the client's twin of both
      expect(served.gallery.chronicle.map((e) => e.narrativeSummary), `${shape}: the log`).toEqual([`${MASK} agents were seen.`, 'Town Watch recovered.']);
      expect(maskChronicleHiddenNames(rosterLog.map(pick), town, rosterLog), `${shape}: the client's twin of the log`).toEqual(served.gallery.chronicle.map(pick));
      // the page, on each road
      for (const road of ['gallery', 'member', 'link']) {
        const page = atRestOfRoad(road, served[road]);
        expect(stringsOf(page).filter((t) => anyCase(t, 'Night Ledger')), `${shape}: the page on the ${road} road`).toEqual([]);
        expect(JSON.stringify(page), `${shape}: anchored, the page on the ${road} road shows the shown power`).toContain('Town Watch');
      }
    }
  });

  /**
   * SERVER-VEIL 3, B0: a town whose references to its powers are stored as its rows are (a hidden power and a shown one
   * stored padded, a hidden power named by a number): its conflicts at both homes, its crisis's stakes and its log.
   */
  const REFS = () => ({
    name: 'Refby', tier: 'town',
    powerStructure: {
      factions: [
        { faction: 'Town Council', category: 'civic', power: 60, isGoverning: true, desc: 'The council keeps the peace.' },
        { faction: '\u00a0Black Hand ', category: 'criminal', power: 20, hidden: true },
        { faction: 'Mill Guild ', category: 'economic', power: 15 },
        { faction: 1234.5, power: 5, hidden: true },
      ],
      conflicts: [{ parties: ['\u00a0Black Hand ', 'Town Council'], issue: 'tolls' }, { parties: ['Mill Guild ', 'Town Council'], issue: 'grain' }],
    },
    conflicts: [{ parties: ['Town Council', '\u00a0Black Hand '], issue: 'docks' }, { parties: [1234.5, 'Mill Guild '], issue: 'debt' }, { parties: ['Mill Guild ', 'Town Council'], issue: 'flour' }],
    stress: { type: 'infiltrated', cast: { stakes: [{ factionId: '\u00a0Black Hand ', want: 'cover' }, { factionId: 'Mill Guild ', want: 'grain' }, { factionId: 1234.5, want: 'coin' }] } },
    stressors: [{ type: 'siege', cast: { stakes: [{ factionId: 'Mill Guild ', want: 'bread' }, { factionId: 'Black Hand\u3000', want: 'walls' }] } }],
  });
  const REFS_LOG = [
    { id: 'f1', appliedAt: NOW, narrativeSummary: 'Mill Guild recovered.', event: { id: 'f1', type: 'RESTORE_FACTION', targetId: 'Mill Guild ' } },
    { id: 'f2', appliedAt: NOW, narrativeSummary: 'Black Hand was impaired.', event: { id: 'f2', type: 'IMPAIR_FACTION', targetId: '\u00a0Black Hand ' } },
    { id: 'f3', appliedAt: NOW, narrativeSummary: 'Power 77 fell.', event: { id: 'f3', type: 'IMPAIR_FACTION', targetId: 77 } },
  ];

  it('A REFERENCE IS READ AS A NAME IS (B0): a conflict or a stake naming a hidden power leaves, and a shown power\'s line stays, as its row is stored; the client twin alike', async () => {
    const pick = (e) => JSON.parse(JSON.stringify({ id: e.id, appliedAt: e.appliedAt, narrativeSummary: e.narrativeSummary, cause: e.cause, event: e.event && { id: e.event.id, type: e.event.type, cause: e.event.cause } }));
    const town = REFS();
    const served = await head.roads(town, REFS_LOG);
    expect(hiddenPowerNamesOf(town).sort(), 'anchored: the hidden names, by the one reader').toEqual(['1234.5', 'Black Hand']);
    for (const [road, rec] of [['gallery', served.gallery.data], ['member', served.member.settlement], ['link', served.link.dossier]]) {
      expect(rec.conflicts.map((c) => c.issue), `${road}: the conflicts`).toEqual(['flour']);
      expect(rec.powerStructure.conflicts.map((c) => c.issue), `${road}: the powers' conflicts`).toEqual(['grain']);
      expect(rec.stress.cast.stakes.map((s) => s.want), `${road}: the crisis's stakes`).toEqual(['grain']);
      expect(rec.stressors[0].cast.stakes.map((s) => s.want), `${road}: the crises' stakes`).toEqual(['bread']);
    }
    for (const chronicle of [served.gallery.chronicle, served.member.chronicle]) {
      expect(chronicle.map((e) => e.narrativeSummary), 'the log: a shown power\'s line stays; a target no shown power names is masked')
        .toEqual(['Mill Guild recovered.', `${MASK} was impaired.`, `Power ${MASK} fell.`]);
    }
    expect(JSON.parse(JSON.stringify(toPublicSafe(town))), 'the client\'s twin of the record').toEqual(served.gallery.data);
    expect(maskChronicleHiddenNames(REFS_LOG.map(pick), town, REFS_LOG), 'the client\'s twin of the log').toEqual(served.gallery.chronicle.map(pick));
    for (const road of ['gallery', 'member', 'link']) {
      const page = atRestOfRoad(road, served[road]);
      expect(stringsOf(page).filter((t) => anyCase(t, 'Black Hand')), `the page on the ${road} road`).toEqual([]);
      expect(JSON.stringify(page), `anchored: the page on the ${road} road shows the shown power`).toContain('Mill Guild');
    }
  });

  /** SERVER-VEIL 3, B1: a town whose every column a gallery row cuts from the record names its hidden power, in other letter cases. */
  const TILED = (hidden = true) => ({
    name: hidden ? 'Tilebury' : 'Tileford', tier: 'town', population: 2400,
    config: { terrainType: 'The Quiet Hand fen', magicLevel: 'the quiet hand', culture: 'THE QUIET HAND', nearbyResources: ['The quiet Hand salt'], primaryDeitySnapshot: { name: 'Saint of tHe QuIeT hAnD' } },
    economicState: { prosperity: 'held by the quiet hand' },
    threatProfile: { level: 'THE Quiet HAND' },
    powerStructure: {
      government: 'The Quiet Hand', stability: 'Tense: the Quiet Hand holds the seat',
      factions: [
        { faction: 'The Quiet Hand', category: 'other', power: 60, isGoverning: true, ...(hidden ? { hidden: true } : {}) },
        { faction: 'Town Council', category: 'civic', power: 40 },
      ],
    },
  });
  /** The columns a gallery row cuts from the record: the dossier serves the first six, the listings all nine. */
  const TILE_COLUMNS = ['terrain', 'government_type', 'magic_level', 'stability', 'primary_resource', 'threat_level', 'culture', 'prosperity', 'primary_deity'];

  it('THE COLUMNS OF A SERVED ROW (B1): no column of a gallery row names a hidden power of its record, in any letter case, on every reader of a row', async () => {
    /** The town's row on each reader of a gallery row, as anon: the dossier, the listing, and the sharer's other works. */
    const rowsOf = async (w, town) => {
      const { gallery } = await w.roads(town, []);
      // the newest of the sharer's works, so the sharer's other works (twelve at most, the newest first; an unstamped
      // share sorts first) hold it
      await w.q("update public.settlements set published_at = timestamptz '2000-01-01' where published_at is null");
      await w.q("update public.settlements set published_at = timestamptz '2030-01-01' + (select count(*) from public.settlements) * interval '1 day' where public_slug = $1", [gallery.public_slug]);
      const other = await w.roads(PLAIN(), []);
      const listing = await w.anon(async () => w.q("select * from public.list_gallery_dossiers(0, 24, 'relevant', $1, '{}'::jsonb, false)", [town.name]));
      const more = await w.anon(async () => w.q('select * from public.list_gallery_more_by_creator($1, 12)', [other.gallery.public_slug]));
      const pick = (r) => Object.fromEntries(TILE_COLUMNS.filter((k) => k in r).map((k) => [k, r[k]]));
      return { dossier: pick(gallery), listing: pick(listing.find((r) => r.public_slug === gallery.public_slug)), more: pick(more.find((r) => r.public_slug === gallery.public_slug)) };
    };
    const [was, now] = [await rowsOf(base, TILED()), await rowsOf(head, TILED())];
    expect([Object.keys(was.dossier).length, Object.keys(was.listing).length, Object.keys(was.more).length], 'anchored: the columns each reader serves').toEqual([6, 9, 9]);
    for (const reader of ['dossier', 'listing', 'more']) {
      expect(Object.values(was[reader]).every((v) => anyCase(String(v), 'The Quiet Hand')), `anchored: 216 served the name in every column of the ${reader}`).toBe(true);
      expect(Object.values(now[reader]).filter((v) => v === null || anyCase(String(v), 'The Quiet Hand')), reader).toEqual([]);
    }
    expect(now.listing).toEqual({
      terrain: `${MASK} fen`, government_type: MASK, magic_level: MASK, stability: `Tense: ${MASK} holds the seat`, primary_resource: `${MASK} salt`,
      threat_level: MASK, culture: MASK, prosperity: `held by ${MASK}`, primary_deity: `Saint of ${MASK}`,
    });
    expect(now.more, 'the sharer\'s other works read the one cut').toEqual(now.listing);
    expect(now.dossier, 'the dossier reads the one cut').toEqual(Object.fromEntries(Object.keys(now.dossier).map((k) => [k, now.listing[k]])));
    // the same town with nothing hidden: every column as 216 served it
    const [plainWas, plainNow] = [await rowsOf(base, TILED(false)), await rowsOf(head, TILED(false))];
    expect(plainNow).toEqual(plainWas);
    expect(plainNow.dossier.government_type, 'anchored: a shown power\'s name stays').toBe('The Quiet Hand');
  });
});
