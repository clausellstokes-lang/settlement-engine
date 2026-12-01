/**
 * roleHandOver127.test.js — CULTURE-TRUE 127 (the fourteenth chair's ruling 127-31, READER 127's FINAL 3 F4): A ROLE THAT PASSES
 * FROM ONE HOLDER TO ANOTHER IS WRITTEN AS THE OFFICE'S BARE KEY (127-32: no forms table in first paint). 127-25 mints a woman holder's office in her form
 * ("Elder Priestess"); the three sites that hand a role on wrote the giver's word as it stood, so a kept transfer wrote "Elder
 * Priestess" to a man (the reader's plant: "Connection: Elder Priestess Meinhard Richter, the archdruid"), which the line never
 * could. The sites, read whole (no other writes a person's role from another person's): `rulingPower.js :: transferRulingPower`
 * (a kept form's heir), `worldPulse/successorNpc.js` (a pulse successor), `components/settlement/SuccessorPrompt.jsx` (the DM's
 * successor prompt); each reads `officeHolderForms.js :: roleHandedTo`. Both directions: from a woman to a man, RED at f2fb42396
 * (the plant's heir "Elder Priestess"); from a man to a woman, the key "Elder Priest" (RED at ff102547a, which wrote the receiver's
 * form; 127-32 rules the key, and names the woman receiver's base office in the limits).
 */
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { transferRulingPower } from '../../src/domain/rulingPower.js';
import { successorNpc } from '../../src/domain/worldPulse/successorNpc.js';

const PLAN_V = 'docs/chair/2026-11-28/twelfth/rename-tail/tools/plans/plan-V.json';
/** @type {any} */ let born = null;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  const row = JSON.parse(readFileSync(PLAN_V, 'utf8')).find((/** @type {any} */ r) => r.seed === 'dp-village-126');
  born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
}, 600_000);

/** READER 127's plant: Eadgyth Klein also first of Merchant Guilds, so a kept transfer moves her hat; the heir is the winner's first. */
const planted = (/** @type {(n: any) => any} */ heirEdit = (n) => n) => {
  const t = JSON.parse(JSON.stringify(born));
  t.npcs = t.npcs.map((/** @type {any} */ n) => (n.name === 'Eadgyth Klein' ? { ...n, memberships: [...(n.memberships || []), { power: 'Merchant Guilds', rank: 1 }] }
    : n.name === 'Meinhard Richter' ? heirEdit(n) : n));
  return t;
};
const heirAfter = (/** @type {any} */ t) => {
  const { settlement, transfer, error } = transferRulingPower(t, 'Religious Authorities', { cause: 'succession' });
  expect(error ?? null, 'the transfer runs').toBe(null);
  expect(transfer?.toGovernment, 'anti-vacuity: the form is KEPT').toBe(transfer?.fromGovernment);
  return (settlement.npcs || []).find((/** @type {any} */ n) => n.name === 'Meinhard Richter');
};

describe('127-31 F4 / 127-32: a role handed on is the office\'s bare key', () => {
  test('from a woman to a MAN: the plant\'s kept transfer hands her office as "Elder Priest", never her form', () => {
    const giver = born.npcs.find((/** @type {any} */ n) => n.name === 'Eadgyth Klein');
    expect(giver?.role, 'anti-vacuity: the giver holds the minted form').toBe('Elder Priestess');
    const heir = heirAfter(planted());
    expect(heir?.title, 'anti-vacuity: the heir, a man of another face').toBe('the archdruid');
    expect(heir?.role).toBe('Elder Priest');
  });
  test('from a man to a WOMAN: the key "Elder Priest" (her base office beside her own title: NAMED in the limits, 127-32)', () => {
    const t = planted((n) => ({ ...n, gender: 'female', title: 'the priestess', role: 'the priestess', institution: { ...n.institution, title: 'the priest' } }));
    t.npcs = t.npcs.map((/** @type {any} */ n) => (n.name === 'Eadgyth Klein' ? { ...n, gender: 'male', title: 'the priest', role: 'Elder Priest' } : n));
    expect(heirAfter(t)?.role).toBe('Elder Priest');
  });
  test('a pulse successor takes the office\'s key; a title-role passes as written (the pulse waits: NAMED in the limits, 127-32)', () => {
    expect(successorNpc({ role: 'Elder Priestess', institution: { title: 'the priest' } }).role).toBe('Elder Priest');
    expect(successorNpc({ role: 'Elder Priest' }).role).toBe('Elder Priest');
    expect(successorNpc({ role: 'the lady', institution: { title: 'the lord' } }).role).toBe('the lady');
    expect(successorNpc({ role: 'Lord Mayor' }).role).toBe('Lord Mayor');
  });
  test('the DM\'s successor prompt reads the same door (both its staged roles and its new card\'s name)', () => {
    const src = readFileSync('src/components/settlement/SuccessorPrompt.jsx', 'utf8');
    expect(src.match(/role:\s*roleHandedTo\(pending\.outgoingRole\)/g)?.length, 'both staged roles through the door').toBe(2);
    expect(src.match(/role:\s*pending\.outgoingRole/g), 'no staged role as the giver wrote it').toBe(null);
    expect(src, 'the new card\'s name through the door').toMatch(/`New \$\{roleHandedTo\(pending\.outgoingRole\)\}`/);
  });
});
