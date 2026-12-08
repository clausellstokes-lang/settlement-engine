// Aggregate the guarantee-6 processes: per tree and door state, per reader, how many reads show the library's rite,
// by state of the town; errors; the made-without and made-with towns' fingerprints and voice keys compared across
// processes; the join opened beside the base opened, read for read.
const fs = require('fs');
const D = process.argv[2];
const load = (tag) => { try { return JSON.parse(fs.readFileSync(`${D}/g6-${tag}.json`, 'utf8')); } catch { return null; } };
const SEEDS = (process.env.SEEDS || '0 1 2').split(' ');
const rowsOf = (tree, mode) => SEEDS.flatMap((s) => ['0', '1'].flatMap((l) => (load(`${tree}-${mode}-lib${l}-s${s}`) || [{ state: 'MISSING', seed: s, reader: 'process', rite: false, text: `${tree}-${mode}-lib${l}-s${s}` }])));
for (const tree of ['join', 'base']) for (const mode of ['closed', 'opened']) {
  const rows = rowsOf(tree, mode);
  const by = {};
  for (const r of rows) {
    if (r.reader === 'fingerprint') continue;
    const k = r.reader; const a = (by[k] ||= {});
    const st = (a[r.state] ||= { n: 0, rite: 0, err: 0 });
    st.n += 1; if (r.rite) st.rite += 1; if (String(r.text).startsWith('ERR')) st.err += 1;
  }
  const same = (reader) => SEEDS.map((s) => {
    const pick = (l) => (load(`${tree}-${mode}-lib${l}-s${s}`) || []).find((r) => r.reader === reader && r.state.startsWith('made'));
    const a = pick('0'); const b = pick('1');
    const strip = (t) => String(t || '').replace(/^given=\S+ /, '');
    return a && b ? (strip(a.text) === strip(b.text) ? '=' : 'DIFF') : '?';
  }).join('');
  console.log(`== ${tree} ${mode}: rows ${rows.length}, missing ${rows.filter((r) => r.state === 'MISSING').length}; town none-vs-lib fingerprint ${same('fingerprint')} voices ${same('voices')}`);
  for (const [reader, a] of Object.entries(by)) console.log('  ', reader.padEnd(13), Object.entries(a).map(([s, v]) => `${s} ${v.rite}/${v.n}${v.err ? ` ERR${v.err}` : ''}`).join('  '));
}
const pair = (t1, m1, t2, m2) => {
  let eq = 0; let n = 0; const d = [];
  for (const s of SEEDS) for (const l of ['0', '1']) {
    const a = load(`${t1}-${m1}-lib${l}-s${s}`) || []; const b = load(`${t2}-${m2}-lib${l}-s${s}`) || [];
    a.forEach((r, i) => { n += 1; if (b[i] && r.reader === b[i].reader && r.state === b[i].state && r.rite === b[i].rite && String(r.text) === String(b[i].text)) eq += 1; else d.push(`${r.state}/${r.reader}/s${s}`); });
  }
  console.log(`${t1} ${m1} vs ${t2} ${m2}: equal ${eq} of ${n}${d.length ? ' differ: ' + [...new Set(d)].slice(0, 8).join(' ') : ''}`);
};
pair('join', 'opened', 'base', 'opened');
pair('join', 'closed', 'base', 'closed');
