// READER 127-5 (5): BOTH SEARCHES, every person whose printed role differs from the stored word (127's faces and the office), on
// TREE's code: the dossier search (`searchDossier`) and the people list's box (NPCCategoryGroup's own filter, read from its
// source: name, roleSearchWordsOf, power names, house) find her by her PRINTED form and by the STORED word; and a control word
// that must not find her. Printed form from MY table (oracle5.mjs's expectedPrint).
import { readFileSync, appendFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { searchDossier } from 'TREE/src/domain/dossier/dossierSearch.js';
import { roleSearchWordsOf } from 'TREE/src/data/copiedRoleAsHeld.js';
import { cardPowerNames, cardHouseOf } from 'TREE/src/domain/people/cardPowers.js';
const WT = new Set(['the priestess', 'the elder priestess', 'the senior priestess', 'the chief priestess']);
const FACE = { 'the dean': ['the senior priest', 'the senior priestess'], 'the bishop': ['the chief priest', 'the chief priestess'], 'the priest': ['the priest', 'the priestess'], 'the elder priest': ['the elder priest', 'the elder priestess'], 'the hospitaller': ['the keeper of the sick'], 'the reeve': ['the overseer'], 'the granary reeve': ['the granary keeper'], 'the peat-reeve': ['the peat-master'] };
const expectedPrint = (c, stored) => { if (stored === 'Elder Priest') return WT.has(c.title) ? 'Elder Priestess' : stored; const f = c.institution?.title; return stored === f && FACE[f]?.includes(c.title) ? c.title : stored; };
export async function run(rows, out) {
  await loadGenerationLawPayloads();
  for (const row of rows) {
    const t = JSON.parse(gunzipSync(readFileSync(row.file)).toString('utf8'));
    const res = { id: row.id, people: [] };
    for (const n of t.npcs || []) {
      const printed = expectedPrint(n, n.role); if (printed === n.role) continue;
      const q = (w) => w.replace(/^the /, '');
      const dossier = (w) => (searchDossier(t, q(w), {}, {}).groups || []).flatMap((g) => g.objects || []).some((o) => o.type === 'npc' && (o.names || []).includes(n.name));
      const box = (w) => { const s = q(w).toLowerCase(); return (n.name || '').toLowerCase().includes(s) || roleSearchWordsOf(n).some((x) => x.toLowerCase().includes(s)) || cardPowerNames(n).some((p) => p.toLowerCase().includes(s)) || (cardHouseOf(n) || '').toLowerCase().includes(s); };
      res.people.push({ name: n.name, stored: n.role, printed, dPrinted: dossier(printed), dStored: dossier(n.role), bPrinted: box(printed), bStored: box(n.role), bControl: box('zz-no-such-word') });
    }
    appendFileSync(out, `${JSON.stringify(res)}\n`);
  }
}
