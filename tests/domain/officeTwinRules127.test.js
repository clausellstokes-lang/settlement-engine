/**
 * officeTwinRules127.test.js — CULTURE-TRUE 127, THE EXECUTED TWIN FOR THE RULES (the fourteenth chair's ruling 127-31, READER 127's
 * FINAL 3 F1 and F3): "Elder Priestess" misses no rule "Elder Priest" met, MEASURED, not searched. A newborn town whose dual-hat
 * leader is a woman minted "Elder Priestess" (127-25), against its TWIN: the same record with her minted office word put back
 * to "Elder Priest" in every home (her role and the tie rows that copy it: what a 1ef21e695 birth holds). The tip's own code on
 * both, through every rule that reads a person's role: every declared crisis holder row (`crisisHolderAdmits`, its rows' own
 * `roles` and `notRoles`), the rare rows that stand for each card (`rareRowsStandingFor`) and the product's rare deal
 * (`dealRareSecrets`) over 300 seeds, the campaign archetype, the hook origin, the role class, the office test and the
 * sovereign: 0 differences. A static guard can be stepped around; this cannot, for any rule these calls reach.
 * V dp-village-127 (Matrona Kamytzes; the rare master `masterPriest` stood for "Elder Priest" and not for "Elder Priestess")
 * and V dp-village-126. RED at f2fb42396 (the face-key door passed the form unmapped: the crisis head and the rare master).
 */
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { STRESS_INSTITUTION_EFFECTS, crisisHolderAdmits } from '../../src/data/stressInstitutionEffects.js';
import { dealRareSecrets, rareRowsStandingFor } from '../../src/generators/people/rareSecrets.js';
import { inferRoleArchetype } from '../../src/domain/worldPulse/npcAgency.js';
import { deriveHookOrigin } from '../../src/domain/hookEscalation.js';
import { classOfRole, holdsOffice } from '../../src/domain/roles/roleClass.js';
import { roleToCategory } from '../../src/generators/roleCategory.js';
import { sovereignOf } from '../../src/domain/facts/sovereign.js';
import { OFFICE_HOLDER_FORMS } from '../../src/data/officeHolderForms.js';

const PLAN_V = 'docs/chair/2026-11-28/twelfth/rename-tail/tools/plans/plan-V.json';
/** the office's minted form -> the office, from src's own table */
const BACK = new Map(Object.entries(OFFICE_HOLDER_FORMS).flatMap(([office, f]) => Object.values(f).map((form) => [form, office])));
/** every declared crisis holder row of the table */
const HOLDERS = (() => { const out = []; (function walk(o) { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) { o.forEach(walk); return; } if (o.holder && typeof o.holder === 'object') out.push(o.holder); Object.values(o).forEach(walk); })(STRESS_INSTITUTION_EFFECTS); return out; })();

/** @type {Record<string, any>} */ const born = {};
/** the twin: her minted office word put back in every home (role, npc1Role, npc2Role), nothing else */
const twinOf = (/** @type {any} */ t) => {
  const c = JSON.parse(JSON.stringify(t));
  for (const n of c.npcs || []) if (BACK.has(n.role)) n.role = BACK.get(n.role);
  for (const r of c.relationships || []) for (const k of ['npc1Role', 'npc2Role']) if (BACK.has(r[k])) r[k] = BACK.get(r[k]);
  return c;
};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  const rows = JSON.parse(readFileSync(PLAN_V, 'utf8'));
  for (const seed of ['dp-village-127', 'dp-village-126']) {
    const row = rows.find((/** @type {any} */ r) => r.seed === seed);
    born[seed] = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
  }
}, 600_000);

describe('127-31: the twin, through every rule that reads a role: 0 differences', () => {
  for (const seed of ['dp-village-127', 'dp-village-126']) {
    test(`V ${seed}`, () => {
      const a = born[seed]; const b = twinOf(a);
      const minted = (a.npcs || []).filter((/** @type {any} */ n) => BACK.has(n.role));
      expect(minted.length, 'anti-vacuity: a woman holder minted the office\'s form').toBe(1);
      expect(JSON.stringify(a), 'anti-vacuity: the twin differs').not.toBe(JSON.stringify(b));
      const differ = [];
      const bm = new Map((b.npcs || []).map((/** @type {any} */ n) => [n.id, n]));
      for (const x of a.npcs || []) {
        const y = bm.get(x.id);
        HOLDERS.forEach((h, i) => { if (crisisHolderAdmits(h, x) !== crisisHolderAdmits(h, y)) differ.push(`${x.name}: crisis holder row ${i}`); });
        const sa = JSON.stringify(rareRowsStandingFor(a, a.npcs, a.relationships, x.id)); const sb = JSON.stringify(rareRowsStandingFor(b, b.npcs, b.relationships, x.id));
        if (sa !== sb) differ.push(`${x.name}: the rare rows standing`);
        for (const [rule, f] of /** @type {const} */ ([['archetype', inferRoleArchetype], ['class', (/** @type {any} */ n) => classOfRole(n.role)], ['office', (/** @type {any} */ n) => holdsOffice(n.role)],
          ['category', (/** @type {any} */ n) => roleToCategory(n.role)], ['hook origin', (/** @type {any} */ n) => deriveHookOrigin(`Ask ${n.role} about the stores.`)]])) {
          if (JSON.stringify(f(x)) !== JSON.stringify(f(y))) differ.push(`${x.name}: ${rule}`);
        }
      }
      if (sovereignOf(a) !== sovereignOf(b)) differ.push('sovereignOf');
      let dealt = 0;
      for (let s = 0; s < 300; s += 1) {
        const da = dealRareSecrets(a, a.npcs, a.relationships, { seed: `twin127-${s}` }); const db = dealRareSecrets(b, b.npcs, b.relationships, { seed: `twin127-${s}` });
        if (JSON.stringify(da.map((c) => [c.id, c.secret])) !== JSON.stringify(db.map((c) => [c.id, c.secret]))) dealt += 1;
      }
      if (dealt) differ.push(`the rare deal re-dealt on ${dealt} of 300 seeds`);
      expect(HOLDERS.length, 'anti-vacuity: the declared crisis holder rows').toBeGreaterThanOrEqual(10);
      expect(differ).toEqual([]);
    }, 600_000);
  }
});
