// PEOPLES COUNT 1, unit 5: how often a town born today holds a title, an honorific, an office's word or a part of its
// own name that is one people's beside people's names that are another's. Births again the 1,320 towns of unit 3 (the
// same seeds) and reads PEOPLES.tsv. A town's people is the people most of its given and family names are of; an entry
// marked SHARED, an English "plain" word and an UNPLACED entry never jar. Kinds: (a) the culture's own honorific as the
// card prints it before the name (src/domain/people/cardDoor.js :: faceNameOf; the culture's 27 titles and its
// offices' own titles are read by no printing call today, unit 7); (b) a half of the town's own name; (c) one person's
// given name and family name of two peoples. Run: node .../scripts/unit5-pairings.mjs [seedsPerCell]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { cardHonorificOf } from '../../../../../../src/domain/people/cardDoor.js';
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const TERRAINS = ['plains', 'hills', 'forest', 'riverside', 'coastal', 'mountain', 'desert'];
const N = Number(process.argv[2] || 20);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const P = {};
for (const l of fs.readFileSync(path.join(ROOT, 'PEOPLES.tsv'), 'utf8').trim().split('\n').slice(1)) {
  const [c, file, key, , entry, people, grade, mark] = l.split('\t');
  if (!entry) continue;
  const list = file.endsWith('faceHonorifics.js') ? 'honorifics' : file.endsWith('cultureOfficeTitles.js') ? 'offices' : key.split('.')[1];
  const ok = people && people !== 'plain' && grade !== 'UNPLACED' && !/SHARED/.test(mark);
  ((P[c] ??= {})[list] ??= new Map()).set(entry, ok ? people : null);
}
const bare = (n) => n.replace(/\s*\([^)]*\)\s*$/, '').replace(/\s+the (Eldest|Elder|Younger)( [IVX]+)?$/, '').trim();
const out = {};
function* towns() {
  for (const culture of Object.keys(P)) for (const tier of TIERS) for (let i = 0; i < N; i++) {
    const seed = `peoples-count-1-${culture}-${tier}-${i}`;
    const s = generateSettlementPipeline({ settType: tier, culture, terrainOverride: TERRAINS[i % TERRAINS.length], magicExists: i % 4 !== 3 }, null, { seed, customContent: {} });
    yield { culture, tier, seed, town: s.name, npcs: (s.npcs || []).map((n) => ({ name: String(n.name || ''), gender: n.gender, honorific: cardHonorificOf(n, s) })) };
  }
}
for (const r of towns()) {
  const T = P[r.culture];
  const o = (out[r.culture] ??= { towns: 0, any: 0, a: 0, b: 0, c: 0, printed: 0, aCards: 0, ex: { a: [], b: [], c: [] } });
  o.towns += 1;
  const persons = r.npcs.map((n) => {
    const name = bare(n.name);
    const pool = n.gender === 'female' ? T.femaleNames : T.maleNames;
    // the longest given name the pool holds that begins the name (some given names hold a space)
    let given = null;
    for (const g of pool.keys()) if ((name === g || name.startsWith(`${g} `)) && (!given || g.length > given.length)) given = g;
    const family = given ? name.slice(given.length + 1) : null;
    return { n, name, gp: given ? pool.get(given) : null, fp: family ? T.surnames.get(family) ?? null : null, given, family };
  });
  const tally = new Map();
  for (const x of persons) for (const p of [x.gp, x.fp]) if (p) tally.set(p, (tally.get(p) || 0) + 1);
  const town = [...tally.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  if (!town) continue;
  const hit = { a: false, b: false, c: false };
  for (const x of persons) {
    const h = x.n.honorific;
    const hp = h && T.honorifics?.has(h) ? T.honorifics.get(h) : null;
    o.printed += h && T.honorifics?.has(h) ? 1 : 0;
    const namesP = x.fp || x.gp || town;
    if (hp && hp !== namesP) { hit.a = true; o.aCards += 1; if (o.ex.a.length < 3) o.ex.a.push(`${h} ${x.n.name} (the honorific ${hp}, the name ${namesP}), in ${r.town}`); }
  }
  const lower = String(r.town || '').toLowerCase();
  const pre = [...T.settlementPrefixes.keys()].filter((p) => lower.startsWith(p.toLowerCase())).sort((a, b) => b.length - a.length)[0];
  const suf = [...T.settlementSuffixes.keys()].filter((s) => lower.endsWith(s.toLowerCase())).sort((a, b) => b.length - a.length)[0];
  for (const [part, map] of [[pre, T.settlementPrefixes], [suf, T.settlementSuffixes]]) {
    const pp = part ? map.get(part) : null;
    if (pp && pp !== town) { hit.b = true; if (o.ex.b.length < 3) o.ex.b.push(`${r.town} ("${part}", ${pp}) beside ${persons.slice(0, 2).map((x) => x.n.name).join('; ')} (${town})`); break; }
  }
  const mixed = persons.find((x) => x.gp && x.fp && x.gp !== x.fp);
  if (mixed) { hit.c = true; if (o.ex.c.length < 3) o.ex.c.push(`${mixed.n.name} (${mixed.gp} given name, ${mixed.fp} family name), in ${r.town}`); }
  for (const k of ['a', 'b', 'c']) if (hit[k]) o[k] += 1;
  if (hit.a || hit.b || hit.c) o.any += 1;
}
console.log(['culture', 'towns', 'towns with any pairing that jars', '(a) towns: the culture\'s honorific before a name of another people', '(b) towns: a half of the town\'s own name', '(c) towns: a person\'s two names of two peoples', 'cards printing the culture\'s own honorific', 'of them before a name of another people'].join('\t'));
for (const [c, o] of Object.entries(out)) console.log([c, o.towns, o.any, o.a, o.b, o.c, o.printed, o.aCards].join('\t'));
console.log('\nEXAMPLES');
for (const [c, o] of Object.entries(out)) for (const k of ['a', 'b', 'c']) for (const e of o.ex[k]) console.log(`${c}\t(${k})\t${e}`);
