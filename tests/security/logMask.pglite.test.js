/**
 * tests/security/logMask.pglite.test.js — THE EVENT LOG IS SERVED WITH THE SAME MASK AS THE RECORD.
 *
 * The guarantee: the event log is served with the same mask as the record: a hidden power's name is replaced
 * by the same phrase in every line. A hidden power is a `powerStructure.factions[]` row stamped `hidden: true`;
 * its names are the list the public sanitizer's root branch reads from the row's own record (a blank or
 * missing name masks nothing), and the phrase is the record's (`publicSafe.js :: HIDDEN_POWER_MASK`).
 *
 * Pinned here, on the WHOLE chain (215, the base, beside the head):
 *   - the real writers (`domain/events/applyEvent.js :: applyEvent`, the faction roster of
 *     `domain/events/targetRosters.js :: buildTargetOptions`) put a hidden power's name in a log line of a
 *     natural birth;
 *   - every road that serves the log to someone who is not the owner masks it: the gallery dossier
 *     (`get_gallery_dossier`) and a shared campaign map's members (`get_gallery_map`), as anon, and the page
 *     the players read through `src/lib/gallery.js` (`fetchPublicDossier`, `atRestDossier`);
 *   - the roads that serve no log line still serve none (the party link, its live read, the import);
 *   - a town with no hidden power, and a blank or missing name, are byte-equal to 215 on every road;
 *     the owner's own read and the owner's "Reveal DM" share are unchanged;
 *   - the JavaScript twin and the SQL agree on a shared set of cases;
 *   - one mutant per road (the mask removed there) reds that road;
 *   - 216 re-creates each reader from its latest body with one line changed, adds only its helpers, and the
 *     three functions 214 pinned keep their bodies.
 */
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { chainDb, MIGRATIONS_DIR, splitStatements } from './migrationChainPglite.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { applyEvent } from '../../src/domain/events/applyEvent.js';
import { buildTargetOptions } from '../../src/domain/events/targetRosters.js';
import * as publicSafe from '../../src/domain/display/publicSafe.js';
import { expectPresentThenAbsent } from '../helpers/anchoredNegatives.js';
import { writeShareVeil } from '../../src/domain/display/galleryVeil.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget — never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

// the players' page reads through src/lib/gallery.js; its supabase client answers from the head chain, as anon
const H = vi.hoisted(() => ({ rpc: null }));
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: { from: () => { throw new Error('rpc only'); }, rpc: (fn, args) => H.rpc(fn, args) },
}));
import { fetchPublicDossier, fetchGalleryMap, atRestDossier } from '../../src/lib/gallery.js';

const MASK = publicSafe.HIDDEN_POWER_MASK;
const files = readdirSync(MIGRATIONS_DIR).filter((f) => /^\d+.*\.sql$/.test(f)).sort();
const M216 = files.find((f) => f.startsWith('216_'));
const clone = (v) => JSON.parse(JSON.stringify(v));

/** The net-current `create or replace function public.<fn>(` statement of the files before `before` (or of one file). */
function statementOf(fn, { file = null, before = Infinity } = {}) {
  const re = new RegExp(`^\\s*(--[^\\n]*\\n\\s*)*create\\s+or\\s+replace\\s+function\\s+public\\.${fn}\\(`, 'i');
  let last = null;
  for (const f of file ? [file] : files.filter((x) => Number.parseInt(x, 10) < before)) {
    for (const stmt of splitStatements(readFileSync(join(MIGRATIONS_DIR, f), 'utf8'))) if (re.test(stmt)) last = stmt;
  }
  return last && last.replace(/^(\s*--[^\n]*\n)*\s*/, '');
}

/** The mask as the record applies it, written out here (not the twin): every string but an `id`. */
function masked(value, names) {
  if (typeof value === 'string') return names.reduce((t, n) => t.split(n).join(MASK), value);
  if (Array.isArray(value)) return value.map((v) => masked(v, names));
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, k === 'id' && typeof v === 'string' ? v : masked(v, names)]));
  }
  return value;
}

