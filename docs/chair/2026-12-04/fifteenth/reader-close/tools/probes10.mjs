// READER CLOSE (3)+(5): 204's ten functions by BEHAVIOUR on the final chain; 214's footprint; the 7 register rows.
import { writeFileSync } from 'node:fs';
import { boot, apply, catalogue, compare, localFiles, readLocal } from './chain.mjs';
const files = localFiles();
const through = async (n) => { const db = await boot({ hosted: true }); for (const f of files.filter((x) => +x.slice(0, 3) <= n)) await apply(db, f, readLocal(f)); return db; };
const out = { probes: [], footprint: null, register: null, bodies: null };
const db213 = await through(213);
const db = await through(214);
// ── 214's footprint: the catalogue at 213 vs at 214 ──
const d = compare(await catalogue(db213), await catalogue(db));
out.footprint = Object.fromEntries(Object.entries(d).map(([k, x]) => [k, { onlyAt213: x.onlyA, onlyAt214: x.onlyB, differ: x.differ }]));
const attrs = async (dbx) => (await dbx.query(`select p.proname, p.prosecdef, p.provolatile, p.proconfig::text cfg, p.proacl::text acl, md5(coalesce(obj_description(p.oid,'pg_proc'),'')) cmt, md5(p.prosrc) src
  from pg_proc p where p.pronamespace='public'::regnamespace and p.proname in ('_gallery_sanitize_public_json','_gallery_carry_tie_role') order by 1`)).rows;
out.footprintAttrs = { at213: await attrs(db213), at214: await attrs(db) };
// ── the register's 7 NOBODY rows against the catalogue ──
const seven = ['_gallery_bare_user_edits(jsonb,boolean)', '_gallery_only_match(jsonb,text,jsonb)', '_gallery_carry_key(jsonb,jsonb,text)', '_gallery_carry_roster(jsonb,jsonb)',
  '_gallery_carry_tie_role(jsonb,jsonb,text)', '_gallery_carry_canonical_words(jsonb,jsonb)', '_gallery_public_member_overrides(jsonb,boolean)'];
out.register = [];
for (const sig of seven) {
  const r = (await db.query(`select p.proacl::text acl, p.prosecdef definer,
      has_function_privilege('anon', p.oid, 'execute') anon, has_function_privilege('authenticated', p.oid, 'execute') authd,
      has_function_privilege('service_role', p.oid, 'execute') svc, has_function_privilege('public', p.oid, 'execute') pub
    from pg_proc p where p.oid = ('public.' || $1)::regprocedure`, [sig])).rows[0];
  const callers = (await db.query(`select p.proname, p.prosecdef from pg_proc p where p.pronamespace='public'::regnamespace and p.prosrc ~ ('\\m' || $1 || '\\M') order by 1`, [sig.split('(')[0]])).rows;
  out.register.push({ sig, ...r, callers: callers.map((c) => `${c.proname}${c.prosecdef ? '[DEFINER]' : '[invoker]'}`) });
}
// ── the ten bodies against their last definition in the chain's files ──
const ten = ['_gallery_bare_user_edits', '_gallery_only_match', '_gallery_carry_key', '_gallery_carry_roster', '_gallery_carry_tie_role', '_gallery_carry_canonical_words',
  '_gallery_sanitize_public_json', '_gallery_apply_member_overrides', '_gallery_public_member_overrides', 'get_gallery_dossier'];
out.bodies = {};
for (const name of ten) {
  let last = null, lastFile = null;
  for (const f of files) { const re = new RegExp(`create\\s+or\\s+replace\\s+function\\s+public\\.${name}\\s*\\([\\s\\S]*?\\bas\\s+\\$\\$([\\s\\S]*?)\\$\\$`, 'gi'); let m; const src = readLocal(f); while ((m = re.exec(src))) { last = m[1]; lastFile = f; } }
  const live = (await db.query(`select prosrc from pg_proc where pronamespace='public'::regnamespace and proname=$1`, [name])).rows.map((r) => r.prosrc);
  out.bodies[name] = { lastFile, liveEqualsLastText: live.length === 1 && live[0] === last };
}
// ── behaviour ──
const q1 = async (sql, args = []) => (await db.query(sql, args)).rows[0];
const J = (v) => JSON.stringify(v);
const canon = (v) => Array.isArray(v) ? v.map(canon) : (v && typeof v === 'object') ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, canon(v[k])])) : v;
const eq = (a, b) => J(canon(a)) === J(canon(b));
async function probe(name, sql, args, expect, note) {
  let got; try { got = Object.values(await q1(sql, args))[0]; } catch (e) { got = 'ERROR ' + e.message; }
  out.probes.push({ name, ok: typeof expect === 'function' ? !!expect(got) : eq(got, expect), got: typeof got === 'string' ? got : J(got).slice(0, 400), note });
}
await probe('bare_user_edits: entries kept bare, gone/empty-path entries dropped, empty ledger drops _authored, non-object ledger dropped',
  'select public._gallery_bare_user_edits($1::jsonb, true) j',
  [J({ a: 'x', b: { c: 'y', _userEdits: { c: { value: 'y', originalValue: 'OLD1', editedAt: 'T1' }, gone: { originalValue: 'OLD2' }, '': { originalValue: 'OLD3' } }, _authored: true },
    d: { _userEdits: { zz: { originalValue: 'OLD4' } }, _authored: true }, e: { _userEdits: 'x', _authored: true } })],
  { a: 'x', b: { c: 'y', _authored: true, _userEdits: { c: {} } }, d: {}, e: {} });
