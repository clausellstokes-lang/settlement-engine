#!/usr/bin/env node
/**
 * READER LEDGER-LEAK 2, probe c2-closed-eyes: LL-8's TOTALITY BY MY OWN WALK (no plant).
 *
 *   TOWNS=96 node c2-closed-eyes.mjs <out.json>
 *
 * This build's LL-8 is a FIXED LIST of five paths (`veilWithheld.js :: COMPOSED_FIELDS`), where
 * patch 6 walked the record. A fixed list holds only if no other served field is composed from
 * a hidden one. So: on towns nobody edited, EVERY address the curate screen offers that is open
 * at rest is closed ALONE; the hidden text is every string leaf (12 characters or more) the
 * closing removes from the reader's page; it is then looked for in every string leaf the page
 * still serves (equal, or inside; any case). Each hit is classed by where it sits:
 *   same-kind    a card of the same kind as the closed one (another card's own stock words)
 *   other-card   a card of another kind
 *   root         a settlement-level field (THE CLASS LL-8 EXISTS FOR)
 * for master and for the cure. On the cure the five listed paths must be gone; any other ROOT
 * field, or another kind's card, that still holds a closed eye's words is a find to read.
 */
import { writeFileSync } from 'node:fs';
import { CURE, MASTER, TOWNS, tree, configSweep, birth, seedOf, json, leaves, overridesOf, now } from './lib.mjs';

const out = process.argv[2] || 'c2-closed-eyes.json';
const C = await tree(CURE); const M = await tree(MASTER); const cfg = configSweep(MASTER);
const gen = (p) => p.replace(/\[\d+\]/g, '[]');
const MIN = 12;
const KIND_HOME = { npc: /^(npcs|factions\[\]\.members|powerStructure\.factions\[\]\.members)\[\]/, institution: /^(institutions|defenseProfile\.institutions\.\w+)\[\]/, faction: /^(powerStructure\.factions|factions)\[\]/, event: /^history\.(historicalEvents|eventsTimeline)\[\]/, tension: /^history\.currentTensions\[\]/, conflict: /^(conflicts|powerStructure\.conflicts)\[\]/, relationship: /^relationships\[\]/ };
const kindOfPath = (p) => { for (const [k, re] of Object.entries(KIND_HOME)) if (re.test(p)) return k; return null; };

const R = { probe: 'c2-closed-eyes', at: now(), towns: TOWNS, addresses: 0, addressesByType: {}, hits: { master: {}, cure: {} }, examples: {}, withheldByCureBeyondMaster: {}, townsByHit: {} };
for (let k = 0; k < TOWNS; k += 1) {
  const clean = json(birth(M, cfg, k));
  for (const [side, T] of [['master', M], ['cure', C]]) {
    const pub = T.V.galleryPayloadFor(clean, {});
    const model = T.V.curateModelFor(pub, []);
    const eyes = [];
    for (const sec of model.sections) {
      for (const g of sec.groupings) eyes.push(g);
      for (const sw of sec.switches) eyes.push(sw);
      for (const card of sec.cards) { if (card.whole) eyes.push(card.whole); for (const e of card.eyes) eyes.push(e); }
    }
    const rest = T.V.projectShareVeil(pub, overridesOf(T));
    const restLeaves = leaves(rest, { indexed: true });
    const restCount = new Map(); for (const [p, t] of restLeaves) restCount.set(`${gen(p)}\u0000${t}`, (restCount.get(`${gen(p)}\u0000${t}`) || 0) + 1);
    for (const eye of eyes) {
      if (eye.hidden) continue; // closed at rest already
      const addr = eye.address;
      const type = addr.split(':').slice(0, addr.startsWith('field:') || addr.startsWith('class:') ? 2 : 1).join(':') + (addr.startsWith('field:') ? `:${addr.split(':').at(-1)}` : addr.startsWith('class:') ? `:${addr.split(':').at(-1)}` : '');
      if (side === 'cure') { R.addresses += 1; R.addressesByType[type] = (R.addressesByType[type] || 0) + 1; }
      const closed = T.V.projectShareVeil(pub, overridesOf(T, [{ address: addr, hidden: true }]));
      const closedLeaves = leaves(closed, { indexed: true });
      const closedCount = new Map(); for (const [p, t] of closedLeaves) closedCount.set(`${gen(p)}\u0000${t}`, (closedCount.get(`${gen(p)}\u0000${t}`) || 0) + 1);
      // what the closing removed (by generalized path and value)
      const removed = new Set();
      for (const [key, n] of restCount) if ((closedCount.get(key) || 0) < n) { const t = key.split('\u0000')[1]; if (t.length >= MIN) removed.add(t.toLowerCase()); }
      if (!removed.size) continue;
      const closedKind = addr.split(':')[1];
      const long = closedLeaves.filter(([, t]) => t.length >= MIN).map(([p, t]) => [gen(p), t.toLowerCase()]);
      for (const text of removed) {
        for (const [p, t] of long) {
          if (!(t === text || t.includes(text))) continue;
          const kd = kindOfPath(p);
          const cls = kd === null ? 'ROOT' : kd === closedKind ? 'same-kind' : 'other-card';
          const key = `${type} -> ${p} [${cls}; ${t === text ? 'equal' : 'inside'}]`;
          R.hits[side][key] = (R.hits[side][key] || 0) + 1;
          if (side === 'cure') { ((R.townsByHit[key] ||= new Set())).add(seedOf(k)); if (cls !== 'same-kind') { const ex = (R.examples[key] ||= []); if (ex.length < 3) ex.push(`${seedOf(k)} ${addr.slice(0, 70)} : ${JSON.stringify(text.slice(0, 80))}`); } }
        }
      }
    }
  }
  if ((k + 1) % 12 === 0) console.error(`${k + 1}/${TOWNS}`);
}
for (const key of Object.keys(R.townsByHit)) R.townsByHit[key] = R.townsByHit[key].size;
writeFileSync(out, JSON.stringify(R, null, 1));
console.log(JSON.stringify({ towns: R.towns, addressesClosedAlone: R.addresses, byType: R.addressesByType }));
const keys = [...new Set([...Object.keys(R.hits.master), ...Object.keys(R.hits.cure)])];
for (const cls of ['ROOT', 'other-card', 'same-kind']) {
  const rows = keys.filter(key => key.includes(`[${cls};`)).map(key => [key, R.hits.master[key] || 0, R.hits.cure[key] || 0, R.townsByHit[key] || 0]).sort((a, b) => b[2] - a[2] || b[1] - a[1]);
  console.log(`\n${cls}: ${rows.length} kinds; master ${rows.reduce((n, r) => n + r[1], 0)} occurrences, cure ${rows.reduce((n, r) => n + r[2], 0)}`);
  for (const [key, m, c, t] of rows.slice(0, cls === 'same-kind' ? 8 : 40)) console.log(`  master ${String(m).padStart(5)}  cure ${String(c).padStart(5)} (${String(t).padStart(3)} towns)  ${key}`);
}
console.log('\nexamples (cure, not same-kind):'); for (const [key, ex] of Object.entries(R.examples).slice(0, 14)) console.log(`  ${key}\n      ${ex[0]}`);
