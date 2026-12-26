/**
 * tests/security/closeHead214.pglite.test.js — migration 214, THE CLOSE's head (2026-12-02), on the
 * WHOLE chain as anon.
 *
 * Production applied master's 204 (the ledger-leak cure) and the working line's own migrations moved to
 * 205..213; four of them re-create public._gallery_sanitize_public_json without 204's root cure, the
 * last wins. 214 re-lays the cure over the line's body (after its root pass) and re-states 204's
 * _gallery_carry_tie_role to read a directed tie's ends (`from`/`to`, PEOPLE-4 TIES).
 *
 * Each arm is shown twice: on the chain cut at 213 and on the whole chain, so no arm can pass vacuously.
 * CLOSE 2 (the chair's ruling CL-3, 2026-12-04): every head of the pending chain now holds 204's
 * guarantee (tests/security/pendingChainHeads.pglite.test.js), so the chain cut at 213 no longer serves
 * the replaced words: that arm's liveness anchor is the stored record (re-keyed by identity; the old
 * control read the leak at 213). The tie-role arm's control stays the chain cut at 213, where 204's
 * carry, reading npc1Id/npc2Id, withholds the directed tie's roles that 214 carries from the parties.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { chainDb, MIGRATIONS_DIR } from './migrationChainPglite.js';
import { toPublicSafe, publicVeiledRecordOf, recordWithRoleTitlesFollowed } from '../../src/domain/display/publicSafe.js';
import { applyUserEdit } from '../../src/domain/userEdits.js';
import { replaceOustedNpcs } from '../../src/domain/worldPulse/successorNpc.js';
import { projectShareVeil, writeShareVeil, applyVeil, resolveVeil, defaultVeilFor } from '../../src/domain/display/galleryVeil.js';
import { veilFieldsOf } from '../../src/domain/display/unseenCaptureIds.js';
import { sharesOfPrinted } from '../../src/domain/display/wholeShares.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { expectPresentThenAbsent } from '../helpers/anchoredNegatives.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget — never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

const files = readdirSync(MIGRATIONS_DIR).filter((f) => /^\d+.*\.sql$/.test(f)).sort();
const HEAD = files.find((f) => f.startsWith('214_'));
const lastDefiner = (fn) => {
  const re = new RegExp(`^create\\s+or\\s+replace\\s+function\\s+public\\.${fn}\\(`, 'm');
  return files.filter((f) => re.test(readFileSync(join(MIGRATIONS_DIR, f), 'utf8'))).pop();
};
const sorted = (v) => JSON.stringify(v, (_k, x) => (x && typeof x === 'object' && !Array.isArray(x)
  ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, x[k]])) : x));

// one town carrying what each side's cure acts on: a DM edit ledger (204), a hidden power named in a
// public sentence and a veiled face with a tie (the line's root pass, 207), and a directed tie (214)
const TOWN = {
  name: 'Close Ford', tier: 'town',
  pressureSentence: 'The Black Hand leans on the ferrymen.',
  powerStructure: { factions: [{ faction: 'Elder Council', power: 60 }, { faction: 'Black Hand', power: 20, hidden: true }] },
  npcs: [
    { id: 'n1', name: 'Ana', role: 'Ferry warden', institution: { kind: 'house', key: 'ferry', name: 'Ferry', veiled: false } },
    { id: 'n2', name: 'Bo', role: 'Toll keeper', institution: { kind: 'house', key: 'toll', name: 'Toll', veiled: false } },
    { id: 'n3', name: 'Cass', role: 'Fence', institution: { kind: 'house', key: 'den', name: 'Den', veiled: true } },
  ],
  relationships: [
    { id: 'tie_n1', from: 'n1', to: 'n2', type: 'rivals', npc1Role: 'OLD warden', npc2Role: 'OLD keeper',
      description: 'Ana and the toll keeper argue over the crossing.', tension: 'Each wants the fees.' },
    { id: 'tie_n3', from: 'n3', to: 'n1', type: 'kin', npc1Role: 'Fence', npc2Role: 'Ferry warden',
      description: 'Cass and the ferry warden are cousins; the fence asks favours.', tension: 'The fence owes her.' },
  ],
  prominentRelationship: { npc1: 'Cass', npc2: 'Ana', type: 'Kin', phrasing: 'Cass and Ana are cousins, and the ferry knows it.',
    full: 'Cass and the ferry warden are cousins; the fence asks favours.', tension: 'The fence owes her.' },
  institutions: [{ name: 'Ferry', desc: 'The DM words.', _userEdits: { desc: { value: 'The DM words.', originalValue: 'THE ENGINE WORDS', editedAt: '2026-11-30T00:00:00.000Z' } } }],
};

// D-10b(i): a disguised ruler (criminal by its row, not hidden) carrying the character word, beside an open power with its own
const VEILED_ROW_TOWN = {
  name: 'Close Mere', tier: 'town',
  powerStructure: { factions: [
    { faction: 'Council of Notables', power: 46, category: 'criminal', isGoverning: true, modifier: 'corruption-riddled', modifiers: ['vacant'] },
    { faction: 'Temple Council', power: 30, category: 'religious', modifier: 'theocratic-aligned' },
    { faction: 'The Hidden Hand', power: 12, category: 'criminal', modifier: 'corruption-riddled', contestsNiche: "Thieves' Guild" },
    { faction: 'Lantern Guild', power: 10, category: 'economic', contestsNiche: 'Temple Council' },
    // a category with a non-ASCII capital (U+0130): the twins fold case alike (ASCII only), so they agree on this row too
    { faction: 'The Quiet Circle', power: 5, category: 'CR\u0130M\u0130NAL', modifier: 'shadow-run' },
  ] },
  npcs: [],
};

// D-10a: a card's two title homes and a role rewrite. Planted born words (PLANTROLE) in every title home a rewrite replaces.
const EDITED_AT = { editedAt: '2026-12-05T00:00:00.000Z' };
const house = (key, title, veiled = false) => ({ kind: 'house', key, name: key, title, veiled });
const EDIT_TOWN = (() => {
  const t = { name: 'Close Weir', tier: 'town', npcs: [
    { id: 'e1', name: 'Ada', role: 'PLANTROLE-1', title: 'PLANTROLE-1', institution: house('Mill', 'PLANTROLE-1') },
    { id: 'e2', name: 'Bea', role: 'PLANTROLE-2', title: 'PLANTROLE-2ess', institution: house('Weir', 'PLANTROLE-2') },
    { id: 'e3', name: 'Col', role: 'Alderman', title: 'the senior guild master', institution: house('Guild', 'the senior guild master') },
    { id: 'e4', name: 'Dov', role: 'PLANTROLE-4', title: 'PLANTROLE-4', institution: house('Gate', 'PLANTROLE-4') },
    { id: 'e5', name: 'Eli', role: 'PLANTROLE-5', title: 'PLANTROLE-5', institution: house('Den', 'PLANTROLE-5', true) },
    { id: 'e6', name: 'Fen', role: 'the tanner', title: 'the tanner', institution: house('Tannery', 'the tanner') },
    { id: 'e7', name: 'Gus', role: 'PLANTROLE-7', title: 'PLANTROLE-7', institution: house('Kiln', 'PLANTROLE-7') },
  ] };
  const [e1, e2, e3, e4, e5] = t.npcs;
  applyUserEdit(e1, 'role', 'the bone-collector', EDITED_AT);
  applyUserEdit(e2, 'role', 'the weir-wife', EDITED_AT);
  applyUserEdit(e3, 'role', 'Lord Mayor', EDITED_AT); // a born dual-hat holder: its titles are its house's own
  applyUserEdit(e4, 'title', 'The Warden of the Gate', EDITED_AT); // the DM's own title, never overwritten
  applyUserEdit(e4, 'role', 'the warden', EDITED_AT);
  applyUserEdit(e5, 'role', 'the unseen broker', EDITED_AT); // a veiled face
  const e7 = t.npcs[6];
  applyUserEdit(e7, 'role', 'the kiln-wife', EDITED_AT);
  Object.assign(e7._userEdits, { title: null, 'institution.title': null }); // a null ledger entry reads as unedited, on both twins
  return t;
})();
/** a born town with every card's role rewritten @param {any} town */
const withRolesRewritten = (town) => {
  const t = JSON.parse(JSON.stringify(town));
  (t.npcs || []).forEach((c, i) => { if (c && typeof c.role === 'string' && c.role) applyUserEdit(c, 'role', `the dm role ${i}`, EDITED_AT); });
  return t;
};

