// READER CLOSE: N edited births from the TIP's generator, every editable field planted and edited.
// Each born text carries a token ⟦O<n>⟧ wherever it stands in the record (its canonical home and every
// copy: an equal leaf, or for a text of 12+ characters any leaf containing it); then the DM's edit
// replaces the canonical home with ⟦T<n>⟧. A served ⟦O..⟧ is a replaced word on the wire.
import { writeFileSync } from 'node:fs';
import { loadTree } from './births.mjs';
const N = Number(process.argv[3] || 48);
const T = await loadTree('/home/user/settlement-engine');
const { EDITABLE_FIELDS, applyUserEdit } = T.ue;
const TS = '2026-11-29T13:13:13.000Z';
const at = (o, p) => p.split('.').reduce((r, k) => (r == null ? r : r[k]), o);
const PATHS = { npc: ['npcs'], institution: ['institutions'], faction: ['powerStructure', 'factions'], historicalEvent: ['history', 'historicalEvents'],
  currentTension: ['history', 'currentTensions'], crisis: ['stress'], hook: null };
function entitiesOf(s, kind) {
  if (kind === 'settlement') return [s];
  const p = PATHS[kind]; if (!p) return [];
  let r = s; for (const g of p) r = r == null ? r : r[g];
  if (kind === 'crisis' && r && typeof r === 'object' && !Array.isArray(r)) return [r];
  return Array.isArray(r) ? r.filter((x) => x && typeof x === 'object') : [];
}
function walkStrings(v, fn, path = []) {
  if (typeof v === 'string') return fn(v, path);
  if (Array.isArray(v)) { for (let i = 0; i < v.length; i++) { const r = walkStrings(v[i], fn, [...path, i]); if (r !== undefined) v[i] = r; } return undefined; }
  if (v && typeof v === 'object') { for (const k of Object.keys(v)) { if (k === '_userEdits') continue; const r = walkStrings(v[k], fn, [...path, k]); if (r !== undefined) v[k] = r; } }
  return undefined;
}
const types = ['village', 'town', 'city', 'metropolis'];
const records = [];
let n = 0;
for (let k = 0; k < N; k++) {
  const extra = { settType: types[k % 4] };
  if (k % 3 === 0) extra.stressTypes = ['infiltrated'];
  const born = T.birth(`rc-b-${k}`, extra);
  const plants = [];
  // 1) plant a token in every home of each editable born text
  for (const kind of Object.keys(EDITABLE_FIELDS)) {
    for (const e of entitiesOf(born, kind)) {
      for (const p of EDITABLE_FIELDS[kind]) {
        const v = at(e, p);
        if (typeof v !== 'string' || !v.trim()) continue;
        const tok = `⟦O${n++}⟧`;
        const homes = [];
        walkStrings(born, (s, path) => {
          if (s === v || (v.length >= 12 && s.includes(v))) { homes.push(path.join('.')); return s.split(v).join(`${v} ${tok}`); }
          return undefined;
        });
        plants.push({ kind, path: p, tok, homes });
      }
    }
  }
  // 2) the DM rewrites every editable field (the ledger keeps the planted born text)
  let edits = 0;
  for (const kind of Object.keys(EDITABLE_FIELDS)) {
    entitiesOf(born, kind).forEach((e, i) => {
      for (const p of EDITABLE_FIELDS[kind]) {
        if (typeof at(e, p) !== 'string') continue;
        applyUserEdit(e, p, `⟦T${kind}.${i}.${p}⟧ typed`, { editedAt: TS }); edits++;
      }
    });
  }
  const hiddenPowers = (born.powerStructure?.factions || []).filter((f) => f && f.hidden === true).map((f) => f.faction).filter(Boolean);
  records.push({ k, seed: `rc-b-${k}`, tier: extra.settType, infiltrated: !!extra.stressTypes, edits, plants: plants.length, hiddenPowers, record: born, plantHomes: plants });
}
writeFileSync(process.argv[2], JSON.stringify({ TS, records }));
console.log(JSON.stringify({ N: records.length, edits: records.reduce((a, r) => a + r.edits, 0), plants: records.reduce((a, r) => a + r.plants, 0),
  withHiddenPower: records.filter((r) => r.hiddenPowers.length).length, multiHomePlants: records.reduce((a, r) => a + r.plantHomes.filter((p) => p.homes.length > 1).length, 0) }));
