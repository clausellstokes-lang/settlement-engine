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
 *   - every name is masked in two forms: the name, and the form a writer prints (events/registry.js :: labelOf);
 *   - a line of a power event whose raw target is no power the public record shows is masked by that target, so a
 *     hidden power's FORMER name is masked too (the store's own path: canon, uncanonize, rename, canonize);
 *   - the power events are pinned to the registry, and no other event writer names a power (a census);
 *   - a shared map serves a member's log only when the member is canon by 105's own condition;
 *   - 216 re-creates each reader from its latest body with the lines it names changed, adds only its helpers, and
 *     the three functions 214 pinned keep their bodies.
 */
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { chainDb, MIGRATIONS_DIR, splitStatements } from './migrationChainPglite.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { applyEvent } from '../../src/domain/events/applyEvent.js';
import { buildTargetOptions } from '../../src/domain/events/targetRosters.js';
import * as publicSafe from '../../src/domain/display/publicSafe.js';
import { factionDisplayNameOf } from '../../src/domain/factionRefs.js';
import { expectPresentThenAbsent } from '../helpers/anchoredNegatives.js';
import { writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { EVENT_REGISTRY, EVENT_TYPES } from '../../src/domain/events/registry.js';
import { AFFORDANCE_MANIFEST, buildTargetOptions as composerTargets } from '../../src/domain/events/affordanceManifest.js';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { execFileSync } from 'node:child_process';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget — never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

// the players' page reads through src/lib/gallery.js; its supabase client answers from the head chain, as anon
const H = vi.hoisted(() => ({ rpc: null }));
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: { from: () => { throw new Error('rpc only'); }, rpc: (fn, args) => H.rpc(fn, args) },
}));
// the store's persistence seam stays quiet (as tests/store/uncanonizeTombstone.test.js)
vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), save: vi.fn(() => Promise.resolve('x')), isConfigured: false } }));
import { fetchPublicDossier, fetchGalleryMap, atRestDossier } from '../../src/lib/gallery.js';
import { createSettlementSlice } from '../../src/store/settlementSlice.js';

const MASK = publicSafe.HIDDEN_POWER_MASK;
const files = readdirSync(MIGRATIONS_DIR).filter((f) => /^\d+.*\.sql$/.test(f)).sort();
const M216 = files.find((f) => f.startsWith('216_'));
const clone = (v) => JSON.parse(JSON.stringify(v));

