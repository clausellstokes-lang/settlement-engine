// docs/chair/2026-12-04/fifteenth/close2/tools/keep-both-appended.mjs <file> <base> <ours> <theirs>
// The chair's ruling (2026-12-05) for a seat's own docs/chair/…/STATE.md at the third join: keep both, ours first, ONLY IF
// both sides are append-only against the merge base (the base's bytes are a prefix of each side). The resolved file is
// exactly base + ours' tail + theirs' tail, no word changed. Anything else exits 1 and writes nothing.
import { readFileSync, writeFileSync } from 'node:fs';
const [file, b, o, t] = process.argv.slice(2);
const base = readFileSync(b), ours = readFileSync(o), theirs = readFileSync(t);
const isPrefix = (p, x) => x.length >= p.length && x.subarray(0, p.length).equals(p);
if (!isPrefix(base, ours)) { console.error('ours is not append-only against the base'); process.exit(1); }
if (!isPrefix(base, theirs)) { console.error('theirs is not append-only against the base'); process.exit(1); }
const out = Buffer.concat([base, ours.subarray(base.length), theirs.subarray(base.length)]);
writeFileSync(file, out);
console.log(`kept both (append-only): base ${base.length} B + ours +${ours.length - base.length} B + theirs +${theirs.length - base.length} B = ${out.length} B`);
