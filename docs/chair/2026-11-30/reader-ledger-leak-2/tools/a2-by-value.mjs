#!/usr/bin/env node
/**
 * READER LEDGER-LEAK 2, probe a2-by-value: THE WORDS A DM REPLACED, STILL SERVED BY VALUE.
 *
 *   TOWNS=96 node a2-by-value.mjs <out.json>
 *
 * The marked plant cannot see a copy birth wrote BY VALUE (the mark is put on one string; a
 * second string with the same words carries none). Here nothing is marked: every editable
 * field is typed over by the store's road, and the GENERATED words of each (as birth wrote
 * them) are then looked for in what a non-owner is served: a leaf EQUAL to them (any length
 * of 4 or more), or a leaf that CONTAINS them (12 or more). Every editable field is typed
 * over, so what is found is a field with no editor that still holds the generated words.
 *
 * Each hit is classed by where it sits relative to the edited entity:
 *   same-card     another field of the very card that was edited (a person's `title`)
 *   second-home   a copy of the entity elsewhere (roster copy, defence copy, a tie's party)
 *   root          a settlement-level field
 *   other         another entity's field (stock words two cards share: not a copy)
 * and it is asked whether the field held those words AT BIRTH (then it is a by-value copy
 * or stock words, not something the projection made).
 */
import { writeFileSync } from 'node:fs';
import { CURE, MASTER, TOWNS, tree, configSweep, birth, seedOf, plant, json, leaves, at, resolveEntity, overridesOf, readerPage, ENTITY_ARRAY_PATH_BY_KIND, now } from './lib.mjs';

const out = process.argv[2] || 'a2-by-value.json';
const C = await tree(CURE);
const M = await tree(MASTER);
const cfg = configSweep(MASTER);
const gen = (p) => p.replace(/\[\d+\]/g, '[]');
const stringsOf = (v, p = '', o = []) => { if (typeof v === 'string') o.push([p, v]); else if (v && typeof v === 'object' && !Array.isArray(v)) for (const [k, x] of Object.entries(v)) stringsOf(x, p ? `${p}.${k}` : k, o); return o; };

const R = { probe: 'a2-by-value', at: now(), towns: TOWNS, edits: 0, originals: 0, channels: {}, examples: {}, townsByFinding: {} };
const note = (channel, sideName, key, seed, example) => {
  const c = ((R.channels[channel] ||= {})[sideName] ||= {});
  c[key] = (c[key] || 0) + 1;
  if (sideName === 'cure') {
    ((R.townsByFinding[channel] ||= {})[key] ||= new Set()).add(seed);
    const ex = ((R.examples[channel] ||= {})[key] ||= []);
    if (ex.length < 4) ex.push(example);
  }
};