// D-10c: a card ousted and replaced (the pulse's out-and-replace; the DM's expose event writes through the same successor):
// the successor is stored with its house title in the words the ousted card's page served
const SUCC_TOWN = (() => {
  const t = { name: 'Close Reach', tier: 'town', npcs: [
    { id: 's1', name: 'Ivo', role: 'Spy', title: 'Spy', institution: house('Watch', 'Spy') },
    { id: 's2', name: 'Jon', role: 'the miller', title: 'the miller', institution: house('Mill', 'the miller') },
    { id: 's3', name: 'Kai', role: 'the reeve', title: 'the reeve', institution: house('Hall', 'the reeve') },
  ] };
  applyUserEdit(t.npcs[0], 'role', 'Smith', EDITED_AT);
  applyUserEdit(t.npcs[2], 'institution.title', 'The Reeve of the Marches', EDITED_AT);
  t.npcs[2].institution = { ...t.npcs[2].institution, title: 'The Reeve of the Marches' };
  applyUserEdit(t.npcs[2], 'role', 'the bailiff', EDITED_AT);
  return { before: t, after: replaceOustedNpcs(t, ['Ivo', 'Jon', 'Kai'], null) };
})();

async function bootWithTown(through) {
  const { db } = await chainDb({ through });
  const q = async (sql, args = []) => (await db.query(sql, args)).rows;
  const born = ['town', 'city'].map((settType, i) => JSON.parse(JSON.stringify(generateSettlementPipeline({ settType }, null, { seed: `close-214-${i}`, customContent: {} }))));
  const rows = [['close-ford', TOWN], ['close-born-0', born[0]], ['close-born-1', born[1]], ['close-mere', VEILED_ROW_TOWN],
    ['close-weir', EDIT_TOWN], ['close-edit-0', withRolesRewritten(born[0])], ['close-edit-1', withRolesRewritten(born[1])],
    ['close-reach', SUCC_TOWN.after]];
  for (const [i, [slug, data]] of rows.entries()) {
    // one owner per row (the free tier's save limit is a trigger of the real chain)
    const owner = `00000000-0000-0000-0000-00000000021${i}`;
    await q('insert into auth.users(id) values ($1)', [owner]);
    await q('insert into public.profiles(id) values ($1) on conflict do nothing', [owner]);
    await q(`insert into public.settlements(user_id, name, tier, data, is_public, public_slug)
      values ($1, 'T', 'town', $2::jsonb, true, $3)`, [owner, JSON.stringify(data), slug]);
  }
  const dossier = async (slug) => {
    await db.exec('set role anon');
    try { return (await q('select data from public.get_gallery_dossier($1)', [slug]))[0].data; } finally { await db.exec('reset role'); }
  };
  return { db, dossier, born };
}

