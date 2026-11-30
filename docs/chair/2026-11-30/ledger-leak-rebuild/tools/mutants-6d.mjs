#!/usr/bin/env node
/**
 * 6d's mutants (LL-12): each is ONE small edit of 6d, applied alone to a scratch copy of the
 * tree (`git archive <6d commit>` with node_modules linked; never a committed tree), 6d's test
 * file and the ledger-leak client file run, and the mutant counted KILLED when either reds.
 * Each file is restored from its own text after every mutant.
 *
 *   [ONLY=<id prefix>] node mutants-6d.mjs <scratch tree> <out.json>
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const [tree, outPath] = process.argv.slice(2);
if (!tree || !outPath) { console.error('usage: node mutants-6d.mjs <scratch tree> <out.json>'); process.exit(2); }
const CI = 'src/domain/criminalIncome.js';
const VW = 'src/domain/display/veilWithheld.js';
const TESTS = ['tests/security/ledgerLeakCriminalIncome.test.js', 'tests/security/ledgerLeak.test.js'];

const MUTANTS = [
  { id: 'D01 the hook removed (no row is judged)', file: VW, from: '  withholdHouseLabelledIncome(s, es, hiddenEntry);\n', to: '' },
  { id: 'D02 the visible-power test removed (LL-11 (2) broken)', file: VW, from: '    return powers.some(carriesName);', to: '    return false;' },
  { id: 'D03 the power must carry the whole label, " Revenue" kept', file: VW, from: ".replace(/\\s+Revenue$/, '')", to: ".replace(/\\s+Revenues$/, '')" },
  { id: 'D04 the powerStructure factions not read', file: VW, from: '[...recordsOf(ps.factions), ...recordsOf(s.factions)]', to: '[...recordsOf(s.factions)]' },
  { id: 'D04b the served roster factions not read', file: VW, from: '[...recordsOf(ps.factions), ...recordsOf(s.factions)]', to: '[...recordsOf(ps.factions)]' },
  { id: 'D04c a power read by `name` only (the born key `faction` missed)', file: VW, from: '.flatMap(f => [f.faction, f.name])', to: '.map(f => f.name)' },
  { id: 'D05 a hidden entry by name alone (a same-named shown house ignored)', file: VW, from: '  withholdHouseLabelledIncome(s, es, hiddenEntry);', to: '  withholdHouseLabelledIncome(s, es, names);' },
  { id: 'D06 the shown list is the whole list', file: VW, from: "  const shownInsts = all.filter(p => !(typeof p === 'string' && hiddenEntry(p)));", to: '  const shownInsts = all;' },
  { id: 'D07 the early return removed (equivalent by reading: nothing hidden gives the born label)', file: VW, from: '  if (shownInsts.length === all.length) return;\n', to: '' },
  { id: 'D08 the mixed case withheld (every flag must be shown)', file: CI, from: '  return !needs.some(f => shown[f]);', to: '  return !needs.every(f => shown[f]);' },
  { id: 'D09 provenance dropped (the rule over all the houses not asked)', file: CI, from: "  if (criminalIncomeLabel(criminalIncomeFlags(allInsts), typeof bmc === 'number' ? bmc : 0) !== source) return false;\n", to: '' },
  { id: 'D10 the criminal-row test dropped', file: CI, from: '  if (isCriminal !== true || !needs.length) return false;', to: '  if (!needs.length) return false;' },
  { id: 'D11 a generic row given a labelling flag', file: CI, from: "  if (label === 'Smuggling Network Revenue') return ['hasSmuggling'];\n  return [];", to: "  if (label === 'Smuggling Network Revenue') return ['hasSmuggling'];\n  return ['hasMarket'];" },
  { id: 'D12 the syndicate needs only the guild', file: CI, from: "  if (label === 'Criminal Syndicate Revenue') return ['hasGuild', 'hasMarket'];", to: "  if (label === 'Criminal Syndicate Revenue') return ['hasGuild'];" },
  { id: 'D13 the smuggling flag loses the fronts (the birth moves)', file: CI, from: "inst.toLowerCase().includes('front')", to: "inst.toLowerCase().includes('fronts')" },
  { id: 'D14 the guild flag loses "thieves" (the birth moves)', file: CI, from: " || inst.toLowerCase().includes('thieves')", to: '' },
  { id: 'D15 the sentence re-worded (the birth moves)', file: CI, from: "'smuggling margins, contraband networks, and protection rackets'", to: "'smuggling margins and contraband networks'" },
  { id: 'D16 the shadow threshold moved (the birth moves)', file: CI, from: '        : bmc >= 20', to: '        : bmc > 20' },
];

const run = (files) => spawnSync('npx', ['vitest', 'run', ...files, '--maxWorkers=3'], { cwd: tree, encoding: 'utf8', env: { ...process.env, CI: '1' } });
const results = [];
for (const m of MUTANTS.filter(x => !process.env.ONLY || x.id.startsWith(process.env.ONLY))) {
  const path = join(tree, m.file);
  const original = readFileSync(path, 'utf8');
  if (original.split(m.from).length !== 2) { results.push({ id: m.id, verdict: 'NOT APPLIED (text not found once)' }); console.log(results.at(-1).verdict, m.id); continue; }
  writeFileSync(path, original.replace(m.from, m.to));
  try {
    const r = run(TESTS);
    results.push({ id: m.id, verdict: r.status === 0 ? 'SURVIVED' : 'KILLED' });
  } finally {
    writeFileSync(path, original);
  }
  console.log(results.at(-1).verdict.padEnd(9), m.id);
}
writeFileSync(outPath, JSON.stringify({ tree, killed: results.filter(r => r.verdict === 'KILLED').length, of: results.length, results }, null, 1));
console.log(`killed ${results.filter(r => r.verdict === 'KILLED').length} of ${results.length}`);
