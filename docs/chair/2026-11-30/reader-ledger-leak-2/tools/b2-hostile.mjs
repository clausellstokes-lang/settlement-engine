#!/usr/bin/env node
/**
 * READER LEDGER-LEAK 2, probe b2-hostile: THE SQL TWIN AGAINST THE CLIENT ON SHAPES NOBODY BIRTHED.
 *
 *   N=4000 node b2-hostile.mjs <out.json>
 *
 * Master's chain then the cure's 204 under PGlite. Seeded small records built to be hostile:
 * no ledger, half a ledger, a ledger that is not a record, ledger paths that are odd
 * (empty, dotted wrongly, into arrays, `constructor`, `__proto__`), second homes with no
 * twin, with two twins, with ids that are numbers, people with no name or no id, lists where
 * a record should be and records where a list should be, `stress` and `stressors` in either
 * shape, the root ledger for LL-9 (b), a legacy `powerStructure.factions[].members` roster.
 *
 * TWO JUDGEMENTS, the first absolute (it needs no twin to be right):
 *   (1) every word that is an ORIGINAL (a ledger's `originalValue`, the stale words of a second
 *       home whose canonical entity says otherwise) carries a mark ⟦O…⟧, and every DM-only
 *       word a mark ⟦S…⟧. Neither mark may be in what `_gallery_sanitize_public_json` answers,
 *       nor in what `toPublicSafe` answers; no ledger entry may be other than `{}`.
 *   (2) the two answers compared whole (canonical JSON): equal, or how they differ.
 * And the snapshot read: `_gallery_public_member_overrides(overrides, share_dm)` against
 * `clampHeldSnapshot`, on hostile overrides.
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CURE, MASTER, tree, json, canon, leaves, now } from './lib.mjs';
import { chain, migrationFiles } from './sqlkit.mjs';

const out = process.argv[2] || 'b2-hostile.json';
const N = Number(process.env.N || 4000);
const C = await tree(CURE);
const { db, failed } = await chain(MASTER, { through: 203, extraFiles: [join(CURE, 'supabase', 'migrations', migrationFiles(CURE).find(f => f.startsWith('204')))] });
const failedIn204 = failed.filter(f => f.file.startsWith('204'));

function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
let counter = 0;
const O = (what) => `orig ${what} ⟦O${counter++}⟧`;
const S = (what) => `secret ${what} ⟦S${counter++}⟧`;
const W = (what) => `shown ${what} ${counter++}`;

function build(seed) {
  const r = rng(seed);
  const pick = (a) => a[Math.floor(r() * a.length)];
  const maybe = (p) => r() < p;
  const ODD_PATHS = ['', '.', 'desc..x', 'desc.x', 'missing', '0', 'tags.0', 'tags.length', 'constructor', '__proto__', 'toString', 'name.length', 'desc', 'role', 'personality', 'backs', 'castRoles', 'description', 'a.b.c'];
  const record = (typed) => pick([
    () => ({ value: typed, originalValue: O('ledger'), editedAt: '2026-01-01T00:00:00Z' }),
    () => ({ value: typed, editedAt: '2026-01-01T00:00:00Z' }),
    () => ({ originalValue: O('ledger only') }),
    () => ({ originalValue: { deep: O('ledger deep'), list: [O('ledger list')] } }),
    () => ({}), () => null, () => O('ledger record is a string'), () => [O('ledger record is a list')], () => 7, () => true,
    () => ({ value: typed, originalValue: O('ledger'), editedAt: 1, extra: O('ledger extra key') }),
  ])();
  const ledger = (fields) => {
    if (maybe(0.12)) return pick([null, [], O('the ledger is a string'), 0, true, [{ desc: { originalValue: O('ledger in a list') } }]]);
    const led = {};
    for (const f of fields) if (maybe(0.7)) led[f] = record('typed');
    for (let i = 0; i < 2; i += 1) if (maybe(0.35)) led[pick(ODD_PATHS)] = record('typed');
    return led;
  };
  const withLedger = (obj, fields, p = 0.6) => { if (maybe(p)) { obj._userEdits = ledger(fields); if (maybe(0.8)) obj._authored = true; } return obj; };

  const nPeople = Math.floor(r() * 4);
  const idOf = (i) => pick([`npc.p${i}`, `npc.p${i}`, `npc.p${i}`, i, '', null, undefined, `npc.p${Math.max(0, i - 1)}`]); // sometimes numeric, empty, absent or a DUPLICATE
  const people = [];
  for (let i = 0; i < nPeople; i += 1) {
    const p = { id: idOf(i), name: maybe(0.9) ? `Person ${seed}-${i}` : undefined, role: maybe(0.9) ? W('role') : pick([undefined, null, 5]),
      personality: maybe(0.8) ? { dominant: W('dominant'), flaw: W('flaw') } : pick([undefined, W('personality as a string'), null]),
      goal: { short: S('goal') }, secret: { what: S('secret') }, plotHooks: [S('hook')], relationships: [{ note: S('npc relationships') }], gender: 'x', title: W('title') };
    for (const key of Object.keys(p)) if (p[key] === undefined) delete p[key];
    people.push(pick([p, p, p, p, p, p, null, 'a string person', [p]]) === p ? withLedger(p, ['role', 'personality', 'goal.short', 'secret.what']) : pick([null, 'a string person']));
  }
  const realPeople = people.filter(p => p && typeof p === 'object');
  const member = () => {
    const src = realPeople.length && maybe(0.8) ? pick(realPeople) : null;
    const m = { id: src ? src.id : pick([`npc.ghost`, undefined, 3]), name: src ? src.name : 'Ghost', role: O('stale roster role'), personality: maybe(0.8) ? { dominant: O('stale roster personality') } : O('stale roster personality as a string'),
      goal: { short: S('member goal') }, secret: { what: S('member secret') }, gender: 'x' };
    for (const key of Object.keys(m)) if (m[key] === undefined) delete m[key];
    return pick([m, m, m, m, null, 'a string member']) === m ? withLedger(m, ['role', 'personality'], 0.3) : pick([null, 'a string member']);
  };
  const nHouses = Math.floor(r() * 4);
  const houses = [];
  for (let i = 0; i < nHouses; i += 1) {
    const h = { name: pick([`House ${i}`, `House ${i}`, `House ${i}`, `House ${Math.max(0, i - 1)}`, '', 9]), desc: W('desc'), category: 'civic', backs: W('backs'), dmNotes: S('house dmNotes'), covert: maybe(0.05) };
    houses.push(withLedger(h, ['desc', 'backs']));
  }
  const copy = () => {
    const src = houses.length && maybe(0.8) ? pick(houses) : null;
    const c = { name: src ? src.name : pick(['Orphan house', undefined, 4]), desc: O('stale defence desc'), category: 'civic' };
    for (const key of Object.keys(c)) if (c[key] === undefined) delete c[key];
    return pick([c, c, c, c, null, 'a string copy']) === c ? withLedger(c, ['desc'], 0.3) : pick([null, 'a string copy']);
  };
  const crisis = (words) => withLedger({ type: pick(['famine', 'famine', 'siege', 7, undefined]), castRoles: words, cast: { levers: [{ institution: 'House 0' }] } }, ['castRoles'], 0.4);
  const stressList = [crisis(W('cast')), ...(maybe(0.3) ? [crisis(W('cast 2'))] : [])];
  // The tension is an ORIGINAL (marked) only where the root ledger below says the DM replaced
  // those very words; otherwise it is the tie's own tension (not a copy of anything).
  const rootKind = pick(['phrasing', 'pressure', 'other original', 'odd record', 'null ledger', 'string ledger', 'none', 'none']);
  const declared = rootKind === 'phrasing' || rootKind === 'pressure';
  const tension = declared ? O('generated phrasing, replaced') : W('own tension');
  const doc = {
    id: `s${seed}`, name: `Town ${seed}`, tier: 'town',
    institutions: pick([houses, houses, houses, houses, { not: 'a list' }, null]),
    defenseProfile: pick([
      { institutions: { walls: [copy(), copy()], watch: maybe(0.2) ? 'not a list' : [copy()], garrison: maybe(0.1) ? { a: copy() } : [] } },
      { institutions: [copy()] }, { institutions: null }, {},
    ]),
    npcs: pick([people, people, people, people, { 0: people[0] || null }, null]),
    factions: pick([
      [{ name: 'F', members: [member(), member()] }, { name: 'G', members: maybe(0.2) ? { a: member() } : [member()] }],
      [{ name: 'F', members: [member()] }, null, 'a string faction'], { not: 'a list' }, [],
    ]),
    powerStructure: { factions: [withLedger({ faction: 'P', desc: W('power desc'), ...(maybe(0.4) ? { members: [member()] } : {}) }, ['desc'])], recentConflict: W('recent conflict') },
    relationships: pick([
      realPeople.length ? [{ npc1Id: realPeople[0].id, npc2Id: maybe(0.5) && realPeople[1] ? realPeople[1].id : 'npc.ghost', npc1Role: O('stale tie role 1'), npc2Role: O('stale tie role 2'), tension: W('tie tension'), plotHooks: [S('tie hook')] }, { npc1Id: 1, npc1Role: O('stale tie role, numeric id') }, null, 'a string tie'] : [{ npc1Role: O('stale tie role, no id') }],
      { not: 'a list' }, [],
    ]),
    stress: pick([stressList, stressList[0], stressList, null, 'a string']),
    prominentRelationship: pick([{ phrasing: W('phrasing typed'), tension, full: W('full') }, { phrasing: null, tension }, { tension }, W('a string'), null]),
    pressureSentence: W('pressure typed'),
    history: { currentTensions: [withLedger({ name: 'T', description: W('tension desc'), plotHooks: [S('tension hook')] }, ['description'])], siegeNarrative: W('siege') },
    economicState: { safetyProfile: { safetyDesc: W('safety') }, x: { _userEdits: ledger(['y']), y: W('y') } },
    config: { culture: 'x', _seed: S('seed'), nested: withLedger({ a: W('a') }, ['a']) },
    dmNotes: S('dmNotes'), plotHooks: [S('root hook')], _seed: S('root seed'),
  };
  // `stressors`: the alias, in either shape, stale where the stress entry says otherwise.
  const alias = () => { const c = crisis(O('stale stressors cast')); return c; };
  if (maybe(0.85)) doc.stressors = pick([[alias()], alias(), [alias(), alias()], 'a string', null]);
  // The root ledger (LL-9 (b) reads it; the allow-list drops it).
  if (rootKind === 'phrasing') doc._userEdits = { 'prominentRelationship.phrasing': { value: 'typed', originalValue: tension, editedAt: 'x' } };
  else if (rootKind === 'pressure') doc._userEdits = { pressureSentence: { value: 'typed', originalValue: tension, editedAt: 'x' } };
  else if (rootKind === 'other original') doc._userEdits = { 'prominentRelationship.phrasing': { value: 'typed', originalValue: O('another original, in the root ledger only') } };
  else if (rootKind === 'odd record') doc._userEdits = { 'prominentRelationship.phrasing': pick([null, 'string', {}]) };
  else if (rootKind === 'null ledger') doc._userEdits = null;
  else if (rootKind === 'string ledger') doc._userEdits = 'a string';
  for (const key of Object.keys(doc)) if (doc[key] === undefined) delete doc[key];
  return json(doc);
}

/** The class of a mark left in an answer: a shape the carry does not know, or a find. */
const classOf = (w) => (/powerStructure\.factions\[\]\.members\[\]/.test(w) ? 'A the roster under powerStructure (the arm the builder dropped)'
  : /defenseProfile\.institutions\[\]\./.test(w) ? 'B defenseProfile.institutions is a LIST (no birth writes that)'
  : /defenseProfile\.institutions\.\w+\.\w+\.desc/.test(w) ? 'C a defence bucket is a RECORD, not a list (no birth writes that)'
  : 'Z A FIND: an original or a secret in a home the carry should know');
