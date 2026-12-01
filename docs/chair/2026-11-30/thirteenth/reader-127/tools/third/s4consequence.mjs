// READER 127 (third seat): mutant S4 applied to /home/user/w-mut, the Connection row on the line-born (saved) record of
// V dp-village-126: owner's card against the players' card (toPublicSafe), then the file restored byte for byte
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const M = JSON.parse(readFileSync('/home/user/scratch/tools/mutants5.json', 'utf8')).find((m) => m.id.startsWith('S4'));
const path = `/home/user/w-mut/${M.file}`; const orig = readFileSync(`/home/user/w-tip/${M.file}`, 'utf8');
let mut = orig.replace(M.from, M.to); const i = mut.indexOf(M.prependBefore); mut = mut.slice(0, i) + M.prepend + mut.slice(i);
writeFileSync(path, mut);
try {
  const { connectionOf } = await import('/home/user/w-mut/src/domain/people/seatKeeperDisplay.js');
  const { toPublicSafe } = await import('/home/user/w-mut/src/domain/display/publicSafe.js');
  for (const tree of ['line', 'tip']) {
    const rec = JSON.parse(gunzipSync(readFileSync(`/home/user/scratch/births/${tree}/V/dp-village-126.json.gz`)).toString('utf8'));
    const pub = toPublicSafe(rec);
    const c = rec.npcs.find((n) => n.name === 'Eadgyth Klein'); const p = pub.npcs.find((n) => n.name === 'Eadgyth Klein');
    const a = connectionOf(c, rec, true); const b = connectionOf(p, pub, true);
    console.log(`${tree}-born record, S4 code: owner "Connection: ${a.name}${a.tail}" | players "Connection: ${b.name}${b.tail}"`);
  }
} finally { writeFileSync(path, orig); console.log('restored', readFileSync(path, 'utf8') === orig); }
