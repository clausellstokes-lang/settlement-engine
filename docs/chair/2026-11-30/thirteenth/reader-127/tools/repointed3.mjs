// READER 127 Q4: the re-pointed matchers' inputs and verdicts, base (base code, base births) vs tip (tip code, tip births), non-gov towns
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const T = await import('/home/user/w-tip/src/data/holderTitleForms.js');
const sovB = (await import('/home/user/w-line/src/domain/facts/sovereign.js')).sovereignOf;
const sovT = (await import('/home/user/w-tip/src/domain/facts/sovereign.js')).sovereignOf;
const SB = await import('/home/user/w-line/src/data/stressInstitutionEffects.js');
const ST = await import('/home/user/w-tip/src/data/stressInstitutionEffects.js');
const GOV = new Set(JSON.parse(readFileSync('/home/user/scratch/d/d-line-tip.json', 'utf8')).holdsGov);
// every holder the stress table declares
const holders = []; (function walk(o) { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) { o.forEach(walk); return; } if (o.holder && typeof o.holder === 'object') holders.push(o.holder); for (const v of Object.values(o)) walk(v); })(ST.STRESS_INSTITUTION_EFFECTS);
let cards = 0, roleKey = 0, titleKey = 0, ctKey = 0; const keyEx = []; let sovDiff = 0; const sovEx = []; let chk = 0, chkDiff = 0; const chkEx = [];
for (const c of ['C', 'V']) for (const f of readdirSync(`/home/user/scratch/births/tip/${c}`).filter((x) => x.endsWith('.json.gz'))) {
  const key = `${c}/${f.replace('.json.gz', '')}`;
  const tb = JSON.parse(gunzipSync(readFileSync(`/home/user/scratch/births/line/${c}/${f}`)).toString('utf8'));
  const tt = JSON.parse(gunzipSync(readFileSync(`/home/user/scratch/births/tip/${c}/${f}`)).toString('utf8'));
  if (sovB(tb) !== sovT(tt)) { sovDiff++; if (sovEx.length < 5) sovEx.push(`${key}: base ${sovB(tb)} tip ${sovT(tt)}`); }
  if (GOV.has(key)) continue;
  const bn = tb.npcs || []; const tn = tt.npcs || [];
  for (let i = 0; i < Math.min(bn.length, tn.length); i++) {
    const b = bn[i]; const t = tn[i]; if (b?.name !== t?.name) continue; cards++;
    if (T.faceOfRole(t) !== b.role) { roleKey++; if (keyEx.length < 6) keyEx.push(`${key} ${t.name}: faceOfRole(tip)="${T.faceOfRole(t)}" base role="${b.role}"`); }
    if (T.faceOfTitle(t) !== b.title) { titleKey++; if (keyEx.length < 6) keyEx.push(`${key} ${t.name}: faceOfTitle(tip)="${T.faceOfTitle(t)}" base title="${b.title}"`); }
    if (T.cultureTrueFaceOfRole(t) !== b.role) ctKey++;
    for (const h of holders) { chk++; const vb = SB.crisisHolderAdmits(h, b); const vt = ST.crisisHolderAdmits(h, t); if (vb !== vt) { chkDiff++; if (chkEx.length < 5) chkEx.push(`${key} ${t.name} ${JSON.stringify(h)}: ${vb} -> ${vt}`); } }
  }
}
console.log(JSON.stringify({ cards, faceOfRoleNotBaseRole: roleKey, faceOfTitleNotBaseTitle: titleKey, cultureTrueFaceOfRoleNotBaseRole: ctKey, keyEx, sovereignTownsDiffer: sovDiff, sovEx, holders: holders.length, crisisHolderChecks: chk, crisisHolderDiffer: chkDiff, chkEx }, null, 1));
