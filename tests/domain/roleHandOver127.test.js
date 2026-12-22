/**
 * roleHandOver127.test.js — CULTURE-TRUE 127 (the fourteenth chair's ruling 127-33 of 2026-12-01, replacing 127-31 F4 / 127-32):
 * A ROLE THAT PASSES FROM ONE HOLDER TO ANOTHER IS THE STORED BASE WORD, AS THE LINE WRITES IT, AND EACH HOLDER PRINTS IT AS SHE
 * HOLDS IT. The three sites that hand a role on (`rulingPower.js :: transferRulingPower`, a kept form's heir;
 * `worldPulse/successorNpc.js`, a pulse successor; `components/settlement/SuccessorPrompt.jsx`, the DM's successor prompt) are the
 * line's code again: the stored role is the base office ("Elder Priest"), so none can hand a woman's form to a man. The print
 * door (`officeHolderForms.js :: officeAsHeld`) reads each holder's STORED title: a man heir prints "Elder Priest"; a woman heir
 * whose title is a minted woman's form prints "Elder Priestess" (127-32's limit "a woman receiver prints the base office" GOES).
 * The reader's plant (READER 127's FINAL 3 F4: "Connection: Elder Priestess Meinhard Richter, the archdruid") is RED at f2fb42396.
 */
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { transferRulingPower } from '../../src/domain/rulingPower.js';
import { successorNpc } from '../../src/domain/worldPulse/successorNpc.js';
import { officeAsHeld } from '../../src/data/officeHolderForms.js';
import { connectionOf } from '../../src/domain/people/seatKeeperDisplay.js';
import { applyEvent } from '../../src/domain/events/applyEvent.js';
import { computePendingSuccession } from '../../src/store/settlementSliceHelpers.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

// RE-AIMED 2026-12-22 (the grid's law): the same seed's two were Eadgyth Klein and Meinhard Richter
const PLAN_V = 'docs/chair/2026-11-28/twelfth/rename-tail/tools/plans/plan-V.json';
/** @type {any} */ let born = null;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  const row = JSON.parse(readFileSync(PLAN_V, 'utf8')).find((/** @type {any} */ r) => r.seed === 'dp-village-126');
  // its rule belongs to the seat law before the grid's
  born = generateSettlementPipeline({ ...birthConfig(row.config), _seatLawVersion: 2 }, null, { seed: row.seed, customContent: {} });
}, 600_000);

/** READER 127's plant: Wolfhilt Kessler also first of the Merchants, so a kept transfer moves her hat; the heir is the winner's first. */
const planted = (/** @type {(n: any) => any} */ heirEdit = (n) => n) => {
  const t = JSON.parse(JSON.stringify(born));
  t.npcs = t.npcs.map((/** @type {any} */ n) => (n.name === 'Wolfhilt Kessler' ? { ...n, memberships: [...(n.memberships || []), { power: 'Merchants', rank: 1 }] }
    : n.name === 'Gerbold Schlosser' ? heirEdit(n) : n));
  return t;
};
const heirAfter = (/** @type {any} */ t) => {
  const { settlement, transfer, error } = transferRulingPower(t, 'Religion', { cause: 'succession' });
  expect(error ?? null, 'the transfer runs').toBe(null);
  expect(transfer?.toGovernment, 'anti-vacuity: the form is KEPT').toBe(transfer?.fromGovernment);
  return (settlement.npcs || []).find((/** @type {any} */ n) => n.name === 'Gerbold Schlosser');
};

