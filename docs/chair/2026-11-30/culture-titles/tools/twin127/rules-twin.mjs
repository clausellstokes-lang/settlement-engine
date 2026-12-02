// CULTURE-TITLES 3 (127-31): the executed twin through every rule that reads a role, 14 towns (C+V's 8, the soak's 6), tip code
import { readFileSync } from 'node:fs'; import { gunzipSync } from 'node:zlib';
const R = '/home/user/settlement-engine/src';
const { STRESS_INSTITUTION_EFFECTS, crisisHolderAdmits } = await import(`${R}/data/stressInstitutionEffects.js`);
const { dealRareSecrets, rareRowsStandingFor } = await import(`${R}/generators/people/rareSecrets.js`);
const { inferRoleArchetype } = await import(`${R}/domain/worldPulse/npcAgency.js`);
const { deriveHookOrigin } = await import(`${R}/domain/hookEscalation.js`);
const { classOfRole, holdsOffice } = await import(`${R}/domain/roles/roleClass.js`);
const { roleToCategory } = await import(`${R}/generators/roleCategory.js`);
const { sovereignOf } = await import(`${R}/domain/facts/sovereign.js`);
const { loadGenerationLawPayloads } = await import(`${R}/domain/density/densityCreateBoundary.js`);
await loadGenerationLawPayloads();
const H = []; (function w(o) { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) { o.forEach(w); return; } if (o.holder && typeof o.holder === 'object') H.push(o.holder); Object.values(o).forEach(w); })(STRESS_INSTITUTION_EFFECTS);
const ld = (f) => JSON.parse(gunzipSync(readFileSync(f)).toString());
const B = JSON.parse(readFileSync('/tmp/claude-0/rb/twin/plan-born.json', 'utf8')); const T = JSON.parse(readFileSync('/tmp/claude-0/rb/twin/plan-twin.json', 'utf8'));
let checks = 0, differ = 0, deals = 0, dealt = 0; const ex = [];
for (let i = 0; i < B.length; i++) { const a = ld(B[i].file), b = ld(T[i].file); const bm = new Map(b.npcs.map((n) => [n.id, n]));
  for (const x of a.npcs) { const y = bm.get(x.id);
    for (const h of H) { checks++; if (crisisHolderAdmits(h, x) !== crisisHolderAdmits(h, y)) { differ++; ex.push(`${B[i].id} ${x.name} crisis`); } }
    checks++; if (JSON.stringify(rareRowsStandingFor(a, a.npcs, a.relationships, x.id)) !== JSON.stringify(rareRowsStandingFor(b, b.npcs, b.relationships, x.id))) { differ++; ex.push(`${B[i].id} ${x.name} rare standing`); }
    for (const [k, f] of [['archetype', inferRoleArchetype], ['class', (n) => classOfRole(n.role)], ['office', (n) => holdsOffice(n.role)], ['category', (n) => roleToCategory(n.role)], ['hook', (n) => deriveHookOrigin(`Ask ${n.role} about it.`)]]) { checks++; if (JSON.stringify(f(x)) !== JSON.stringify(f(y))) { differ++; ex.push(`${B[i].id} ${x.name} ${k}`); } } }
  checks++; if (sovereignOf(a) !== sovereignOf(b)) { differ++; ex.push(`${B[i].id} sovereignOf`); }
  for (let s = 0; s < 1000; s++) { deals++; const da = dealRareSecrets(a, a.npcs, a.relationships, { seed: `reader127-${s}` }); const db = dealRareSecrets(b, b.npcs, b.relationships, { seed: `reader127-${s}` });
    if (JSON.stringify(da.map((c) => [c.id, c.secret])) !== JSON.stringify(db.map((c) => [c.id, c.secret]))) dealt++; } }
console.log(JSON.stringify({ towns: B.length, crisisRows: H.length, checks, differ, deals, dealt, ex: ex.slice(0, 10) }));
