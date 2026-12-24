/**
 * count-ranks.mjs: THE CHAIR'S COUNTS OF THE RANKS (seat RANKS, 2026-12-24). Forges by the public door and prints the counts by size; it
 * writes nothing. The chair runs it; no count of it goes into a file.
 *
 *   node docs/chair/2026-12-23/twenty-sixth/ranks/scripts/count-ranks.mjs [--from 0] [--count 100] [--sizes village,town] [--base <checkout>]
 *
 * For each size and seed `ranks-<n>`:
 *   - with --base (a checkout of e04c00436d with its node_modules): how many firsts, seconds and thirds of the powers are another person there;
 *   - how many ties, taken out alone, move a rank;
 *   - how many powers have members and no first, and how many have no member;
 *   - how far the unity of its people moves a power's figure: how many powers, by how many points, and by what part of themselves at most;
 *   - how often the strongest power holds the seat, before the unity and after.
 * A hundred of each of the six sizes (600 settlements) run in about a minute in four processes, one range each (--from 0 --count 25, ...).
 */
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const arg = (name, fallback) => { const at = process.argv.indexOf(`--${name}`); return at < 0 ? fallback : process.argv[at + 1]; };
const from = Number(arg('from', 0));
const count = Number(arg('count', 100));
const sizes = String(arg('sizes', 'thorp,hamlet,village,town,city,metropolis')).split(',');
const base = arg('base', null);
const door = (root, path) => import(pathToFileURL(resolve(root, path)).href);
const here = resolve(import.meta.dirname, '../../../../../..');
const { generateSettlementPipeline } = await door(here, 'src/generators/generateSettlementPipeline.js');
const { settleStanding } = await door(here, 'src/generators/people/settleStanding.js');
const { withoutUnity } = await door(here, 'src/generators/people/unity.js');
const { birthConfig, loadGenerationLawPayloads } = await door(here, 'src/domain/density/densityCreateBoundary.js');
await loadGenerationLawPayloads();
const before = base ? (await door(base, 'src/generators/generateSettlementPipeline.js')).generateSettlementPipeline : null;
if (base) await (await door(base, 'src/domain/density/densityCreateBoundary.js')).loadGenerationLawPayloads();

const rankedOf = (s) => new Map(s.powerStructure.factions.map((f) => [f.faction, [1, 2, 3].map((rank) => s.npcs.find((c) => (c.memberships ?? []).some((m) => m.power === f.faction && m.rank === rank))?.id ?? null)]));
const strongestRules = (s) => {
  const seat = s.powerStructure.factions.find((f) => f.isGoverning);
  return !!seat && s.powerStructure.factions.every((f) => f.power <= seat.power);
};
for (const settType of sizes) {
  const t = { settlements: 0, powers: 0, first: 0, second: 0, third: 0, places: 0, ties: 0, tiesThatMove: 0, noFirst: 0, noMember: 0, movedByUnity: 0, points: {}, most: 0, strongestBefore: 0, strongestAfter: 0 };
  for (let n = from; n < from + count; n += 1) {
    const config = { ...birthConfig({ settType }), _seatLawVersion: 3 };
    const forge = (generate) => generate(structuredClone(config), null, { seed: `ranks-${n}`, customContent: {} });
    const s = forge(generateSettlementPipeline);
    t.settlements += 1;
    const now = rankedOf(s);
    const was = before ? rankedOf(forge(before)) : null;
    for (const f of s.powerStructure.factions) {
      t.powers += 1;
      const ranked = now.get(f.faction);
      const members = s.npcs.some((c) => (c.memberships ?? []).some((m) => m.power === f.faction));
      if (!members) t.noMember += 1; else if (!ranked[0]) t.noFirst += 1;
      if (was?.has(f.faction)) ['first', 'second', 'third'].forEach((word, i) => { const old = was.get(f.faction)[i]; if (old || ranked[i]) { t.places += 1; if (old !== ranked[i]) t[word] += 1; } });
    }
    for (const tie of s.relationships ?? []) {
      if (tie.covert) continue;
      const copy = structuredClone({ ...s, relationships: s.relationships.filter((x) => x !== tie) });
      t.ties += 1;
      if (settleStanding(copy, copy.npcs, copy.relationships, { follow: false }).places.size) t.tiesThatMove += 1;
    }
    for (const { power, by } of s.townPlaces?.unity ?? []) {
      t.movedByUnity += 1;
      t.points[by] = (t.points[by] ?? 0) + 1;
      const after = s.powerStructure.factions.find((f) => f.faction === power).power;
      t.most = Math.max(t.most, Math.abs(by) / (after - by));
    }
    if (strongestRules(withoutUnity(s))) t.strongestBefore += 1;
    if (strongestRules(s)) t.strongestAfter += 1;
  }
  if (!base) { t.first = t.second = t.third = t.places = 'needs --base'; }
  console.log(settType, JSON.stringify(t));
}