// ── the towns: natural births, the log written by the real writers ─────────────────────────────
const AT = (i) => `2026-12-0${1 + (i % 4)}T1${i}:00:00.000Z`;
const WRITERS = [
  ['IMPAIR_FACTION', { dimension: 'standing', severity: 0.5 }],
  ['RESTORE_FACTION', {}],
  ['EXPOSE_CORRUPTION', { severity: 0.7 }],
  ['CHANGE_RULING_POWER', { cause: 'coup' }],
];

/** Apply the writers to `target` the way the app does (one settlement threaded through), returning the log. */
function writeLog(settlement, target) {
  let s = settlement;
  const log = [];
  WRITERS.forEach(([type, payload], i) => {
    const r = applyEvent({ settlement: s, systemState: null, event: { id: `evt_lm_${i}`, type, targetId: target.id, payload, timestamp: AT(i) }, now: AT(i) });
    expect(r.veto, type).toBeNull();
    log.push(r.logEntry);
    s = r.nextSettlement;
  });
  // the two attribution strings the projection also lets out, written by hand
  log.push({ id: 'evt_lm_hand', appliedAt: AT(5), narrativeSummary: 'The party met an envoy.', cause: `a word from ${target.name}`, partyCaused: true,
    event: { id: 'evt_lm_hand', type: 'ADD_NPC', cause: `sent by ${target.name}`, partyCaused: true } });
  return log;
}

const HID_BIRTH = generateSettlementPipeline({ settType: 'city' }, null, { seed: 'logmask-city-17', customContent: {} });
const HIDDEN = (HID_BIRTH.powerStructure?.factions || []).filter((f) => f.hidden === true).map((f) => f.faction);
const HID_TARGET = buildTargetOptions(HID_BIRTH, 'factions').find((o) => o.name === HIDDEN[0]);
const HID_LOG = HID_TARGET ? writeLog(HID_BIRTH, HID_TARGET) : [];

const PLAIN_BIRTH = generateSettlementPipeline({ settType: 'town' }, null, { seed: 'logmask-town-0', customContent: {} });
// a power that does not already govern (CHANGE_RULING_POWER refuses the governing one)
const PLAIN_TARGET = buildTargetOptions(PLAIN_BIRTH, 'factions')
  .find((o) => !applyEvent({ settlement: PLAIN_BIRTH, systemState: null, event: { id: 'probe', type: 'CHANGE_RULING_POWER', targetId: o.id, payload: { cause: 'coup' } }, now: AT(0) }).veto);
const PLAIN_LOG = writeLog(PLAIN_BIRTH, PLAIN_TARGET);

// a hand-made town whose hidden rows have blank or missing names, its log naming those blanks
const BLANKS = [' ', ' ', '　 \t', ''];
const BLANK_TOWN = {
  name: 'Blankford', tier: 'village',
  powerStructure: { factions: [
    ...BLANKS.map((b, i) => ({ faction: b, power: 5 + i, hidden: true })),
    { power: 3, hidden: true }, { faction: 42, power: 2, hidden: true },
    { faction: 'The Open Guild', power: 9, hidden: 'true' }, { faction: 'The Mill Board', power: 7 },
  ] },
};
const BLANK_LOG = [
  { id: 'b1', appliedAt: AT(1), narrativeSummary: 'A  quiet day　 \tpassed. 42.', cause: ' ' },
  { id: 'b2', appliedAt: AT(2), narrativeSummary: 'The Open Guild and The Mill Board met.', event: { id: 'b2', type: 'BROKERED_ALLIANCE', cause: ' ' } },
];

const OWNER = '00000000-0000-0000-0000-000000002160';
const ROWS = [
  // [id, public slug, data, log, share_dm, unlisted slug]
  ['00000000-0000-0000-0000-0000000216a1', 'lm-hidden', HID_BIRTH, HID_LOG, false, 'lm-hidden-link'],
  ['00000000-0000-0000-0000-0000000216a2', 'lm-hidden-dm', HID_BIRTH, HID_LOG, true, null],
  ['00000000-0000-0000-0000-0000000216a3', 'lm-plain', PLAIN_BIRTH, PLAIN_LOG, false, 'lm-plain-link'],
  ['00000000-0000-0000-0000-0000000216a4', 'lm-blank', BLANK_TOWN, BLANK_LOG, false, null],
];
const MEMBERS = [ROWS[0][0], ROWS[2][0], ROWS[3][0]];

