// node compare.mjs <A.json> <B.json> [probe.json]  -> per corpus: rows moved A->B, and of them how many the probe's pass moved a seat in
import { readFileSync } from 'node:fs';
const [a, b, p] = process.argv.slice(2).map((f) => f && JSON.parse(readFileSync(f, 'utf8')));
const probe = p ?? b;
const out = {};
for (const corpus of ['golden', 'fence', 'hooks']) {
  const moved = Object.keys(b[corpus]).filter((k) => a[corpus][k]?.h !== b[corpus][k].h);
  const seat = Object.keys(probe[corpus]).filter((k) => (probe[corpus][k].d4 ?? 0) > 0);
  const seatSet = new Set(seat);
  const movedSet = new Set(moved);
  out[corpus] = {
    rows: Object.keys(b[corpus]).length,
    moved: moved.length,
    passMovedSeat: probe.probed ? seat.length : null,
    movedWithSeat: moved.filter((k) => seatSet.has(k)).length,
    movedWithoutSeat: moved.filter((k) => !seatSet.has(k)),
    seatWithoutMove: seat.filter((k) => !movedSet.has(k)),
  };
}
console.log(JSON.stringify(out, null, 1));
