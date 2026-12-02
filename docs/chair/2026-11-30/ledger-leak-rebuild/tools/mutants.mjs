#!/usr/bin/env node
/**
 * The ledger-leak cure's mutants: each is ONE small edit of the cure, applied alone to a
 * scratch copy of the tree (never to a tree that is committed or pushed), the cure's own test
 * files run, and the mutant counted KILLED when any of them goes red.
 *
 *   node mutants.mjs <scratch tree> <out.json> [unit]     (unit: 6 | 6c | all; default all)
 *
 * The scratch tree is a `git worktree add --detach` of the commit under test with
 * node_modules linked in. Each file is restored from its own text after every mutant.
 * Each mutant names the reader's patch-6 survivor it answers to (READER-NOTES.md), where one does.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const [tree, outPath, unit = 'all'] = process.argv.slice(2);
if (!tree || !outPath) { console.error('usage: node mutants.mjs <scratch tree> <out.json> [unit]'); process.exit(2); }
const PS = 'src/domain/display/publicSafe.js';
const GV = 'src/domain/display/galleryVeil.js';
const VW = 'src/domain/display/veilWithheld.js';
const UE = 'src/domain/userEdits.js';
const SC = 'src/components/ShareToGallery.jsx';
const MIG = 'supabase/migrations/204_bare_user_edit_ledgers_public.sql';
const T_CLIENT = 'tests/security/ledgerLeak.test.js';
const T_SQL = 'tests/security/ledgerLeakSql.pglite.test.js';
const T_SCREEN = 'tests/components/shareToGalleryHeldCopy.test.jsx';
const T_JOIN = 'tests/security/veilProcessorJoin.test.js';

/** @type {Array<{ id: string, unit: string, file: string, from: string, to: string, tests: string[], reader?: string }>} */
const MUTANTS = [
  { id: 'M01 ledger entries not bared', unit: '6', file: PS, from: 'kept[path] = bare ? {} : record;', to: 'kept[path] = record;', tests: [T_CLIENT] },
  { id: 'M02 an entry whose field is gone kept', unit: '6', file: PS, from: "if (path && valueAtPath(value, path) !== undefined) kept[path]", to: 'if (path) kept[path]', tests: [T_CLIENT] },
  { id: 'M03 an emptied ledger left as {}', unit: '6', file: PS, from: '    delete value._userEdits;\n    delete value._authored;', to: '    value._userEdits = {};', tests: [T_CLIENT] },
  { id: 'M04 a ledger that is not an object passed through', unit: '6', file: PS, from: '  const ledger = value._userEdits;\n', to: '  const ledger = value._userEdits;\n  if (!isPlainRecord(ledger)) return;\n', tests: [T_CLIENT] },
  { id: 'M05 the carry never runs', unit: '6', file: PS, from: '    carryCanonicalWords(/** @type {PlainRecord} */ (result), settlement);\n', to: '', tests: [T_CLIENT] },
  { id: 'M06 the defence copy not carried', unit: '6', file: PS, from: "carryKey(copy, onlyMatch(houses, 'name', field(copy, 'name')), 'desc');", to: '', tests: [T_CLIENT] },
  { id: 'M07 the first of several twins taken', unit: '6', file: PS, from: 'return hits.length === 1 ? hits[0] : null;', to: 'return hits[0] || null;', tests: [T_CLIENT], reader: 'P4-M5' },
  { id: 'M08 a copy with no canonical keeps its words', unit: '6', file: PS, from: '  else delete copy[key];', to: '  else void 0;', tests: [T_CLIENT], reader: 'P4-M4' },
  { id: 'M09 personality not among the carried fields', unit: '6', file: PS, from: "        carryKey(member, person, 'personality');\n", to: '', tests: [T_CLIENT], reader: 'P6-L5' },
  { id: 'M10 the roster role not carried', unit: '6', file: PS, from: "        carryKey(member, person, 'role');\n", to: '', tests: [T_CLIENT] },
  { id: 'M11 tie roles never taken from their person', unit: '6', file: PS, from: "      if (party && owns(party, 'role')) tie[key] = party.role;\n      else delete tie[key];", to: '      void party;', tests: [T_CLIENT], reader: 'P6-L4' },
  { id: 'M12 a tie whose party is absent keeps the role', unit: '6', file: PS, from: "tie[key] = party.role;\n      else delete tie[key];", to: 'tie[key] = party.role;', tests: [T_CLIENT], reader: 'P6-L3' },
  { id: 'M13 the stressors home not carried', unit: '6', file: PS, from: "carryKey(copy, onlyMatch(crises, 'type', copy.type), 'castRoles');", to: '', tests: [T_CLIENT] },
  { id: 'M14 LL-9 (b) not carried', unit: '6', file: PS, from: "      if (typeof now === 'string') pr.tension = now; else delete pr.tension;", to: '', tests: [T_CLIENT] },
  { id: 'M15 a house hidden whole kept in the defence buckets', unit: '6', file: GV, from: 'buckets[b] = rows.filter(i => !gone(i));', to: 'buckets[b] = rows;', tests: [T_CLIENT] },
  { id: 'M16 the defence copies not an institution home', unit: '6', file: GV, from: "lists: [['institutions'], ['defenseProfile', 'institutions', '*']],", to: "lists: [['institutions']],", tests: [T_CLIENT] },
  { id: 'M17 the veil never prunes a ledger', unit: '6', file: GV, from: '  pruneUserEdits(s);\n', to: '', tests: [T_CLIENT] },
  { id: 'M18 LL-8 never withholds', unit: '6', file: GV, from: '  withholdComposedFields(s, removedTexts, VEIL_LIMITS.hiddenTextMin);\n', to: '', tests: [T_CLIENT] },
  { id: 'M19 LL-8 a whole leaf only', unit: '6', file: VW, from: 'texts.some(t => l.includes(t))', to: 'texts.some(t => l === t)', tests: [T_CLIENT] },
  { id: 'M20 a name counted as hidden text', unit: '6', file: GV, from: 'if (!ANY_FLOOR_KEY.has(k)) textsOf(x, out);', to: 'textsOf(x, out);', tests: [T_CLIENT] },
  { id: 'M21 a list record counted as hidden text', unit: '6', file: GV, from: 'for (const x of v) if (!isRec(x)) textsOf(x, out);', to: 'for (const x of v) textsOf(x, out);', tests: [T_CLIENT] },
  { id: "M22 LL-8 too wide: another card's own field withheld", unit: '6', file: VW, from: "  'history.siegeNarrative',\n]);", to: "  'history.siegeNarrative',\n  'relationships',\n]);", tests: [T_CLIENT], reader: 'P6-V12' },
  { id: 'M23 LL-7 never runs', unit: '6', file: GV, from: '  withholdHiddenHousesInEconomy(s, hiddenHouses, recs(s.institutions), { worksProcessor: houseWorksProcessor });\n', to: '', tests: [T_CLIENT] },
  { id: 'M24 a chain whose label names a hidden house stays', unit: '6', file: VW, from: '      if (names(chain.label)) return false;\n', to: '', tests: [T_CLIENT], reader: 'P6-V2' },
  { id: 'M25 a chain only hidden houses work stays', unit: '6', file: VW, from: '      if (procs.length && procs.every(hiddenEntry)) return false;\n', to: '', tests: [T_CLIENT] },
  { id: "M26 a kept chain keeps the hidden houses' entries", unit: '6', file: VW, from: "chain.processingInstitutions = chain.processingInstitutions.filter(p => !(typeof p === 'string' && hiddenEntry(p)));", to: 'void 0;', tests: [T_CLIENT], reader: 'P6-V4' },
  { id: 'M27 an entry a shown house also answers to taken for hidden', unit: '6', file: VW, from: '    && !shown.some(h => patternNamesHouse(p, h));', to: ';', tests: [T_CLIENT], reader: 'P6-V6' },
  { id: 'M28 the name matched in one case only', unit: '6', file: VW, from: "(?:$|[^A-Za-z0-9])`, 'i');", to: "(?:$|[^A-Za-z0-9])`, '');", tests: [T_CLIENT], reader: 'P6-V8' },
  { id: 'M29 a row naming a hidden house kept nameless (not withheld whole)', unit: '6', file: VW, from: '  if (inList && stringLeaves(v).some(names)) return WITHHELD;\n', to: '', tests: [T_CLIENT], reader: 'P6-V11' },
  { id: 'M30 the economy sweep walks every string, not only the hidden names', unit: '6', file: VW, from: "  if (typeof v === 'string') return names(v) ? WITHHELD : v;", to: "  if (typeof v === 'string') return names(v) || /landing/i.test(v) ? WITHHELD : v;", tests: [T_CLIENT], reader: 'P6-V14' },
  { id: 'M31 Q2 broken: the economy matches the name less its tier', unit: '6', file: VW, from: "  const names = namesAnyOf(hidden.map(h => (typeof h.name === 'string' ? h.name : '')));", to: "  const names = namesAnyOf(hidden.flatMap(h => (typeof h.name === 'string' ? [h.name, nameLessTier(h.name)] : [])));", tests: [T_CLIENT] },
  { id: 'M32 LL-11 never runs', unit: '6', file: GV, from: "  withholdRolesAndLevers(s, hiddenHouses, cardsOf(s, 'npc'));\n", to: '', tests: [T_CLIENT] },
  { id: 'M33 LL-11 levers kept', unit: '6', file: VW, from: 'if (names(lever.institution)) delete lever.institution;', to: 'void lever;', tests: [T_CLIENT] },
  { id: 'M34 LL-11 not by whole words', unit: '6', file: VW, from: '`(?:^|[^A-Za-z0-9])(?:${', to: '`(?:)(?:${', tests: [T_CLIENT] },
  { id: 'M35 the clamp never acts', unit: '6', file: GV, from: '  if (shareDm === true || !isRec(memberOverrides)) return memberOverrides;', to: '  return memberOverrides;', tests: [T_CLIENT, T_SCREEN] },
  { id: 'M36 the clamp acts with the switch on', unit: '6', file: GV, from: '  if (shareDm === true || !isRec(memberOverrides)) return memberOverrides;', to: '  if (!isRec(memberOverrides)) return memberOverrides;', tests: [T_CLIENT, T_SCREEN] },
  { id: 'M37 the clamp takes the time of the save', unit: '6', file: GV, from: '[VEIL_OVERRIDE_KEY]: { ...stored, snapshot: clamped } };', to: "[VEIL_OVERRIDE_KEY]: { ...stored, at: new Date().toISOString(), snapshot: clamped } };", tests: [T_CLIENT, T_SCREEN] },
  { id: 'M38 the clamp loses the per-member overrides', unit: '6', file: GV, from: "galleryPayloadFor(stored.snapshot, { shareDm: false, memberOverrides });", to: "galleryPayloadFor(stored.snapshot, { shareDm: false });", tests: [T_CLIENT] },
  { id: 'M39 the dialog does not clamp', unit: '6', file: SC, from: '    memberOverrides: clampHeldSnapshot(memberOverrides, shareDm),', to: '    memberOverrides,', tests: [T_SCREEN] },
  { id: 'M40 the import overwrites records already whole', unit: '6', file: UE, from: 'next[path] = isBareRecord(rec) ? { value: field, originalValue: field } : rec;', to: 'next[path] = { value: field, originalValue: field };', tests: [T_CLIENT], reader: 'P2-M11' },
  { id: 'M41 the import does not fill', unit: '6', file: 'src/lib/importScrub.js', from: '  return dropEditorState(fillBareEditRecords(settlement));', to: '  return dropEditorState(settlement);', tests: [T_CLIENT] },
  { id: 'M42 Revert writes a missing original', unit: '6', file: UE, from: '  if (!bare) setAtPath(entity, path, record?.originalValue);', to: '  setAtPath(entity, path, record?.originalValue);', tests: [T_CLIENT] },
  { id: 'M43 Revert keeps a value-only record', unit: '6', file: UE, from: "!('value' in record) && !('originalValue' in record);\n  if (!bare)", to: "!('originalValue' in record);\n  if (!bare)", tests: [T_CLIENT] },
  { id: 'M44 the readers read the value only', unit: '6', file: UE, from: "  return 'value' in record ? record.value : getAtPath(entity, path);", to: '  return record.value;', tests: [T_CLIENT] },
  { id: 'S01 SQL: ledgers not bared', unit: '6', file: MIG, from: "case when bare then '{}'::jsonb else child end", to: 'child', tests: [T_SQL] },
  { id: 'S02 SQL: an entry whose field is gone kept', unit: '6', file: MIG, from: "if key <> '' and (out #> string_to_array(key, '.')) is not null then", to: "if key <> '' then", tests: [T_SQL] },
  { id: 'S03 SQL: the roster never carried', unit: '6', file: MIG, from: "    out := jsonb_set(out, '{factions}', public._gallery_carry_roster(out -> 'factions', people));\n", to: '', tests: [T_SQL] },
  { id: 'S04 SQL: tie roles never taken from their person', unit: '6', file: MIG, from: "then public._gallery_carry_tie_role(public._gallery_carry_tie_role(r, people, '1'), people, '2')", to: 'then r', tests: [T_SQL], reader: 'P6-S3' },
  { id: 'S05 SQL: the stressors home unlisted', unit: '6', file: MIG, from: "  if out ? 'stressors' then", to: '  if false then', tests: [T_SQL], reader: 'P4-S6' },
  { id: 'S06 SQL: a member revealed alone keeps its ledger whole', unit: '6', file: MIG, from: 'then e else public._gallery_bare_user_edits(e, true) end', to: 'then e else e end', tests: [T_SQL] },
  { id: 'S07 SQL: the stored overrides returned raw', unit: '6', file: MIG, from: '    public._gallery_public_member_overrides(s.gallery_member_overrides, s.gallery_share_dm),', to: '    s.gallery_member_overrides,', tests: [T_SQL] },
  { id: 'S08 SQL: get_gallery_dossier without security definer', unit: '6', file: MIG, from: 'stable\nsecurity definer\nset search_path = public, pg_temp', to: 'stable\nset search_path = public, pg_temp', tests: [T_SQL], reader: 'S11 (patch 1)' },
  { id: 'S09 SQL: a helper left executable by anon', unit: '6', file: MIG, from: 'revoke execute on function public._gallery_bare_user_edits(jsonb, boolean) from public, anon, authenticated;', to: 'grant execute on function public._gallery_bare_user_edits(jsonb, boolean) to anon;', tests: [T_SQL], reader: 'S10 / P2-S5' },
  { id: 'S10 SQL: LL-9 (b) not carried', unit: '6', file: MIG, from: "          out := jsonb_set(out, '{prominentRelationship,tension}', now_value);", to: '          null;', tests: [T_SQL] },
  { id: 'S11 SQL: the defence copy not carried', unit: '6', file: MIG, from: "then public._gallery_carry_key(c, public._gallery_only_match(out -> 'institutions', 'name', c -> 'name'), 'desc')", to: 'then c', tests: [T_SQL] },
  { id: 'S12 SQL: the first of several twins taken', unit: '6', file: MIG, from: 'select case when count(*) = 1 then min(e::text)::jsonb end', to: 'select case when count(*) >= 1 then min(e::text)::jsonb end', tests: [T_SQL] },
  // 6c: the spelled processor join.
  { id: 'C01 6c never runs', unit: '6c', file: GV, from: '  withholdHiddenHousesInEconomy(s, hiddenHouses, recs(s.institutions), { worksProcessor: houseWorksProcessor });', to: '  withholdHiddenHousesInEconomy(s, hiddenHouses, recs(s.institutions));', tests: [T_CLIENT, T_JOIN] },
  { id: 'C02 6c withholds a chain a shown house works', unit: '6c', file: VW, from: '        && !procs.some(p => shown.some(h => works(h, p)))) return false;', to: ') return false;', tests: [T_CLIENT, T_JOIN] },
  { id: 'C03 6c join by name only', unit: '6c', file: VW, from: '  if (typeof house.catalogId === \'string\' && house.catalogId) return patternCatalogIds(pattern).has(house.catalogId);', to: '', tests: [T_JOIN] },
  { id: 'C04 6c join prefix of 11', unit: '6c', file: VW, from: '.toLowerCase().slice(0, 12)', to: '.toLowerCase().slice(0, 11)', tests: [T_JOIN] },
];

const run = (files) => spawnSync('npx', ['vitest', 'run', ...files], { cwd: tree, encoding: 'utf8', env: { ...process.env, CI: '1' } });
const results = [];
for (const m of MUTANTS.filter(x => unit === 'all' || x.unit === unit)) {
  const path = join(tree, m.file);
  const original = readFileSync(path, 'utf8');
  if (!original.includes(m.from)) { results.push({ id: m.id, verdict: 'NOT APPLIED (text not found)' }); continue; }
  writeFileSync(path, original.replace(m.from, m.to));
  try {
    const r = run(m.tests);
    results.push({ id: m.id, reader: m.reader || null, verdict: r.status === 0 ? 'SURVIVED' : 'KILLED' });
  } finally {
    writeFileSync(path, original);
  }
  console.log(results.at(-1).verdict.padEnd(9), m.id);
}
writeFileSync(outPath, JSON.stringify({ tree, unit, killed: results.filter(r => r.verdict === 'KILLED').length, of: results.length, results }, null, 1));
console.log(`killed ${results.filter(r => r.verdict === 'KILLED').length} of ${results.length}`);