async function boot(through) {
  const { db } = await chainDb({ through });
  const q = async (sql, args = []) => (await db.query(sql, args)).rows;
  await q('insert into auth.users(id) values ($1)', [OWNER]);
  await q('insert into public.profiles(id) values ($1) on conflict do nothing', [OWNER]);
  await q("update public.profiles set tier = 'premium' where id = $1", [OWNER]); // four saves and a map
  // the hosted default privileges grant a signed-in user the table; row level security decides the rows (the replay grants none)
  await q('grant select on public.settlements to authenticated');
  for (const [id, slug, data, log, shareDm, link] of ROWS) {
    await q(`insert into public.settlements(id, user_id, name, tier, data, campaign_state, is_public, public_slug, gallery_share_dm, unlisted_slug, visibility)
      values ($1, $2, $3, 'town', $4::jsonb, $5::jsonb, true, $6, $7, $8, case when $8::text is null then 'public' else 'unlisted' end)`,
    [id, OWNER, data.name || 'T', JSON.stringify(data), JSON.stringify({ eventLog: log }), slug, shareDm, link]);
  }
  await q(`insert into public.saved_maps (user_id, name, share_kind, gallery_share_campaign, map_data, is_public, public_slug)
    values ($1, 'Realm', 'map_with_campaign', true, $2::jsonb, true, 'lm-map')`, [OWNER, JSON.stringify({ campaign: { settlementIds: MEMBERS } })]);
  const as = async (role, uid, fn) => {
    await db.exec(`set test.uid = '${uid}'`);
    await db.exec(`set role ${role}`);
    try { return await fn(); } finally { await db.exec('reset role'); await db.exec("set test.uid = ''"); }
  };
  const anon = (fn) => as('anon', '', fn);
  const dossier = (slug) => anon(async () => (await q('select * from public.get_gallery_dossier($1)', [slug]))[0]);
  const map = () => anon(async () => (await q("select public.get_gallery_map('lm-map') as out"))[0].out);
  const member = async (id) => (await map()).members.find((m) => m.old_id === id);
  const link = (slug) => anon(async () => (await q('select public.get_unlisted_dossier($1) as d', [slug]))[0].d);
  return { db, q, as, anon, dossier, map, member, link };
}

/** A served answer less what each boot mints at its own insert: the two times and the author's minted name. */
const untimed = (row) => { const { published_at: _p, updated_at: _u, author_name: _n, ...rest } = row; return rest; };

/** Where two serialized answers first part (the message of a byte-equality). */
const firstDiff = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i += 1; return `first difference at ${i}: …${a.slice(Math.max(0, i - 80), i + 80)}… vs …${b.slice(Math.max(0, i - 80), i + 80)}…`; };
/** Byte-equality of two answers, its message naming where they part. */
const sameBytes = (now, was, label = '') => { const [a, b] = [JSON.stringify(now), JSON.stringify(was)]; expect(a, `${label} ${a === b ? '' : firstDiff(a, b)}`).toBe(b); };

/** The supabase client of src/lib/gallery.js, answering from `w` as anon. */
const rpcOn = (w) => async (fn, args) => {
  if (fn === 'get_gallery_dossier') return { data: await w.anon(async () => w.q('select * from public.get_gallery_dossier($1)', [args.dossier_slug])), error: null };
  if (fn === 'get_gallery_map') return { data: await w.anon(async () => (await w.q('select public.get_gallery_map($1) as out', [args.p_slug]))[0].out), error: null };
  return { data: null, error: null }; // votes, reactions, more-by-creator, the view bump: decorations the page swallows
};

it('the head has a 216 (the cure is present)', () => {
  expect(M216, '216_*.sql').toBeTruthy();
});

