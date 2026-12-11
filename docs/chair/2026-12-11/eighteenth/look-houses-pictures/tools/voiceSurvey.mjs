/** voiceSurvey.mjs: which seeds make a city whose Institutions cards carry a quoted voice line on the owner's page. */
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const repo = process.argv[2]; const seeds = process.argv.slice(3);
const g = await import(pathToFileURL(join(repo, 'scripts/generate-landing-fixture.mjs')).href);
const v = await import(pathToFileURL(join(repo, 'src/domain/voices/voicePlan.js')).href);
const ids = await import(pathToFileURL(join(repo, 'src/domain/voices/cardIds.js')).href);
for (const seed of seeds) {
  const st = JSON.parse(JSON.stringify(g.birthOnTheButtonsRoad(g.forgeConfigFor('city'), seed)));
  const plan = v.voicePlanOf(st, { audience: 'owner', customTraditions: [] });
  const hits = (st.institutions || []).map((inst) => ({ inst, q: v.quoteFor(plan, 'institution', ids.institutionCardId(inst)) })).filter((x) => x.q);
  console.log(seed, st.name, 'institution quotes', hits.length, hits.slice(0, 3).map((h) => `${h.inst.name}: ${String(h.q.text || h.q.line || JSON.stringify(h.q)).slice(0, 90)}`).join(' || '));
}
