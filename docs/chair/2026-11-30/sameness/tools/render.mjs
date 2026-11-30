#!/usr/bin/env node
// SAMENESS-MEASURE's table writer: node render.mjs <C.json> <V.json> > TABLES.md  (pure function of the two analyses)
import { readFileSync } from 'node:fs';
const [C, V] = process.argv.slice(2).map((f) => JSON.parse(readFileSync(f, 'utf8')));
const p = (x) => `${(100 * x).toFixed(1)}%`;
const cut = (s, n = 150) => { const t = String(s).replace(/\|/g, '/'); return t.length > n ? `${t.slice(0, n - 1)}…` : t; };
const L = [];
const row = (...xs) => L.push(`| ${xs.join(' | ')} |`);

L.push('## T1. Within a town (share of towns where a masked sentence prints twice or more across the tabs)', '');
row('reading', 'C: any repeat', 'C: same words', 'C: on two tabs', 'V: any repeat', 'V: same words', 'V: on two tabs');
row('---', '---:', '---:', '---:', '---:', '---:', '---:');
for (const [k, lab] of [['all', 'every sentence'], ['prose', 'prose (S or B)'], ['strict', 'signature only (S)']]) {
  for (const [w, tag] of [['within', 'all tabs'], ['withinNoOverviewEcho', "Overview's echoes set aside"]]) {
    const c = C[w][k]; const v = V[w][k];
    row(`${lab}, ${tag}`, p(c.share), p(c.exactSentenceShare), p(c.acrossTwoTabsShare), p(v.share), p(v.exactSentenceShare), p(v.acrossTwoTabsShare));
  }
}
L.push('');
for (const [w, tag] of [['within', 'all tabs'], ['withinNoOverviewEcho', "the Overview's echoes set aside"]]) {
  for (const k of ['prose', 'strict']) {
    L.push(`### The 10 worst, ${k === 'prose' ? 'prose (S or B)' : 'signature only (S)'}, ${tag}`, '');
    row('#', 'C: towns', 'C: template (class · family · where)', 'V: towns', 'V: template (class · family · where)');
    row('---:', '---:', '---', '---:', '---');
    for (let i = 0; i < 10; i++) {
      const a = C[w][k].worst10[i]; const b = V[w][k].worst10[i];
      row(i + 1, a ? p(a.share) : '', a ? `${cut(a.tpl, 110)} (${a.cls} · ${a.fams} · ${a.tabs})` : '', b ? p(b.share) : '', b ? `${cut(b.tpl, 110)} (${b.cls} · ${b.fams} · ${b.tabs})` : '');
    }
    L.push('');
  }
}

L.push(`## T2. The campaign window (${C.window.windows} windows of ${C.window.size} towns, seed ${C.window.seed}, ${C.window.prng}; mixed sizes)`, '');
L.push(`Windows redrawn for being one size: C ${C.window.rejectedOneSize}, V ${V.window.rejectedOneSize}. Mean sizes in a window: C ${C.window.meanSizesPerWindow}, V ${V.window.meanSizesPerWindow}. First window: C ${C.window.firstWindows[0].join(', ')}.`, '');
row('count', 'corpus', '0', '1', '2', '3+', 'mean', 'p10', 'median', 'p90', 'max');
row('---', '---', '---:', '---:', '---:', '---:', '---:', '---:', '---:', '---:', '---:');
for (const [k, lab] of [['signature', 'SIGNATURE (S and B)'], ['signatureStrict', 'signature, S only'], ['structural', 'STRUCTURAL (X and B)']]) {
  for (const [sub, sl] of [['repeated', 'templates in 2+ towns'], ['readsTheSame', '... of which some pair reads the same'], ['inThreePlusTowns', '... in 3+ towns']]) {
    for (const [X, nm] of [[C, 'C'], [V, 'V']]) {
      const d = X.window[k][sub];
      row(`${lab}: ${sl}`, nm, p(d.buckets.zero), p(d.buckets.one), p(d.buckets.two), p(d.buckets.threePlus), d.mean, d.p10, d.median, d.p90, d.max);
    }
  }
}
L.push('');

