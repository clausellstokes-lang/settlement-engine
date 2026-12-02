import { readFileSync } from 'node:fs';
const rd = (d) => Object.assign({}, ...[0, 1, 2, 3].map((w) => JSON.parse(readFileSync(`/tmp/claude-0/rb/soak33/${d}/r.${w}.json`, 'utf8')).roles));
const [A, B] = process.argv.slice(2); const a = rd(A), b = rd(B); const d = Object.keys(a).filter((k) => a[k] !== b[k]);
console.log(JSON.stringify({ towns: Object.keys(a).length, differ: d.length, ex: d.slice(0, 10) }));