await probe('only_match: one / several / none / empty', `select jsonb_build_array(public._gallery_only_match($1::jsonb,'id','"a"'), public._gallery_only_match($1::jsonb,'id','"b"'), public._gallery_only_match($1::jsonb,'id','"c"'), public._gallery_only_match($1::jsonb,'id','""')) j`,
  [J([{ id: 'a' }, { id: 'b' }, { id: 'b' }])], [{ id: 'a' }, null, null, null]);
await probe('carry_key: carried / withheld', `select jsonb_build_array(public._gallery_carry_key('{"desc":"old","k":1}','{"desc":"new"}','desc'), public._gallery_carry_key('{"desc":"old","k":1}',null,'desc')) j`, [],
  [{ desc: 'new', k: 1 }, { k: 1 }]);
await probe('carry_roster: member takes role+personality by id; unknown member loses both', 'select public._gallery_carry_roster($1::jsonb, $2::jsonb) j',
  [J([{ name: 'F', members: [{ id: 'p1', role: 'OLDR', personality: 'OLDP' }, { id: 'zz', role: 'OLDR2', personality: 'OLDP2' }] }]), J([{ id: 'p1', role: 'NEWR', personality: 'NEWP' }])],
  [{ name: 'F', members: [{ id: 'p1', role: 'NEWR', personality: 'NEWP' }, { id: 'zz' }] }]);
const people = [{ id: 'p1', role: 'R1' }, { id: 'p2', role: 'R2' }, { id: 'p3' }];
for (const [label, tie, exp] of [
  ['tie_role (214): directed tie, from/to', { from: 'p1', to: 'p2', npc1Role: 'OLD1', npc2Role: 'OLD2' }, { from: 'p1', to: 'p2', npc1Role: 'R1', npc2Role: 'R2' }],
  ['tie_role (204 kept): legacy npc1Id/npc2Id', { npc1Id: 'p1', npc2Id: 'p2', npc1Role: 'OLD1', npc2Role: 'OLD2' }, { npc1Id: 'p1', npc2Id: 'p2', npc1Role: 'R1', npc2Role: 'R2' }],
  ['tie_role: an end not served / a party with no role: withheld', { from: 'zz', to: 'p3', npc1Role: 'OLD1', npc2Role: 'OLD2' }, { from: 'zz', to: 'p3' }],
  ['tie_role: empty from falls back to npc1Id', { from: '', npc1Id: 'p1', to: 'p2', npc1Role: 'OLD1' }, { to: 'p2', from: '', npc1Id: 'p1', npc1Role: 'R1' }],
  ['tie_role: from wins over a conflicting npc1Id', { from: 'p2', npc1Id: 'p1', npc1Role: 'OLD1' }, { from: 'p2', npc1Id: 'p1', npc1Role: 'R2' }],
  ['tie_role: no role key: untouched', { from: 'p1', to: 'p2' }, { from: 'p1', to: 'p2' }],
]) await probe(label, `select public._gallery_carry_tie_role(public._gallery_carry_tie_role($1::jsonb,$2::jsonb,'1'),$2::jsonb,'2') j`, [J(tie), J(people)], exp);
const raw = { pressureSentence: 'NOW-P', prominentRelationship: { phrasing: 'NOW-PH', tension: 'GEN-PH' }, _userEdits: { 'prominentRelationship.phrasing': { value: 'NOW-PH', originalValue: 'GEN-PH', editedAt: 'T' } } };
await probe('canonical_words: defence desc by name; tie roles by from/to; stressors castRoles by type; LL-9(b)', 'select public._gallery_carry_canonical_words($1::jsonb, $2::jsonb) j',
  [J({ institutions: [{ name: 'H', desc: 'NEW-DESC' }], defenseProfile: { institutions: { guard: [{ name: 'H', desc: 'OLD-DESC' }, { name: 'X', desc: 'ORPHAN' }] } },
    npcs: people, relationships: [{ from: 'p1', to: 'p2', npc1Role: 'O1', npc2Role: 'O2' }], stress: { type: 's1', castRoles: 'NEW-CAST' }, stressors: [{ type: 's1', castRoles: 'OLD-CAST' }],
    pressureSentence: 'NOW-P', prominentRelationship: { phrasing: 'NOW-PH', tension: 'GEN-PH' } }), J(raw)],
  (j) => j.defenseProfile.institutions.guard[0].desc === 'NEW-DESC' && !('desc' in j.defenseProfile.institutions.guard[1]) && j.relationships[0].npc1Role === 'R1' && j.relationships[0].npc2Role === 'R2'
    && j.stressors[0].castRoles === 'NEW-CAST' && j.prominentRelationship.tension === 'NOW-PH');
