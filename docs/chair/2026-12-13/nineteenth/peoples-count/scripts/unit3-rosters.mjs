// PEOPLES COUNT 1, unit 3: the bar, measured. Births towns of every size in every culture and measures each roster:
// named people, distinct given and family names, how often two people of one town share a given name or a whole name.
// Run from the repository root: node docs/chair/2026-12-13/nineteenth/peoples-count/scripts/unit3-rosters.mjs [seedsPerCell]
// Writes UNIT-3-ROSTERS.tsv (one row a culture and tier) and, outside the repository, the rosters it read
// ($ROSTER_OUT, default /tmp/peoples-count-rosters.json) for unit 5. It changes nothing of the product.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const IDS = ['germanic','latin','celtic','arabic','norse','slavic','east_asian','mesoamerican','south_asian','steppe','greek'];
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const TERRAINS = ['plains', 'hills', 'forest', 'riverside', 'coastal', 'mountain', 'desert'];
const N = Number(process.argv[2] || 20);
// The culture's own words (titles, offices, honorifics) that claim a people, from unit 2's table: the record holds
// none but names that equal a title ("Richter", "Hakim"), so unit 5 reads the printed honorific instead.
const OWN = {};
for (const l of fs.readFileSync(path.join(ROOT, 'PEOPLES.tsv'), 'utf8').trim().split('\n').slice(1)) {
  const [c, , key, , entry, people] = l.split('\t');
  if (!entry || people === 'plain' || !/\.(titles|[a-z]+\.(thorp|hamlet|village|town|city|metropolis))\b|^[a-z_]+\.the /.test(key)) continue;
  (OWN[c] ??= new Map()).set(entry, people);
}
const esc = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor((s.length - 1) / 2)] : 0; };
const rosters = [];
const rows = [];
for (const culture of IDS) for (const tier of TIERS) {
  const m = { people: [], men: [], women: [], given: [], family: [], shareGiven: [], wholeRepeatTowns: 0, wholeRepeatPeople: 0, givenRepeatTowns: 0 };
  for (let i = 0; i < N; i++) {
    const seed = `peoples-count-1-${culture}-${tier}-${i}`;
    const s = generateSettlementPipeline({ settType: tier, culture, terrainOverride: TERRAINS[i % TERRAINS.length], magicExists: i % 4 !== 3 }, null, { seed, customContent: {} });
    const npcs = (s.npcs || []).map((n) => ({ name: String(n.name || ''), gender: n.gender, title: n.title || null, role: n.role || null }));
    const text = JSON.stringify({ ...s, config: undefined, _config: undefined, simulationTrace: undefined, generationCoherenceReceipt: undefined });
    const words = {};
    for (const [w] of OWN[culture] || []) {
      const hits = text.match(new RegExp(`(?<![\\p{L}])${esc(w)}(?![\\p{L}])`, 'gu'));
      if (hits) words[w] = hits.length;
    }
    rosters.push({ culture, tier, seed, town: s.name, npcs, words });
    const parts = npcs.map((n) => { const p = n.name.split(' '); return { given: p[0], family: p.slice(1).join(' ') }; });
    const count = (xs) => xs.reduce((acc, x) => acc.set(x, (acc.get(x) || 0) + 1), new Map());
    const g = count(parts.map((p) => p.given));
    const w = count(npcs.map((n) => n.name));
    m.people.push(npcs.length);
    m.men.push(npcs.filter((n) => n.gender === 'male').length);
    m.women.push(npcs.filter((n) => n.gender === 'female').length);
    m.given.push(g.size);
    m.family.push(new Set(parts.map((p) => p.family)).size);
    const sharing = parts.filter((p) => g.get(p.given) > 1).length;
    m.shareGiven.push(npcs.length ? sharing / npcs.length : 0);
    if (sharing) m.givenRepeatTowns += 1;
    const wr = npcs.filter((n) => w.get(n.name) > 1).length;
    if (wr) { m.wholeRepeatTowns += 1; m.wholeRepeatPeople += wr; }
  }
  rows.push([culture, tier, N, med(m.people), Math.max(...m.people), med(m.men), med(m.women), med(m.given), Math.max(...m.given), med(m.family), Math.max(...m.family),
    (m.shareGiven.reduce((a, x) => a + x, 0) / N * 100).toFixed(1), m.givenRepeatTowns, m.wholeRepeatTowns, m.wholeRepeatPeople]);
}
const HEAD = ['culture', 'tier', 'towns', 'named people (middle)', 'named people (most)', 'men (middle)', 'women (middle)', 'distinct given names (middle)', 'distinct given names (most)',
  'distinct family names (middle)', 'distinct family names (most)', 'per cent of people sharing a given name with another of the town (mean)', 'towns with a given name shared',
  'towns with a whole name shared', 'people bearing a whole name another bears'];
fs.writeFileSync(path.join(ROOT, 'UNIT-3-ROSTERS.tsv'), [HEAD, ...rows].map((r) => r.join('\t')).join('\n') + '\n');
fs.writeFileSync(process.env.ROSTER_OUT || '/tmp/peoples-count-rosters.json', JSON.stringify(rosters));
console.log(`wrote ${rows.length} rows from ${rosters.length} towns`);
