/**
 * tests/security/hiddenPowerAnyCase.pglite.test.js — A HIDDEN POWER'S NAME, IN ANY LETTER CASE, ON THE SERVED ROAD
 * (SERVER-VEIL, units 2 and 4; migration 217).
 *
 * The guarantees:
 *   RE-AIMED (CHRONICLE 1, D (the owner's word of 2026-12-23): no shared page serves a chronicle, so the lines of the log are read on the shared map's member, the one read that
 *   serves them; the Gallery's serves none, asserted beside each).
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
 *   (unit F, SERVER-VEIL 5) the client's fold and the server's are THE SAME FUNCTION ON EVERY CODE POINT OF EVERY PLANE:
 *     the table is one committed literal at a named Unicode version (`publicSafe.js :: CASE_FOLD`, 217 ::
 *     `_gallery_fold_case`, both written by scripts/generate-case-fold-table.mjs): every one-to-one case pair of every
 *     plane and the named one-way entries. The client does not derive it from the engine it runs on, so its answer does
 *     not depend on the machine. A hidden power's name written in any script the table reaches (beyond Latin, Greek and
 *     Cyrillic; beyond the first plane) is masked in its other letter case in the record, the log and a row's columns,
 *     and each one-way entry masks the name it folds to; the client's mask and the server's cut the same characters.
 * Pinned here on the WHOLE chain (216, the base, beside the head), as anon, through the roads a players' page reads
 * (`servedRecordPglite.js`): the gallery dossier and a shared map's member; the table as the chain holds it equal to the
 * client's, entry for entry, and the two folds equal on U+0001..U+10FFFF (the surrogates aside); the text mask equal on
 * both sides over a case set and over astral text; a town with nothing hidden byte-equal to 216 on every road; the
 * owner's "Reveal DM" share served as before.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { readdirSync } from 'node:fs';
import { chainDb, MIGRATIONS_DIR } from './migrationChainPglite.js';
import { servedRoads, atRestOfRoad } from './servedRecordPglite.js';
import { expectPresentThenAbsent } from '../helpers/anchoredNegatives.js';
import { CASE_FOLD, foldCase, maskText, hiddenPowerNamesOf, maskChronicleHiddenNames, toPublicSafe, HIDDEN_POWER_MASK } from '../../src/domain/display/publicSafe.js';
import { dealtShares } from '../helpers/dealtShares.js';
import { factionDisplayNameOf } from '../../src/domain/factionRefs.js';

/** RE-AIMED (250, the second chair's word of 2026-12-22): the client's copy of a record, its shares dealt as a served record holds them. */
const clientTwin = (town) => dealtShares(JSON.parse(JSON.stringify(toPublicSafe(town))));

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

  it('THE FOLD (unit F): the chain\'s table is the client\'s, entry for entry, and the two folds are one function on every code point of every plane', async () => {
    // (i) the table as the chain holds it: the two literals of the fold's translate, read back from the function's body
    // RE-AIMED (258, the second chair's word of 2026-12-22): the table is read under the name it stands under, _gallery_case_pairs
    const [{ src }] = await head.q("select p.prosrc as src from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.oid = 'public._gallery_case_pairs(text)'::regprocedure");
    const [open, close] = [src.indexOf('-- <case-fold-table>'), src.indexOf('-- </case-fold-table>')];
    expect(open >= 0 && close > open, 'the chain\'s fold holds the committed table between its markers').toBe(true);
    const region = src.slice(open, close);
    const literals = [...region.matchAll(/'((?:[^']|'')*)'/g)].map((m) => m[1].replace(/''/g, '\''));
    expect(literals.length, 'two literals: the sources and the targets').toBe(2);
    const [upper, lower] = literals;
    expect(region, 'the chain\'s table names the client\'s Unicode version').toContain(`Unicode ${CASE_FOLD.unicode} `);
    expect([[...upper].length, [...lower].length, [...CASE_FOLD.upper].length, [...CASE_FOLD.lower].length], 'anchored: 1,459 entries on each side').toEqual([1459, 1459, 1459, 1459]);
    const [cu, cl] = [[...CASE_FOLD.upper], [...CASE_FOLD.lower]];
    const pairsDiffer = [...upper].map((u, i) => (u === cu[i] && [...lower][i] === cl[i] ? null : i)).filter((i) => i !== null);
    expect(pairsDiffer.slice(0, 5), 'the chain\'s pairs are the client\'s, in order').toEqual([]);
    expect([upper === CASE_FOLD.upper, lower === CASE_FOLD.lower], 'the two literals are the client\'s strings').toEqual([true, true]);
    // (ii) the two folds, executed on every code point U+0001..U+10FFFF but the surrogates (a database text holds no U+0000)
    let seen = 0;
    for (let from = 0; from <= 0x10ffff; from += 0x10000) {
      let chunk = '';
      for (let c = Math.max(from, 1); c < from + 0x10000; c += 1) if (c < 0xd800 || c > 0xdfff) { chunk += String.fromCodePoint(c); seen += 1; }
      const sql = (await head.q('select public._gallery_fold_case($1) as f', [chunk]))[0].f;
      const js = foldCase(chunk);
      if (sql !== js) {
        const [a, b] = [[...sql], [...js]];
        const at = b.findIndex((ch, i) => ch !== a[i]);
        expect({ plane: from >> 16, at: [...chunk][at]?.codePointAt(0).toString(16), sql: a[at], js: b[at], lengths: [a.length, b.length] }, 'the first code point the two folds part on').toBeNull();
      }
    }
    expect(seen, 'anchored: every code point but U+0000 and the 2,048 surrogates').toBe(0x10ffff - 2048);
    // (iii) anchors: the table reaches beyond the old blocks (Latin, Greek, Cyrillic) and beyond the first plane
    // RE-AIMED (258, the second chair's word of 2026-12-22): a marked letter folds to its plain one
    expect(foldCase('ÆØÅ ĆIRKEL ΣΟΦΙΑ МОСТ'), 'anchored: Latin, Greek, Cyrillic').toBe('æoa cirkel σοφια мост');
    expect(foldCase('ՄՈՒԹ ՁԵՌՔ ᲨᲐᲕᲘ ᏣᎳᎩ Ɓ'), 'anchored: Armenian, Georgian Mtavruli, Cherokee, Latin Extended-B').toBe('մութ ձեռք შავი ꮳꮃꭹ ɓ');
    expect(foldCase('\u{10412}\u{10413}\u{10417}\u{10400} \u{104B0}'), 'anchored: Deseret and Osage, beyond the first plane').toBe('\u{1043A}\u{1043B}\u{1043F}\u{10428} \u{104D8}');
  }, 120_000);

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
    expect([now.gallery.chronicle, page.chronicle], 'the Gallery serves and draws no chronicle').toEqual([[], []]);
    expect(atRestOfRoad('member', now.member).chronicle.map((e) => e.narrativeSummary)).toEqual([`${MASK} lost standing.`, 'The Harbour mill was damaged.']);
  });

  it('UNIT 4: an old save\'s hidden power (keyed `name`) is masked in the record and the log; a shown power\'s line stays', async () => {
    const [was, now] = [await base.roads(OLD(), OLD_LOG), await head.roads(OLD(), OLD_LOG)];
    const found = (served) => stringsOf([served.gallery.data, served.gallery.chronicle, served.member.settlement, served.member.chronicle]).filter((t) => anyCase(t, 'Ashen Circle'));
    expect(found(was).length, 'anchored: 216 served the old shape\'s hidden name').toBeGreaterThan(0);
    expect(found(now)).toEqual([]);
    expect(now.gallery.chronicle).toEqual([]);
    expect(now.member.chronicle.map((e) => e.narrativeSummary)).toEqual([`The ${MASK} met at night.`, 'The Mill Guild met at noon.', 'Mill Guild recovered.']);
    expect(now.gallery.data.powerStructure.factions.map((f) => f.name), 'the hidden row leaves; the shown rows stay').toEqual(['Village Elders', 'Mill Guild']);
  });

  it('the client twin: the record the client projects equals the server\'s, and the log it masks equals the server\'s', async () => {
    for (const [town, log] of [[QUIET(), QUIET_LOG], [OLD(), OLD_LOG], [PLAIN(), []]]) {
      const served = await head.roads(town, log);
      expect(clientTwin(town), town.name).toEqual(served.gallery.data);
      const pick = (e) => JSON.parse(JSON.stringify({ id: e.id, appliedAt: e.appliedAt, narrativeSummary: e.narrativeSummary, cause: e.cause, event: e.event && { id: e.event.id, type: e.event.type, cause: e.event.cause } }));
      expect(maskChronicleHiddenNames(log.map(pick), town, log), town.name).toEqual(served.member.chronicle.map(pick));
    }
    expect(hiddenPowerNamesOf(OLD()), 'anchored: the old shape\'s hidden name is read').toEqual(['Ashen Circle']);
  });

  it('a town with nothing hidden is byte-equal to 216 on every road; the owner\'s "Reveal DM" share is served as before', async () => {
    const [was, now] = [await base.roads(PLAIN(), [line('p1', 'The QUIET HAND is sung.')]), await head.roads(PLAIN(), [line('p1', 'The QUIET HAND is sung.')])];
    // RE-AIMED BY ADDING ONE KEY (GALLERY VISITOR 1, unit (53); migration 220): `maker_name` set aside beside `author_name`
    // (was: published_at, updated_at, author_name, id, public_slug); and (54), migration 223: `maker_avatar` beside them; and
    // EDIT MODE 2, migration 225: `dossier_edits`, the maker's edited words, which the 225 case pins (a town with none serves []);
    // and EDIT MODE 10 (B1), migration 225: `pressed`, whether the copy was taken under the new rules, which the 225 case pins
    const untimed = ({ published_at: _p, updated_at: _u, author_name: _n, maker_name: _m, maker_avatar: _a, dossier_edits: _e, pressed: _b, id: _i, public_slug: _s, chronicle: _c, ...rest }) => rest;
    expect([was.gallery.chronicle.length, now.gallery.chronicle], 'the chronicle, set aside above: 216 served the line, no page serves it now').toEqual([1, []]);
    expect(JSON.stringify(untimed(now.gallery))).toBe(JSON.stringify(untimed(was.gallery)));
    expect(JSON.stringify({ ...now.member, old_id: 0, public_slug: 0 })).toBe(JSON.stringify({ ...was.member, old_id: 0, public_slug: 0 }));
    expect(JSON.stringify(now.link.dossier)).toBe(JSON.stringify(was.link.dossier));
    for (const w of [base, head]) {
      await w.q("update public.settlements set gallery_share_dm = true where name = 'Quayside'");
      // 225 (Y-4 point 4): Reveal DM reaches readers at the press (a chain before 225 has none)
      for (const { slug } of await w.q("select public_slug as slug from public.settlements where name = 'Quayside'")) await w.press(slug);
    }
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
    expect(pad.gallery.chronicle).toEqual([]);
    expect(pad.member.chronicle.map((e) => e.narrativeSummary), 'anchored: the bare name is masked where a string begins').toEqual([`${MASK}'s men were seen.`]);
    expect(hiddenPowerNamesOf(EMPTY()), 'anchored: the client reads the name beside an empty or blank faction').toEqual(['Ashen Circle', 'Grey Lantern']);
    const empty = await head.roads(EMPTY(), EMPTY_LOG);
    expect(empty.gallery.data.powerStructure.factions.map((f) => factionDisplayNameOf(f)), 'a row named (by the one rule) as a hidden power leaves too').toEqual(['Village Elders', 'Mill Guild']);
    expect(empty.gallery.chronicle).toEqual([]);
    expect(empty.member.chronicle.map((e) => e.narrativeSummary), 'a shown power of the old shape keeps its line').toEqual([`${MASK} and ${MASK} met.`, 'Mill Guild recovered.']);
  });

  it('UNIT 4 (the one reader): the client twin equals the server on these towns, a hidden name that is a number included', async () => {
    for (const [town, log] of [[PADDED(), PADDED_LOG], [EMPTY(), EMPTY_LOG], [NUMBERED(), [line('n1', 'Paid 1234.5 crowns.')]]]) {
      const served = await head.roads(town, log);
      expect(clientTwin(town), town.name).toEqual(served.gallery.data);
      const pick = (e) => JSON.parse(JSON.stringify({ id: e.id, appliedAt: e.appliedAt, narrativeSummary: e.narrativeSummary, cause: e.cause, event: e.event && { id: e.event.id, type: e.event.type, cause: e.event.cause } }));
      expect(maskChronicleHiddenNames(log.map(pick), town, log), town.name).toEqual(served.member.chronicle.map(pick));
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
      expect(clientTwin(town), `${shape}: the client's twin of the root pass`).toEqual(served.gallery.data);
      expect(served.gallery.data.powerStructure.factions.map((f) => factionDisplayNameOf(f)), `${shape}: the rows`).toEqual(ROSTERS[shape].filter((f) => !f.hidden).map((f) => factionDisplayNameOf(f)));
      // the log's mask and its public names (a shown power's line is kept), and the client's twin of both
      expect(served.gallery.chronicle, `${shape}: the Gallery`).toEqual([]);
      expect(served.member.chronicle.map((e) => e.narrativeSummary), `${shape}: the log`).toEqual([`${MASK} agents were seen.`, 'Town Watch recovered.']);
      expect(maskChronicleHiddenNames(rosterLog.map(pick), town, rosterLog), `${shape}: the client's twin of the log`).toEqual(served.member.chronicle.map(pick));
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
      expect(rec.stress, `${road}: the crisis's stakes`).toEqual({ type: 'infiltrated' }); // RE-AIMED (10): a crisis's parts are kept back with the plot hooks (233)
      expect(rec.stressors, `${road}: the crises' stakes`).toEqual([{ type: 'siege' }]); // RE-AIMED (10): a crisis's parts are kept back with the plot hooks (233)
      for (const name of ['Black Hand', '1234.5']) expectPresentThenAbsent(JSON.stringify(town), JSON.stringify(rec), name, `${road}: ${name} stands nowhere in the served copy`);
    }
    expect(served.gallery.chronicle).toEqual([]);
    for (const chronicle of [served.member.chronicle]) {
      expect(chronicle.map((e) => e.narrativeSummary), 'the log: a shown power\'s line stays; a target no shown power names is masked')
        .toEqual(['Mill Guild recovered.', `${MASK} was impaired.`, `Power ${MASK} fell.`]);
    }
    expect(clientTwin(town), 'the client\'s twin of the record').toEqual(served.gallery.data);
    expect(maskChronicleHiddenNames(REFS_LOG.map(pick), town, REFS_LOG), 'the client\'s twin of the log').toEqual(served.member.chronicle.map(pick));
    for (const road of ['gallery', 'member', 'link']) {
      const page = atRestOfRoad(road, served[road]);
      expect(stringsOf(page).filter((t) => anyCase(t, 'Black Hand')), `the page on the ${road} road`).toEqual([]);
      expect(JSON.stringify(page), `anchored: the page on the ${road} road shows the shown power`).toContain('Mill Guild');
    }
  });

  /** SERVER-VEIL 3, B1: a town whose every column a gallery row cuts from the record names its hidden power, in other letter cases. */
  const TILED = (hidden = true, rules = true) => ({
    name: !hidden ? 'Tileford' : rules ? 'Tilebury' : 'Tilewick', tier: 'town', population: 2400,
    config: { terrainType: 'The Quiet Hand fen', magicLevel: 'the quiet hand', culture: 'THE QUIET HAND', nearbyResources: ['The quiet Hand salt'], primaryDeitySnapshot: { name: 'Saint of tHe QuIeT hAnD' } },
    economicState: { prosperity: 'held by the quiet hand' },
    threatProfile: { level: 'THE Quiet HAND' },
    powerStructure: {
      government: 'The Quiet Hand', stability: 'Tense: the Quiet Hand holds the seat',
      factions: [
        { faction: 'The Quiet Hand', category: 'other', power: 60, ...(rules ? { isGoverning: true } : {}), ...(hidden ? { hidden: true } : {}) },
        { faction: 'Town Council', category: 'civic', power: 40, ...(rules ? {} : { isGoverning: true }) },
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
      // 234: the served record holds no threat, so that cell alone is empty
      expect(Object.entries(now[reader]).filter(([k, v]) => (v === null) !== (k === 'threat_level') || anyCase(String(v), 'The Quiet Hand')), reader).toEqual([]);
    }
    // RE-AIMED (254), by the chair's word of 2026-12-22: where the hidden power rules, every column wears the reader's face (was: the mask)
    // RE-AIMED (260), by the chair's word of 2026-12-24: the word on public order loses its ending where that ending names a hidden power, so no broken sentence is served
    expect(now.listing).toEqual({
      terrain: 'The Town Council fen', government_type: 'Town Council', magic_level: 'Town Council', stability: 'Tense', primary_resource: 'The Town Council salt',
      threat_level: null, culture: 'Town Council', prosperity: 'held by the Town Council', primary_deity: 'Saint of the Town Council',
    });
    // where it does not rule, every column wears the mask, as before
    expect((await rowsOf(head, TILED(true, false))).listing).toEqual({
      terrain: `${MASK} fen`, government_type: MASK, magic_level: MASK, stability: 'Tense', primary_resource: `${MASK} salt`,
      threat_level: null, culture: MASK, prosperity: `held by ${MASK}`, primary_deity: `Saint of ${MASK}`,
    });
    expect(now.more, 'the sharer\'s other works read the one cut').toEqual(now.listing);
    expect(now.dossier, 'the dossier reads the one cut').toEqual(Object.fromEntries(Object.keys(now.dossier).map((k) => [k, now.listing[k]])));
    // the same town with nothing hidden: every column as 216 served it
    const [plainWas, plainNow] = [await rowsOf(base, TILED(false)), await rowsOf(head, TILED(false))];
    expect(plainNow).toEqual(Object.fromEntries(Object.entries(plainWas).map(([reader, r]) => [reader, { ...r, threat_level: null }])));
    expect(plainNow.dossier.government_type, 'anchored: a shown power\'s name stays').toBe('The Quiet Hand');
  });

  /**
   * SERVER-VEIL 5, unit F: names the old built blocks (Latin, Greek, Cyrillic to U+04FF) never reached. A town hiding three
   * powers named in Armenian, Georgian (Mkhedruli, its capitals Mtavruli) and Cherokee, each named in its OTHER letter case
   * in a string of the record, in a line of the log and in a column a gallery row cuts from the record.
   */
  const SCRIPT_NAMES = { armenian: 'Մութ Ձեռք', georgian: 'შავი ხელი', cherokee: 'ᏣᎳᎩ' };
  /** The other letter case of each, as the record, the log and the row write it. */
  const SCRIPT_FORMS = { armenian: 'ՄՈՒԹ ՁԵՌՔ', georgian: 'ᲨᲐᲕᲘ ᲮᲔᲚᲘ', cherokee: 'ꮳꮃꭹ' };
  const SCRIPTS = () => ({
    name: 'Scriptmere', tier: 'town', population: 2400,
    config: { terrainType: `${SCRIPT_FORMS.armenian} fen`, culture: SCRIPT_FORMS.cherokee },
    powerStructure: {
      government: SCRIPT_FORMS.georgian, stability: `Tense: ${SCRIPT_FORMS.cherokee} holds the seat`,
      factions: [
        { faction: 'Town Council', category: 'civic', power: 55, isGoverning: true, desc: `The council fears ${SCRIPT_FORMS.armenian}.` },
        { faction: SCRIPT_NAMES.armenian, category: 'other', power: 20, hidden: true },
        { faction: SCRIPT_NAMES.georgian, category: 'other', power: 15, hidden: true },
        { faction: SCRIPT_NAMES.cherokee, category: 'other', power: 10, hidden: true },
      ],
    },
    history: { historicalEvents: [
      { type: 'political', name: 'A bargain', description: `Coin from ${SCRIPT_FORMS.georgian}.`, yearsAgo: 2, severity: 'minor' },
      { type: 'political', name: 'A vow', description: `A vow to ${SCRIPT_FORMS.cherokee}.`, yearsAgo: 1, severity: 'minor' },
    ] },
  });
  const SCRIPTS_LOG = [line('s1', `${SCRIPT_FORMS.armenian} lost standing.`), line('s2', `${SCRIPT_FORMS.georgian} was seen.`), line('s3', `${SCRIPT_FORMS.cherokee} paid.`)];
  /** A hidden power named BEYOND THE FIRST PLANE (Deseret: its capitals U+10400.., its small letters U+10428..). */
  const DES_NAME = '\u{10412}\u{1043B}\u{1043F}\u{10428} \u{1040E}\u{10428}\u{10444}';
  const DES_UPPER = '\u{10412}\u{10413}\u{10417}\u{10400} \u{1040E}\u{10400}\u{1041C}';
  const DES_LOWER = '\u{1043A}\u{1043B}\u{1043F}\u{10428} \u{10436}\u{10428}\u{10444}';
  const DESERET = () => ({
    name: 'Desmere', tier: 'town', population: 2400,
    config: { terrainType: `${DES_UPPER} fen` },
    powerStructure: {
      government: DES_LOWER, stability: `Tense: ${DES_UPPER} holds the seat`,
      factions: [
        { faction: 'Town Council', category: 'civic', power: 60, isGoverning: true, desc: `The council fears ${DES_UPPER}.` },
        { faction: DES_NAME, category: 'other', power: 40, hidden: true },
      ],
    },
    history: { historicalEvents: [{ type: 'political', name: 'A bargain', description: `Coin from ${DES_LOWER}.`, yearsAgo: 2, severity: 'minor' }] },
  });
  const DESERET_LOG = [line('e1', `${DES_LOWER} lost standing.`), line('e2', `\u{10400}${DES_UPPER}\u{10428} met.`)];
  /** The strings of every road: the record and the log on the gallery and on the map's member, and the party link's record. */
  const servedStrings = (served) => stringsOf([served.gallery.data, served.gallery.chronicle, served.member.settlement, served.member.chronicle, served.link.dossier]);
  /** The client's twin: the record it projects is the server's, and the log it masks is the server's. */
  const expectTwin = (town, log, served) => {
    const pick = (e) => JSON.parse(JSON.stringify({ id: e.id, appliedAt: e.appliedAt, narrativeSummary: e.narrativeSummary, cause: e.cause, event: e.event && { id: e.event.id, type: e.event.type, cause: e.event.cause } }));
    expect(clientTwin(town), `${town.name}: the client's twin of the record`).toEqual(served.gallery.data);
    expect(maskChronicleHiddenNames(log.map(pick), town, log), `${town.name}: the client's twin of the log`).toEqual(served.member.chronicle.map(pick));
  };
  /** The columns a gallery row cuts from the record, as anon: the dossier's own, and the listing's. */
  const columnsOf = async (w, town, gallery) => {
    const listing = await w.anon(async () => w.q("select * from public.list_gallery_dossiers(0, 24, 'relevant', $1, '{}'::jsonb, false)", [town.name]));
    const pick = (r) => Object.fromEntries(TILE_COLUMNS.filter((k) => r && k in r).map((k) => [k, r[k]]));
    return { dossier: pick(gallery), listing: pick(listing.find((r) => r.public_slug === gallery.public_slug)) };
  };

  it('A NAME IN ANY SCRIPT THE TABLE REACHES (unit F): a hidden power named in Armenian, Georgian or Cherokee is masked in its other letter case in the record, the log and a row\'s columns; the client twin alike', async () => {
    const town = SCRIPTS();
    const now = await head.roads(town, SCRIPTS_LOG);
    const strings = servedStrings(now);
    for (const form of [...Object.values(SCRIPT_FORMS), ...Object.values(SCRIPT_NAMES)]) {
      expect(strings.filter((t) => t.includes(form)), `no served string holds ${JSON.stringify(form)}`).toEqual([]);
    }
    expect(now.gallery.data.powerStructure.factions.map((f) => f.faction), 'the hidden rows leave').toEqual(['Town Council']);
    expect(now.gallery.data.powerStructure.factions[0].desc, '(i) a string of the record').toBe(`The council fears ${MASK}.`);
    expect(now.gallery.data.history.historicalEvents.map((e) => e.description), '(i) the record\'s history').toEqual([`Coin from ${MASK}.`, `A vow to ${MASK}.`]);
    expect(now.gallery.chronicle).toEqual([]);
    for (const chronicle of [now.member.chronicle]) {
      expect(chronicle.map((e) => e.narrativeSummary), '(ii) the lines of the log').toEqual([`${MASK} lost standing.`, `${MASK} was seen.`, `${MASK} paid.`]);
    }
    const cols = await columnsOf(head, town, now.gallery);
    expect(cols.listing, '(iii) the columns of the listing\'s row').toMatchObject({ terrain: `${MASK} fen`, government_type: MASK, stability: 'Tense', culture: MASK });
    expect(cols.dossier, '(iii) the dossier\'s row reads the one cut').toMatchObject({ terrain: `${MASK} fen`, government_type: MASK, stability: 'Tense' });
    for (const road of ['gallery', 'member', 'link']) {
      expect(stringsOf(atRestOfRoad(road, now[road])).filter((t) => Object.values(SCRIPT_FORMS).some((f) => t.includes(f))), `the page on the ${road} road`).toEqual([]);
    }
    expectTwin(town, SCRIPTS_LOG, now);
  });

  it('A NAME BEYOND THE FIRST PLANE (unit F): a hidden power named in Deseret is masked in its other letter case in the record, the log and a row\'s columns; the client\'s mask (by UTF-16 unit) and the server\'s (by code point) cut the same characters', async () => {
    const town = DESERET();
    const now = await head.roads(town, DESERET_LOG);
    const strings = servedStrings(now);
    for (const form of [DES_UPPER, DES_LOWER, DES_NAME]) {
      expect(strings.filter((t) => t.includes(form)), `no served string holds the form ${[...form].map((c) => c.codePointAt(0).toString(16)).join(' ')}`).toEqual([]);
    }
    expect(now.gallery.data.powerStructure.factions[0].desc, '(i) a string of the record').toBe(`The council fears ${MASK}.`);
    expect(now.gallery.data.history.historicalEvents[0].description, '(i) the record\'s history').toBe(`Coin from ${MASK}.`);
    expect(now.gallery.chronicle).toEqual([]);
    for (const chronicle of [now.member.chronicle]) {
      expect(chronicle.map((e) => e.narrativeSummary), '(ii) the lines of the log, an astral letter kept on each side of the name').toEqual([`${MASK} lost standing.`, `\u{10400}${MASK}\u{10428} met.`]);
    }
    const cols = await columnsOf(head, town, now.gallery);
    expect(cols.listing, '(iii) the columns of the listing\'s row').toMatchObject({ terrain: `${MASK} fen`, government_type: MASK, stability: 'Tense' });
    expect(cols.dossier, '(iii) the dossier\'s row reads the one cut').toMatchObject({ terrain: `${MASK} fen`, government_type: MASK, stability: 'Tense' });
    expectTwin(town, DESERET_LOG, now);
    // the two masks, executed on texts mixing astral letters (cased and not) before, inside and after the names
    const ASTRAL = [
      [`\u{1F600}\u{10400}x${DES_UPPER}\u{10428}\u{1F600} and ${DES_LOWER}!${DES_NAME}`, [DES_NAME]],
      [`\u{10400}\u{10400}${DES_LOWER}${DES_LOWER}\u{10428}`, [DES_UPPER]],
      [`\u{1D400} ${SCRIPT_FORMS.armenian} \u{10428}\u{1F600}${SCRIPT_FORMS.cherokee}\u{104B0}`, [SCRIPT_NAMES.armenian, SCRIPT_NAMES.cherokee]],
      [`\u{104B0}\u{104D8} ${DES_UPPER} \u{10412}\u{10413}`, [DES_NAME, '\u{104D8}', '\u{1043A}\u{1043B}']],
      [`${[...DES_UPPER].slice(0, 3).join('')}${DES_LOWER}\u{10412}`, [[...DES_LOWER].slice(0, 2).join('')]],
    ];
    for (const [text, names] of ASTRAL) {
      const sql = (await head.q('select public._gallery_mask_text($1, $2::text[]) as m', [text, names]))[0].m;
      expect(sql, JSON.stringify([text, names])).toBe(maskText(text, names));
    }
    expect(maskText(ASTRAL[0][0], ASTRAL[0][1]), 'anchored: every form masked, the astral letters around each kept')
      .toBe(`\u{1F600}\u{10400}x${MASK}\u{10428}\u{1F600} and ${MASK}!${MASK}`);
    expect(maskText(ASTRAL[3][0], ASTRAL[3][1]), 'anchored: a one-letter astral name and a two-letter one, in either case')
      .toBe(`${MASK}${MASK} ${MASK} ${MASK}`);
    expect(maskText(ASTRAL[4][0], ASTRAL[4][1]), 'anchored: a name of two astral letters, cut where it begins the text and inside it')
      .toBe(`${MASK}\u{10417}${MASK}\u{1043F}\u{10428} \u{10436}\u{10428}\u{10444}\u{10412}`);
  });

  /** The eight ONE-WAY entries of the table: each text form, and the hidden name it folds to. */
  const ONE_WAY_PROBES = [
    ['final sigma U+03C2 to sigma', 'ΚΟΣΜΟΣ', 'κοσμος'],
    ['dotted capital I U+0130 to i', 'Iron Gate', 'İRON GATE'],
    ['dotless i U+0131 to i', 'Silent Mill', 'sılent mıll'],
    ['capital sharp s U+1E9E to sharp s', 'Große Hand', 'GROẞE HAND'],
    ['titlecase U+01C5 to U+01C6', 'ǆungla Ring', 'ǅungla ring'],
    ['titlecase U+01C8 to U+01C9', 'ǉubav Guild', 'ǈubav guild'],
    ['titlecase U+01CB to U+01CC', 'ǌiva Pact', 'ǋiva pact'],
    ['titlecase U+01F2 to U+01F3', 'ǳvon Order', 'ǲvon order'],
  ];
  const ONE_WAY_TOWN = () => ({
    name: 'Onewayby', tier: 'town',
    powerStructure: { factions: [
      { faction: 'Town Council', category: 'civic', power: 60, isGoverning: true, desc: 'The council keeps the peace.' },
      ...ONE_WAY_PROBES.map(([, name]) => ({ faction: name, category: 'other', power: 5, hidden: true })),
    ] },
    history: { historicalEvents: ONE_WAY_PROBES.map(([, , form], i) => ({ type: 'political', name: `A toll ${i}`, description: `The toll went to ${form}.`, yearsAgo: 1, severity: 'minor' })) },
  });
  const ONE_WAY_LOG = ONE_WAY_PROBES.map(([, , form], i) => line(`w${i}`, `${form} was seen.`));

  it('THE ONE-WAY ENTRIES (unit F): each of the eight masks the hidden name it folds to, in a string of the record and in a line of the log; the client twin alike', async () => {
    const town = ONE_WAY_TOWN();
    const now = await head.roads(town, ONE_WAY_LOG);
    const strings = servedStrings(now);
    for (const [entry, name, form] of ONE_WAY_PROBES) {
      expect(strings.filter((t) => t.includes(form) || t.includes(name)), `${entry}: no served string holds ${JSON.stringify(form)} or ${JSON.stringify(name)}`).toEqual([]);
    }
    expect(now.gallery.data.history.historicalEvents.map((e) => e.description), 'each in a string of the record').toEqual(ONE_WAY_PROBES.map(() => `The toll went to ${MASK}.`));
    expect(now.gallery.chronicle).toEqual([]);
    for (const chronicle of [now.member.chronicle]) {
      expect(chronicle.map((e) => e.narrativeSummary), 'each in a line of the log').toEqual(ONE_WAY_PROBES.map(() => `${MASK} was seen.`));
    }
    expect(now.gallery.data.powerStructure.factions.map((f) => f.faction), 'the hidden rows leave').toEqual(['Town Council']);
    expectTwin(town, ONE_WAY_LOG, now);
    for (const [entry, name, form] of ONE_WAY_PROBES) {
      const sql = (await head.q('select public._gallery_mask_text($1, $2::text[]) as m', [`[${form}]`, [name]]))[0].m;
      expect([sql, maskText(`[${form}]`, [name])], `${entry}: the two masks, alone`).toEqual([`[${MASK}]`, `[${MASK}]`]);
    }
  });
});
