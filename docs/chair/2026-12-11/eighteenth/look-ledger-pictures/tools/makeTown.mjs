/**
 * makeTown.mjs (LOOK LEDGER PICTURES 1; the houses' makeTown.mjs with one change): the town both panes show, made by
 * the tree's own engine on the landing button's road (scripts/generate-landing-fixture.mjs). THE CHANGE: an optional
 * list of stresses (comma-joined), set as the create page sets chosen stresses, so a town under a siege or a famine
 * can be made the same way. Written once to JSON; the file's sha256 is printed.
 *   node makeTown.mjs <tree> <out.json> [seed] [tier] [stress,stress]
 */
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const [tree, out, seed = 'ledger-pictures-1', tier = 'city', stresses = ''] = process.argv.slice(2);
const m = await import(pathToFileURL(join(tree, 'scripts/generate-landing-fixture.mjs')).href);
const chosen = stresses ? stresses.split(',') : null;
const config = { ...m.forgeConfigFor(tier), ...(chosen ? { selectedStressesRandom: false, selectedStresses: chosen } : {}) };
const st = JSON.parse(JSON.stringify(m.birthOnTheButtonsRoad(config, seed)));
const body = JSON.stringify(st);
writeFileSync(out, body);
console.log(JSON.stringify({ name: st.name, tier: st.tier, population: st.population, seed, stresses: chosen, bytes: body.length,
  sha256: createHash('sha256').update(body).digest('hex') }));