// the sanitizer: the cure AND the line's own changes, on one record
const rec = {
  name: 'Town', _userEdits: { pressureSentence: { originalValue: 'ROOT-ORIG', editedAt: '2026-11-30T00:00:00Z' } }, pressureSentence: 'NOW',
  factions: [{ name: 'retired grouping', members: [{ id: 'n1' }] }],
  publicProse: { v: 'pp-1', blocks: ['A sentence about Hidden Hand.'] },
  npcs: [
    { id: 'n1', name: 'Ada', role: 'Smith', title: 'Master', goal: 'GOAL', factionAffiliation: 'X', institution: { kind: 'house', key: 'h1', veiled: false }, memberships: [{ key: 'h1', veiled: false }, { key: 'h2', veiled: true }],
      _userEdits: { role: { value: 'Smith', originalValue: 'NPC-ORIG-ROLE', editedAt: '2026-11-30T00:00:00Z' } }, _authored: true },
    { id: 'n2', name: 'Bo', role: 'Fence', title: 'Boss', institution: { kind: 'house', key: 'h2', veiled: true }, memberships: [{ key: 'h2', veiled: true }] },
  ],
  relationships: [{ from: 'n1', to: 'n2', npc1Role: 'OLD-ROLE-1', npc2Role: 'VEILED-TITLE' }],
  institutions: [{ name: 'Forge', desc: 'NEW-FORGE', _userEdits: { desc: { value: 'NEW-FORGE', originalValue: 'INST-ORIG', editedAt: '2026-11-30T00:00:00Z' } } }],
  defenseProfile: { institutions: { militia: [{ name: 'Forge', desc: 'INST-ORIG' }] } },
  powerStructure: { criminalCaptureState: { s: 1 }, factions: [{ faction: 'Council', captureState: 'x', desc: 'Rivals Hidden Hand.' }, { faction: 'Hidden Hand', hidden: true, desc: 'secret power' }],
    factionRelationships: [{ type: 'corrupted', a: 1 }, { type: 'ally', captureState: 'y' }, { type: 'ally', note2: 'keep' }] },
};
await probe('sanitizer (final): cure + line (bare ledgers, carried desc/roles, retired factions dropped, veil bit, root pass, capture strip, mask, publicProse)',
  'select public._gallery_sanitize_public_json($1::jsonb) j', [J(rec)], (j) => {
    const s = J(j);
    const checks = {
      noOrig: !/ORIG|2026-11-30/.test(s), npcLedgerDroppedByAllowlist: !('_userEdits' in j.npcs[0]) && !('_authored' in j.npcs[0]), bareInstLedger: eq(j.institutions[0]._userEdits, { desc: {} }),
      defenceCarried: j.defenseProfile.institutions.militia[0].desc === 'NEW-FORGE', tieCarried: j.relationships[0].npc1Role === 'Smith', veiledTieStripped: !('npc2Role' in j.relationships[0]),
      noTopFactions: !('factions' in j), noAffiliation: !('factionAffiliation' in j.npcs[0]), noGoal: !('goal' in j.npcs[0]), publicHouseKept: !!j.npcs[0].institution && j.npcs[0].memberships.length === 1,
      veiledFaceBare: !('role' in j.npcs[1]) && !('title' in j.npcs[1]) && !('institution' in j.npcs[1]), captureGone: !('criminalCaptureState' in j.powerStructure) && !('captureState' in j.powerStructure.factions[0]),
      relRowsDropped: j.powerStructure.factionRelationships.length === 1, hiddenRowGone: j.powerStructure.factions.length === 1, masked: !s.includes('Hidden Hand') && s.includes('an unseen interest'),
      proseKept: j.publicProse && j.publicProse.v === 'pp-1', rootLedgerGone: !('_userEdits' in j) };
    out.sanitizerChecks = checks; return Object.values(checks).every(Boolean);
  });