/** The net-current `create or replace function public.<fn>(` statement of the files before `before` (or of one file). */
function statementOf(fn, { file = null, before = Infinity } = {}) {
  const re = new RegExp(`^create\\s+or\\s+replace\\s+function\\s+public\\.${fn}\\(`, 'm');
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
const CANON = (eventLog) => ({ phase: 'canon', canonizedAt: '2026-11-30T00:00:00.000Z', eventLog });
const ROWS = [
  // [id, public slug, data, campaign_state, share_dm, unlisted slug]
  ['00000000-0000-0000-0000-0000000216a1', 'lm-hidden', HID_BIRTH, CANON(HID_LOG), false, 'lm-hidden-link'],
  ['00000000-0000-0000-0000-0000000216a2', 'lm-hidden-dm', HID_BIRTH, CANON(HID_LOG), true, null],
  ['00000000-0000-0000-0000-0000000216a3', 'lm-plain', PLAIN_BIRTH, CANON(PLAIN_LOG), false, 'lm-plain-link'],
  ['00000000-0000-0000-0000-0000000216a4', 'lm-blank', BLANK_TOWN, CANON(BLANK_LOG), false, null],
  // map members only (not on the gallery): each way 105 calls a town canon, a plain draft, and no state at all
  ['00000000-0000-0000-0000-0000000216b1', null, HID_BIRTH, { phase: 'draft', eventLog: HID_LOG }, false, null],
  ['00000000-0000-0000-0000-0000000216b2', null, HID_BIRTH, { canonizedAt: '2026-11-30T00:00:00.000Z', eventLog: HID_LOG }, false, null],
  ['00000000-0000-0000-0000-0000000216b3', null, HID_BIRTH, { worldState: { canonizedAt: '2026-11-30T00:00:00.000Z' }, eventLog: HID_LOG }, false, null],
  ['00000000-0000-0000-0000-0000000216b4', null, HID_BIRTH, null, false, null],
];
const [DRAFT_M, STATE_CANON_M, WORLD_CANON_M, NULL_M] = ROWS.slice(4).map((r) => r[0]);
const MEMBERS = [ROWS[0][0], ROWS[2][0], ROWS[3][0], DRAFT_M, STATE_CANON_M, WORLD_CANON_M, NULL_M];

async function boot(through) {
  const { db } = await chainDb({ through });
  const q = async (sql, args = []) => (await db.query(sql, args)).rows;
  await q('insert into auth.users(id) values ($1)', [OWNER]);
  await q('insert into public.profiles(id) values ($1) on conflict do nothing', [OWNER]);
  await q("update public.profiles set tier = 'premium' where id = $1", [OWNER]); // four saves and a map
  // the hosted default privileges grant a signed-in user the table; row level security decides the rows (the replay grants none)
  await q('grant select on public.settlements to authenticated');
  // 222 (one way at a time): each row is stored shared in the Gallery (or not shared); a row with a players' link moves to
  // that link for each read of the link road and back after it (onLink), so every road reads the same stored town.
  const linked = new Map();
  for (const [id, slug, data, state, shareDm, link] of ROWS) {
    await q(`insert into public.settlements(id, user_id, name, tier, data, campaign_state, is_public, public_slug, gallery_share_dm, unlisted_slug, visibility)
      values ($1, $2, $3, 'town', $4::jsonb, $5::jsonb, $6::text is not null, $6, $7, null, 'public')`,
    [id, OWNER, data.name || 'T', JSON.stringify(data), state === null ? null : JSON.stringify(state), slug, shareDm]);
    if (link) linked.set(link, { id, listed: slug !== null });
  }
  const onLink = async (slug, fn) => {
    const row = linked.get(slug);
    if (!row) return fn();
    await q(`update public.settlements set is_public = false, unlisted_slug = $2, visibility = 'unlisted' where id = $1`, [row.id, slug]);
    try { return await fn(); } finally {
      await q(`update public.settlements set unlisted_slug = null, visibility = 'public', is_public = $2 where id = $1`, [row.id, row.listed]);
    }
  };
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
  const link = (slug) => onLink(slug, () => anon(async () => (await q('select public.get_unlisted_dossier($1) as d', [slug]))[0].d));
  return { db, q, as, anon, dossier, map, member, link, onLink };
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
  beforeAll(async () => { head = await boot(216); H.rpc = rpcOn(head); }, PGLITE_BOOT_TIMEOUT_MS); // 216 itself (217, SERVER-VEIL, re-states the sanitizer and three of 216's helpers)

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

  it("the players' page (src/lib/gallery.js) prints the mask on the campaign member page, and the gallery page no line", async () => {
    const page = await fetchPublicDossier('lm-hidden');
    // RE-AIMED (CHRONICLE 1, D; the owner's word of 2026-12-23): no shared page serves a chronicle, whatever its answer holds; the member's page holds the masked line
    expect(page.chronicle).toEqual([]);
    const detail = await fetchGalleryMap('lm-map');
    const m = detail.members.find((x) => x.old_id === ROWS[0][0]);
    const atRest = atRestDossier({ name: m.name, tier: m.tier, data: m.settlement, chronicle: m.chronicle });
    expect(atRest.chronicle.map((e) => e.narrativeSummary)).toEqual(expect.arrayContaining([`${MASK} recovered.`, `${MASK} lost standing.`]));
    // anchored: the member page's chronicle holds the masked line asserted just above
    expect(JSON.stringify(atRest.chronicle)).not.toContain(HIDDEN[0]);
  });

  it('the roads that serve no log line still serve none: the party link, its live read, the import', async () => {
    for (const w of [base, head]) {
      const served = await w.link('lm-hidden-link');
      expect(Object.keys(served).sort()).toEqual(['author_name', 'dossier', 'gallery_member_overrides', 'gallery_share_dm', 'id', 'is_owner', 'live', 'name', 'slug', 'tier', 'unlisted']);
      expectPresentThenAbsent(JSON.stringify(HID_LOG), JSON.stringify(served), HIDDEN[0]);
      const v = await w.onLink('lm-hidden-link', () => w.anon(async () => (await w.q("select public.get_unlisted_dossier_version('lm-hidden-link') as v"))[0].v));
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
      expect(own.campaign_state).toEqual(clone(CANON(HID_LOG)));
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

    // RE-AIMED (CHRONICLE 1, D; the owner's word of 2026-12-23): no shared page serves a chronicle: the door is asked by the road that keeps the log (a shared
    // map's member), and the page of the same row, live and frozen, holds none
    it('a served row (with and without a hidden power) comes out with the chronicle it was served on the member\'s road, and with none on the page, live and frozen', async () => {
      for (const slug of ['lm-hidden', 'lm-plain', 'lm-blank']) {
        const row = await head.dossier(slug);
        expect(row.chronicle.length, `anchored: ${slug} serves lines`).toBeGreaterThan(0);
        sameBytes(atRestDossier(row).chronicle, doorShape(row.chronicle), `${slug} live`);
        expect([(await pageOf(row)).chronicle, (await pageOf(frozen(row))).chronicle], `${slug}: the page`).toEqual([[], []]);
      }
    });

    it("a row holding an owner's record is masked there; under \"Reveal DM\" it is served as the record is", async () => {
      const row = { ...(await base.dossier('lm-hidden')), data: clone(HID_BIRTH) };
      expect(JSON.stringify(row.chronicle), "anchored: the row's lines name the power").toContain(HIDDEN[0]);
      const page = atRestDossier(row);
      expect((await pageOf(row)).chronicle, 'the page of the same row').toEqual([]);
      expectPresentThenAbsent(JSON.stringify(row.chronicle), JSON.stringify(page.chronicle), HIDDEN[0]);
      sameBytes(page.chronicle, doorShape(masked(row.chronicle, HIDDEN)), 'masked');
      const revealed = atRestDossier({ ...row, gallery_share_dm: true });
      expect((await pageOf({ ...row, gallery_share_dm: true })).chronicle).toEqual([]);
      sameBytes(revealed.chronicle, doorShape(row.chronicle), 'Reveal DM');
    });
  });

  describe('the JavaScript twin and the SQL agree', () => {
    // SERVER-VEIL 2: the client's twin is the NET-CURRENT SQL's (217 re-states 216's helpers and reads each power's name by the
    // estate's one rule, factionRefs.js :: factionDisplayNameOf, where 216 read a string `faction`), so the twin is read there
    let net;
    beforeAll(async () => { net = await boot(); }, PGLITE_BOOT_TIMEOUT_MS);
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
      ['printed forms', rec(f('st. Clair'), f('grey_hand'), f('Ring.x'), f('Ends with.')), [line('f1', 'Clair and Grey hand and X; st. Clair, grey_hand, Ring.x, Ends with.')]],
      ['a power event naming a former or a public power, and the rest', rec(f('Now Hidden'), f('Open Hall', false)), [
        { ...line('t1', 'Old Name lost standing.'), event: { id: 't1', type: 'IMPAIR_FACTION', targetId: 'Old Name' } },
        { ...line('t2', 'Open Hall lost standing.'), event: { id: 't2', type: 'IMPAIR_FACTION', targetId: 'Open Hall' } },
        { ...line('t3', 'old.name_x recovered.'), event: { id: 't3', type: 'RESTORE_FACTION', targetId: 'old.name_x' } },
        { ...line('t4', 'A new power, Fresh Ones, has formed.'), event: { id: 't4', type: 'ADD_FACTION', targetId: 'Fresh Ones' } },
        { ...line('t5', 'Old Name met Now Hidden.'), event: { id: 't5', type: 'ADD_NPC', targetId: 'Old Name' } },
        { ...line('t6', 'Old Name took power.'), event: { id: 't6', type: 'CHANGE_RULING_POWER', targetId: 42 } },
        { ...line('t7', 'Old Name took power.'), event: 'CHANGE_RULING_POWER' },
      ]],
    ];
    for (const [label, record, entries] of CASES) {
      it(label, async () => {
        const [{ sql, projected }] = await net.q(`select public._gallery_public_chronicle_json($1::jsonb, $2::jsonb) as sql,
          public._gallery_chronicle_json($1::jsonb) as projected`, [JSON.stringify(entries), record === null ? null : JSON.stringify(record)]);
        expect(typeof publicSafe.maskChronicleHiddenNames, 'the twin is exported').toBe('function');
        expect(publicSafe.maskChronicleHiddenNames(projected, record, entries)).toEqual(sql);
      });
    }
    it('the names are the root branch\'s list (the record masks exactly these)', async () => {
      for (const [, record] of CASES) {
        if (record === null) continue;
        const [{ names }] = await net.q('select public._gallery_hidden_power_names($1::jsonb) as names', [JSON.stringify(record)]);
        const expected = [...new Set((record.powerStructure?.factions || []).filter((r) => r.hidden === true).map(factionDisplayNameOf).filter(Boolean))];
        expect([...names].sort()).toEqual(expected.sort());
      }
    });
  });


  describe('F1: every name in two forms (the name, and the form a writer prints)', () => {
    const AWKWARD = ['st. Clair', 'St. Clair', 'grey_hand', 'lowercase start', 'Ring.x', 'Ends with.', 'a.b_c.d_e', '_', 'The Independent Bloc'];
    const writerForm = (n) => EVENT_REGISTRY.RESTORE_FACTION.narrate({ type: 'RESTORE_FACTION', targetId: n }).replace(/ recovered\.$/, '');
    it("the SQL's printed form is the registry's labelOf, the awkward names included", async () => {
      for (const n of AWKWARD) {
        const [{ label }] = await head.q('select public._gallery_power_label($1) as label', [n]);
        expect(label, n).toBe(writerForm(n));
      }
      expect(writerForm('Ring.x'), 'anchored: a one-letter last segment').toBe('X');
      expect(writerForm('Ends with.'), 'anchored: a name ending in "." prints nothing').toBe('');
    });
    it('a hidden power under an awkward name: every form its writer prints is masked (the one-letter case included)', async () => {
      for (const n of ['st. Clair', 'grey_hand', 'Ring.x', 'Ends with.', 'lowercase start']) {
        const town = { name: 'Awkford', tier: 'village', powerStructure: { factions: [{ faction: n, power: 5, hidden: true }, { faction: 'Open Hall', power: 6 }] }, npcs: [], institutions: [] };
        const r = applyEvent({ settlement: town, systemState: null, event: { id: 'aw1', type: 'IMPAIR_FACTION', targetId: n, payload: { dimension: 'standing' } }, now: AT(1) });
        const printed = writerForm(n);
        expect(r.logEntry.narrativeSummary, `anchored: the writer prints ${n}`).toBe(`${printed} lost standing.`);
        const [{ out }] = await head.q('select public._gallery_public_chronicle_json($1::jsonb, $2::jsonb) as out', [JSON.stringify([r.logEntry]), JSON.stringify(town)]);
        const said = out[0].narrativeSummary;
        if (/\S/.test(printed)) expect(said, n).toBe(`${MASK} lost standing.`);
        else expect(said, `${n}: a blank form, nothing printed and nothing to mask`).toBe(' lost standing.');
      }
    });
  });

  describe("F2: a hidden power's former name, by the store's own path", () => {
    let tomb;
    beforeAll(async () => {
      const stub = () => ({ auth: { user: null, tier: 'free', loading: false }, config: { settType: 'city' }, institutionToggles: {}, categoryToggles: {}, goodsToggles: {},
        servicesToggles: {}, customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {} });
      const st = create(immer((...a) => ({ ...stub(), ...createSettlementSlice(...a) })));
      st.setState((x) => { x.settlement = clone(HID_BIRTH); x.activeSaveId = 'save-1'; x.phase = 'draft'; x.eventLog = []; x.lastSeed = 'logmask-city-17';
        x.savedSettlements = [{ id: 'save-1', name: HID_BIRTH.name, tier: HID_BIRTH.tier, settlement: clone(HID_BIRTH), campaignState: { phase: 'draft', eventLog: [] } }]; });
      st.getState().canonize();
      st.getState().applyEvent({ id: 'tomb-1', type: 'IMPAIR_FACTION', targetId: HID_TARGET.id, payload: { dimension: 'standing', severity: 0.5 } });
      st.getState().uncanonize();
      const i = st.getState().settlement.powerStructure.factions.findIndex((x) => x.faction === HIDDEN[0]);
      await st.getState().renameFaction(i, 'The Quiet Hand');
      await new Promise((r) => setTimeout(r, 300));
      st.getState().canonize();
      tomb = { record: clone(st.getState().settlement), log: clone(st.getState().eventLog) };
    }, 120_000);
    it('the restored line keeps the former name, and the served line masks it in both forms', async () => {
      expect(tomb.record.powerStructure.factions.filter((x) => x.hidden === true).map((x) => x.faction), 'anchored: renamed').toEqual(['The Quiet Hand']);
      expect(tomb.log.map((e) => e.narrativeSummary), 'anchored: the tombstone restored the line').toEqual([`${HIDDEN[0]} lost standing.`]);
      const [{ out }] = await head.q('select public._gallery_public_chronicle_json($1::jsonb, $2::jsonb) as out', [JSON.stringify(tomb.log), JSON.stringify(tomb.record)]);
      expectPresentThenAbsent(JSON.stringify(tomb.log), JSON.stringify(out), HIDDEN[0]);
      expect(out[0].narrativeSummary).toBe(`${MASK} lost standing.`);
      const projected = (await head.q('select public._gallery_chronicle_json($1::jsonb) as p', [JSON.stringify(tomb.log)]))[0].p;
      expect(publicSafe.maskChronicleHiddenNames(projected, tomb.record, tomb.log)).toEqual(out);
    });
    it("a public power's own lines are served whole (the ordinary case)", async () => {
      const [{ out }] = await head.q('select public._gallery_public_chronicle_json($1::jsonb, $2::jsonb) as out', [JSON.stringify(PLAIN_LOG), JSON.stringify(PLAIN_BIRTH)]);
      const [{ p }] = await head.q('select public._gallery_chronicle_json($1::jsonb) as p', [JSON.stringify(PLAIN_LOG)]);
      expect(JSON.stringify(out), 'anchored: the public power is named').toContain(PLAIN_TARGET.name);
      sameBytes(out, p, 'a public power');
    });
  });

  it('F4: the power events are the registry\'s power-roster events and ADD_FACTION, in the SQL and in the twin', async () => {
    const roster = EVENT_TYPES.filter((t) => AFFORDANCE_MANIFEST[t]?.targetsFrom === 'factions');
    expect(roster.length, 'anchored: the registry has power-roster events').toBeGreaterThan(0);
    const expected = [...new Set([...roster, 'ADD_FACTION'])].sort();
    const [{ types }] = await head.q('select public._gallery_power_event_types() as types');
    expect([...types].sort()).toEqual(expected);
    expect([...publicSafe.POWER_EVENT_TYPES].sort()).toEqual(expected);
  });

  it('F5: no event writer outside the power events names a power (a census by execution, and the writer files pinned)', () => {
    const births = [HID_BIRTH, PLAIN_BIRTH, generateSettlementPipeline({ settType: 'metropolis' }, null, { seed: 'logmask-metropolis-11', customContent: {} })];
    const naming = new Set();
    for (const s0 of births) {
      // a wounded and a corrupt power first, so RESTORE_FACTION and EXPOSE_CORRUPTION have targets
      let s = s0;
      for (const type of ['IMPAIR_FACTION']) for (const o of composerTargets(s, 'factions')) {
        const r = applyEvent({ settlement: s, systemState: null, event: { id: `w-${o.id}`, type, targetId: o.id, payload: { dimension: 'standing' } }, now: AT(1) });
        if (!r.veto) s = r.nextSettlement;
      }
      const powers = (s.powerStructure?.factions || []).map((f) => f.faction).filter((x) => typeof x === 'string' && x);
      for (const type of EVENT_TYPES) {
        const m = AFFORDANCE_MANIFEST[type];
        const opts = m?.targetOptions ? m.targetOptions(s) : m?.targetsFrom ? composerTargets(s, m.targetsFrom) : [{ id: 'Census Target', name: 'Census Target' }];
        const payload = Object.fromEntries((m?.dials || []).filter((d) => d.default !== undefined).map((d) => [d.key, d.default]));
        for (const o of opts.slice(0, 8)) {
          let r; try { r = applyEvent({ settlement: s, systemState: null, event: { id: 'c', type, targetId: o.id, payload }, now: AT(2) }); } catch { continue; }
          if (r.veto) continue;
          const text = JSON.stringify([r.logEntry.narrativeSummary, r.logEntry.cause ?? null, r.logEntry.event?.cause ?? null]);
          if (powers.some((p) => text.includes(p))) naming.add(type);
        }
      }
    }
    expect(naming.has('IMPAIR_FACTION'), 'anchored: the census sees a power-naming writer').toBe(true);
    expect([...naming].filter((t) => !publicSafe.POWER_EVENT_TYPES.includes(t))).toEqual([]);
    // the files that append to a settlement's log (each read: a power event through the registry, or a line of the town's own)
    const writers = execFileSync('git', ['grep', '-l', '-E', String.raw`eventLog\.push\(|eventLog: \[\.\.\.|eventLog = \[\.\.\.|eventLog\.concat|eventLog\.unshift`, '--', 'src'], { encoding: 'utf8' }).trim().split('\n').sort();
    expect(writers).toEqual(['src/domain/events/drainQueuedEvents.js', 'src/domain/region/graph.js', 'src/store/settlementRenameHelpers.js', 'src/store/settlementSlice.js']);
  }, 300_000);

  describe("the map road serves a member's log only when the member is canon (105's own condition)", () => {
    const canonCond = (text, open, close) => { const i = text.indexOf(open); const j = text.indexOf(close, i + open.length); return text.slice(i + open.length, j).split('\n').map((l) => l.trim()).join('\n'); };
    it("216 carries 105's condition character for character (each line's indentation aside)", () => {
      const pub = statementOf('publish_settlement', { before: 229 });
      const cure = M216 && statementOf('get_gallery_map', { file: M216 });
      expect(cure, '216 re-creates get_gallery_map').toBeTruthy();
      const at105 = canonCond(pub, '\n  if state is not null', '\n  then');
      expect(at105, 'anchored: the gate reads the three ways').toMatch(/phase[\s\S]*canonizedAt[\s\S]*worldState/);
      expect(canonCond(cure, "case when not (state is not null", ')\n')).toBe(at105);
    });
    it('each way 105 calls a town canon serves the log masked; a draft serves none; a NULL state has none', async () => {
      const gallery = (await head.dossier('lm-hidden')).chronicle;
      sameBytes((await head.member(ROWS[0][0])).chronicle, gallery, 'phase canon = the gallery road');
      for (const id of [STATE_CANON_M, WORLD_CANON_M]) sameBytes((await head.member(id)).chronicle, gallery, id);
      const [was, now] = [await base.member(DRAFT_M), await head.member(DRAFT_M)];
      expect(JSON.stringify(was.chronicle), 'anchored: 215 served the draft log').toContain(HIDDEN[0]);
      expect(now.chronicle).toEqual([]);
      sameBytes({ ...now, chronicle: null }, { ...was, chronicle: null }, 'the draft member less its log');
      expect((await head.member(NULL_M)).chronicle).toBeNull();
      expect((await base.member(NULL_M)).chronicle).toBeNull();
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
    /** re-create `fn` with `edit` applied, run `check`, then restore the cure */
    const mutate = async (fn, edit, check) => {
      const cure = M216 && statementOf(fn, { file: M216 });
      expect(cure, `216 creates ${fn}`).toBeTruthy();
      const mutant = edit(cure);
      expect(mutant, `${fn}: the mutant differs`).not.toBe(cure);
      await head.db.exec(mutant);
      try { await check(); } finally { await head.db.exec(cure); }
    };
    const chron = async (entries, record) => (await head.q('select public._gallery_public_chronicle_json($1::jsonb, $2::jsonb) as out', [JSON.stringify(entries), JSON.stringify(record)]))[0].out;
    it('F1: the printed form removed reds the one-letter case', async () => {
      const town = { name: 'Awk', powerStructure: { factions: [{ faction: 'Ring.x', power: 5, hidden: true }] } };
      const log = [{ id: 'm1', narrativeSummary: 'X lost standing.', event: { id: 'm1', type: 'ADD_NPC' } }];
      expect((await chron(log, town))[0].narrativeSummary).toBe(`${MASK} lost standing.`);
      await mutate('_gallery_mask_forms', (t) => t.replace('(public._gallery_power_label(n.nm))', '(n.nm)'),
        async () => expect((await chron(log, town))[0].narrativeSummary).toBe('X lost standing.'));
    });
    it('F2: the raw target ignored reds the former name', async () => {
      const town = { name: 'Awk', powerStructure: { factions: [{ faction: 'Now Hidden', power: 5, hidden: true }] } };
      const log = [{ id: 'm2', narrativeSummary: 'Old Name lost standing.', event: { id: 'm2', type: 'IMPAIR_FACTION', targetId: 'Old Name' } }];
      expect((await chron(log, town))[0].narrativeSummary).toBe(`${MASK} lost standing.`);
      await mutate('_gallery_public_chronicle_json', (t) => t.replace("= any(power_types)", "= any('{}'::text[])"),
        async () => expect((await chron(log, town))[0].narrativeSummary).toBe('Old Name lost standing.'));
    });
    it('F4: a power event dropped from the SQL list reds the pin', async () => {
      await mutate('_gallery_power_event_types', (t) => t.replace("'IMPAIR_FACTION', ", ''),
        async () => expect((await head.q('select public._gallery_power_event_types() as t'))[0].t).not.toEqual([...publicSafe.POWER_EVENT_TYPES]));
    });
    it("the map's canon gate removed reds the draft member", async () => {
      await mutate('get_gallery_map', (t) => t.replace('case when not (state is not null', 'case when true or not (state is not null'),
        async () => expect(JSON.stringify((await head.member(DRAFT_M)).chronicle)).toContain(MASK));
    });
  });

  it('216 re-creates each reader from its latest body with one line changed, and adds only its helpers', async () => {
    /** the lines removed from `a` and added in `b` by a longest-common-subsequence diff */
    const lineDiff = (a, b) => {
      const L = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
      for (let i = a.length - 1; i >= 0; i -= 1) for (let j = b.length - 1; j >= 0; j -= 1) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
      const removed = []; const added = []; let i = 0; let j = 0;
      while (i < a.length && j < b.length) { if (a[i] === b[j]) { i += 1; j += 1; } else if (L[i + 1][j] >= L[i][j + 1]) removed.push(a[i++]); else added.push(b[j++]); }
      return { removed: [...removed, ...a.slice(i)], added: [...added, ...b.slice(j)] };
    };
    const diffOf = (fn) => lineDiff(statementOf(fn, { before: 216 }).split('\n'), (M216 && statementOf(fn, { file: M216 }) || '').split('\n'));
    const dossier = diffOf('get_gallery_dossier');
    expect(dossier.removed).toEqual(["    public._gallery_chronicle_json(s.campaign_state -> 'eventLog') as chronicle,"]);
    expect(dossier.added).toEqual(["    public._gallery_public_chronicle_json(s.campaign_state -> 'eventLog', case when s.gallery_share_dm then null else base.j end) as chronicle,"]);
    const map = diffOf('get_gallery_map');
    expect(map.removed).toEqual(["      'chronicle',   public._gallery_chronicle_json(s.campaign_state -> 'eventLog')"]);
    expect(map.added).toEqual([
      "      'chronicle',   case when not (state is not null",
      "     and coalesce(state->>'phase', '') <> 'canon'",
      "     and coalesce(state->>'canonizedAt', '') = ''",
      "     and coalesce(state->'worldState'->>'canonizedAt', '') = '')",
      "                     then public._gallery_public_chronicle_json(s.campaign_state -> 'eventLog', s.data) else '[]'::jsonb end",
      '    cross join lateral (select s.campaign_state as state) as member_state',
    ]);
    const defs = async (w) => new Map((await w.q(`select p.oid::regprocedure::text as sig, md5(pg_get_functiondef(p.oid)) as h, md5(p.prosrc) as src,
        p.proacl::text as acl, p.prosecdef, p.provolatile, p.proconfig::text as cfg
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.prokind = 'f'`)).map((r) => [r.sig, r]));
    const [was, now] = [await defs(base), await defs(head)];
    const HELPERS = ['_gallery_hidden_power_names(jsonb)', '_gallery_mask_forms(text[])', '_gallery_mask_strings(jsonb,text[])', '_gallery_power_event_types()', '_gallery_power_label(text)', '_gallery_public_chronicle_json(jsonb,jsonb)'];
    expect([...now.keys()].filter((k) => !was.has(k)).sort()).toEqual(HELPERS);
    expect([...was.keys()].filter((k) => !now.has(k))).toEqual([]);
    expect([...was.keys()].filter((k) => was.get(k).h !== now.get(k).h).sort()).toEqual(['get_gallery_dossier(text)', 'get_gallery_map(text)']);
    for (const reader of ['get_gallery_dossier(text)', 'get_gallery_map(text)']) {
      for (const field of ['acl', 'prosecdef', 'provolatile', 'cfg']) expect(now.get(reader)[field], `${reader} ${field}`).toEqual(was.get(reader)[field]);
    }
    // the three 214 pinned, measured on the base by md5(prosrc), unmoved
    const src = (w, name) => [...w.entries()].filter(([k]) => k.startsWith(`${name}(`)).map(([, r]) => r.src);
    for (const [name, md5] of [['_gallery_sanitize_public_json', '359dc047d706cbcc610b43432be09e93'],
      ['_gallery_carry_tie_role', '380c4460cd4815f24c832f015e2fc5d3'], ['_gallery_apply_member_overrides', '3d3152f71cc1272eae281fd8fdf21099']]) {
      expect(src(was, name), `${name} at 215`).toEqual([md5]);
      expect(src(now, name), `${name} at the head`).toEqual([md5]);
    }
    for (const helper of HELPERS) {
      // anchored: each helper's catalogue row is read (the key list above asserts it exists), so its acl is live
      expect(now.get(helper).acl, `${helper}: no client role executes it`).not.toMatch(/(^|[{,])(anon|authenticated)?=X/);
    }
  });
});
