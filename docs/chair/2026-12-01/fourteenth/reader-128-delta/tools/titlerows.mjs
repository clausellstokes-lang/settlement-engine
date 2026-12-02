// READER 128 DELTA: the title table's "How they deal" rows: does any row text belong to two different titles? (E11's reach)
const [ROOT] = process.argv.slice(2);
const pm = await import(`${ROOT}/src/data/people/titleSecretsPresentations.js`).catch(() => null);
const src = pm && (pm.TITLE_PRESENTATIONS || pm.default?.TITLE_PRESENTATIONS);
let table = src;
if (!table) { const m = await import(`${ROOT}/src/generators/people/poolMap.js`); table = m.TITLE_PRESENTATIONS; }
const owners = new Map(); let titles = 0, rows = 0;
for (const [title, list] of Object.entries(table || {})) { titles++; for (const p of list || []) { rows++; const k = String(p?.behaviour ?? '').trim(); owners.set(k, [...(owners.get(k) || []), title]); } }
const shared = [...owners].filter(([, t]) => new Set(t).size > 1);
console.log(JSON.stringify({ titles, rows, distinctRows: owners.size, rowsHeldByTwoOrMoreTitles: shared.length }));
for (const [k, t] of shared.slice(0, 10)) console.log(`${[...new Set(t)].join(' | ')}\t${k.slice(0, 100)}`);
