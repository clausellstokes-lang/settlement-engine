// READER 127 Q6: re-run the hand-banked rows' proofs over my own tip births (C 900 + V 900)
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const { faithReadingOf } = await import('/home/user/tip/src/domain/dossier/faithReading.js');
const FORMS = { 'the senior priest': 'the dean', 'the senior priestess': 'the dean', 'the chief priest': 'the bishop', 'the chief priestess': 'the bishop', 'the keeper of the sick': 'the hospitaller', 'the overseer': 'the reeve', 'the granary keeper': 'the granary reeve', 'the peat-master': 'the peat-reeve' };
const D = '/home/user/scratch/births/tip';
let cards = 0; const exc = []; const byForm = {}; let htc = 0; const htcNoChurch = []; let ttr = 0; const ttrNoRow = []; const nowFace = [];
for (const c of ['C', 'V']) for (const f of readdirSync(`${D}/${c}`).filter((x) => x.endsWith('.json.gz'))) {
  const t = JSON.parse(gunzipSync(readFileSync(`${D}/${c}/${f}`)).toString('utf8'));
  const names = new Set((t.institutions || []).map((i) => i?.name));
  for (const n of t.npcs || []) {
    for (const w of new Set([n?.title, n?.role])) {
      if (!Object.hasOwn(FORMS, w)) continue;
      cards++; byForm[w] = (byForm[w] || 0) + 1;
      const face = n?.institution?.title; const key = n?.institution?.key;
      if (face !== FORMS[w] || !names.has(key)) exc.push(`${c}/${f}: ${n.name} ${w} face=${face} key=${key} stands=${names.has(key)}`);
    }
    // a card of the six faces that still bears the bare face (no form) at the tip
    const face = n?.institution?.title;
    if (['the dean', 'the bishop', 'the hospitaller', 'the reeve', 'the granary reeve', 'the peat-reeve'].includes(face) && (n.title === face || n.role === face)) nowFace.push(`${c}/${f}: ${n.name} title=${n.title} role=${n.role}`);
  }
  const s = JSON.stringify(t);
  if (s.includes('High Temple Council')) { htc++; if (!faithReadingOf(t).hasChurch) htcNoChurch.push(`${c}/${f}`); }
  if ((t.economicState?.incomeSources || []).some((r) => r?.source === 'Church Tithes & Rents')) ttr++;
}
console.log(JSON.stringify({ formCards: cards, byForm, exceptions: exc.length, exc: exc.slice(0, 10), faceStillBare: nowFace.length, bare: nowFace.slice(0, 10), highTempleCouncilTowns: htc, htcNoChurch, churchTithesRentsTowns: ttr }, null, 1));
