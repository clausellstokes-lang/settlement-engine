import { readFileSync } from 'node:fs';
const [A, B, O] = process.argv.slice(2).map((f) => JSON.parse(readFileSync(f, 'utf8')));
for (const k of Object.keys(A)) {
  const a = JSON.parse(A[k]).relationships, b = JSON.parse(B[k]).relationships;
  let moved = 0, withBearer = 0;
  a.forEach((r, i) => { if (JSON.stringify(r) !== JSON.stringify(b[i])) { moved++; if (JSON.stringify(r).includes(O.s)) withBearer++; } });
  const other = Object.keys(JSON.parse(A[k])).filter((q) => q !== 'relationships' && q !== 'prominentRelationship' && JSON.stringify(JSON.parse(A[k])[q]) !== JSON.stringify(JSON.parse(B[k])[q]));
  console.log(k, 'ties', a.length, 'moved beyond the word', moved, 'of them naming a bearer', withBearer, 'other keys', other.join(',') || 'none');
}