it('PRESENCE: 214 exists and is the net-current body of the sanitizer and of the tie-role carry', () => {
  expect(HEAD, '214 on disk').toBeTruthy();
  // SERVER-VEIL (217): the sanitizer's net-current definer is 217, which re-states 214's body with exactly these lines of
  // its root changed (the hidden names by 216's helper, a row dropped by its name by the one rule (SERVER-VEIL 2), each leaf
  // by the any-case text mask; SERVER-VEIL 3 (B0): a conflict's party and a stake's power read by the same rule; SERVER-VEIL 10 (H): the
  // kept ids and the token rewrite before the mask, its walk the mask's own lines); every other line is 214's
  const sanitizerOf = (f) => (/^create or replace function public\._gallery_sanitize_public_json\([\s\S]*?^\$\$;/m.exec(readFileSync(join(MIGRATIONS_DIR, f), 'utf8')) || [''])[0].split('\n');
  const RESTATER = files.find((f) => f.startsWith('217_'));
  // RE-AIMED (10), by the chair's word of 00:22 UTC on 2026-12-22: the last definer is 233, which re-states 217's body with exactly
  // these lines added and none of 217's lost; 217 beside 214, below, as it stood
  const LAST = files.find((f) => f.startsWith('233_'));
  // RE-AIMED, by the second chair's word of 2026-12-22: the last definer is 243, which re-states 233's body with exactly these lines
  // in the place of 233's; 233 beside 217, below, as it stood
  const NEWEST = files.find((f) => f.startsWith('243_'));
  expect(lastDefiner('_gallery_sanitize_public_json')).toBe(NEWEST);
  // RE-AIMED (2026-12-24): nobody's age is served. Its four lines stand once, together, and are read first; beside them 243 is as it stood
  const AGE = ["      -- nobody's age is served (publicSafe.js :: publicNpc alike)", "      if is_npc_obj and key = 'physical' and jsonb_typeof(sanitized) = 'object' then",
    "        sanitized := sanitized - 'age';", '      end if;'];
  const [of233, laid] = [sanitizerOf(LAST), sanitizerOf(NEWEST)];
  const from = laid.indexOf(AGE[0]);
  expect(laid.slice(from, from + AGE.length), 'the four lines of the age').toEqual(AGE);
  const of243 = laid.filter((_, i) => i < from || i >= from + AGE.length);
  expect(of243.filter((l) => !of233.includes(l)).map((l) => l.trim())).toEqual([
    "gathered jsonb[]; -- 243: a list's kept parts, laid down once",
    '-- 243: a value that holds nothing is itself (the last line of this function), and is not asked for',
    "sanitized := case when jsonb_typeof(child) in ('object', 'array') then public._gallery_sanitize_public_json(child, path || key) else child end;",
    "gathered := '{}';",
    "sanitized := case when jsonb_typeof(child) in ('object', 'array') then public._gallery_sanitize_public_json(child, path) else child end; -- 243",
    'gathered := gathered || sanitized;',
    'return to_jsonb(gathered);',
  ]);
  const taken = ['      sanitized := public._gallery_sanitize_public_json(child, path || key);', "    out := '[]'::jsonb;", '      sanitized := public._gallery_sanitize_public_json(child, path);', '        out := out || jsonb_build_array(sanitized);'];
  expect(of233.filter((l) => !of243.includes(l)), "233's four lines").toEqual(taken);
  expect(of243.filter((l) => of233.includes(l)), "every other line of 233's, in its place (its list's last `return out;` with the four)")
    .toEqual(of233.filter((l, i) => !taken.includes(l) && i !== of233.lastIndexOf('    return out;')));
  const [was, is] = [sanitizerOf(RESTATER), sanitizerOf(LAST)];
  const at = is.findIndex((l, i) => l !== was[i]);
  const cut = is.length - was.length;
  expect(is.slice(at, at + cut).map((l) => l.trim())).toEqual([
    "-- 233: a crisis's parts are kept back with the plot hooks, at both of its homes (one entry or a list), the maker's line",
    "-- of them and its mark included. The client twin: galleryVeil.js GROUPING_REMOVERS 'tab:plot_hooks'.",
    "if path[1] in ('stress', 'stressors')",
    "and ((array_length(path, 1) = 1 and key in ('cast', 'castRoles'))",
    "or (array_length(path, 1) = 2 and path[2] = '_userEdits' and key = 'castRoles')) then",
    'continue;',
    'end if;',
  ]);
  expect([...is.slice(0, at), ...is.slice(at + cut)], "no line of 217's is lost or moved").toEqual(was);
  const [at214, at217] = [sanitizerOf(HEAD), sanitizerOf(RESTATER)];
  expect(at214.length, 'anchored: 214 defines the body').toBeGreaterThan(300);
  const kept = at217.filter((l) => at214.includes(l));
  const added = at217.filter((l) => !at214.includes(l)).map((l) => l.trim());
  expect(added).toEqual([
    '-- (H; SERVER-VEIL 10): the ids of the entities the served record keeps',
    'kept_ids text[];',
    "-- (S5): the record as it stands before the mask, which (10) reads a record's own name in",
    'unmasked jsonb;',
    "-- (19b): the names as the mask and the ids' decision read them",
    'mask_names text[];',
    "-- (19; SERVER-VEIL 29) NO READER'S RECORD CARRIES THE POWERS' WANTS: the root keeps `economicState` without them",
    "if is_toplevel and key = 'economicState' and jsonb_typeof(sanitized) = 'object' then",
    "sanitized := sanitized - 'factionWants';",
    "-- 217 (SERVER-VEIL): the names by the one helper the log's mask reads (216's, re-created above: each hidden row's",
    '-- name by _gallery_power_name; an empty name masks nothing), so the record and the log mask the same names',
    'hidden_names := public._gallery_hidden_power_names(value);',
    "-- (20; ROW T): a tie with a withheld end is withheld whole (CL-5, the fifteenth chair's ruling of 2026-12-04, cut its",
    '-- sentences here); every other tie is served as before',
    "select coalesce(jsonb_agg(r order by ord), '[]'::jsonb)",
    "from jsonb_array_elements(out -> 'relationships') with ordinality as t(r, ord)",
    "where not (jsonb_typeof(r) = 'object'",
    "and (coalesce((r ->> 'from') = any(veiled_ids), false) or coalesce((r ->> 'to') = any(veiled_ids), false)))));",
    "-- CL-5b, (20; ROW T): the relationship the page leads with, where it has a withheld end (a veiled face's name), is",
    '-- withheld whole, as the tie itself is above',
    "out := out - 'prominentRelationship';",
    "then jsonb_set(f, '{contestsNiche}', 'true'::jsonb) else f end) - array['captureState', 'modifier', 'formerNames']",
    "-- 217 (13; SERVER-VEIL 18): a power's earlier names are the veil's own bookkeeping, served on no road",
    "else f - array['captureState', 'formerNames'] end order by ord), '[]'::jsonb)",
    "or public._gallery_power_name(f) = any(hidden_names)), false))); -- 217 (SERVER-VEIL 2): a row's name by the one rule",
    '-- (H; SERVER-VEIL 10) A SERVED STRING CARRIES NO REFERENCE TO A THING THE SERVED RECORD DOES NOT KEEP: after the rows',
    "-- the pass drops have left and before the mask, every token (lib/entityRefTokenizer.js's pattern) whose id is not",
    '-- an id the record keeps (_gallery_kept_entity_ids of the record as served) is rewritten to its display half, in',
    '-- every string value (_gallery_unwrap_unkept_refs); the display half is then masked as text below. A record with',
    "-- no token's fence in it reads no ids and walks nothing.",
    "if strpos(out::text, '⟦') > 0 then",
    'kept_ids := public._gallery_kept_entity_ids(out);',
    "select p, v #>> '{}' from walk where jsonb_typeof(v) = 'string' and strpos(v #>> '{}', '⟦') > 0",
    'masked := public._gallery_unwrap_unkept_refs(leaf_text, kept_ids);',
    "-- SERVER-VEIL 3 (B0): a party is read as a power's name is (_gallery_power_name)",
    "and exists (select 1 from jsonb_array_elements(c -> 'parties') as p(party)",
    "where public._gallery_power_name(jsonb_build_object('faction', p.party)) = any(hidden_names)), false)));",
    "-- SERVER-VEIL 3 (B0): a stake's power is read as a power's name is (_gallery_power_name)",
    "where not coalesce(jsonb_typeof(st) = 'object' and public._gallery_power_name(jsonb_build_object('faction', st -> 'factionId')) = any(hidden_names), false)));",
    "where not coalesce(jsonb_typeof(st) = 'object' and public._gallery_power_name(jsonb_build_object('faction', st -> 'factionId')) = any(hidden_names), false)))",
    'unmasked := out;',
    'mask_names := public._gallery_door_spelt_names(hidden_names);',
    '-- 217 (SERVER-VEIL): each name in ANY LETTER CASE, by the one text mask (_gallery_mask_text)',
    'masked := public._gallery_mask_text(leaf_text, mask_names);',
    "-- (10): last, a captured hidden power's minted ids (parsed whole) read as an unseen interest's",
    'out := public._gallery_unseen_capture_ids(out, mask_names, unmasked);',
  ]);
  expect(at214.filter((l) => !at217.includes(l)).length, "214's lines 217 does not carry: the changes' old lines").toBe(33);
  expect(kept.length).toBe(at217.length - added.length);
  expect(lastDefiner('_gallery_carry_tie_role')).toBe(HEAD);
  // master's 204 stands byte for byte under its own number
  expect(files.filter((f) => f.startsWith('204_'))).toEqual(['204_bare_user_edit_ledgers_public.sql']);
});

// RE-AIMED (EDIT MODE 16, the chair's ruling of 14:41 UTC; the cure ruled at 15:07 UTC): a row stored shared is a copy pressed under the new rules (225), so the
// server holds back what the share holds back to start with ((B), EDIT MODE 15): the expected is the page's own veil of the record
// as pressed (toPublicSafe, then the default set applied, before the page's printed figures), the default set's rows leaving as
// 217 (17) part B has them. Where the server holds back more than the page, the expected comes up to it: a town's flags of crime
// present read false, and each is held to false.
const CRIME_FLAGS = ['hasGangInfra', 'hasBlackMarket', 'hasCriminalInst'];
function pageHolds(rec, served) {
  const pub = toPublicSafe(rec, { pressed: true });
  const exp = veilFieldsOf(JSON.parse(JSON.stringify(applyVeil(pub, resolveVeil(defaultVeilFor(pub), [])))), rec, null);
  for (const home of [exp?.economicState?.compound?.inst, exp?.economicState?.safetyProfile?.compound?.inst]) {
    const was = home === exp?.economicState?.compound?.inst ? served?.economicState?.compound?.inst : served?.economicState?.safetyProfile?.compound?.inst;
    if (!home || !was) continue;
    for (const k of CRIME_FLAGS) if (k in home && home[k] !== was[k]) { expect(was[k], `the server holds ${k} back`).toBe(false); home[k] = false; }
  }
  // RE-AIMED (226, the first chair's ruling of 2026-12-21, (a)): the same record less the two figures a row is born with, which
  // the server no longer serves (the page prints neither: printedFigures.js): a power's `rawPower`, an income row's `weight`
  for (const f of Array.isArray(exp?.powerStructure?.factions) ? exp.powerStructure.factions : []) if (f && typeof f === 'object') delete f.rawPower;
  for (const r of Array.isArray(exp?.economicState?.incomeSources) ? exp.economicState.incomeSources : []) if (r && typeof r === 'object') delete r.weight;
  // RE-AIMED (250, the second chair's word of 2026-12-22): both families of shares are dealt over the rows the record carries, by the
  // page's own rule (wholeShares.js), as the page prints them
  for (const [rows, figure] of [[exp?.powerStructure?.factions, 'power'], [exp?.economicState?.incomeSources, 'percentage']]) {
    sharesOfPrinted(rows, figure)?.forEach((share, i) => { rows[i][figure] = share; });
  }
  return exp;
}

describe('214 on the whole chain, as anon (the chain cut at 213 as the control)', () => {
  let cut;
  let whole;
  beforeAll(async () => { cut = await bootWithTown(213); }, PGLITE_BOOT_TIMEOUT_MS);
  beforeAll(async () => { whole = await bootWithTown(Infinity); }, PGLITE_BOOT_TIMEOUT_MS);

  it("204's cure: the replaced words and the edit's time are not served (on the chain cut at 213 either: CL-3)", async () => {
    const stored = JSON.stringify(TOWN);
    for (const [served, at] of [[await cut.dossier('close-ford'), 'cut at 213'], [await whole.dossier('close-ford'), 'whole']]) {
      expectPresentThenAbsent(stored, JSON.stringify(served), 'THE ENGINE WORDS', `the replaced words, ${at}`);
      expectPresentThenAbsent(stored, JSON.stringify(served), '2026-11-30T00:00:00.000Z', `the edit's time, ${at}`);
      expect(served.institutions[0]._userEdits).toEqual({ desc: {} });
    }
  });

  it("the line's root pass still acts in the same document: the hidden power is masked and leaves the roster", async () => {
    const after = await whole.dossier('close-ford');
    expect(after.pressureSentence).toBe('The an unseen interest leans on the ferrymen.');
    expect(after.powerStructure.factions.map((f) => f.faction)).toEqual(['Elder Council']);
  });

  it("the directed tie's roles come from its parties (at 213, withheld by 204's carry); a veiled face's role stays withheld", async () => {
    const before = await cut.dossier('close-ford');
    const after = await whole.dossier('close-ford');
    // CL-3: at 213 the cure stands with 204's tie carry, which reads npc1Id/npc2Id and so withholds a
    // directed tie's roles (re-keyed by identity: the old control read the stale 'OLD warden' served).
    expect(Object.keys(before.relationships[0]).filter((k) => /^npc[12]Role$/.test(k))).toEqual([]);
    expect(after.relationships[0].npc1Role).toBe('Ferry warden');
    expect(after.relationships[0].npc2Role).toBe('Toll keeper');
    expect(before.relationships.map((r) => r.id), 'anchored: served at 213').toEqual(['tie_n1', 'tie_n3']);
    expect(after.relationships.map((r) => r.id)).toEqual(['tie_n1']); // 217 (20; ROW T): the veiled face's tie is withheld whole, its role with it
  });

  it('CL-5, ROW T: a tie with a withheld end is withheld whole; an open tie keeps its description and its tension (server and client)', async () => {
    const before = await cut.dossier('close-ford');
    const after = await whole.dossier('close-ford');
    const client = JSON.parse(JSON.stringify(toPublicSafe(TOWN)));
    // the control: the chain cut at 213 serves the withheld end's tie with both fields
    expect(before.relationships[1].description, 'anchored: served at 213').toBe(TOWN.relationships[1].description);
    expect(before.relationships[1].tension, 'anchored: served at 213').toBe(TOWN.relationships[1].tension);
    for (const [served, side] of [[after, 'server'], [client, 'client']]) {
      expect(served.relationships.map((r) => r.id), side).toEqual(['tie_n1']);
      expect(served.relationships[0].description, side).toBe(TOWN.relationships[0].description);
      expect(served.relationships[0].tension, side).toBe(side === 'server' ? undefined : TOWN.relationships[0].tension); // the gallery read: a tie's tension by UNIT 2's default
    }
  });

  it('CL-5b, ROW T: the relationship the page leads with, where it has a withheld end, is withheld whole (server and client)', async () => {
    const before = await cut.dossier('close-ford');
    const after = await whole.dossier('close-ford');
    const client = JSON.parse(JSON.stringify(toPublicSafe(TOWN)));
    expect(before.prominentRelationship.full, 'anchored: served at 213').toBe(TOWN.prominentRelationship.full);
    for (const [served, side] of [[after, 'server'], [client, 'client']]) {
      expect('prominentRelationship' in served, side).toBe(false);
    }
    // an open lead keeps both (the client; the born towns below hold the server to the client row for row)
    const open = JSON.parse(JSON.stringify(toPublicSafe({ ...TOWN, prominentRelationship: { ...TOWN.prominentRelationship, npc1: 'Bo' } })));
    expect(open.prominentRelationship.full).toBe(TOWN.prominentRelationship.full);
    expect(open.prominentRelationship.tension).toBe(TOWN.prominentRelationship.tension);
    expect(open.prominentRelationship.phrasing).toBe(TOWN.prominentRelationship.phrasing);
  });

  it('D-10b(i): a disguised power is served without its character word and with its contested niche as presence alone; an open power keeps both (server and client)', async () => {
    const before = await cut.dossier('close-mere');
    const after = await whole.dossier('close-mere');
    const client = JSON.parse(JSON.stringify(toPublicSafe(VEILED_ROW_TOWN)));
    expect(before.powerStructure.factions[0].modifier, 'anchored: served at 213').toBe('corruption-riddled');
    expect(before.powerStructure.factions[2].modifier, 'anchored: served at 213').toBe('corruption-riddled');
    expect(before.powerStructure.factions[2].contestsNiche, 'anchored: served at 213').toBe("Thieves' Guild");
    for (const [served, side] of [[after, 'server'], [client, 'client']]) {
      // RE-AIMED (254), by the chair's word of 2026-12-22: the seat's row is the reader's face (was: 'Council of Notables'); that a
      // disguised power is served without its character word is said of the row beside it as well
      expect(served.powerStructure.factions[0].faction, side).toBe('Town Council');
      expect(Object.keys(served.powerStructure.factions[2]).filter((k) => k === 'modifier'), side).toEqual([]);
      expect(Object.keys(served.powerStructure.factions[0]).filter((k) => k === 'modifier'), side).toEqual([]);
      expect(served.powerStructure.factions[0].modifiers, side).toEqual(['vacant']); // the seat's vacancy is still read from it
      expect(served.powerStructure.factions[1].modifier, side).toBe('theocratic-aligned');
      expect(served.powerStructure.factions[2].contestsNiche, side).toBe(true);
      expect(served.powerStructure.factions[3].contestsNiche, side).toBe('Temple Council');
    }
  });

  it('D-10a: a card whose role the DM rewrote serves its title and its house\'s title in the role\'s current words; a dual-hat holder, a DM\'s own title and a veiled face as before (server, client, the preview, the stamp\'s record)', async () => {
    const stored = JSON.stringify(EDIT_TOWN);
    const before = await cut.dossier('close-weir');
    expect(before.npcs[0].title, 'anchored: served at 213').toBe('PLANTROLE-1');
    const server = await whole.dossier('close-weir');
    const client = JSON.parse(JSON.stringify(toPublicSafe(EDIT_TOWN)));
    const preview = recordWithRoleTitlesFollowed(EDIT_TOWN);
    const stampRecord = publicVeiledRecordOf(EDIT_TOWN);
    for (const [served, side] of [[server, 'server'], [client, 'client']]) {
      expectPresentThenAbsent(stored, JSON.stringify(served), 'PLANTROLE', `the replaced role, ${side}`);
      const card = (id) => served.npcs.find((c) => c.id === id);
      expect([card('e1').title, card('e1').institution.title], side).toEqual(['the bone-collector', 'the bone-collector']);
      expect([card('e2').title, card('e2').institution.title], side).toEqual(['the weir-wife', 'the weir-wife']);
      expect([card('e3').role, card('e3').title, card('e3').institution.title], side).toEqual(['Lord Mayor', 'the senior guild master', 'the senior guild master']);
      expect([card('e4').title, card('e4').institution.title], side).toEqual(['The Warden of the Gate', 'the warden']);
      expect([card('e7').title, card('e7').institution.title], side).toEqual(['the kiln-wife', 'the kiln-wife']);
      expect(Object.keys(card('e5')).filter((k) => ['role', 'title', 'institution', '_userEdits'].includes(k)), side).toEqual([]);
      expectPresentThenAbsent(stored, JSON.stringify(served), 'the unseen broker', `a veiled face's rewritten role, ${side}`);
      expect(card('e6'), side).toEqual(served === server ? card('e6') : client.npcs.find((c) => c.id === 'e6'));
      // the preview prints what the projection serves, card for card
      for (const c of served.npcs) {
        const own = preview.npcs.find((p) => p.id === c.id);
        if (typeof c.title === 'string') expect(own.title, `${side} ${c.id}`).toBe(c.title);
        if (c.institution && typeof c.institution.title === 'string') expect(own.institution.title, `${side} ${c.id}`).toBe(c.institution.title);
      }
    }
    expect(client.npcs.find((c) => c.id === 'e6')).toEqual(toPublicSafe({ ...EDIT_TOWN, npcs: [EDIT_TOWN.npcs[5]] }).npcs[0]);
    // the record the public prose is stamped from: every card the page serves reads its title homes as served
    for (const c of server.npcs.filter((x) => typeof x.role === 'string')) {
      const own = stampRecord.npcs.find((p) => p.id === c.id);
      expect([own.title, own.institution?.title].some((x) => typeof x === 'string' && x.includes('PLANTROLE')), `the stamp's record ${c.id}`).toBe(false);
    }
  });

  it('D-10a: on born towns with every role rewritten, only the two title homes move, only on a card whose title or house title held the replaced role (server == client)', async () => {
    let followed = 0;
    for (const i of [0, 1]) {
      const edited = withRolesRewritten(whole.born[i]);
      const plain = JSON.parse(JSON.stringify(toPublicSafe(whole.born[i])));
      const served = await whole.dossier(`close-edit-${i}`);
      // 217 (17), part B: the default set's rows leave the served copy as the page withholds them
      expect(sorted(served), `born ${i}`).toBe(sorted(pageHolds(edited, served))); // RE-AIMED (EDIT MODE 16, the chair's ruling of 14:41 UTC; 15:07 UTC)
      for (const c of served.npcs) {
        const was = plain.npcs.find((p) => p.id === c.id);
        const own = whole.born[i].npcs.find((p) => p.id === c.id);
        if (!was || typeof was.role !== 'string') { expect(c, `${i} ${c.id}`).toEqual(was); continue; }
        const copy = own.title === own.role || own.institution?.title === own.role;
        const expected = { ...was, role: c.role };
        if (copy && typeof was.title === 'string') expected.title = c.role;
        if (copy && was.institution && typeof was.institution.title === 'string') expected.institution = { ...was.institution, title: c.role };
        expect(sorted(c), `${i} ${c.id}`).toBe(sorted(expected));
        if (copy) followed += 1;
      }
    }
    expect(followed, 'anchored: cards that follow').toBeGreaterThan(10);
  });

  it('D-10c: a successor seated in place of a card whose role the DM rewrote serves its house title in the role\'s current words (server, client, the preview, the party link); a card with no rewrite and a DM-edited house title pass on as stored', () => {
    const [ivo, jon, kai] = SUCC_TOWN.before.npcs;
    const [s1, s2, s3] = SUCC_TOWN.after.npcs;
    expect([s1.role, s2.role, s3.role]).toEqual(['Smith', 'the miller', 'the bailiff']);
    expect(s1.institution.title).toBe('Smith');
    expect(s2.institution, 'a card with no rewrite: its house passes on as it was').toBe(jon.institution);
    expect(s3.institution.title, 'a DM-edited house title passes on unchanged').toBe('The Reeve of the Marches');
    expect(ivo.institution.title, 'the ousted card itself is not rewritten').toBe('Spy');
    expect(Object.keys(s1).filter((k) => k === '_userEdits'), 'the successor carries no ledger').toEqual([]);
  });

  it('D-10c: the successor\'s replaced role is served on no surface', async () => {
    const stored = JSON.stringify(SUCC_TOWN.before);
    const server = await whole.dossier('close-reach');
    const client = JSON.parse(JSON.stringify(toPublicSafe(SUCC_TOWN.after)));
    const party = projectShareVeil(toPublicSafe(SUCC_TOWN.after), writeShareVeil({}, []));
    const preview = recordWithRoleTitlesFollowed(SUCC_TOWN.after);
    for (const [rec, side] of [[server, 'server'], [client, 'client'], [party, 'party link'], [preview, 'preview']]) {
      const card = rec.npcs.find((c) => c.role === 'Smith');
      expect(card.institution.title, side).toBe('Smith');
      expectPresentThenAbsent(stored, JSON.stringify(rec.npcs), '"Spy"', `the replaced role in a title home, ${side}`);
    }
    expect(sorted(server)).toBe(sorted(client));
  });

  it('server == client (toPublicSafe) on the town and on born towns of the line', async () => {
    // 217 (17), part B: the default set's rows leave the served copy as the page withholds them
    // RE-AIMED (EDIT MODE 16, the chair's ruling of 14:41 UTC; 15:07 UTC): the page's own veil of the record as pressed, as above
    const check = async (slug, rec, label) => { const served = await whole.dossier(slug); expect(sorted(served), label).toBe(sorted(pageHolds(rec, served))); };
    await check('close-ford', TOWN);
    await check('close-mere', VEILED_ROW_TOWN);
    await check('close-weir', EDIT_TOWN);
    for (const [i, born] of whole.born.entries()) {
      await check(`close-born-${i}`, born, `born ${i}`);
    }
  });
});

// What is proven here stands beneath the last cut, and is read there (tests/helpers/beneathGmOnly.js says why).
import { vi } from 'vitest';
import { proveBeneath } from '../helpers/beneathGmOnly.js';
proveBeneath();
vi.mock('../../src/domain/display/gmOnly.js', async (original) => (await import('../helpers/beneathGmOnly.js')).beneath(original));
