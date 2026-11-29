// READER 124b: every line the all-powers rename moves beyond the names (owner and shared), attributed to its reader by its words.
// node attribute-r124b.mjs <A-ex-C.txt> <A-ex-V.txt> <out.tsv>   (the analyser's examples files: one moved line per row)
import { readFileSync, writeFileSync } from 'node:fs';
const [EXC, EXV, OUT] = process.argv.slice(2);
const RULES = [
  ['R1 governanceAccount.js :: lineOf / :491 (the occupier by the name "Occupation Authority")', /is at odds with|takes its orders no longer|no longer takes its orders|until the occupiers have approved it|Even what the occupiers leave/],
  ['R2 facts/guild.js :: namesGuild (a guild power by /guilds?/ on the name): the Overview\'s guild line', /The guilds are a power at|without a guild's leave|set up and sell at|guild/],
  ['K8 A30 honorific (cardHonorificOf, keyed on the power\'s name)', /^(?:Governor|Military Governor|Elder|Head of the Household|Household Elder)$/],
  ['K8 A15 conflict hook (keyed on the parties\' names)', /Plot Hooks|Tonight|Session\/threads/],
  ['RULED LIMIT: the shared page prints no leaderless line under a renamed stress power', /^↳|no one leader|no one body|no one captain|no one head/],
  ['A5 LIMIT: the door id stays on the name', /doorId/],
];
const rows = [];
for (const [corpus, f] of [['C', EXC], ['V', EXV]]) {
  for (const l of readFileSync(f, 'utf8').split('\n')) {
    const m = /^(\S+) (owner|share|coup) (\S+(?: [^ ]+)*?) (CHANGED @\d+:|GONE|CAME) (.*)$/.exec(l);
    if (!m) continue;
    const [, seed, page, view, kind, text] = m;
    if (page === 'coup') continue; // the coup arm is reported apart (R5)
    let reader = 'UNATTRIBUTED';
    for (const [name, re] of RULES) {
      if (name.startsWith('K8 A15') ? re.test(view) : re.test(text)) { reader = name; break; }
    }
    rows.push([corpus, seed, page, view, kind.replace(/:$/, ''), reader, text.replace(/\t/g, ' ').slice(0, 400)]);
  }
}
writeFileSync(OUT, ['corpus\tseed\tpage\tview\tmove\treader\tline (canon: §P<i> = the power\'s old and new name)', ...rows.map((r) => r.join('\t'))].join('\n') + '\n');
const by = {};
for (const r of rows) { const k = `${r[0]} ${r[5]}`; by[k] ||= { lines: 0, towns: new Set(), owner: 0, share: 0 }; by[k].lines += 1; by[k].towns.add(r[1]); by[k][r[2]] += 1; }
for (const [k, v] of Object.entries(by).sort()) console.log(`${k} :: lines ${v.lines} (owner ${v.owner}, share ${v.share}); towns ${v.towns.size}: ${[...v.towns].join(' ')}`);
