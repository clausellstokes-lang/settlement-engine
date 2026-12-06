// town-words-tables.mjs (2026-12-06): prints the markdown tables of TOWN-WORDS.md from analysis.json.
//   node /home/user/wt/site-look/house/scripts/town-words-tables.mjs > /tmp/claude-0/s/272501939186/scratchpad/townwords/tables.md
import { readFileSync } from 'node:fs';
const a = JSON.parse(readFileSync('/tmp/claude-0/s/272501939186/scratchpad/townwords/analysis.json', 'utf8'));
const S = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const n = (x) => (x === null || x === undefined ? 'n/a' : Number.isInteger(x) ? x.toLocaleString('en-US') : (Math.round(x * 10) / 10).toLocaleString('en-US'));
const esc = (s) => s.replace(/\|/g, '\\|');
const src = (x) => (x.src ? `\`${x.src.file}\` line ${x.src.line}${x.src.symbol ? `, \`${x.src.symbol}\`` : ''}${x.src.exact ? '' : x.src.hand ? ' (found by hand)' : ' (by a fragment)'}` : 'not traced (a name label composed at render)');
const short = (t) => t.replace(/^(Summary|Systems|World|Notes)\//, '');
const out = [];
const P = (s) => out.push(s);

P('### A1. Words printed, median per town, by tab and size');
P('');
P(`| tab | ${S.join(' | ')} | share of all words |`);
P(`|---|${S.map(() => '---:').join('|')}|---:|`);
for (const t of a.tabs) {
  const cells = S.map((s) => { const x = a.A.bySize[s].tabs[t]; return x.rendered === 10 ? n(x.median) : x.rendered ? `${n(x.median)} (${x.rendered} ${x.rendered === 1 ? 'town' : 'towns'})` : 'not shown'; });
  P(`| ${t} | ${cells.join(' | ')} | ${n(a.A.tabShare[t].share)}% |`);
}
P(`| **total, all tabs** | ${S.map((s) => `**${n(a.A.bySize[s].total)}**`).join(' | ')} | 100% |`);
P(`| frame above the tabs (not in the total) | ${S.map((s) => n(a.A.bySize[s].frame)).join(' | ')} | |`);
P('');
P('### A2. The largest named sections, words over the sixty towns');
P('');
P('| tab | section | words | towns that print it |');
P('|---|---|---:|---:|');
for (const x of a.A.sections.slice(0, 5)) { const [t, s] = x.section.split(' :: '); P(`| ${t} | ${s} | ${n(x.words)} | ${x.towns} |`); }
P('');
P('### B1. Repeats inside one town, median per town by size');
P('');
P('| size | words | sentences repeated on one tab | extra copies on one tab | sentences repeated across tabs | extra copies across tabs | words in extra copies | share of words | the same, folds open at once only |');
P('|---|---:|---:|---:|---:|---:|---:|---:|---:|');
for (const s of S) { const b = a.B.bySize[s]; P(`| ${s} | ${n(b.words)} | ${n(b.inTabSent)} | ${n(b.inTabExtra)} | ${n(b.acrossSent)} | ${n(b.acrossExtra)} | ${n(b.extraWords)} | ${n(b.share)}% | ${n(b.share0)}% |`); }
P('');
P('### B2. Where the extra copies on one tab sit (sum over the sixty towns)');
P('');
P('| tab | extra copies on the tab | words |');
P('|---|---:|---:|');
for (const [t, x] of Object.entries(a.B.byTab).filter(([, x]) => x.inTabExtra).sort((p, q) => q[1].extraWords - p[1].extraWords)) P(`| ${t} | ${n(x.inTabExtra)} | ${n(x.extraWords)} |`);
P('');
P('### B3. Pairs of tabs that print the same sentence, by number of towns');
P('');
P('| tabs | towns | sentences (all towns) | an example |');
P('|---|---:|---:|---|');
for (const x of a.B.tabPairs.slice(0, 10)) P(`| ${x.pair.replace(' | ', ' and ')} | ${x.towns} | ${x.sentences} | ${esc(x.ex)} |`);
P('');
P('### B4. The thirty sentences with the most extra copies inside one town');
P('');
P('One row per sentence; the town shown is the one where it repeats most. "Towns" counts the towns where the sentence repeats inside the town at all.');
P('');
P('| # | town | tabs and copies | extra copies | words | towns | sentence | source |');
P('|---:|---|---|---:|---:|---:|---|---|');
a.B.top.forEach((x, i) => P(`| ${i + 1} | ${x.best.name} (${x.best.seed}) | ${Object.entries(x.best.tabs).map(([k, v]) => `${short(k)} ${v}`).join(', ')} | ${x.best.extra} | ${x.words} | ${x.townsRepeating} | ${esc(x.s)} | ${src(x)} |`));
P('');
P('### C. The same figure with the same label on two tabs, in more than thirty towns');
P('');
P('| tabs | label | towns | an example |');
P('|---|---|---:|---|');
for (const x of a.C) { const [t1, t2, l] = x.key.split(' | '); P(`| ${t1} and ${t2} | ${l.replace('[N]', 'N')} | ${x.towns} | ${esc(x.ex)} |`); }
P('');
P('### D1. Share of printed words in sentences printed word for word in thirty towns or more');
P('');
P('| size | median town | pooled |');
P('|---|---:|---:|');
for (const s of S) P(`| ${s} | ${n(a.D.bySize[s].medianShare)}% | ${n(a.D.bySize[s].pooled)}% |`);
P(`| all sixty | | ${n(a.D.all)}% |`);
P('');
P('| tab | pooled share | words |');
P('|---|---:|---:|');
for (const t of a.tabs) P(`| ${t} | ${n(a.D.byTab[t].pooled)}% | ${n(a.D.byTab[t].commonWords)} |`);
P('');
P('### D2. The thirty such sentences that cost the most words over the sixty towns');
P('');
P('| # | towns | copies | words each | words in all | tabs | sentence | source |');
P('|---:|---:|---:|---:|---:|---|---|---|');
a.D.top.forEach((x, i) => P(`| ${i + 1} | ${x.towns} | ${x.copies} | ${x.words} | ${n(x.cost)} | ${x.tabs.map(short).join(', ')} | ${esc(x.s)} | ${src(x)} |`));
P('');
P('### E1. Sentence length by tab');
P('');
P('| tab | sentences | median words | share over 30 words | longest |');
P('|---|---:|---:|---:|---:|');
for (const t of a.tabs) { const e = a.E.byTab[t]; P(`| ${t} | ${n(e.sentences)} | ${n(e.median)} | ${n(e.over30)}% | ${n(e.max)} |`); }
P(`| all tabs | | ${n(a.E.allMedian)} | ${n(a.E.allOver30)}% | |`);
P('');
P('### E2. The ten longest sentences printed');
P('');
P('| # | words | town | tab | towns printing it | sentence | source |');
P('|---:|---:|---|---|---:|---|---|');
a.E.longest.forEach((x, i) => P(`| ${i + 1} | ${x.words} | ${x.seed} | ${x.tabs.map(short).join(', ')} | ${x.towns} | ${esc(x.s)} | ${src(x)} |`));
console.log(out.join('\n'));
