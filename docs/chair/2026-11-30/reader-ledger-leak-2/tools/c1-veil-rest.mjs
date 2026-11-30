#!/usr/bin/env node
/**
 * READER LEDGER-LEAK 2, probe c1-veil-rest: THE RESTING VEIL on towns nobody edited.
 *
 *   TOWNS=300 node c1-veil-rest.mjs <out.json>
 *
 * (1) SHOULD-BE-HIDDEN against IS-HIDDEN. `defaultVeilFor` names the houses hidden whole by
 *     default (`card:institution:<id>`). `applyVeil` re-checks the class AFTER the default
 *     `function` eye has deleted `tags`, `facets` and `serviceKeys`. Is every house the
 *     default names actually absent from the reader's page? (master and cure)
 * (2) A HIDDEN HOUSE's NAME ANYWHERE in the reader's page at rest: every string leaf, whole
 *     words, any case, the name and the name less its tier parenthesis; by path. The
 *     economy, the roles and the levers are LL-7 and LL-11; a power of the same name is the
 *     named limit; anything else is a find.
 * (3) THE HIDDEN HOUSE's OWN WORDS (its desc) anywhere else in the page (>= 12 characters).
 * (4) What the cure withholds at rest that master serves, by path (it must be LL-7's and
 *     LL-11's own fields and nothing else), and what master withholds that the cure serves.
 * (5) Every hideable house OPENED by the DM: the cure equals master, byte for byte.
 */
import { writeFileSync } from 'node:fs';
import { CURE, MASTER, TOWNS, tree, configSweep, birth, seedOf, json, sha, leaves, overridesOf, now } from './lib.mjs';

const out = process.argv[2] || 'c1-veil-rest.json';
const C = await tree(CURE);
const M = await tree(MASTER);
const cfg = configSweep(MASTER);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const words = (n) => new RegExp(`(?:^|[^A-Za-z0-9])${esc(n)}(?:$|[^A-Za-z0-9])`, 'i');
const lessTier = (n) => n.replace(/\s*\([^)]*\)\s*$/, '');
const gen = (p) => p.replace(/\[\d+\]/g, '[]');

