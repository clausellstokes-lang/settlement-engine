// READER 124b 2: node analyze-voices2.mjs <V2-*.jsonl...> (r124b-voices2.jsx's lines; the main arm, the whole corpus).
// Per file: the towns whose owner plan moves under the every-power rename, card kind by card kind (power cards paired by roster
// position, as analyze-voices.mjs); the two `crisis body:` atoms born against renamed; and, for each town whose plan moves, whether
// an atom flipped there. Prints every moved card (the files run under the stable-key control hold few).
import { readFileSync } from 'node:fs';
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const slug = (n) => String(n).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
for (const f of process.argv.slice(2)) {
  const T = {}; const moves = []; let n = 0; let errors = 0; const flips = {}; const flipTowns = []; const noFace = {}; let movedTowns = 0; let movedWithFlip = 0; let flipNoMove = 0;
  for (const l of readFileSync(f, 'utf8').split('\n')) { if (!l) continue; const j = JSON.parse(l); if (j.error) { errors += 1; continue; } n += 1;
    const pairs = []; j.olds.forEach((o, i) => { if (o) pairs.push([o, i]); if (j.news[i]) pairs.push([j.news[i], i]); }); pairs.sort((a, b) => b[0].length - a[0].length);
    const canon = (t) => { let s = String(t); for (const [nm, i] of pairs) { const bare = nm.replace(/^the\s+/i, ''); s = s.replace(new RegExp(`(?:[Tt]he\\s+)?${esc(bare)}`, 'g'), `§P${i}`); } return s; };
    const posOf = (id, list) => { const i = list.findIndex((x) => x && (`faction.${slug(x)}` === id || x === id)); return i >= 0 ? `power@${i}` : (/^faction\.at\d+$/.test(id) ? `power@${id.slice(10)}` : `power:${id}`); };
    const keyed = (cards, list) => new Map(cards.map((c) => [c[0] === 'power' ? posOf(c[1], list) : `${c[0]}:${c[1]}`, c]));
    const B = keyed(j.born, j.olds); const R = keyed(j.renamed, j.news); let moved = false;
    for (const k of new Set([...B.keys(), ...R.keys()])) { const b = B.get(k); const r = R.get(k); const kind = (b || r)[0];
      const st = b && !r ? 'quote lost' : !b && r ? 'quote gained' : canon(b[2]) !== canon(r[2]) ? 'other words' : (b[3] !== r[3] || b[4] !== r[4]) ? 'other speaker' : 'same';
      T[`${kind}: ${st}`] = (T[`${kind}: ${st}`] || 0) + 1;
      if (st !== 'same') { moved = true; moves.push(`${j.seed} ${kind} ${k} ${st}: ${JSON.stringify(b ? [b[2], b[3]] : null)} -> ${JSON.stringify(r ? [r[2], r[3]] : null)}`); } }
    let flipped = false; (j.atoms || []).forEach((a, i) => { const k = `${a}: born ${j.heldBorn[i]} -> renamed ${j.heldRenamed[i]}`; flips[k] = (flips[k] || 0) + 1; if (j.heldBorn[i] !== j.heldRenamed[i]) flipped = true; });
    for (const [, nm] of j.noFace || []) noFace[nm] = (noFace[nm] || 0) + 1;
    if (flipped) flipTowns.push(j.seed);
    if (moved) { movedTowns += 1; if (flipped) movedWithFlip += 1; } else if (flipped) flipNoMove += 1;
  }
  console.log(`== ${f.split('/').pop()}: towns ${n}, errors ${errors}; towns whose plan moves ${movedTowns} (an atom flipped there: ${movedWithFlip}); towns where an atom flips and no quote moves: ${flipNoMove}`);
  for (const k of Object.keys(T).sort()) console.log(`   ${k}: ${T[k]}`);
  for (const k of Object.keys(flips).sort()) console.log(`   ATOM ${k}: ${flips[k]}`);
  console.log(`   powers on the born rosters that facts/crisisBody.js :: NO_FACE names: ${JSON.stringify(noFace)}`);
  console.log(`   towns where an atom flips (${flipTowns.length}): ${flipTowns.join(' ')}`);
  for (const m of moves.slice(0, 80)) console.log(`   MOVED ${m.slice(0, 330)}`);
}
