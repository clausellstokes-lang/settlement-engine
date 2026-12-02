// READER 127-4: the soak 1,000 born the soak corpus's own way (scripts/audit/soak-review/corpus.mjs :: birth), on any tree.
// Every town holding the Elder Priest office in either form (any sex: the mint-off tree prints no woman's form) is written gz
// (stamped with its public prose, as births.jsx stamps), and its holders listed. Bundled per tree by bundle.mjs.
import { writeFileSync, mkdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { birth, ensureLaws } from 'TREE/scripts/audit/soak-review/corpus.mjs';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
const OFFICE = new Set(['Elder Priest', 'Elder Priestess']);
export async function run(from, to, out) {
  await ensureLaws(); mkdirSync(out, { recursive: true });
  const hits = [];
  for (let i = from; i < to; i += 1) {
    const { seed, settlement } = birth(i);
    const held = (settlement.npcs || []).filter((n) => OFFICE.has(n.role));
    if (!held.length) continue;
    hits.push({ seed, holders: held.map((n) => `${n.id}|${n.name}|${n.gender}|${n.title}|${n.role}`) });
    writeFileSync(`${out}/${seed}.json.gz`, gzipSync(JSON.stringify(withPublicProse(settlement, composePublicProse(settlement)))));
  }
  return hits;
}
