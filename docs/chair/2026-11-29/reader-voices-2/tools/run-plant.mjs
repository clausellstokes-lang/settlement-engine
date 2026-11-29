// node run-plant.mjs <bundle> <corpus> <mode> <out.json> [stride] [offset]
// mode: seat (one `anyone` line added to crisis.seat) | allpools (one `anyone` line added to each pool in turn, on the towns
//       that hold a card of it) | remove (each line removed in turn from the pools a town holds: sampled) | words (a line's words edited)
import { writeFileSync } from 'node:fs';
const [BUNDLE, CORPUS, MODE, OUT, STRIDE = '1', OFFSET = '0'] = process.argv.slice(2);
const E = await import(BUNDLE);
const ANY = { welcoming: { text: 'Planted, welcoming.' }, transactional: { text: 'Planted, transactional.' }, cautious: { text: 'Planted, cautious.' }, dismissive: { text: 'Planted, dismissive.' } };
const ORIG = E.__ORIG_SAID;
const seeds = E.seedsOf(CORPUS).filter((_s, i) => i % Number(STRIDE) === Number(OFFSET));
const agg = new Map();
const bump = (plant, f) => { if (!agg.has(plant)) agg.set(plant, { towns: 0, townsMoved: 0, speakers: 0, causes: {}, longest: 0, ownCards: 0, linesOther: 0, unexplained: [], examples: [], couldBefore: 0 }); f(agg.get(plant)); };
let n = 0; let baseMismatch = 0;
for (const seed of seeds) {
  const json = E.loadRecord(CORPUS, seed);
  E.__setSaid(null);
  const { s, plan: before } = E.planOf(json);
  // the wrapper plans as the untouched tip does
  const tip = E.VPT.voicePlanOf(JSON.parse(json), { audience: 'owner' });
  if (JSON.stringify(E.compactPlan(tip)) !== JSON.stringify(E.compactPlan(before))) baseMismatch += 1;
  const present = new Set(before.cards.filter((c) => !c.silent).flatMap((c) => c.pools));
  const facts = E.factsOf(s);
  const plants = [];
  if (MODE === 'seat') plants.push(['add:crisis.seat', new Set(['crisis.seat']), { ...ORIG, 'crisis.seat': [...ORIG['crisis.seat'], { id: 'ADDED.crisis.seat', speaker: ['anyone'], versions: ANY }] }]);
  if (MODE === 'everypool') plants.push(['add:EVERY-POOL-AT-ONCE', new Set(Object.keys(ORIG)), Object.fromEntries(Object.entries(ORIG).map(([k, rows]) => [k, [...rows, { id: `ADDED.${k}`, speaker: ['anyone'], versions: ANY }]]))]);
  if (MODE === 'allpools') for (const p of present) if (ORIG[p]) plants.push([`add:${p}`, new Set([p]), { ...ORIG, [p]: [...ORIG[p], { id: `ADDED.${p}`, speaker: ['anyone'], versions: ANY }] }]);
  if (MODE === 'remove') for (const p of present) if (ORIG[p]) { // the line this page prints from the pool, removed (the reverse of an added line)
    const printed = [...before.quotes.values()].map((q) => q.lineId).filter((id) => ORIG[p].some((l) => l.id === id));
    for (const id of printed.slice(0, 1)) plants.push([`remove:${p}`, new Set([p]), { ...ORIG, [p]: ORIG[p].filter((l) => l.id !== id) }]);
  }
  if (MODE === 'words') for (const p of present) if (ORIG[p]) plants.push([`words:${p}`, new Set([p]), { ...ORIG, [p]: ORIG[p].map((l) => ({ ...l, versions: Object.fromEntries(Object.entries(l.versions).map(([t, v]) => [t, { ...v, text: `${v.text} (edited)` }])) })) }]);
  for (const [name, edited, pools] of plants) {
    E.__setSaid(pools);
    const { plan: after } = E.planOf(json);
    const rows = E.classify(s, before, after, edited);
    if (MODE === 'everypool') {
      const floor = [...before.outcome.values()].includes('quote:floor');
      const won = (o) => (o === 'not-drawn' || o === 'capped' || o.startsWith('silent:') || o === 'no-speaker' ? o : 'won');
      const sameOutcome = JSON.stringify([...after.outcome].map(([k, o]) => [k, won(o)])) === JSON.stringify([...before.outcome].map(([k, o]) => [k, won(o)]));
      const sameSpeakers = JSON.stringify([...after.speakers]) === JSON.stringify([...before.speakers]);
      globalThis.__old ||= { towns: 0, floor: 0, fail: 0, list: [] };
      const o = globalThis.__old; o.towns += 1; if (floor) o.floor += 1; else if (!sameOutcome || !sameSpeakers) { o.fail += 1; if (o.list.length < 60) o.list.push(seed); }
    }
    const lm = E.lineMoves(before, after, edited);
    bump(name, (a) => {
      a.towns += 1;
      a.ownCards += before.cards.filter((c) => !c.silent && c.pools.some((p) => edited.has(p)) && before.speakers.has(`${c.kind}:${c.id}`)).length;
      if (rows.length) a.townsMoved += 1;
      a.speakers += rows.length;
      a.linesOther += lm.other;
      for (const r of rows) {
        a.causes[r.cause] = (a.causes[r.cause] || 0) + 1;
        a.longest = Math.max(a.longest, r.depth);
        if (r.cause === 'own-new' || r.cause === 'own-earlier') {
          // (a) says: a person who could say nothing before
          const card = before.cards.find((c) => `${c.kind}:${c.id}` === r.k);
          const npc = (s.npcs || []).find((x) => String(x.id) === r.now);
          const t0 = card.tiers[0].some((x) => String(x.id) === r.now);
          if (E.couldSayWith(ORIG, card, npc, t0, before.cards.context, facts)) a.couldBefore += 1;
        }
        if (/UNEXPLAINED|\?|own-later|own-lost|floor|cap/.test(r.cause) && a.unexplained.length < 40) a.unexplained.push({ seed, ...r });
        if (a.examples.length < 12 && r.depth >= 2) a.examples.push({ seed, ...r });
      }
    });
  }
  n += 1;
  if (n % 100 === 0) console.log(`${new Date().toISOString()} ${n}/${seeds.length}`);
}
E.__setSaid(null);
const out = { corpus: CORPUS, mode: MODE, towns: seeds.length, baseMismatch, plants: Object.fromEntries(agg) };
writeFileSync(OUT, JSON.stringify(out, null, 1));
console.log(`${CORPUS} ${MODE}: towns ${seeds.length}; the wrapper's plan differs from the untouched tip's in ${baseMismatch}`);
for (const [name, a] of agg) console.log(name, `towns ${a.towns} moved ${a.townsMoved} speakers ${a.speakers} ownCards ${a.ownCards} longest ${a.longest} couldBefore ${a.couldBefore} linesOther ${a.linesOther}`, JSON.stringify(a.causes));
if (globalThis.__old) console.log('THE OLD TEST\'s OWN COMPARISON (outcomes as won/not, and speakers; floor pages aside):', JSON.stringify(globalThis.__old));
process.exit(0);