for (const [k, lab] of [['strict', 'signature only (S)'], ['signature', 'signature and unclear (S or B)']]) {
  L.push(`## T3${k === 'strict' ? '' : 'b'}. The hot list, ${lab}: the 50 templates by the share of towns printing them`, '');
  for (const [X, nm] of [[C, 'C'], [V, 'V']]) {
    const h = X.hot[k];
    L.push(`**${nm}.** Window repeats: ${h.repeatsTotal} over ${X.window.windows} windows (${h.distinctRepeatedTemplates} distinct templates). The top 10 / 20 / 50 of this list explain **${p(h.explained.top10)} / ${p(h.explained.top20)} / ${p(h.explained.top50)}** of them (the 10 / 20 / 50 templates with the most window repeats would explain ${p(h.explainedBestK.top10)} / ${p(h.explainedBestK.top20)} / ${p(h.explainedBestK.top50)}).`, '');
    row('#', 'all', 'thorp', 'hamlet', 'village', 'town', 'city', 'metro', 'class · family', 'template', 'example');
    row('---:', '---:', '---:', '---:', '---:', '---:', '---:', '---:', '---', '---', '---');
    for (const x of h.list) row(x.rank, p(x.share), ...['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'].map((s) => x.bySize[s].toFixed(2)), `${x.cls} · ${x.fams}`, cut(x.tpl, 120), x.ex === x.tpl ? '=' : cut(x.ex, 120));
    L.push('');
  }
}

for (const [k, lab] of [['strict', 'signature only (S)'], ['signature', 'signature and unclear (S or B)']]) {
  L.push(`## T4${k === 'strict' ? '' : 'b'}. A repeat that does not read as one: the top 20 of T3${k === 'strict' ? '' : 'b'} (${lab})`, '');
  L.push(`Pooled over the window pairs: C **${p(C.readsAs[k].pooled.diffAny)}** of ${C.readsAs[k].pooled.pairs} pairs differ in an own-fact slot (${p(C.readsAs[k].pooled.diffNotTown)} leaving the town's name aside); V **${p(V.readsAs[k].pooled.diffAny)}** of ${V.readsAs[k].pooled.pairs} (${p(V.readsAs[k].pooled.diffNotTown)}). Templates of the 20 with any own-fact slot: C ${C.readsAs[k].withOwnSlot}, V ${V.readsAs[k].withOwnSlot}; with one other than the town's name: C ${C.readsAs[k].withOwnSlotNotTown}, V ${V.readsAs[k].withOwnSlotNotTown}.`, '');
  row('#', 'C: pairs', 'C: differ', 'C: differ, name aside', 'C: template', 'V: pairs', 'V: differ', 'V: differ, name aside', 'V: template');
  row('---:', '---:', '---:', '---:', '---', '---:', '---:', '---:', '---');
  for (let i = 0; i < 20; i++) {
    const a = C.readsAs[k].top20[i]; const b = V.readsAs[k].top20[i];
    row(i + 1, a?.pairs ?? '', a ? p(a.diffAny) : '', a ? p(a.diffNotTown) : '', a ? cut(a.tpl, 90) : '', b?.pairs ?? '', b ? p(b.diffAny) : '', b ? p(b.diffNotTown) : '', b ? cut(b.tpl, 90) : '');
  }
  L.push('');
}

L.push('## T5. Printed sentences by class and family (every sentence of every town, before templates are merged)', '');
row('class family', 'C', 'V');
row('---', '---:', '---:');
for (const k of [...new Set([...Object.keys(C.classes), ...Object.keys(V.classes)])].sort()) row(k, C.classes[k] ?? 0, V.classes[k] ?? 0);
L.push('', `Keys no rule names (class B "unruled"): C ${Object.keys(C.unruled).length}, V ${Object.keys(V.unruled).length}. Caption sentences indexed from the page's code: ${C.captions}.`, '');
console.log(L.join('\n'));
