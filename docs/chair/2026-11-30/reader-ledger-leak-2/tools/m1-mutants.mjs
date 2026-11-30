#!/usr/bin/env node
/**
 * READER LEDGER-LEAK 2, probe m1-mutants: THE MUTANTS, the builder's 60 re-run AND my own.
 *
 *   node m1-mutants.mjs <a SCRATCH COPY of the cure's tree> <out.json> [builder|mine|all]
 *
 * Each mutant is ONE small edit of the cure, applied alone to a SCRATCH COPY of the tree
 * (never the judged tree), the cure's five test files run whole, and the file restored from
 * its own text. Two things the builder's runner does not record are recorded here:
 *   - WHICH tests went red (a mutant is KILLED only by a failed ASSERTION);
 *   - a run that went red because a file would not load or parse (a CRASH is not a kill: it
 *     says the edit broke the syntax, not that a test holds the rule).
 * The builder's list is read OUT OF ITS OWN FILE (`docs/chair/2026-11-30/ledger-leak-rebuild/
 * tools/mutants.mjs` in the tree), not retyped.
 */
import { readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const [tree, outPath, which = 'all'] = process.argv.slice(2);
if (!tree || !outPath) { console.error('usage: node m1-mutants.mjs <scratch tree> <out.json> [builder|mine|all]'); process.exit(2); }
const PS = 'src/domain/display/publicSafe.js';
const GV = 'src/domain/display/galleryVeil.js';
const VW = 'src/domain/display/veilWithheld.js';
const UE = 'src/domain/userEdits.js';
const SC = 'src/components/ShareToGallery.jsx';
const HK = 'src/hooks/useGalleryShareControls.js';
const IS = 'src/lib/importScrub.js';
const PW = 'src/domain/dossier/powerSupport.js';
const CC = 'src/domain/crisis/crisisCast.js';
const MIG = 'supabase/migrations/204_bare_user_edit_ledgers_public.sql';
const TESTS = ['tests/security/ledgerLeak.test.js', 'tests/security/ledgerLeakSql.pglite.test.js', 'tests/components/shareToGalleryHeldCopy.test.jsx', 'tests/security/veilProcessorJoin.test.js', 'tests/kernel/prngSeedEntropy.test.js'];

// ── the builder's own list, out of its own file ──────────────────────────────────────
function builderMutants() {
  const text = readFileSync(join(tree, 'docs/chair/2026-11-30/ledger-leak-rebuild/tools/mutants.mjs'), 'utf8');
  const head = text.slice(text.indexOf('const PS ='), text.indexOf('/** @type {Array<{ id: string'));
  const list = text.slice(text.indexOf('const MUTANTS = ['), text.indexOf('const run = (files)'));
  return new Function(`${head}\n${list}\nreturn MUTANTS;`)().map(m => ({ ...m, by: 'builder' }));
}

// ── MY OWN: edits the builder's battery does not plant ───────────────────────────────
const MINE = [
  // the ledger walk
  { id: 'R01 the ledger walk does not enter lists', file: PS, from: '    for (const item of value) pruneUserEdits(item, { bare });\n    return;', to: '    return;' },
  { id: 'R02 a ledger below another record is not bared (the flag lost on the way down)', file: PS, from: "    if (key !== '_userEdits') pruneUserEdits(child, { bare });", to: "    if (key !== '_userEdits') pruneUserEdits(child);" },
  { id: 'R03 the per-member reveal is not bared (the walk skipped when a member is revealed)', file: PS, from: '  if (!full) {\n    carryCanonicalWords(', to: '  if (!full && !Object.keys(overrides).length) {\n    carryCanonicalWords(' },
  { id: 'R04 `_authored` kept where no entry remains', file: PS, from: '    delete value._userEdits;\n    delete value._authored;', to: '    delete value._userEdits;' },
  { id: 'R05 the carry runs AFTER the bare walk (order swapped: harmless?)', file: PS, from: '    carryCanonicalWords(/** @type {PlainRecord} */ (result), settlement);\n    pruneUserEdits(result, { bare: true });', to: '    pruneUserEdits(result, { bare: true });\n    carryCanonicalWords(/** @type {PlainRecord} */ (result), settlement);' },
  // the carry
  { id: 'R06 a copy whose canonical lacks the key keeps its own words', file: PS, from: '  if (canonical && owns(canonical, key)) copy[key] = canonical[key];\n  else delete copy[key];', to: '  if (canonical && owns(canonical, key)) copy[key] = canonical[key];\n  else if (!canonical) delete copy[key];' },
  { id: 'R07 an empty id matches (the `!want` guard gone)', file: PS, from: "  if (typeof want !== 'string' || !want) return null;", to: "  if (typeof want !== 'string') return null;" },
  { id: 'R08 the roster carried by NAME, not by id', file: PS, from: "const person = onlyMatch(people, 'id', member.id);", to: "const person = onlyMatch(people, 'name', member.name);" },
  { id: 'R09 the tie role carried only for side 1', file: PS, from: "    for (const side of ['1', '2']) {", to: "    for (const side of ['1']) {" },
  { id: 'R10 LL-9 (b) reads only the phrasing (the pressure sentence path gone)', file: PS, from: "    for (const path of ['prominentRelationship.phrasing', 'pressureSentence']) {", to: "    for (const path of ['prominentRelationship.phrasing']) {" },
  { id: 'R11 LL-9 (b) carries whatever the ledger says (the equality test gone)', file: PS, from: '      if (!isPlainRecord(record) || record.originalValue !== pr.tension) continue;', to: '      if (!isPlainRecord(record)) continue;' },
  { id: 'R12 the stressors copy matched by type is carried even when several crises share the type', file: PS, from: "      carryKey(copy, onlyMatch(crises, 'type', copy.type), 'castRoles');", to: "      carryKey(copy, crises.find(c => c.type === copy.type) || null, 'castRoles');" },
  // the clamp and the two screen roads
  { id: 'R13 THE HOOK: curate Done does not clamp', file: HK, from: '    persistShare(/** @type {any} */ (clampHeldSnapshot(writeShareVeil(memberOverrides, nextDeltas), shareDm)), importable);', to: '    persistShare(writeShareVeil(memberOverrides, nextDeltas), importable);' },
  { id: 'R14 THE HOOK: curate Done clamps whatever the switch', file: HK, from: 'clampHeldSnapshot(writeShareVeil(memberOverrides, nextDeltas), shareDm)', to: 'clampHeldSnapshot(writeShareVeil(memberOverrides, nextDeltas), false)' },
  { id: 'R15 the clamp acts only on a copy under mode snapshot', file: GV, from: '  if (!isRec(stored) || !isRec(stored.snapshot)) return memberOverrides;', to: "  if (!isRec(stored) || !isRec(stored.snapshot) || stored.mode !== 'snapshot') return memberOverrides;" },
  { id: 'R16 the clamp drops the frozen copy instead of clamping it', file: GV, from: '  return { ...memberOverrides, [VEIL_OVERRIDE_KEY]: { ...stored, snapshot: clamped } };', to: '  const { snapshot: _gone, ...rest } = stored; void _gone; void clamped;\n  return { ...memberOverrides, [VEIL_OVERRIDE_KEY]: rest };' },
  { id: 'R17 the cached save is patched with the UNCLAMPED overrides after a details save', file: SC, from: '        gallery_member_overrides: metadata.memberOverrides,\n      });\n      setSavedDetails(true);', to: '        gallery_member_overrides: memberOverrides,\n      });\n      setSavedDetails(true);' },
  // the veil's passes
  { id: 'R18 LL-8: a hidden house\'s own description is not looked for', file: GV, from: '  for (const h of hiddenHouses) for (const key of instKind.fields.description) textsOf(h[key], removedTexts);\n', to: '' },
  { id: 'R19 LL-8: the phrasing not among the composed fields', file: VW, from: "  'prominentRelationship.phrasing',\n", to: '' },
  { id: 'R20 LL-8: the prominent tie\'s tension copy not among them', file: VW, from: "  'prominentRelationship.tension',\n", to: '' },
  { id: 'R21 LL-8: the prominent tie\'s `full` not among them', file: VW, from: "  'prominentRelationship.full',\n", to: '' },
  { id: 'R22 LL-8: the pressure sentence not among them', file: VW, from: "  'pressureSentence',\n", to: '' },
  { id: 'R23 LL-8: the siege narrative not among them', file: VW, from: "  'history.siegeNarrative',\n", to: '' },
  { id: 'R24 LL-8: only a text of 120 characters or more is looked for', file: GV, from: '  hiddenTextMin: 12,', to: '  hiddenTextMin: 120,' },
  { id: 'R25 LL-8: the search is case-sensitive', file: VW, from: "  const texts = [...new Set(removedTexts.filter(t => typeof t === 'string' && t.length >= minLength))]\n    .map(t => t.toLowerCase());", to: "  const texts = [...new Set(removedTexts.filter(t => typeof t === 'string' && t.length >= minLength))];" },
  { id: 'R26 LL-11: the tie roles are not walked', file: VW, from: "    for (const key of ['npc1Role', 'npc2Role']) if (names(tie[key])) delete tie[key];", to: '    void tie;' },
  { id: 'R27 LL-11: the roster copies are not walked (people = npcs[] only)', file: GV, from: "  withholdRolesAndLevers(s, hiddenHouses, cardsOf(s, 'npc'));", to: '  withholdRolesAndLevers(s, hiddenHouses, recs(s.npcs));' },
  { id: 'R28 LL-11: the `stressors` twin of the levers is not walked', file: VW, from: '  for (const crisis of [...recordsOf(s.stress), ...recordsOf(s.stressors)]) {', to: '  for (const crisis of [...recordsOf(s.stress)]) {' },
  { id: 'R29 LL-11: only the full name (the name less its tier not tried)', file: VW, from: '  const names = namesAnyOf([...houseNames, ...houseNames.map(nameLessTier)]);', to: '  const names = namesAnyOf([...houseNames]);' },
  { id: 'R30 LL-7: the economy outside the chains is not swept', file: VW, from: "  for (const [k, child] of Object.entries(es)) {\n    if (k === 'activeChains') continue;\n    const next = sweep(child, names, false);\n    if (next === WITHHELD) delete es[k]; else es[k] = next;\n  }", to: '  void sweep;' },
  { id: 'R31 LL-7: a kept chain\'s other keys are not swept', file: VW, from: "      for (const [k, child] of Object.entries(chain)) {\n        if (k === 'processingInstitutions') continue;\n        const next = sweep(child, names, false);\n        if (next === WITHHELD) delete chain[k]; else chain[k] = next;\n      }", to: '' },
  { id: 'R32 LL-5 in the veil: a house hidden whole stays in the defence buckets AND its copies keep desc under a closed eye', file: GV, from: "    lists: [['institutions'], ['defenseProfile', 'institutions', '*']],", to: "    lists: [['institutions']],\n    // (mutant) the buckets unlisted" },
  // the readers, the import, the revert
  { id: 'R33 houseBacksOf reads the record\'s value only', file: PW, from: 'authoredBacks.set(edit.entityIndex, editedValueOf(edit.entity, edit.path));', to: 'authoredBacks.set(edit.entityIndex, edit.record.value);' },
  { id: 'R34 effectiveCastOf reads the record\'s value only', file: CC, from: "parseCastRoles(editedValueOf(/** @type {import('../userEdits.js').EditableEntity} */ (entry), CAST_EDIT_PATH))", to: 'parseCastRoles(record.value)' },
  { id: 'R35 the import fills from undefined (value and original both missing)', file: UE, from: 'next[path] = isBareRecord(rec) ? { value: field, originalValue: field } : rec;', to: 'next[path] = isBareRecord(rec) ? { value: undefined, originalValue: undefined } : rec;' },
  { id: 'R36 Revert on a bare record does not drop the record', file: UE, from: '  if (!bare) setAtPath(entity, path, record?.originalValue);\n  delete entity._userEdits[path];', to: '  if (!bare) setAtPath(entity, path, record?.originalValue);\n  if (!bare) delete entity._userEdits[path];' },
  // 7a
  { id: 'R37 7a: the entropy back to six', file: 'src/kernel/prng.js', from: 'export const SEED_ENTROPY_LEN = 13;', to: 'export const SEED_ENTROPY_LEN = 6;' },
  // the SQL
  { id: 'Q01 SQL: the bare walk does not enter lists', file: MIG, from: "    select coalesce(jsonb_agg(public._gallery_bare_user_edits(e, bare) order by o), '[]'::jsonb)", to: "    select coalesce(jsonb_agg(e order by o), '[]'::jsonb)" },
  { id: 'Q02 SQL: `_authored` kept where no entry remains', file: MIG, from: "      out := out - '_authored';", to: '      null;' },
  { id: 'Q03 SQL: an entry with the empty path kept', file: MIG, from: "if key <> '' and (out #> string_to_array(key, '.')) is not null then", to: "if (out #> string_to_array(key, '.')) is not null then" },
  { id: 'Q04 SQL: the root does not bare (the carry alone)', file: MIG, from: '      return public._gallery_bare_user_edits(public._gallery_carry_canonical_words(out, value), true);', to: '      return public._gallery_carry_canonical_words(out, value);' },
  { id: 'Q05 SQL: the frozen copy read WITHOUT the row\'s per-member overrides', file: MIG, from: "      overrides, false, false, false))\n  end;", to: "      '{}'::jsonb, false, false, false))\n  end;" },
  { id: 'Q06 SQL: the frozen copy read as a DM share (the switch passed as true)', file: MIG, from: "      overrides, false, false, false))\n  end;", to: "      overrides, true, false, false))\n  end;" },
  { id: 'Q07 SQL: a NULL switch read as on', file: MIG, from: '    when share_dm is true then overrides\n', to: '    when share_dm is not false then overrides\n' },
  { id: 'Q08 SQL: the frozen copy sanitized but not through the member splice (a revealed person lost)', file: MIG, from: "    else jsonb_set(overrides, '{$veil,snapshot}', public._gallery_apply_member_overrides(\n      public._gallery_sanitize_public_json(overrides #> '{$veil,snapshot}'),\n      public._gallery_dm_full_json(overrides #> '{$veil,snapshot}'),\n      overrides, false, false, false))", to: "    else jsonb_set(overrides, '{$veil,snapshot}', public._gallery_sanitize_public_json(overrides #> '{$veil,snapshot}'))" },
  { id: 'Q09 SQL: the helper that returns the overrides left executable by anon', file: MIG, from: 'revoke execute on function public._gallery_public_member_overrides(jsonb, boolean) from public, anon, authenticated;', to: 'grant execute on function public._gallery_public_member_overrides(jsonb, boolean) to anon, authenticated;' },
  { id: 'Q10 SQL: the carry helper left executable by anon', file: MIG, from: 'revoke execute on function public._gallery_carry_canonical_words(jsonb, jsonb) from public, anon, authenticated;', to: 'grant execute on function public._gallery_carry_canonical_words(jsonb, jsonb) to anon, authenticated;' },
  { id: 'Q11 SQL: the stressors copy as a RECORD is not carried (only as a list)', file: MIG, from: "    elsif jsonb_typeof(out -> 'stressors') = 'object' then", to: "    elsif false then" },
  { id: 'Q12 SQL: LL-9 (b) reads only the phrasing', file: MIG, from: "array['prominentRelationship.phrasing', 'pressureSentence']", to: "array['prominentRelationship.phrasing']" },
  { id: 'Q13 SQL: the personality not carried on the roster', file: MIG, from: "          public._gallery_carry_key(\n            public._gallery_carry_key(m, public._gallery_only_match(people, 'id', m -> 'id'), 'role'),\n            public._gallery_only_match(people, 'id', m -> 'id'), 'personality')", to: "          public._gallery_carry_key(m, public._gallery_only_match(people, 'id', m -> 'id'), 'role')" },
  { id: 'Q14 SQL: a tie whose party is absent keeps the role', file: MIG, from: "    else tie - ('npc' || side || 'Role')", to: '    else tie' },
  { id: 'Q15 SQL: a copy with no canonical keeps its words', file: MIG, from: '    else copy - field\n', to: '    else copy\n' },
  { id: 'Q16 SQL: get_gallery_dossier serves a row that is not public (147\'s own guard gone)', file: MIG, from: '  where s.public_slug = dossier_slug\n    and s.is_public = true\n  limit 1;', to: '  where s.public_slug = dossier_slug\n  limit 1;' },
  { id: 'Q17 SQL: get_gallery_dossier always answers the DM projection', file: MIG, from: '      case when s.gallery_share_dm then public._gallery_dm_full_json(base.j) else public._gallery_sanitize_public_json(base.j) end,', to: '      public._gallery_dm_full_json(base.j),' },
  { id: 'Q18 SQL: the per-member reveal bares only on import', file: MIG, from: '(select case when settlement_share_dm is true then e else public._gallery_bare_user_edits(e, true) end', to: '(select case when settlement_share_dm is true or not for_import then e else public._gallery_bare_user_edits(e, true) end' },
].map(m => ({ ...m, by: 'reader 2' }));

const list = [...(which === 'mine' ? [] : builderMutants()), ...(which === 'builder' ? [] : MINE)];
const report = join(tree, '.reader-mutant-report.json');
const results = existsSync(outPath) ? JSON.parse(readFileSync(outPath, 'utf8')).results : [];
const done = new Set(results.map(r => r.id));
for (const m of list) {
  if (done.has(m.id)) continue;
  const path = join(tree, m.file);
  const original = readFileSync(path, 'utf8');
  const count = original.split(m.from).length - 1;
  if (count !== 1) { results.push({ id: m.id, by: m.by, verdict: count === 0 ? 'NOT APPLIED (text not found)' : `NOT APPLIED (text found ${count} times)` }); console.log(results.at(-1).verdict.padEnd(22), m.id); continue; }
  writeFileSync(path, original.replace(m.from, m.to));
  let r; let json = null;
  try {
    if (existsSync(report)) rmSync(report);
    r = spawnSync('npx', ['vitest', 'run', ...TESTS, '--reporter=json', `--outputFile=${report}`], { cwd: tree, encoding: 'utf8', env: { ...process.env, CI: '1' }, maxBuffer: 64 * 1024 * 1024 });
    try { json = JSON.parse(readFileSync(report, 'utf8')); } catch { json = null; }
  } finally { writeFileSync(path, original); }
  const failedTests = []; const crashed = [];
  for (const f of (json && json.testResults) || []) {
    const failing = (f.assertionResults || []).filter(a => a.status === 'failed');
    for (const a of failing) failedTests.push(`${f.name.split('/tests/')[1]} > ${a.fullName || a.title}`);
    if (f.status === 'failed' && !failing.length) crashed.push(`${f.name.split('/tests/')[1]}: ${String(f.message || '').split('\n')[0].slice(0, 140)}`);
  }
  const verdict = r.status === 0 ? 'SURVIVED' : failedTests.length ? 'KILLED' : crashed.length ? 'CRASHED ONLY (no assertion red)' : 'RED, UNREAD (no report)';
  results.push({ id: m.id, by: m.by, reader: m.reader || null, file: m.file, verdict, failed: failedTests.length, crashedFiles: crashed, firstFailed: failedTests.slice(0, 3) });
  console.log(verdict.padEnd(22), String(failedTests.length).padStart(3), m.id);
  writeFileSync(outPath, JSON.stringify({ tree, results }, null, 1));
}
const tally = (by) => { const rs = results.filter(r => r.by === by); return { of: rs.length, killed: rs.filter(r => r.verdict === 'KILLED').length, survived: rs.filter(r => r.verdict === 'SURVIVED').map(r => r.id), crashedOnly: rs.filter(r => /CRASHED|UNREAD/.test(r.verdict)).map(r => r.id), notApplied: rs.filter(r => /NOT APPLIED/.test(r.verdict)).map(r => r.id) }; };
const summary = { builder: tally('builder'), mine: tally('reader 2') };
writeFileSync(outPath, JSON.stringify({ tree, summary, results }, null, 1));
console.log(JSON.stringify(summary, null, 1));
