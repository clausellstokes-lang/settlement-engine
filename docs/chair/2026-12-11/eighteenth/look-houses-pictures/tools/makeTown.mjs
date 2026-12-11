/**
 * makeTown.mjs: the one town both panes show. Made by the tree's own engine on the landing button's road
 * (scripts/generate-landing-fixture.mjs, as e2e/support/pageProof.js :: makeSettlement makes its village), a CITY at a
 * fixed seed, so the houses' Backs and Services lines are many and long. Written once to JSON; both builds are handed
 * the same bytes, and the file's sha256 is printed so the README can name it.
 *   node makeTown.mjs <tree> <out.json> [seed] [tier]
 */
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const [tree, out, seed = 'houses-pictures-1', tier = 'city'] = process.argv.slice(2);
const m = await import(pathToFileURL(join(tree, 'scripts/generate-landing-fixture.mjs')).href);
const st = JSON.parse(JSON.stringify(m.birthOnTheButtonsRoad(m.forgeConfigFor(tier), seed)));
const body = JSON.stringify(st);
writeFileSync(out, body);
const inst = st.institutions || [];
console.log(JSON.stringify({ name: st.name, tier: st.tier, population: st.population, seed, institutions: inst.length,
  bytes: body.length, sha256: createHash('sha256').update(body).digest('hex') }));
