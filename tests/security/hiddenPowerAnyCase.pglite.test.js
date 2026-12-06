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
 *     `_gallery_hidden_power_names`, `_gallery_public_chronicle_json`).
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
});

