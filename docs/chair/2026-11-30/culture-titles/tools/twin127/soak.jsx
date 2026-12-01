// CULTURE-TITLES 3 (127-29 (4)): the soak 1,000 born the soak corpus's own way; every woman holder of a minted office counted; her towns
// written gz (stamped with their public prose, as births.jsx) for READER 127's page and surfaces harnesses.
import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { birth, ensureLaws } from 'TREE/scripts/audit/soak-review/corpus.mjs';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
import { OFFICE_HOLDER_FORMS } from 'TREE/src/data/officeHolderForms.js';
export async function run(from, to, out) {
  await ensureLaws();
  const forms = new Set(Object.values(OFFICE_HOLDER_FORMS).flatMap((f) => Object.values(f)));
  const hits = [];
  for (let i = from; i < to; i += 1) {
    const { seed, settlement } = birth(i);
    const held = (settlement.npcs || []).filter((n) => forms.has(n.role));
    if (!held.length) continue;
    hits.push({ seed, holders: held.map((n) => `${n.name}|${n.gender}|${n.title}|${n.role}`) });
    writeFileSync(`${out}/${seed}.json.gz`, gzipSync(JSON.stringify(withPublicProse(settlement, composePublicProse(settlement)))));
  }
  return hits;
}