it('a real writer names a hidden power in a log line of a natural birth (the roster offers the hidden row)', () => {
  expect(HIDDEN.length, 'anchored: the birth carries a hidden power').toBeGreaterThan(0);
  expect(HID_TARGET, 'the faction roster offers the hidden row').toBeTruthy();
  const named = HID_LOG.filter((e) => typeof e.narrativeSummary === 'string' && e.narrativeSummary.includes(HIDDEN[0]));
  expect(named.map((e) => e.event.type)).toEqual(WRITERS.map(([t]) => t));
  expect((PLAIN_BIRTH.powerStructure?.factions || []).filter((f) => f.hidden === true), 'the control birth carries none').toEqual([]);
}, 120_000);

describe('216 on the whole chain', () => {
  let base;
  let head;
  beforeAll(async () => { base = await boot(215); }, PGLITE_BOOT_TIMEOUT_MS);
  beforeAll(async () => { head = await boot(Infinity); H.rpc = rpcOn(head); }, PGLITE_BOOT_TIMEOUT_MS);

  it('the gallery dossier serves each line with the hidden name masked, as the record is', async () => {
    const [was, now] = [await base.dossier('lm-hidden'), await head.dossier('lm-hidden')];
    expectPresentThenAbsent(JSON.stringify(HID_BIRTH), JSON.stringify(was.data), HIDDEN[0]); // the record withholds the name at 215
    expectPresentThenAbsent(JSON.stringify(was.chronicle), JSON.stringify(now.chronicle), HIDDEN[0]);
    expect(now.chronicle).toEqual(masked(was.chronicle, HIDDEN));
    expect(JSON.stringify(now.chronicle)).toContain(`${MASK} lost standing.`);
    const { chronicle: _a, ...restNow } = untimed(now);
    const { chronicle: _b, ...restWas } = untimed(was);
    expect(restNow).toEqual(restWas); // nothing else of the row moved
  });

  it("a shared campaign map's member serves each line masked", async () => {
    const [was, now] = [await base.member(ROWS[0][0]), await head.member(ROWS[0][0])];
    expectPresentThenAbsent(JSON.stringify(was.chronicle), JSON.stringify(now.chronicle), HIDDEN[0]);
    expect(now.chronicle).toEqual(masked(was.chronicle, HIDDEN));
    expect({ ...now, chronicle: null }).toEqual({ ...was, chronicle: null });
  });

  it("the players' page (src/lib/gallery.js) prints the mask: the gallery page and the campaign member page", async () => {
    const page = await fetchPublicDossier('lm-hidden');
    const lines = page.chronicle.map((e) => e.narrativeSummary);
    expect(lines).toContain(`${MASK} lost standing.`);
    // anchored: the page's chronicle holds the masked line asserted just above
    expect(JSON.stringify(page.chronicle)).not.toContain(HIDDEN[0]);
    const detail = await fetchGalleryMap('lm-map');
    const m = detail.members.find((x) => x.old_id === ROWS[0][0]);
    const atRest = atRestDossier({ name: m.name, tier: m.tier, data: m.settlement, chronicle: m.chronicle });
    expect(atRest.chronicle.map((e) => e.narrativeSummary)).toContain(`${MASK} recovered.`);
    // anchored: the member page's chronicle holds the masked line asserted just above
    expect(JSON.stringify(atRest.chronicle)).not.toContain(HIDDEN[0]);
  });

  it('the roads that serve no log line still serve none: the party link, its live read, the import', async () => {
    for (const w of [base, head]) {
      const served = await w.link('lm-hidden-link');
      expect(Object.keys(served).sort()).toEqual(['author_name', 'dossier', 'gallery_member_overrides', 'gallery_share_dm', 'id', 'is_owner', 'live', 'name', 'slug', 'tier', 'unlisted']);
      expectPresentThenAbsent(JSON.stringify(HID_LOG), JSON.stringify(served), HIDDEN[0]);
      const v = await w.anon(async () => (await w.q("select public.get_unlisted_dossier_version('lm-hidden-link') as v"))[0].v);
      expect(v).toBeNull(); // the switch is off: one opaque value or null, never text
      const cols = (await w.q("select pg_get_function_result('public.import_gallery_dossier(text)'::regprocedure) as r"))[0].r;
      expect(cols).toBe('TABLE(id uuid, name text, tier text, data jsonb)');
    }
  });

  it('a town with no hidden power, and blank or missing names, are byte-equal to 215 on every road', async () => {
    for (const slug of ['lm-plain', 'lm-blank']) sameBytes(untimed(await head.dossier(slug)), untimed(await base.dossier(slug)), slug);
    for (const id of [ROWS[2][0], ROWS[3][0]]) sameBytes(await head.member(id), await base.member(id), id);
    sameBytes(untimed(await head.link('lm-plain-link')), untimed(await base.link('lm-plain-link')), 'the party link');
    const blank = await head.dossier('lm-blank');
    expect(blank.chronicle.map((e) => e.narrativeSummary)).toEqual(BLANK_LOG.map((e) => e.narrativeSummary));
    expect(JSON.stringify(blank.chronicle), 'anchored: the blank lines are served whole').toContain('The Open Guild');
  });

  it('the owner\'s "Reveal DM" share serves the log as it serves the record: unmasked, as at 215', async () => {
    const [was, now] = [await base.dossier('lm-hidden-dm'), await head.dossier('lm-hidden-dm')];
    expect(JSON.stringify(now.data), 'anchored: the revealed record names the power').toContain(HIDDEN[0]);
    sameBytes(untimed(now), untimed(was), 'Reveal DM');
  });

  it("the owner's own read of the row is unchanged (the raw log, the name in it)", async () => {
    for (const w of [base, head]) {
      const own = await w.as('authenticated', OWNER, async () => (await w.q('select campaign_state from public.settlements where id = $1', [ROWS[0][0]]))[0]);
      expect(own.campaign_state).toEqual(clone({ eventLog: HID_LOG }));
      expect(JSON.stringify(own.campaign_state)).toContain(`${HIDDEN[0]} lost standing.`);
    }
  });

  describe("the door's own defence (src/lib/gallery.js :: sanitizeDossier)", () => {
    /** The page the door makes of one row, served as get_gallery_dossier's answer. */
    const pageOf = async (row) => {
      const served = H.rpc;
      H.rpc = async (fn) => (fn === 'get_gallery_dossier' ? { data: [row], error: null } : { data: null, error: null });
      try { return await fetchPublicDossier(row.public_slug); } finally { H.rpc = served; }
    };
    // the door's own key order (gallery.js :: sanitizeChronicle re-states each entry in its allowlist's order)
    const pick = (o, keys) => Object.fromEntries(keys.filter((k) => o[k] !== undefined).map((k) => [k, o[k]]));
    const doorShape = (list) => list.map((e) => ({ ...pick(e, ['id', 'appliedAt', 'timestamp', 'narrativeSummary', 'cause', 'partyCaused']),
      ...(e.event ? { event: pick(e.event, ['id', 'type', 'cause', 'partyCaused']) } : {}) }));
    const frozen = (row) => ({ ...row, gallery_member_overrides: writeShareVeil({}, [], { mode: 'snapshot', at: '2026-12-31T00:00:00.000Z', snapshot: row.data }) });

    it('a served row (with and without a hidden power, live and frozen) comes out with the chronicle it was served', async () => {
      for (const slug of ['lm-hidden', 'lm-plain', 'lm-blank']) {
        const row = await head.dossier(slug);
        expect(row.chronicle.length, `anchored: ${slug} serves lines`).toBeGreaterThan(0);
        sameBytes((await pageOf(row)).chronicle, doorShape(row.chronicle), `${slug} live`);
        sameBytes((await pageOf(frozen(row))).chronicle, doorShape(row.chronicle), `${slug} frozen`);
      }
    });

    it("a row holding an owner's record is masked there; under \"Reveal DM\" it is served as the record is", async () => {
      const row = { ...(await base.dossier('lm-hidden')), data: clone(HID_BIRTH) };
      expect(JSON.stringify(row.chronicle), "anchored: the row's lines name the power").toContain(HIDDEN[0]);
      const page = await pageOf(row);
      expectPresentThenAbsent(JSON.stringify(row.chronicle), JSON.stringify(page.chronicle), HIDDEN[0]);
      sameBytes(page.chronicle, doorShape(masked(row.chronicle, HIDDEN)), 'masked');
      const revealed = await pageOf({ ...row, gallery_share_dm: true });
      sameBytes(revealed.chronicle, doorShape(row.chronicle), 'Reveal DM');
    });
  });

  describe('the JavaScript twin and the SQL agree', () => {
    const f = (faction, hidden = true) => ({ faction, power: 5, hidden });
    const rec = (...rows) => ({ name: 'Case', powerStructure: { factions: rows } });
    const line = (id, text, extra = {}) => ({ id, appliedAt: '2026-12-01T10:00:00.000Z', timestamp: '2026-12-01T10:00:00.000Z', narrativeSummary: text, cause: text, partyCaused: true, event: { id, type: 'IMPAIR_FACTION', cause: text, partyCaused: false }, extraKey: 'dropped', ...extra });
    const CASES = [
      ['overlapping names', rec(f('Bloc'), f('The Independent Bloc'), f('Guild', false)), [line('o1', 'The Independent Bloc and the Bloc meet the Guild.')]],
      ['a name that is digits, against ids and times', rec(f('1')), [line('1', 'Room 101 at 1'), line('e-1', 'x')]],
      ['pattern characters', rec(f('100% _Wolves_ \\ a.b*c(d)')), [line('p1', 'The 100% _Wolves_ \\ a.b*c(d) rode; 100% _Wolves_ \\ a.b*c(d).')]],
      ['unicode, astral included', rec(f('Ørsted’s Ćirkel 🜂'), f('ab c')), [line('u1', 'Ørsted’s Ćirkel 🜂 and ab c, not ab c.')]],
      ['blank, missing and non-string names; a non-boolean stamp', rec(f(' '), f(' '), f('　'), f(''), { hidden: true }, f(42), f('Quiet', 'true')), [line('b1', '  　 42 Quiet')]],
      ['a name held twice', rec(f('Twin'), f('Twin')), [line('t1', 'Twin and Twin')]],
      ['equal lengths', rec(f('abc'), f('abd')), [line('l1', 'abcabd abdabc')]],
      ['no power structure', { name: 'Bare' }, [line('n1', 'nothing')]],
      ['a record that is not an object', null, [line('n2', 'nothing')]],
      ['more than fifty lines', rec(f('Shade')), Array.from({ length: 60 }, (_, i) => line(`s${i}`, `Shade ${i}`))],
      ['entries not an array', rec(f('Shade')), { not: 'an array' }],
      ['non-object entries', rec(f('Shade')), ['Shade', 7, null, line('k1', 'Shade')]],
    ];
    for (const [label, record, entries] of CASES) {
      it(label, async () => {
        const [{ sql, projected }] = await head.q(`select public._gallery_public_chronicle_json($1::jsonb, $2::jsonb) as sql,
          public._gallery_chronicle_json($1::jsonb) as projected`, [JSON.stringify(entries), record === null ? null : JSON.stringify(record)]);
        expect(typeof publicSafe.maskChronicleHiddenNames, 'the twin is exported').toBe('function');
        expect(publicSafe.maskChronicleHiddenNames(projected, record)).toEqual(sql);
      });
    }
    it('the names are the root branch\'s list (the record masks exactly these)', async () => {
      for (const [, record] of CASES) {
        if (record === null) continue;
        const [{ names }] = await head.q('select public._gallery_hidden_power_names($1::jsonb) as names', [JSON.stringify(record)]);
        const expected = [...new Set((record.powerStructure?.factions || []).filter((r) => r.hidden === true && typeof r.faction === 'string' && /\S/.test(r.faction)).map((r) => r.faction))];
        expect([...names].sort()).toEqual(expected.sort());
      }
    });
  });

  describe('one mutant per road: the mask removed there reds that road', () => {
    const strip = (stmt) => stmt.replace(/public\._gallery_public_chronicle_json\(s\.campaign_state -> 'eventLog', [^)]*?(\bend|s\.data)\)/, "public._gallery_chronicle_json(s.campaign_state -> 'eventLog')");
    for (const [fn, leaks] of [
      ['get_gallery_dossier', async () => JSON.stringify((await head.dossier('lm-hidden')).chronicle)],
      ['get_gallery_map', async () => JSON.stringify((await head.member(ROWS[0][0])).chronicle)],
    ]) {
      it(fn, async () => {
        const cure = M216 && statementOf(fn, { file: M216 });
        expect(cure, `216 re-creates ${fn}`).toBeTruthy();
        const mutant = strip(cure);
        expect(mutant).not.toBe(cure);
        expect(await leaks()).not.toContain(HIDDEN[0]); // anchored: the same read is shown to carry the name under the mutant below
        await head.db.exec(mutant);
        try { expect(await leaks()).toContain(HIDDEN[0]); } finally { await head.db.exec(cure); }
        expect(await leaks()).toContain(MASK);
      });
    }
  });

  it('216 re-creates each reader from its latest body with one line changed, and adds only its helpers', async () => {
    for (const fn of ['get_gallery_dossier', 'get_gallery_map']) {
      const prior = statementOf(fn, { before: 216 }).split('\n');
      const cure = (M216 && statementOf(fn, { file: M216 }) || '').split('\n');
      expect(cure.length, fn).toBe(prior.length);
      const moved = prior.map((l, i) => [l, cure[i]]).filter(([a, b]) => a !== b);
      expect(moved.length, `${fn}: exactly one line moves`).toBe(1);
      expect(moved[0][0]).toMatch(/public\._gallery_chronicle_json\(s\.campaign_state -> 'eventLog'\)/);
      expect(moved[0][1]).toMatch(/public\._gallery_public_chronicle_json\(s\.campaign_state -> 'eventLog', /);
    }
    const defs = async (w) => new Map((await w.q(`select p.oid::regprocedure::text as sig, md5(pg_get_functiondef(p.oid)) as h, md5(p.prosrc) as src,
        p.proacl::text as acl, p.prosecdef, p.provolatile, p.proconfig::text as cfg
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.prokind = 'f'`)).map((r) => [r.sig, r]));
    const [was, now] = [await defs(base), await defs(head)];
    expect([...now.keys()].filter((k) => !was.has(k)).sort()).toEqual(['_gallery_hidden_power_names(jsonb)', '_gallery_public_chronicle_json(jsonb,jsonb)']);
    expect([...was.keys()].filter((k) => !now.has(k))).toEqual([]);
    expect([...was.keys()].filter((k) => was.get(k).h !== now.get(k).h).sort()).toEqual(['get_gallery_dossier(text)', 'get_gallery_map(text)']);
    for (const reader of ['get_gallery_dossier(text)', 'get_gallery_map(text)']) {
      for (const field of ['acl', 'prosecdef', 'provolatile', 'cfg']) expect(now.get(reader)[field], `${reader} ${field}`).toEqual(was.get(reader)[field]);
    }
    // the three 214 pinned, measured on the base by md5(prosrc), unmoved
    const src = (w, name) => [...w.entries()].filter(([k]) => k.startsWith(`${name}(`)).map(([, r]) => r.src);
    for (const [name, md5] of [['_gallery_sanitize_public_json', '2c19b94ab082b77d0a9af0792600c5ce'],
      ['_gallery_carry_tie_role', '380c4460cd4815f24c832f015e2fc5d3'], ['_gallery_apply_member_overrides', '3d3152f71cc1272eae281fd8fdf21099']]) {
      expect(src(was, name), `${name} at 215`).toEqual([md5]);
      expect(src(now, name), `${name} at the head`).toEqual([md5]);
    }
    for (const helper of ['_gallery_hidden_power_names(jsonb)', '_gallery_public_chronicle_json(jsonb,jsonb)']) {
      expect(now.get(helper).acl, `${helper}: no client role executes it`).not.toMatch(/(^|[{,])(anon|authenticated)?=X/);
    }
  });
});
