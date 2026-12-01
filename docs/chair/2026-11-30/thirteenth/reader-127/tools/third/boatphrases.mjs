// READER 127 (third seat): the veto list's seven boat-master seat phrases (OWNER-VETO-127.md §5b3), as printed, against the
// governance stamps of the line's and the tip's births
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const rows = [
  ['V/dp-hamlet-3', 'Dervla Brennan, the boat-master and Headman, holds its seat.', 'Dervla Brennan, the boat-master, holds its seat.'],
  ['V/dp-hamlet-27', 'Its seat is held by Hypatia Chomatenos, the boat-master and Headman.', 'Its seat is held by Hypatia Chomatenos, the boat-master.'],
  ['V/dp-hamlet-41', "Melane Argyros, the boat-master and Headman, holds the seat of the Headman's Authority.", "Melane Argyros, the boat-master, holds the seat of the Headman's Authority."],
  ['V/dp-hamlet-80', 'Dubravka Morozov, the boat-master and Headman, holds its seat.', 'Dubravka Morozov, the boat-master, holds its seat.'],
  ['V/dp-hamlet-148', 'Its seat is held by Aarti Desai, the boat-master and Headman.', 'Its seat is held by Aarti Desai, the boat-master.'],
  ['V/dp-village-33', 'Its seat is held by Hallgerd Sigmundsson, the boat-master and Headman.', 'Its seat is held by Hallgerd Sigmundsson, the boat-master.'],
  ['V/dp-village-141', 'Its seat is held by Lingling Deng, the boat-master and Headman.', 'Its seat is held by Lingling Deng, the boat-master.'],
];
const stamp = (t, k) => JSON.stringify(JSON.parse(gunzipSync(readFileSync(`/home/user/scratch/births/${t}/${k}.json.gz`)).toString('utf8')).publicProse);
let ok = 0;
for (const [k, a, b] of rows) { const L = stamp('line', k); const T = stamp('tip', k); const r = [L.includes(a), T.includes(b), T.includes(a)]; if (r[0] && r[1] && !r[2]) ok++; console.log(k, 'line old', r[0], '| tip new', r[1], '| tip still old', r[2]); }
console.log('as printed:', ok, 'of 7');
