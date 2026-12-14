// ENGINE STEP 10, the register's unit: the table of every row that would leave writerReach's bank and
// every row that would enter it, each by its identity and the entry that signed it.
// Run: node <this> <live.json from u7-live-cohort.mjs> <frozen baseline.json> <data dir> <out.md>. Reads only.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [liveFile, frozenFile, dataDir, out] = process.argv.slice(2);
const live = JSON.parse(readFileSync(liveFile, 'utf8'));
const frozen = JSON.parse(readFileSync(frozenFile, 'utf8'));
const move = readFileSync(join(dataDir, 'u6-a2-i-cured-writer-reach.md'), 'utf8');

const a2Dark = new Set([...move.matchAll(/^> ✗ DARK and unregistered: (.+)$/gm)].map((m) => m[1]));
const a2Stale = new Set([...move.matchAll(/^> ✗ STALE bank member: (.+?) is now/gm)].map((m) => m[1]));
const a2Gone = new Set([...move.matchAll(/^< ✗ DARK and unregistered: (.+)$/gm)].map((m) => m[1]));

// ENGINE STEP 3's section of STATE, THE WALKERS' REDS SIGNED BY THE CHAIR (E-128 point 2 (b)).
const REDRAW_DARK = [
  'clock.bread_riot.chain.food_security.forage on clockStages', 'custom.candles_and_wax on osr004',
  'custom.quality_tools_and_weapons on osr004', 'custom.wild_honey on osr004', 'originTick on osr004:npc_fuller',
  'priorCauses on osr004:npc_fuller', 'proud on osr004:npc_elder_grove_council', 'proud on osr004:npc_mercenary_quarter',
  'resolveHold on osr004:npc_fuller', 'weakness on osr004:npc_elder_grove_council', 'weakness on osr004:npc_fuller',
  'weakness on osr004:npc_luxury_goods_quarter', 'weakness on osr004:npc_mercenary_quarter',
];
const REDRAW_STALE = [
  'custom.books_and_manuscripts on osr004', 'custom.glassware on osr004', 'desert_salt on reasons',
  'proud on osr004:npc_major_hospital', 'proud on osr004:npc_veteran_s_lodge', 'weakness on osr004:npc_banking_houses',
  'weakness on osr004:npc_multiple_adventurers_guilds', 'weakness on osr004:npc_tanner_established',
];
const COURSE = /^(proud|throughput|prosperityAccrued) on /;

function signingOfEnter(id) {
  if (REDRAW_DARK.includes(id)) return 'the redraw, E-128 point 2 (b) (STATE, ENGINE STEP 3)';
  if (a2Dark.has(id)) {
    return COURSE.test(id)
      ? '(a2), N-24 point 2 (b): the course (`u6-a2-i-course.md`)'
      : '(a2), N-24 point 2 (b): the pairing (`u6-a2-i-pairing.md`)';
  }
  return null;
}
function signingOfLeave(id) {
  if (REDRAW_STALE.includes(id)) return 'the redraw, E-128 point 2 (b) (STATE, ENGINE STEP 3)';
  if (id === 'because on plan') return 'E-146 point 4 (the ruling of 23:23 UTC; STATE, ENGINE STEP 5)';
  if (a2Stale.has(id)) {
    return COURSE.test(id)
      ? '(a2), N-24 point 2 (b): the course (`u6-a2-i-course.md`)'
      : '(a2), N-24 point 2 (b): the pairing (`u6-a2-i-pairing.md`)';
  }
  return null;
}

const liveRow = new Map(live.cohort.map((r) => [r.identity, r]));
const enter = [...live.violations].sort();
const leave = [...live.stale].sort((a, b) => (a.identity < b.identity ? -1 : 1));
const unsignedEnter = enter.filter((id) => !signingOfEnter(id));
const unsignedLeave = leave.filter((r) => !signingOfLeave(r.identity));
const redrawNotWritten = REDRAW_DARK.filter((id) => !liveRow.has(id));

const lines = [];
lines.push('# ENGINE STEP 10, the register\'s unit: every row that would leave and enter writerReach\'s bank');
lines.push('');
lines.push(`The bank is \`darkUnregistered\` of \`scripts/.writer-reach-baseline.json\` (${frozen.darkUnregistered.length} rows at the lane's tip). Live (the walker's own \`measure\`, \`compareDark\`): DARK ${live.population.dark}, judged ${live.population.judged}, reviewable ${live.reviewableDark}; registered and dark ${live.registeredAndDark.length}.`);
lines.push('');
lines.push(`| Count | Rows |`);
lines.push('|---|---|');
lines.push(`| Leave (stale: banked, now not DARK) | ${leave.length} |`);
lines.push(`| Enter (DARK, neither registered nor banked) | ${enter.length} |`);
lines.push(`| The bank after | ${frozen.darkUnregistered.length - leave.length + enter.length} |`);
lines.push(`| A row with no signing to name | ${unsignedEnter.length + unsignedLeave.length} |`);
lines.push(`| Of the redraw's 13, no longer written (they enter nothing) | ${redrawNotWritten.length}: ${redrawNotWritten.map((id) => `\`${id}\``).join(', ')} (gone with (a2), N-24 point 2 (b)) |`);
lines.push('');
lines.push(`## LEAVE (${leave.length})`);
lines.push('');
lines.push('| Identity | Now | Signed by |');
lines.push('|---|---|---|');
for (const r of leave) lines.push(`| \`${r.identity}\` | ${r.now} | ${signingOfLeave(r.identity) ?? 'NONE'} |`);
lines.push('');
lines.push(`## ENTER (${enter.length}), each row as the walker's own \`cohortOf\` gives it`);
lines.push('');
lines.push('| Identity | Key | Shape | Rows | Signed by |');
lines.push('|---|---|---|---|---|');
for (const id of enter) {
  const r = liveRow.get(id);
  lines.push(`| \`${id}\` | \`${r.key}\` | \`${r.shape}\` | ${r.rows} | ${signingOfEnter(id) ?? 'NONE'} |`);
}
lines.push('');
writeFileSync(out, lines.join('\n'));
console.log(`leave ${leave.length}, enter ${enter.length}, unsigned ${unsignedEnter.length + unsignedLeave.length}`);
