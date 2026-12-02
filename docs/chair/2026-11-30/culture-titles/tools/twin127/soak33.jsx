// CULTURE-TITLES 3 (127-33): the soak 1,000 born the soak corpus's own way; every woman holder whose office PRINTS her form through
// the print door (officeAsHeld differs from her stored role) counted; her towns written gz (with public prose) for the harnesses;
// every stored role leaf (role, npc1Role, npc2Role) of every town hashed, to compare with the line's
import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { birth, ensureLaws } from 'TREE/scripts/audit/soak-review/corpus.mjs';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
export async function run(from, to, out) {
  await ensureLaws();
  let door = null; try { door = (await import('TREE/src/data/officeHolderForms.js')).officeAsHeld; } catch { /* the line has no door */ }
  const hits = []; const roles = {};
  for (let i = from; i < to; i += 1) {
    const { seed, settlement } = birth(i);
    const leaves = [...(settlement.npcs || []).map((n) => `${n.id}|role|${n.role}`), ...(settlement.relationships || []).flatMap((r, k) => [`${k}|npc1Role|${r.npc1Role}`, `${k}|npc2Role|${r.npc2Role}`])];
    roles[seed] = createHash('sha1').update(leaves.join('\n')).digest('hex');
    const held = door ? (settlement.npcs || []).filter((n) => door(n) !== n.role) : [];
    if (!held.length) continue;
    hits.push({ seed, holders: held.map((n) => `${n.name}|${n.title}|${n.role}|${door(n)}`) });
    writeFileSync(`${out}/${seed}.json.gz`, gzipSync(JSON.stringify(withPublicProse(settlement, composePublicProse(settlement)))));
  }
  return { hits, roles };
}