const marks = (v) => { const t = JSON.stringify(v) || ''; return { O: (t.match(/⟦O\d+⟧/g) || []).length, S: (t.match(/⟦S\d+⟧/g) || []).length, where: leaves(v).filter(([, s]) => /⟦[OS]\d+⟧/.test(s)).map(([p, s]) => `${p} = ${s.replace(/ ⟦.*/, '')}`) }; };
function unbare(v, n = { count: 0 }) {
  if (Array.isArray(v)) v.forEach(x => unbare(x, n));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) {
    if (k === '_userEdits') { if (!x || typeof x !== 'object' || Array.isArray(x)) n.count += 1; else for (const rec of Object.values(x)) if (!rec || typeof rec !== 'object' || Array.isArray(rec) || Object.keys(rec).length) n.count += 1; } else unbare(x, n);
  }
  return n.count;
}

const R = { probe: 'b2-hostile', at: now(), n: N, failedIn204: failedIn204.length, sanitizer: { equal: 0, differ: 0, clientThrows: 0, sqlThrows: 0, bothThrow: 0 }, sqlMarks: { O: 0, S: 0, docs: 0, where: {} }, clientMarks: { O: 0, S: 0, docs: 0, where: {} }, unbare: { sql: 0, client: 0 }, differKinds: {}, differExamples: [], throws: {} };
const gen = (p) => p.replace(/\[\]/g, '[]');
for (let seed = 1; seed <= N; seed += 1) {
  const doc = build(seed);
  let client; let sql; let ce = null; let se = null;
  try { client = json(C.P.toPublicSafe(doc)); } catch (e) { ce = e.message; }
  try { sql = (await db.query('select public._gallery_sanitize_public_json($1::jsonb) as j', [JSON.stringify(doc)])).rows[0].j; } catch (e) { se = e.message; }
  if (ce && se) { R.sanitizer.bothThrow += 1; continue; }
  if (ce) { R.sanitizer.clientThrows += 1; R.throws[`client: ${ce.slice(0, 60)}`] = (R.throws[`client: ${ce.slice(0, 60)}`] || 0) + 1; }
  if (se) { R.sanitizer.sqlThrows += 1; R.throws[`sql: ${se.slice(0, 60)}`] = (R.throws[`sql: ${se.slice(0, 60)}`] || 0) + 1; }
  for (const [name, ans, tally] of [['sql', sql, R.sqlMarks], ['client', client, R.clientMarks]]) {
    if (ans === undefined) continue;
    const m = marks(ans);
    if (m.O || m.S) {
      tally.docs += 1; tally.O += m.O; tally.S += m.S;
      for (const w of m.where) { const key = gen(w); tally.where[key] = (tally.where[key] || 0) + 1; const c = classOf(key); (tally.classes ||= {})[c] = (tally.classes[c] || 0) + 1; if (c.startsWith('Z') && (tally.finds ||= []).length < 12) tally.finds.push({ seed, where: key }); }
      if (!tally.firstSeed) tally.firstSeed = seed;
    }
    R.unbare[name] += unbare(ans);
  }
  if (ce || se) continue;
  if (canon(sql) === canon(client)) { R.sanitizer.equal += 1; continue; }
  R.sanitizer.differ += 1;
  // How they differ: the generalized paths present on one side only, or with another value.
  const lv = (v) => { const m = new Map(); (function w(x, p) { if (x && typeof x === 'object' && !Array.isArray(x)) { if (!Object.keys(x).length) m.set(p, '{}'); for (const [k, y] of Object.entries(x)) w(y, p ? `${p}.${k}` : k); } else if (Array.isArray(x)) { if (!x.length) m.set(p, '[]'); x.forEach((y, i) => w(y, `${p}[${i}]`)); } else m.set(p, JSON.stringify(x)); })(v, ''); return m; };
  const a = lv(sql); const b = lv(client);
  const kinds = new Set();
  for (const [p, v] of a) if (!b.has(p)) kinds.add(`only SQL: ${p.replace(/\[\d+\]/g, '[]')}`); else if (b.get(p) !== v) kinds.add(`value differs: ${p.replace(/\[\d+\]/g, '[]')}`);
  for (const p of b.keys()) if (!a.has(p)) kinds.add(`only client: ${p.replace(/\[\d+\]/g, '[]')}`);
  for (const kd of kinds) R.differKinds[kd] = (R.differKinds[kd] || 0) + 1;
  const known = (kd) => (/_userEdits\.(constructor|toString|__proto__)/.test(kd) ? 'a ledger path that is a JS prototype name (the client keeps {} for it; SQL drops it)'
    : /^only (SQL|client): npcs(\.|$)/.test(kd) || /npcs\.\d/.test(kd) ? '`npcs` is a RECORD, not a list (the client serves it un-allow-listed; SQL empties it): master alike'
    : /npcs\[\]|members\[\]|relationships\[\]\.npc\dRole/.test(kd) ? 'a person with no name and no role is dropped by the client and kept by SQL (and what hangs on that person): master alike'
    : `OTHER: ${kd}`);
  const classes = new Set([...kinds].map(known));
  for (const c of classes) (R.differClasses ||= {})[c] = (R.differClasses[c] || 0) + 1;
  if ([...classes].some(c => c.startsWith('OTHER')) && (R.otherExamples ||= []).length < 8) R.otherExamples.push({ seed, kinds: [...kinds].filter(kd => known(kd).startsWith('OTHER')).slice(0, 6) });
  if (R.differExamples.length < 6) R.differExamples.push({ seed, kinds: [...kinds].slice(0, 8) });
  if (seed % 500 === 0) console.error(`${seed}/${N}`);
}