for (let k = 0; k < TOWNS; k += 1) {
  const born = json(birth(M, cfg, k));
  const bornLeaves = new Map(leaves(born, { indexed: true }));
  const { rec, plants } = plant(C, birth(C, cfg, k), { route: 'immer', mark: false });
  R.edits += plants.length;
  // The generated words of every edit, with the entity they belong to.
  const originals = [];
  for (const p of plants) {
    const e = resolveEntity(born, p.kind, p.index);
    const home = p.kind === 'settlement' ? '' : `${ENTITY_ARRAY_PATH_BY_KIND[p.kind].join('.')}${Array.isArray(at(born, ENTITY_ARRAY_PATH_BY_KIND[p.kind].join('.'))) ? `[${p.index}]` : ''}`;
    for (const [sub, text] of stringsOf(p.original)) {
      if (text.length < 4) continue;
      originals.push({ kind: p.kind, index: p.index, path: sub ? `${p.path}.${sub}` : p.path, text, home, id: e && e.id, name: e && e.name });
    }
  }
  R.originals += originals.length;
  const all = Object.fromEntries((rec.npcs || []).map(n => [C.P.galleryMemberKey(n), { revealDm: true }]));
  const docs = (T) => ({
    '1 toPublicSafe': T.P.toPublicSafe(rec),
    '3 reader page at rest': readerPage(T, { data: T.P.toPublicSafe(rec), gallery_member_overrides: overridesOf(T), gallery_share_dm: false }),
    '4 every person revealed per member': T.P.toPublicSafe(rec, { memberOverrides: all }),
  });
  for (const [sideName, T] of [['master', M], ['cure', C]]) {
    for (const [channel, doc] of Object.entries(docs(T))) {
      const lv = leaves(doc, { indexed: true }).filter(([p]) => !/_userEdits/.test(p));
      const byText = new Map();
      for (const [p, t] of lv) { if (!byText.has(t)) byText.set(t, []); byText.get(t).push(p); }
      const long = lv.filter(([, t]) => t.length >= 12);
      for (const o of originals) {
        const hits = [];
        for (const p of byText.get(o.text) || []) hits.push([p, 'equal']);
        if (o.text.length >= 12) for (const [p, t] of long) if (t.length > o.text.length && t.includes(o.text)) hits.push([p, 'inside']);
        for (const [p, how] of hits) {
          let cls = 'other';
          if (o.kind === 'settlement') cls = 'root-edit';
          else if (o.home && (p === o.home || p.startsWith(`${o.home}.`))) cls = 'same-card';
          else {
            // a second home: the nearest enclosing record carries the entity's id or name
            const segs = p.split('.');
            let found = false;
            for (let n = segs.length - 1; n > 0 && !found; n -= 1) {
              const owner = at2(doc, segs.slice(0, n).join('.'));
              if (owner && typeof owner === 'object' && !Array.isArray(owner)) {
                if (o.id != null && (owner.id === o.id || owner.npc1Id === o.id || owner.npc2Id === o.id || owner.npcId === o.id)) found = true;
                else if (o.name && (owner.name === o.name || owner.institution === o.name || owner.faction === o.name)) found = true;
              }
            }
            if (found) cls = 'second-home';
            else if (!/\[\d+\]/.test(p.split('.')[0]) && p.split('[').length === 1) cls = 'root';
          }
          const atBirth = bornLeaves.get(p) === (how === 'equal' ? o.text : bornLeaves.get(p)) && (bornLeaves.get(p) || '').includes(o.text);
          const key = `${o.kind}:${o.path} -> ${gen(p)} [${cls}; ${how}; ${atBirth ? 'held at birth' : 'NOT at birth'}]`;
          note(channel, sideName, key, seedOf(k), `${seedOf(k)} ${o.kind}[${o.index}].${o.path} ${JSON.stringify(o.text.slice(0, 70))} @ ${p}`);
        }
      }
    }
  }
  if ((k + 1) % 16 === 0) console.error(`${k + 1}/${TOWNS}`);
}
function at2(doc, p) {
  let r = doc;
  for (const seg of p.split('.')) {
    const m = /^([^[]*)((?:\[\d+\])*)$/.exec(seg);
    if (!m) return undefined;
    if (m[1]) r = r == null ? undefined : r[m[1]];
    for (const ix of m[2].match(/\d+/g) || []) r = r == null ? undefined : r[Number(ix)];
  }
  return r;
}
for (const ch of Object.keys(R.townsByFinding)) for (const key of Object.keys(R.townsByFinding[ch])) R.townsByFinding[ch][key] = R.townsByFinding[ch][key].size;
writeFileSync(out, JSON.stringify(R, null, 1));
console.log(JSON.stringify({ towns: R.towns, edits: R.edits, originals: R.originals }));
for (const ch of Object.keys(R.channels)) {
  console.log(`\nCHANNEL ${ch}`);
  const keys = [...new Set([...Object.keys(R.channels[ch].master || {}), ...Object.keys(R.channels[ch].cure || {})])];
  const rows = keys.map(key => [key, R.channels[ch].master?.[key] || 0, R.channels[ch].cure?.[key] || 0, R.townsByFinding[ch]?.[key] || 0]).filter(r => !/\[other;/.test(r[0])).sort((a, b) => b[2] - a[2] || b[1] - a[1]);
  for (const [key, m, c, t] of rows.slice(0, 60)) console.log(`  master ${String(m).padStart(5)}  cure ${String(c).padStart(5)}  (${String(t).padStart(3)} towns)  ${key}`);
  const other = keys.filter(key => /\[other;/.test(key));
  console.log(`  (another entity's own field holding the same stock words: ${other.length} kinds, cure ${other.reduce((n, key) => n + (R.channels[ch].cure?.[key] || 0), 0)} occurrences; in the json)`);
}
