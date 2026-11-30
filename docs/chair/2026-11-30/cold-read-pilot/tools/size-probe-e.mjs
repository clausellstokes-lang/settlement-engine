// COLD-READ PILOT, SIZING (e): node size-probe-e.mjs <repo root> — how often a DM's custom rite prints outside its own motif's season (genesis anchors a generated rite there; the custom adapter draws over 52 weeks).
// The DM's custom rite: printed season vs its motif element's own season (genesis anchors a generated rite there).
const ROOT = process.argv[2];
const { adaptCustomTradition } = await import(`${ROOT}/src/domain/traditions/customFounding.js`);
const { describeTraditionWindow } = await import(`${ROOT}/src/domain/traditions/genesis.js`);
const corpus = await import(`${ROOT}/src/data/traditionCorpus.js`);
const EL = corpus.TRADITION_ELEMENTS || corpus.TRADITION_ELEMENT_LIST || null;
const els = Array.isArray(EL) ? EL : Object.values(EL || {});
const LABEL = corpus.TRADITION_SEASON_LABELS;
const N = 2000; let tot = 0, miss = 0; const rows = [];
for (const el of els) {
  const want = el.season ? LABEL[el.season] : null; let m = 0;
  for (let i = 0; i < N; i++) {
    const rec = adaptCustomTradition({ id: `probe-${el.id}-${i}`, name: 'x', motifElement: el.id, motifAct: 'vigil' });
    const printed = describeTraditionWindow(rec.window).split(',')[0];
    if (want && printed !== want) m++;
  }
  if (want) { tot += N; miss += m; }
  rows.push(`${el.id}: season ${el.season ?? '(none)'} (${want ?? '-'}); printed elsewhere ${want ? (100 * m / N).toFixed(1) + '%' : 'n/a'}`);
}
console.log(rows.join('\n'));
console.log(`ALL seasonal motifs: printed outside the motif's own season in ${(100 * miss / tot).toFixed(1)}% of ${tot} rites`);
const pilot = adaptCustomTradition({ id: 'crp-rite-long-hearth', name: 'The Long Hearth', motifElement: 'hearth', motifAct: 'vigil' });
console.log('pilot rite:', JSON.stringify(pilot.window), '->', describeTraditionWindow(pilot.window));