// ── the snapshot read on hostile overrides ───────────────────────────────────────────
R.overrides = { equal: 0, differ: 0, clientThrows: 0, sqlThrows: 0, sqlMarksO: 0, sqlMarksS: 0, sqlMarksDocs: 0, where: {}, differKinds: {}, throws: {}, cases: 0, revealedSecretsOnPurpose: 0 };
for (let seed = 1; seed <= Math.min(N, 1500); seed += 1) {
  const r = rng(seed * 7919);
  const pick = (a) => a[Math.floor(r() * a.length)];
  const base = build(seed + 100000);
  const wide = json(base); // a DM-wide frozen copy is the record nearly whole
  const pubCopy = (() => { try { return json(C.P.toPublicSafe(base)); } catch { return {}; } })();
  const people = Array.isArray(base.npcs) ? base.npcs.filter(p => p && typeof p === 'object') : [];
  const key = people.length ? C.P.galleryMemberKey(people[0]) : 'npc.none';
  const revealed = pick([{}, {}, { [key]: { revealDm: true } }, { [key]: { revealDm: false } }, { [key]: { revealDm: true, allowImport: true } }]);
  const veil = pick([
    { v: 1, deltas: [], mode: 'snapshot', at: '2026-01-01T00:00:00.000Z', snapshot: wide },
    { v: 1, deltas: [], mode: 'snapshot', at: '2026-01-01T00:00:00.000Z', snapshot: pubCopy },
    { v: 1, deltas: [], mode: 'live', snapshot: wide },          // a copy left under a live mode
    { v: 1, deltas: [], snapshot: wide },                        // no mode at all
    { v: 1, deltas: [{ address: 'tab:plot_hooks', hidden: false }], mode: 'snapshot', snapshot: wide, extra: S('veil extra key') },
    { v: 1, mode: 'snapshot', snapshot: [wide] },                // a list where the copy should be
    { v: 1, mode: 'snapshot', snapshot: JSON.stringify(wide).slice(0, 200) },
    { v: 1, mode: 'snapshot', snapshot: null },
  ]);
  const overrides = pick([{ ...revealed, $veil: veil }, { ...revealed, $veil: veil }, { ...revealed, $veil: [veil] }, { ...revealed }, { ...revealed, $veil: veil, $other: { snapshot: wide } }]);
  const shareDm = pick([false, false, false, null, true]);
  R.overrides.cases += 1;
  let client; let sql; let ce = null; let se = null;
  try { client = json(C.V.clampHeldSnapshot(overrides, shareDm)); } catch (e) { ce = e.message; }
  try { sql = (await db.query('select public._gallery_public_member_overrides($1::jsonb, $2::boolean) as j', [JSON.stringify(overrides), shareDm])).rows[0].j; } catch (e) { se = e.message; }
  if (ce) { R.overrides.clientThrows += 1; R.overrides.throws[`client: ${ce.slice(0, 70)}`] = (R.overrides.throws[`client: ${ce.slice(0, 70)}`] || 0) + 1; }
  if (se) { R.overrides.sqlThrows += 1; R.overrides.throws[`sql: ${se.slice(0, 70)}`] = (R.overrides.throws[`sql: ${se.slice(0, 70)}`] || 0) + 1; }
  if (sql !== undefined && shareDm !== true) {
    // What the SQL answers to anon under a switch that is not on: marks left, and where.
    const m = marks(sql);
    const onPurpose = revealed[key] && revealed[key].revealDm === true;
    const left = m.where.filter(w => !(onPurpose && /\$veil\.snapshot\.npcs\[\]/.test(gen(w))));
    if (onPurpose) R.overrides.revealedSecretsOnPurpose += m.where.length - left.length;
    if (left.length) { R.overrides.sqlMarksDocs += 1; for (const w of left) { const kd = gen(w).replace(/ = .*/, '').replace(/^(\$veil\.snapshot)\..*/, '$1.…') + (/^\$veil\.snapshot/.test(w) ? ` [snapshot is ${Array.isArray(veil.snapshot) ? 'a list' : typeof veil.snapshot}; $veil is ${Array.isArray(overrides.$veil) ? 'a list' : typeof overrides.$veil}]` : ''); R.overrides.where[kd] = (R.overrides.where[kd] || 0) + 1; } }
  }
  if (ce || se) continue;
  if (canon(sql) === canon(client)) R.overrides.equal += 1; else {
    R.overrides.differ += 1;
    const kd = `snapshot ${Array.isArray(veil.snapshot) ? 'list' : veil.snapshot === null ? 'null' : typeof veil.snapshot}; mode ${veil.mode}; $veil ${Array.isArray(overrides.$veil) ? 'list' : typeof overrides.$veil}; shareDm ${shareDm}`;
    R.overrides.differKinds[kd] = (R.overrides.differKinds[kd] || 0) + 1;
  }
}
writeFileSync(out, JSON.stringify(R, null, 1));
console.log(`204 failed statements on the chain: ${R.failedIn204}`);
console.log('THE SANITIZER against toPublicSafe, whole document:', JSON.stringify(R.sanitizer));
console.log('throws:', JSON.stringify(R.throws));
console.log(`MARKS LEFT IN THE SQL ANSWER: docs ${R.sqlMarks.docs}, originals ${R.sqlMarks.O}, secrets ${R.sqlMarks.S}${R.sqlMarks.firstSeed ? `, first seed ${R.sqlMarks.firstSeed}` : ''}`);
for (const [w, n] of Object.entries(R.sqlMarks.where).sort((a, b) => b[1] - a[1]).slice(0, 25)) console.log(`   ${String(n).padStart(5)}  ${w}`);
console.log('   by class:', JSON.stringify(R.sqlMarks.classes || {}), ' finds:', JSON.stringify(R.sqlMarks.finds || []));
console.log(`MARKS LEFT IN THE CLIENT ANSWER: docs ${R.clientMarks.docs}, originals ${R.clientMarks.O}, secrets ${R.clientMarks.S}${R.clientMarks.firstSeed ? `, first seed ${R.clientMarks.firstSeed}` : ''}`);
for (const [w, n] of Object.entries(R.clientMarks.where).sort((a, b) => b[1] - a[1]).slice(0, 25)) console.log(`   ${String(n).padStart(5)}  ${w}`);
console.log('   by class:', JSON.stringify(R.clientMarks.classes || {}), ' finds:', JSON.stringify(R.clientMarks.finds || []));
console.log('ledger entries that are not {} :', JSON.stringify(R.unbare));
console.log('HOW THE TWO DIFFER (kinds, by count):');
for (const [kd, n] of Object.entries(R.differKinds).sort((a, b) => b[1] - a[1]).slice(0, 30)) console.log(`   ${String(n).padStart(5)}  ${kd}`);
console.log('THE DIFFERENCES, CLASSED (documents):'); for (const [c, n] of Object.entries(R.differClasses || {}).sort((x, y) => y[1] - x[1])) console.log(`   ${String(n).padStart(5)}  ${c.slice(0, 200)}`);
console.log('   examples of OTHER:', JSON.stringify(R.otherExamples || []).slice(0, 1200));
console.log('THE SNAPSHOT READ against clampHeldSnapshot:', JSON.stringify({ cases: R.overrides.cases, equal: R.overrides.equal, differ: R.overrides.differ, clientThrows: R.overrides.clientThrows, sqlThrows: R.overrides.sqlThrows, revealedOnPurpose: R.overrides.revealedSecretsOnPurpose }));
console.log('   throws:', JSON.stringify(R.overrides.throws));
console.log(`   marks the SQL leaves to anon under a switch that is not on (docs ${R.overrides.sqlMarksDocs}):`);
for (const [w, n] of Object.entries(R.overrides.where).sort((a, b) => b[1] - a[1]).slice(0, 20)) console.log(`   ${String(n).padStart(5)}  ${w}`);
console.log('   how the two differ:'); for (const [kd, n] of Object.entries(R.overrides.differKinds).sort((a, b) => b[1] - a[1]).slice(0, 20)) console.log(`   ${String(n).padStart(5)}  ${kd}`);
await db.close();