describe('127-33: a role handed on is the stored base word; each holder prints it as she holds it', () => {
  // 127-40 N6 (READER 127-5's M21, `rulingPower.js` the hat-off branch): the GIVER, her hat off, takes back her card's own word, which
  // for a 127 face is the face word the line writes ("the priest"), never her stored title's form ("the priestess"). Her printed
  // word goes through the door. RED with M21 (the branch reverted to the line's `role: n.title`).
  test('the giver, her hat off: her stored role is her face word, "the priest" (the line\'s), and she prints "the priestess"', () => {
    const giver = born.npcs.find((/** @type {any} */ n) => n.name === 'Wolfhilt Kessler');
    expect([giver?.title, giver?.institution?.title], 'anti-vacuity: a 127 face whose title is her form').toEqual(['the priestess', 'the priest']);
    const { settlement } = transferRulingPower(planted(), 'Religion', { cause: 'succession' });
    const after = (settlement.npcs || []).find((/** @type {any} */ n) => n.name === 'Wolfhilt Kessler');
    expect(after?.memberships?.some((/** @type {any} */ m) => m?.power === born.powerStructure?.governingName), 'anti-vacuity: her hat is off').toBe(false);
    expect(after?.role, 'the stored role: the face word, as the line writes it').toBe('the priest');
    expect(officeAsHeld(after), 'printed through the door: her form').toBe('the priestess');
  });
  test('from a woman to a MAN: the plant\'s kept transfer hands "Elder Priest", and he prints it so', () => {
    const giver = born.npcs.find((/** @type {any} */ n) => n.name === 'Wolfhilt Kessler');
    expect(giver?.role, 'the giver\'s STORED office, the base word').toBe('Elder Priest');
    expect(officeAsHeld(giver), 'anti-vacuity: the giver prints her form').toBe('Elder Priestess');
    const t = planted();
    const heir = heirAfter(t);
    expect(heir?.title, 'anti-vacuity: the heir, a man of another face').toBe('the archdruid');
    expect(heir?.role).toBe('Elder Priest');
    expect(officeAsHeld(heir)).toBe('Elder Priest');
  });
  test('from a man to a WOMAN whose title is a minted woman\'s form: stored "Elder Priest", printed "Elder Priestess" (127-32\'s limit goes)', () => {
    const t = planted((n) => ({ ...n, gender: 'female', title: 'the priestess', role: 'the priestess', institution: { ...n.institution, title: 'the priest' } }));
    t.npcs = t.npcs.map((/** @type {any} */ n) => (n.name === 'Wolfhilt Kessler' ? { ...n, gender: 'male', title: 'the priest' } : n));
    const { settlement } = transferRulingPower(t, 'Religion', { cause: 'succession' });
    const heir = (settlement.npcs || []).find((/** @type {any} */ n) => n.name === 'Gerbold Schlosser');
    expect(heir?.role, 'stored: the base word').toBe('Elder Priest');
    expect(officeAsHeld(heir), 'printed: her form').toBe('Elder Priestess');
    expect(connectionOf(heir, settlement, true).name, 'her Connection row').toBe('Elder Priestess Gerbold Schlosser');
  });
  test('a pulse successor takes the seat\'s stored role as written (the line\'s code)', () => {
    expect(successorNpc({ role: 'Elder Priest' }).role).toBe('Elder Priest');
    expect(successorNpc({ role: 'the lady', institution: { title: 'the lord' } }).role).toBe('the lady');
    expect(successorNpc({ role: 'Lord Mayor' }).role).toBe('Lord Mayor');
  });
  test('the DM\'s successor prompt stages the outgoing role as stored (the line\'s code); no hand-over door remains in src', () => {
    const src = readFileSync('src/components/settlement/SuccessorPrompt.jsx', 'utf8');
    expect(src.match(/role:\s*pending\.outgoingRole\b/g)?.length, 'both staged roles as stored').toBe(2);
    expectAbsentWithAnchor(src, 'roleHandedTo', 'pending.outgoingRole', 'the prompt stages the stored role, no hand-over door');
    const leaf = readFileSync('src/data/officeHolderForms.js', 'utf8');
    for (const gone of ['roleHandedTo', 'officeKeyOf']) expectAbsentWithAnchor(leaf, gone, 'export function officeAsHeld', 'the leaf holds the print door, no hand-over door');
  });
});

describe('127-34 (READER 127\'s FINAL 4, F2): filling her seat heals its wound, as it does a man\'s', () => {
  // `events/mutateEntities.js :: assignNpcMutation` heals a staffing wound only where its description includes "(" + role + ")":
  // a rule that reads the STORED role, so the wound's line is written with the stored word (`entities/npcs.js`, the line's code),
  // never through the print door. RED at fca0c9502 (the line written through the door: "Lost key staff member: Wolfhilt Kessler
  // (Elder Priestess)" stayed open after the fill) and at 61c58ed56 (the mint).
  let n = 0;
  const ev = (/** @type {string} */ type, /** @type {string} */ targetId, /** @type {any} */ payload) => ({ id: `ev_127_34_${++n}`, type, targetId, payload, cause: 'world_event', timestamp: '2026-12-01T00:00:00.000Z' });
  const apply = (/** @type {any} */ t, /** @type {any} */ e) => { const r = applyEvent({ settlement: t, systemState: null, event: e, now: '2026-12-01T00:00:00.000Z' }); expect(r.veto ?? null, `${e.type} runs`).toBe(null); return r.nextSettlement; };
  test('V dp-village-126: link Wolfhilt Kessler to her house, kill her as a pillar, fill the seat as the DM\'s prompt fills it', () => {
    const t = JSON.parse(JSON.stringify(born));
    const her = t.npcs.find((/** @type {any} */ x) => x.name === 'Wolfhilt Kessler');
    const man = t.npcs.find((/** @type {any} */ x) => x.name === 'Gerbold Schlosser');
    const house = (t.institutions || []).find((/** @type {any} */ i) => String(i.name).toLowerCase() === String(her.institution?.key || '').toLowerCase());
    const instId = String(house?.id || house?.name || '');
    expect(instId, 'anti-vacuity: her house').not.toBe('');
    const linked = apply(t, ev('ASSIGN_NPC_TO_ROLE', her.id, { quality: 'competent', institutionId: instId }));
    const killed = apply(JSON.parse(JSON.stringify(linked)), ev('KILL_NPC', her.id, { importance: 'pillar' }));
    const wounds = (/** @type {any} */ s) => ((s.institutions || []).find((/** @type {any} */ i) => String(i.id || i.name) === instId)?.impairments || []).filter((/** @type {any} */ x) => x.type === 'staffing').map((/** @type {any} */ x) => x.description);
    expect(wounds(killed), 'anti-vacuity: her death wounds her house, in the stored word').toEqual(['Lost key staff member: Wolfhilt Kessler (Elder Priest)']);
    const pending = computePendingSuccession(linked, ev('KILL_NPC', her.id, { importance: 'pillar' }));
    expect(pending?.outgoingRole, 'the prompt hands on the stored word').toBe('Elder Priest');
    const filled = apply(killed, ev('ASSIGN_NPC_TO_ROLE', man.id, { quality: 'competent', role: pending.outgoingRole, institutionId: pending.linkedInstitutionIds?.[0] || instId }));
    expect(wounds(filled), 'the wound heals').toEqual([]);
  });
});
