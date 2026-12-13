import { readFileSync } from 'node:fs';
const [a, b] = process.argv.slice(2).map((f) => JSON.parse(readFileSync(f, 'utf8')));
const NEW = new Set(['al-Warraq', 'Smuggler']);
const by = new Map(); let towns = 0, people = 0, restMoved = 0, countMoved = 0, other = [];
for (const k of Object.keys(a)) {
  const A = a[k], B = b[k]; const rk = Object.keys({ ...A.rest, ...B.rest }).filter((f) => A.rest[f] !== B.rest[f]); if (rk.length) { restMoved++; console.log('REST', k, A.culture, A.tier, rk.join(',')); }
  if (A.people.length !== B.people.length) { countMoved++; continue; }
  let t = 0;
  A.people.forEach((x, i) => {
    if (x === B.people[i]) return;
    const X = JSON.parse(x), Y = JSON.parse(B.people[i]);
    const fields = Object.keys({ ...X, ...Y }).filter((f) => JSON.stringify(X[f]) !== JSON.stringify(Y[f]));
    const kind = fields.includes('name') && JSON.stringify(Y.name).includes(process.env.NEWW || 'al-Warraq') ? 'surname' : fields.includes('title') && String(Y.title).includes('Smuggler') ? 'title' : 'other';
    if (kind === 'other' && other.length < 5) other.push(`${k} ${fields.join(',')}`);
    const key = `${k.startsWith('gm') ? 'golden' : 'births'}|${A.culture}|${A.tier}|${kind}|${fields.sort().join('+')}`;
    by.set(key, (by.get(key) || 0) + 1); people++; t++;
  });
  if (t) towns++;
}
console.log(`rows ${Object.keys(a).length}; towns with a moved person ${towns}; people moved ${people}; rows whose rest of record moved ${restMoved}; rows whose people count moved ${countMoved}`);
for (const [k, v] of [...by].sort()) console.log(v, k);
other.forEach((o) => console.log('OTHER', o));