const R = {
  probe: 'c1-veil-rest', at: now(), towns: TOWNS, tiers: {},
  townsHiding: 0, defaultCardHidden: 0,
  stillOnPage: { master: [], cure: [] },
  hiddenWhole: { master: 0, cure: 0 },
  nameLeft: { master: {}, cure: {} }, nameLeftExamples: { cure: [] }, housesStillNamed: { master: 0, cure: 0 },
  wordsLeft: { master: {}, cure: {} }, wordsLeftExamples: { cure: [] },
  cureWithholds: {}, cureWithholdsExamples: {}, masterWithholds: {},
  everyHouseOpenedEqual: 0, everyHouseOpenedDiffer: [],
  nothingHiddenEqual: 0, nothingHiddenTowns: 0,
};
for (let k = 0; k < TOWNS; k += 1) {
  const clean = json(birth(M, cfg, k));
  R.tiers[clean.tier] = (R.tiers[clean.tier] || 0) + 1;
  const side = (T) => {
    const pub = T.V.galleryPayloadFor(clean, {});
    const defaults = T.V.defaultVeilFor(pub);
    const cardIds = defaults.filter(d => d.address.startsWith('card:institution:')).map(d => d.address.slice('card:institution:'.length));
    const rest = T.V.projectShareVeil(pub, overridesOf(T));
    const idOf = T.V.CARD_KINDS.institution.idOf;
    const should = (pub.institutions || []).filter(h => cardIds.includes(idOf(h)));
    const onPage = new Set((rest.institutions || []).map(h => idOf(h)));
    const opened = T.V.projectShareVeil(pub, overridesOf(T, cardIds.map(id => ({ address: `card:institution:${id}`, hidden: false }))));
    return { pub, rest, should, still: should.filter(h => onPage.has(idOf(h))), gone: should.filter(h => !onPage.has(idOf(h))), opened, cardIds };
  };
  const m = side(M); const c = side(C);
  if (!c.should.length) {
    R.nothingHiddenTowns += 1;
    if (sha(m.rest) === sha(c.rest)) R.nothingHiddenEqual += 1;
  } else R.townsHiding += 1;
  R.defaultCardHidden += c.should.length;
  for (const [name, s] of [['master', m], ['cure', c]]) {
    R.hiddenWhole[name] += s.gone.length;
    for (const h of s.still) R.stillOnPage[name].push(`${seedOf(k)}: ${h.name} [category ${h.category}; priority ${h.priorityCategory}; catalogId ${h.catalogId}]`);
    const lv = leaves(s.rest, { indexed: true });
    for (const h of s.gone) {
      let named = false;
      for (const n of new Set([h.name, lessTier(h.name)].filter(x => typeof x === 'string' && x.trim()))) {
        const re = words(n);
        for (const [p, t] of lv) if (re.test(t)) {
          named = true;
          R.nameLeft[name][gen(p)] = (R.nameLeft[name][gen(p)] || 0) + 1;
          if (name === 'cure' && R.nameLeftExamples.cure.length < 60) R.nameLeftExamples.cure.push(`${seedOf(k)} hidden "${h.name}" @ ${p} = ${JSON.stringify(t.slice(0, 110))}`);
        }
      }
      if (named) R.housesStillNamed[name] += 1;
      for (const key of ['desc', 'description']) {
        const text = h[key];
        if (typeof text !== 'string' || text.length < 12) continue;
        const low = text.toLowerCase();
        for (const [p, t] of lv) if (t.toLowerCase().includes(low)) {
          R.wordsLeft[name][gen(p)] = (R.wordsLeft[name][gen(p)] || 0) + 1;
          if (name === 'cure' && R.wordsLeftExamples.cure.length < 30) R.wordsLeftExamples.cure.push(`${seedOf(k)} hidden "${h.name}" desc @ ${p}`);
        }
      }
    }
  }
  // What the cure withholds at rest that master serves (and the reverse), by path and value.
  const lm = new Map(); for (const [p, t] of leaves(m.rest)) lm.set(`${p}\u0000${t}`, (lm.get(`${p}\u0000${t}`) || 0) + 1);
  const lc = new Map(); for (const [p, t] of leaves(c.rest)) lc.set(`${p}\u0000${t}`, (lc.get(`${p}\u0000${t}`) || 0) + 1);
  for (const [key, n] of lm) {
    const d = n - (lc.get(key) || 0);
    if (d > 0) { const [p, t] = key.split('\u0000'); R.cureWithholds[p] = (R.cureWithholds[p] || 0) + d; ((R.cureWithholdsExamples[p] ||= []).length < 6) && R.cureWithholdsExamples[p].push(`${seedOf(k)}: ${t.slice(0, 90)}`); }
  }
  for (const [key, n] of lc) { const d = n - (lm.get(key) || 0); if (d > 0) { const [p] = key.split('\u0000'); R.masterWithholds[p] = (R.masterWithholds[p] || 0) + d; } }
  if (sha(m.opened) === sha(c.opened)) R.everyHouseOpenedEqual += 1; else R.everyHouseOpenedDiffer.push(seedOf(k));
  if ((k + 1) % 50 === 0) console.error(`${k + 1}/${TOWNS}`);
}
writeFileSync(out, JSON.stringify(R, null, 1));
console.log(JSON.stringify({ towns: R.towns, tiers: R.tiers, townsHiding: R.townsHiding, defaultCardHidden: R.defaultCardHidden, hiddenWhole: R.hiddenWhole, stillOnPage: { master: R.stillOnPage.master.length, cure: R.stillOnPage.cure.length }, housesStillNamed: R.housesStillNamed, everyHouseOpenedEqual: R.everyHouseOpenedEqual, nothingHidden: `${R.nothingHiddenEqual}/${R.nothingHiddenTowns}` }));
console.log('STILL ON THE PAGE though hidden whole by default (cure):'); for (const s of R.stillOnPage.cure.slice(0, 40)) console.log('  ', s);
console.log('name left, by path — master:', JSON.stringify(R.nameLeft.master));
console.log('name left, by path — cure:  ', JSON.stringify(R.nameLeft.cure));
for (const e of R.nameLeftExamples.cure.slice(0, 40)) console.log('  ', e);
console.log('own words left — master:', JSON.stringify(R.wordsLeft.master), ' cure:', JSON.stringify(R.wordsLeft.cure));
console.log('the cure withholds at rest (master serves), by path:', JSON.stringify(R.cureWithholds));
console.log('master withholds (the cure serves), by path:', JSON.stringify(R.masterWithholds));
console.log('every house opened differs:', JSON.stringify(R.everyHouseOpenedDiffer.slice(0, 20)));