await probe('apply_member_overrides (204): a member revealed alone carries its ledger bare; with the DM share on it travels whole',
  `select jsonb_build_array(public._gallery_apply_member_overrides($1::jsonb,$2::jsonb,$3::jsonb,false,false,false), public._gallery_apply_member_overrides($1::jsonb,$2::jsonb,$3::jsonb,true,false,false)) j`,
  [J({ npcs: [{ id: 'n1', name: 'Ada' }] }), J({ npcs: [{ id: 'n1', name: 'Ada', secret: 'S', _userEdits: { secret: { originalValue: 'SECRET-ORIG', editedAt: 'T' } } }] }), J({ n1: { revealDm: true } })],
  (j) => j[0].npcs[0].secret === 'S' && eq(j[0].npcs[0]._userEdits, { secret: {} }) && j[1].npcs[0]._userEdits.secret.originalValue === 'SECRET-ORIG');
await probe('public_member_overrides (204 LL-6): a frozen snapshot is clamped to the switch; at kept; the DM share returns it whole',
  `select jsonb_build_array(public._gallery_public_member_overrides($1::jsonb,false), public._gallery_public_member_overrides($1::jsonb,true)) j`,
  [J({ $veil: { at: 'FROZE', snapshot: { name: 'T', npcs: [{ id: 'n1', name: 'Ada', goal: 'G', secret: 'S', role: 'R', _userEdits: { role: { originalValue: 'SNAP-ORIG', editedAt: 'T' } } }] } } })],
  (j) => { const a = J(j[0]); return !/SNAP-ORIG|"goal"|"secret"/.test(a) && j[0].$veil.at === 'FROZE' && !('_userEdits' in j[0].$veil.snapshot.npcs[0]) && J(j[1]).includes('SNAP-ORIG'); });
// get_gallery_dossier / get_unlisted_dossier / import as the real roles
await db.exec(`insert into auth.users(id) values ('00000000-0000-0000-0000-0000000000a1'),('00000000-0000-0000-0000-0000000000b2')`);
await db.exec(`insert into public.profiles(id) values ('00000000-0000-0000-0000-0000000000a1'),('00000000-0000-0000-0000-0000000000b2') on conflict do nothing`);
await db.exec(`update public.profiles set tier='premium' where id='00000000-0000-0000-0000-0000000000b2'`);
const ov = { $veil: { at: 'FROZE', snapshot: rec } };
await db.query(`insert into public.settlements(user_id,name,tier,data,is_public,public_slug,unlisted_slug,visibility,gallery_importable,gallery_member_overrides)
  values ('00000000-0000-0000-0000-0000000000a1','Town','town',$1::jsonb,true,'pubslug1','unlslug1','unlisted',true,$2::jsonb)`, [J(rec), J(ov)]);
const as = async (role, uid, sql) => { await db.exec(`set rc.uid = '${uid || ''}'`); await db.exec(`set role ${role}`); try { return (await db.query(sql)).rows[0]; } catch (e) { return { ERROR: e.message }; } finally { await db.exec('reset role'); await db.exec(`set rc.uid = ''`); } };
const g = await as('anon', null, `select data, gallery_member_overrides o from public.get_gallery_dossier('pubslug1')`);
out.probes.push({ name: 'get_gallery_dossier as anon: data and frozen copy carry no original word, no edit time, no goal', ok: !g.ERROR && !/ORIG|2026-11-30|"goal"/.test(J(g)) && J(g).includes('an unseen interest'), got: J(g).slice(0, 200) });
const u = await as('anon', null, `select public.get_unlisted_dossier('unlslug1') j`);
out.probes.push({ name: 'get_unlisted_dossier as anon: dossier carries no original; overrides travel without the snapshot', ok: !u.ERROR && !/ORIG|2026-11-30|"goal"/.test(J(u)) && !('snapshot' in (u.j?.gallery_member_overrides?.$veil || {})), got: J(u).slice(0, 200) });
const im = await as('authenticated', '00000000-0000-0000-0000-0000000000b2', `select * from public.import_gallery_dossier('pubslug1')`);
out.probes.push({ name: 'import_gallery_dossier as a premium non-owner: no original, no edit time', ok: !im.ERROR && !/ORIG|2026-11-30|"goal"/.test(J(im)), got: J(im).slice(0, 200) });
writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
console.log(JSON.stringify({ probes: out.probes.map((p) => [p.ok ? 'PASS' : 'FAIL', p.name]), sanitizerChecks: out.sanitizerChecks, bodies: out.bodies,
  footprint: Object.fromEntries(Object.entries(out.footprint).map(([k, x]) => [k, [x.onlyAt213.length, x.onlyAt214.length, x.differ]])), register: out.register }, null, 1));
