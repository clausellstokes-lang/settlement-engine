/**
 * tests/security/ledgerLeakSql.pglite.test.js — THE LEDGER LEAK, the SQL twin (migration 204),
 * on the WHOLE chain under PGlite: the real tables, triggers and net-current functions, then
 * `get_gallery_dossier` CALLED AS anon. The client half is ledgerLeak.test.js.
 *
 *   - 204 is the net-current body of the sanitizer and of get_gallery_dossier (presence);
 *   - the dossier sanitizer equals the client's toPublicSafe on whole documents (births
 *     edited by the store's road, and as born);
 *   - every anon answer carries each ledger entry bare, no original anywhere, a member
 *     revealed alone bare too; the owner's DM share as stored;
 *   - LL-6: a snapshot frozen with the switch on is returned no wider than the switch allows
 *     now, equal to the client's clamp; LL-10: a public copy stored before the cure is read
 *     with its roster and tie roles taken from their people; the `stressors` home carried;
 *   - the helpers are not executable by anon or authenticated; the RPC stays a definer;
 *   - the optional backfill: its counts, the rewrite, and a second run that moves nothing.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { chainDb, MIGRATIONS_DIR, splitStatements } from './migrationChainPglite.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { toPublicSafe, galleryMemberKey } from '../../src/domain/display/publicSafe.js';
import { galleryPayloadFor, clampHeldSnapshot, writeShareVeil, readShareMode } from '../../src/domain/display/galleryVeil.js';
import { EDITABLE_FIELDS, applyUserEdit } from '../../src/domain/userEdits.js';
import { veilFieldsOf } from '../../src/domain/display/unseenCaptureIds.js';
// 217 (17), part B: the default set's rows leave a served frozen copy as the page withholds them
const veiledHeld = (ov, stored) => { const o = JSON.parse(JSON.stringify(ov)); if (o?.$veil?.snapshot) o.$veil.snapshot = veilFieldsOf(o.$veil.snapshot, null, stored, true); return o; };

// RE-AIMED (B) (EDIT MODE 15): the lines (B) takes from the two towns' frozen copies, each by the held row it serves (the blocks of the
// default set; in the city, its four houses of crime by their cards, with what the cut takes for them)
// RE-KEYED 2026-12-23: the town was ll-a, where a Street gang stands since 3d53e4737e (what stands where); ll-a-2 is the lowest ll-a-# with no house of crime
const LL_HELD_HOUSES = { 'll-a-2': [], 'll-b': ['Multiple criminal factions', 'Front businesses', 'Rookery', 'Black market'] };
const lessHeldByB = (ov, seed) => {
  const o = JSON.parse(JSON.stringify(ov));
  const s = o.$veil.snapshot;
  const sp = s.economicState.safetyProfile;
  delete sp.crimeTypes; delete sp.criminalInstitutions; // block:defense.criminalStructure
  delete sp.blackMarketCapture; // block:power.criminalUnderside
  delete s.availableServices.criminal; // block:services.criminal
  delete s.coherenceNotes; delete s.structuralSuggestions; delete s.structuralViolations; // the housekeeping blocks
  const held = LL_HELD_HOUSES[seed];
  if (held.length) { // card:institution rows of the criminal houses, and their consequences
    s.institutions = s.institutions.filter((h) => !held.includes(h.name));
    for (const inst of [s.economicState.compound.inst, sp.compound.inst]) {
      inst.names = inst.names.filter((n) => !held.map((x) => x.toLowerCase()).includes(n));
      inst.hasGangInfra = false; inst.hasBlackMarket = false; inst.hasCriminalInst = false;
    }
    s.economicState.activeChains = s.economicState.activeChains.filter((c) => c.chainId !== 'black_market');
    for (const [cat, rows] of Object.entries(s.availableServices)) s.availableServices[cat] = rows.filter((r) => !held.includes(r.institution)); // the houses' services
  }
  return o;
};

// RE-AIMED (R226-3, the chair's named change of 2026-12-21): the frozen page now passes the page's door as the served record does, so the
// expected copy is the old one less exactly the figures that door cuts: a power's row's raw figure and an income row's weight
const lessDoorFigures = (ov) => {
  const o = JSON.parse(JSON.stringify(ov));
  const s = o.$veil.snapshot;
  for (const f of s.powerStructure?.factions || []) if (f && typeof f === 'object') delete f.rawPower;
  for (const r of s.economicState?.incomeSources || []) if (r && typeof r === 'object') delete r.weight;
  return o;
};

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget — never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const CURE = join(MIGRATIONS_DIR, '204_bare_user_edit_ledgers_public.sql');
const BACKFILL = resolve(process.cwd(), 'supabase', 'backfills', '204_bare_user_edit_snapshots.backfill.sql');

const json = (v) => JSON.parse(JSON.stringify(v));
const sorted = (v) => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x)) ? Object.fromEntries(Object.keys(x).sort().map(key => [key, x[key]])) : x);
const at = (o, p) => p.split('.').reduce((r, k) => (r == null ? r : r[k]), o);
const put = (o, p, v) => { const ks = p.split('.'); let r = o; for (const k of ks.slice(0, -1)) { if (r[k] == null || typeof r[k] !== 'object') r[k] = {}; r = r[k]; } r[ks.at(-1)] = v; };
const PATHS = { npc: ['npcs'], institution: ['institutions'], faction: ['powerStructure', 'factions'], historicalEvent: ['history', 'historicalEvents'], currentTension: ['history', 'currentTensions'], crisis: ['stress'] };
const entitiesOf = (s, kind) => {
  if (kind === 'settlement') return [s];
  let r = s;
  for (const g of PATHS[kind] || ['∅']) r = r == null ? r : r[g];
  if (kind === 'crisis' && r && typeof r === 'object' && !Array.isArray(r)) return [r];
  return Array.isArray(r) ? r.filter(Boolean) : [];
};
function plant(born) {
  let n = 0;
  for (const kind of Object.keys(EDITABLE_FIELDS)) for (const e of entitiesOf(born, kind)) for (const p of EDITABLE_FIELDS[kind]) {
    const v = at(e, p);
    if (typeof v === 'string' && v) put(e, p, `${v} ⟦O${n++}⟧`);
  }
  const saved = json(born);
  for (const kind of Object.keys(EDITABLE_FIELDS)) entitiesOf(saved, kind).forEach((e, i) => {
    for (const p of EDITABLE_FIELDS[kind]) applyUserEdit(e, p, `typed ⟦T${kind}${i}${p}⟧`, { editedAt: '2026-11-30T00:00:00.000Z' });
  });
  return json(saved);
}
const originals = (doc) => (JSON.stringify(doc).match(/⟦O\d+⟧/g) || []).length;
const worded = (doc) => (JSON.stringify(doc).match(/"_userEdits":\{[^}]*"(value|originalValue|editedAt)"/g) || []).length;

const hasCure = existsSync(CURE);
it('PRESENCE: migration 204 exists and is the net-current body of the sanitizer and of get_gallery_dossier', () => {
  expect(hasCure, '204_bare_user_edit_ledgers_public.sql').toBe(true);
  const src = readFileSync(CURE, 'utf8');
  for (const fn of ['_gallery_sanitize_public_json', 'get_gallery_dossier', '_gallery_bare_user_edits', '_gallery_public_member_overrides', '_gallery_carry_canonical_words']) {
    expect(src, fn).toMatch(new RegExp(`^create or replace function public\\.${fn}\\(`, 'm'));
  }
});

describe.runIf(hasCure)('the ledger leak under the whole chain, as anon', () => {
  let db;
  let towns;
  const q = async (sql, args = []) => (await db.query(sql, args)).rows;
  const asAnon = async (fn) => { await db.exec('set role anon'); try { return await fn(); } finally { await db.exec('reset role'); } };
  let rows = 0;
  // One owner per row (the free tier's save limit is a trigger of the real chain).
  async function insertRow(slug, data, { shareDm = false, overrides = {} } = {}) {
    rows += 1;
    const uid = `00000000-0000-0000-0000-${String(rows).padStart(12, '0')}`;
    await q('insert into auth.users(id) values ($1)', [uid]);
    await q('insert into public.profiles(id) values ($1) on conflict do nothing', [uid]);
    await q(`insert into public.settlements(user_id, name, tier, data, is_public, public_slug, gallery_share_dm, gallery_member_overrides)
      values ($1, 'T', 'town', $2::jsonb, true, $3, $4, $5::jsonb)`, [uid, JSON.stringify(data), slug, shareDm, JSON.stringify(overrides)]);
  }
  const dossier = (slug) => asAnon(async () => (await q('select data, gallery_member_overrides from public.get_gallery_dossier($1)', [slug]))[0]);
  // (B5, EDIT MODE 10) the copy taken again: by 225's own section 10 (a copy from before), or, with none, by a share that begins
  const SECTION_10 = (() => {
    const src = readFileSync(join(MIGRATIONS_DIR, '225_edit_mode_shared_copy.sql'), 'utf8');
    const at = src.indexOf('-- ── 10.');
    return src.slice(at, src.indexOf(';\n', at) + 1);
  })();
  async function retake(slug, section10) {
    await q('alter table public.settlements disable trigger trg_dossier_edits_guard');
    await q('update public.settlements set shared_copy = null where public_slug = $1', [slug]);
    await q('alter table public.settlements enable trigger trg_dossier_edits_guard');
    if (section10) await q(section10);
    else await q('update public.settlements set name = name where public_slug = $1', [slug]);
  }

  beforeAll(async () => {
    ({ db } = await chainDb());
    towns = [['town', 'll-a-2'], ['city', 'll-b']].map(([settType, seed]) => {
      const born = generateSettlementPipeline({ settType }, null, { seed, customContent: {} });
      const held = json(born).institutions.filter((h) => String(h.category).toLowerCase() === 'criminal').map((h) => h.name).sort();
      expect(held, `premise: ${seed} holds the houses of crime its line names`).toEqual([...LL_HELD_HOUSES[seed]].sort());
      return { seed, clean: json(born), rec: plant(born) };
    });
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('the helpers are the owner\'s alone; get_gallery_dossier stays a security definer callable by anon', async () => {
    for (const sig of ['_gallery_bare_user_edits(jsonb,boolean)', '_gallery_carry_canonical_words(jsonb,jsonb)', '_gallery_public_member_overrides(jsonb,boolean)',
      '_gallery_carry_roster(jsonb,jsonb)', '_gallery_carry_tie_role(jsonb,jsonb,text)', '_gallery_only_match(jsonb,text,jsonb)', '_gallery_carry_key(jsonb,jsonb,text)']) {
      for (const role of ['anon', 'authenticated']) {
        const [{ ok }] = await q(`select has_function_privilege($1, $2, 'execute') ok`, [role, `public.${sig}`]);
        expect(ok, `${role} may execute ${sig}`).toBe(false);
      }
    }
    const [{ prosecdef }] = await q(`select prosecdef from pg_proc where proname = 'get_gallery_dossier'`);
    expect(prosecdef).toBe(true);
  });

  it('the dossier sanitizer equals the client\'s toPublicSafe on whole documents, edited and as born', async () => {
    const failures = [];
    for (const { seed, rec, clean } of towns) { // seed-loop: collected
      try {
        for (const doc of [rec, clean]) {
          const [{ j }] = await q('select public._gallery_sanitize_public_json($1::jsonb) j', [JSON.stringify(doc)]);
          expect(sorted(j), seed).toBe(sorted(json(toPublicSafe(doc))));
        }
      } catch (e) { failures.push(`${seed}: ${e.message}`); }
    }
    expect(failures).toEqual([]);
  });

  it('the twins agree on the shapes no birth makes: unmatched copies, absent parties, the crisis alias, LL-9 (b)', async () => {
    const odd = {
      name: 'X', tier: 'town',
      institutions: [{ name: 'Gate', desc: 'new gate', _authored: true, _userEdits: { desc: { value: 'new gate' }, gone: { value: 'x' } } },
        { name: 'Twin', desc: 'a', _authored: true, _userEdits: { gone: { value: 'x' } } }, { name: 'Twin', desc: 'b' }],
      defenseProfile: { institutions: { walls: [{ name: 'Gate', desc: 'old' }, { name: 'Twin', desc: 'old' }, { name: 'Gone', desc: 'old' }], watch: 'not a list' } },
      npcs: [{ id: 'n1', name: 'Ana', role: 'Smith', personality: { dominant: 'kind' } }, { id: 'n1', name: 'Dup', role: 'Dup' }, { id: 'n2', name: 'Bo', role: 'Guard' }],
      factions: [{ name: 'F', members: [{ id: 'n2', role: 'OLD', personality: { dominant: 'OLD' } }, { id: 'n1', role: 'twice' }, { name: 'no id', role: 'x' }] }],
      relationships: [{ npc1Id: 'n2', npc2Id: 'n9', npc1Role: 'OLD', npc2Role: 'absent' }, { npc1Id: 'n2', type: 'no roles' }],
      stress: { type: 'famine', castRoles: 'new' }, stressors: { type: 'famine', castRoles: 'old' },
      prominentRelationship: { phrasing: 'DM words', tension: 'gen words' }, pressureSentence: 'p',
      _userEdits: { 'prominentRelationship.phrasing': { value: 'DM words', originalValue: 'gen words', editedAt: 't' } },
    };
    const [{ j }] = await q('select public._gallery_sanitize_public_json($1::jsonb) j', [JSON.stringify(odd)]);
    expect(sorted(j)).toBe(sorted(json(toPublicSafe(odd))));
    expect(j.prominentRelationship.tension).toBe('DM words');
    expect(j.institutions[0]._userEdits).toEqual({ desc: {} }); // an entry whose field is not served leaves
    expect(j.institutions[1]._authored).toBeUndefined();
    expect([j.stress, j.stressors]).toEqual([{ type: 'famine' }, { type: 'famine' }]); // RE-AIMED (10): a crisis's parts are kept back with the plot hooks (233)
    expect('factions' in j).toBe(false); // THE CLOSE (2026-12-02): the working line's sanitizer drops the retired grouping (206), so no roster copy is served
  });

  it('every anon answer is bare: the live share, a member revealed alone, the frozen copy; the DM share as stored', async () => {
    const failures = [];
    for (const { seed, rec } of towns) { // seed-loop: collected
      try {
        const one = galleryMemberKey(rec.npcs[0]);
        const frozen = writeShareVeil({}, [], { mode: 'snapshot', at: '2026-01-01T00:00:00.000Z', snapshot: galleryPayloadFor(rec, {}) });
        await insertRow(`${seed}-live`, rec);
        await insertRow(`${seed}-reveal`, rec, { overrides: { [one]: { revealDm: true } } });
        await insertRow(`${seed}-dm`, rec, { shareDm: true, overrides: frozen });
        const live = await dossier(`${seed}-live`);
        const reveal = await dossier(`${seed}-reveal`);
        expect(worded(live.data) + originals(live.data)).toBe(0);
        expect(worded(reveal.data) + originals(reveal.data)).toBe(0);
        expect(reveal.data.npcs[0]).toHaveProperty('secret');
        const dm = await dossier(`${seed}-dm`);
        // RE-AIMED (B) (EDIT MODE 15): the DM share's frozen copy is served to anon; the new expected value is the old less exactly
        // what (B) takes, each line by the held row it serves
        expect(sorted(dm.gallery_member_overrides)).toBe(sorted(lessDoorFigures(lessHeldByB(veiledHeld(frozen, frozen), seed))));
        expect(worded(dm.data)).toBeGreaterThan(0); // the owner's own share travels whole, by rule
      } catch (e) { failures.push(`${seed}: ${e.message}`); }
    }
    expect(failures).toEqual([]);
  });

  it('LL-6: a copy frozen with the switch on, the switch since off, is read as the client clamps it', async () => {
    const failures = [];
    for (const { seed, rec } of towns) { // seed-loop: collected
      try {
        const one = galleryMemberKey(rec.npcs[0]);
        const held = writeShareVeil({ [one]: { revealDm: true } }, [], { mode: 'snapshot', at: '2026-01-01T00:00:00.000Z', snapshot: galleryPayloadFor(rec, { shareDm: true }) });
        await insertRow(`${seed}-held`, rec, { overrides: held });
        // RE-POINTED TO BOTH HALVES (the chair's word of 03:25 UTC, B5): (i) on the copy 225's section 10 takes (marked before 225), the
        // old assertions letter for letter; (ii) on a copy a share that begins takes (pressed under the new rules), S3: the entry's old
        // reveal is not served, the frozen copy restores no person whole, its time as stored, no worded edit and no original word
        await retake(`${seed}-held`, SECTION_10);
        const { gallery_member_overrides: got } = await dossier(`${seed}-held`);
        expect(sorted(got)).toBe(sorted(lessDoorFigures(lessHeldByB(veiledHeld(json(clampHeldSnapshot(held, false)), held), seed))));
        const snap = readShareMode(got).snapshot;
        expect(snap.npcs.filter(n => 'secret' in n).length).toBe('secret' in rec.npcs[0] ? 1 : 0);
        expect(readShareMode(got).at).toBe('2026-01-01T00:00:00.000Z');
        expect(worded(snap) + originals(snap)).toBe(0);
        await retake(`${seed}-held`, null);
        const { gallery_member_overrides: pressed } = await dossier(`${seed}-held`);
        expect(pressed[one]?.revealDm, 'pressed: the entry\'s old reveal').toBeUndefined();
        const psnap = readShareMode(pressed).snapshot;
        expect(psnap.npcs.filter(n => 'goal' in n || 'plotHooks' in n), 'pressed: no goal and no hook in the frozen copy').toEqual([]);
        expect(readShareMode(pressed).at).toBe('2026-01-01T00:00:00.000Z');
        expect(worded(psnap) + originals(psnap)).toBe(0);
      } catch (e) { failures.push(`${seed}: ${e.message}`); }
    }
    expect(failures).toEqual([]);
  });

  it('LL-10: a public copy stored before the cure is read with its roster, tie and crisis copies from their entities', async () => {
    const stored = {
      name: 'X', tier: 'town',
      npcs: [{ id: 'n1', name: 'Ana', role: 'Smith', personality: { dominant: 'kind' } }],
      factions: [{ name: 'F', members: [{ id: 'n1', name: 'Ana', role: 'STALE', personality: { dominant: 'STALE' } }, { id: 'n9', name: 'Gone', role: 'x' }] }],
      relationships: [{ npc1Id: 'n1', npc2Id: 'n9', npc1Role: 'STALE', npc2Role: 'absent' }],
      stress: [{ type: 'famine', castRoles: 'new' }], stressors: [{ type: 'famine', castRoles: 'STALE' }],
      institutions: [{ name: 'Gate', desc: 'new gate' }], defenseProfile: { institutions: { walls: [{ name: 'Gate', desc: 'STALE' }] } },
    };
    await insertRow('stale', {}, { overrides: writeShareVeil({}, [], { mode: 'snapshot', at: '2026-01-01T00:00:00.000Z', snapshot: stored }) });
    const snap = readShareMode((await dossier('stale')).gallery_member_overrides).snapshot;
    expect(sorted(snap)).toBe(sorted(json(galleryPayloadFor(stored, {}))));
    expect(JSON.stringify(stored)).toMatch(/STALE/);
    // anchored: the line above shows the stale words in the stored copy that was read
    expect(JSON.stringify(snap)).not.toMatch(/STALE|absent/);
  });

  it('the backfill: its counts before, the rewrite, 0 and 0 after, a second run moves nothing', async () => {
    const statements = splitStatements(readFileSync(BACKFILL, 'utf8'));
    const [count, update] = statements;
    const [before] = await q(count);
    expect(Number(before.snapshots_to_rewrite)).toBeGreaterThan(0);
    // THE CLOSE (2026-12-02): + 1, the LL-10 arm's stored copy ('stale'): it carries the top-level `factions`
    // grouping the working line retired (its 206 drops the key), so on the line that copy is wider than its
    // public projection too, and the backfill rewrites it with the rest.
    expect(Number(before.public_dm_wide_snapshots)).toBe(towns.length + 1);
    const first = await db.query(update);
    expect(first.affectedRows).toBe(Number(before.snapshots_to_rewrite));
    const [after] = await q(count);
    expect([Number(after.snapshots_to_rewrite), Number(after.public_dm_wide_snapshots)]).toEqual([0, 0]);
    const second = await db.query(update);
    expect(second.affectedRows).toBe(0);
  }, 60_000); // The backfill's rewrite over the whole chain runs about 16 s here; the 20 s default cut it at 20.95 s on a slow CI runner.
});
