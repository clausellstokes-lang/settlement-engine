// READER 124b, second read: every line R4 moves beyond the names (owner and shared), put in ONE class by its words, or UNATTRIBUTED.
// node attribute-r4tip.mjs <ex-C.txt> <ex-V.txt> <out.tsv>   (analyze-r4tip.mjs's examples files)
import { readFileSync, writeFileSync } from 'node:fs';
const [EXC, EXV, OUT] = process.argv.slice(2);
const RULES = [
  ['R1 (REGRESSION if seen) governanceAccount occupier line', (v, t) => /is at odds with|takes its orders no longer|no longer takes its orders|until the occupiers have approved it|Even what the occupiers leave/.test(t)],
  ['R2 (REGRESSION if seen) guild presence', (v, t) => /The guilds are a power at|without a guild's leave/.test(t)],
  ['THE NAME ITSELF: a plural born name\'s number or possessive (stake atOddsMany, §P\' -> §P\'s); Foundry\'s markdown escapes', (v, t) => /atOddsMany|atOdds$|§P\d+' |§P\d+'s |\\\(/.test(t)],
  ['K8 A30 the honorific pick (LIMIT until W-10)', (v, t) => /^(?:Governor|Military Governor|Elder|Eldest|Head of the Household|Household Elder|Master of the Guild|Guildmaster)$/.test(t)],
  ['K8 A15 the conflict-hook pick (LIMIT until W-10)', (v) => /Plot Hooks|Session\/threads/.test(v)],
  ['the Tonight want\'s 18-word cap (the name itself)', (v) => /^Tonight/.test(v)],
  ['RULED (05:37): the shared page prints no leaderless line under a renamed stress power', (v, t) => /^↳|no one leader|no one body|no one captain|no one head|no one priest/.test(t)],
  ['A5 LIMIT: the door id stays on the name', (v, t) => /doorId/.test(t)],
  ['IDENTITY JOIN (K8\'s inventory class, the ids\' cure): a power born with its house\'s name ("Merchant oligarchy") is no longer ambiguous with the house once renamed, so the mention linker makes its name a door (a bare §P line)', (v, t) => /^§P\d+$/.test(t.trim())],
];
const rows = [];
const escapedGone = new Set();
for (const [corpus, f] of [['C', EXC], ['V', EXV]]) {
  let text = ''; try { text = readFileSync(f, 'utf8'); } catch { continue; }
  for (const l of text.split('\n')) {
    const m = /^(\S+) (owner|share|coupowner|coupshare) (\S+(?: [^ ]+)*?) (CHANGED @\d+:|GONE|CAME) (.*)$/.exec(l);
    if (!m) continue;
    const [, seed, page, view, kind, body] = m;
    if (kind === 'GONE' && /\\\(/.test(body)) escapedGone.add(`${corpus} ${seed} ${page} ${view}`);
    let reader = 'UNATTRIBUTED';
    for (const [name, test] of RULES) if (test(view, body)) { reader = name; break; }
    if (reader === 'UNATTRIBUTED' && kind === 'CAME' && escapedGone.has(`${corpus} ${seed} ${page} ${view}`)) reader = 'THE NAME ITSELF: a plural born name\'s number or possessive (stake atOddsMany, §P\' -> §P\'s); Foundry\'s markdown escapes';
    rows.push([corpus, seed, page, view, kind.replace(/:$/, ''), reader, body.replace(/\t/g, ' ').slice(0, 400)]);
  }
}
writeFileSync(OUT, ['corpus\tseed\tpage\tview\tmove\tclass\tline (canon: §P<i> = the power\'s old and new name)', ...rows.map((r) => r.join('\t'))].join('\n') + '\n');
const by = {};
for (const r of rows) { const k = `${r[0]} ${r[5]}`; by[k] ||= { lines: 0, towns: new Set(), owner: 0, share: 0, coupowner: 0, coupshare: 0 }; by[k].lines += 1; by[k].towns.add(r[1]); by[k][r[2]] += 1; }
for (const [k, v] of Object.entries(by).sort()) console.log(`${k} :: lines ${v.lines} (owner ${v.owner}, share ${v.share}, coup owner ${v.coupowner}, coup share ${v.coupshare}); towns ${v.towns.size}: ${[...v.towns].slice(0, 14).join(' ')}`);
