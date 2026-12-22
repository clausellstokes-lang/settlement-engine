/**
 * tests/ui/renameHidesTwoCards.test.js: TWO CARDS UNDER ONE OLD ADDRESS THAT PART ON A RENAME ARE BOTH CARRIED (RENAME 1, label S5).
 * A hide written at the one address two cards shared is closed, after the rename, at the address of each of them
 * (`townPages/renameHides.js :: stepMoves`, `renameSaveCheck`).
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { CARD_KINDS, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { renameSaveCheck, stepMoves } from '../../src/components/townPages/renameHides.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';

const ISSUE = 'the old matter of the tolls at the hemp quay gate';
const TOWN = () => ({
  name: 'Saltford', tier: 'town', thesis: 'Saltford trades in salt and rope.',
  powerStructure: { factions: [
    { faction: 'Town Council', category: 'civic', power: 60, isGoverning: true, desc: 'The council meets weekly.', goals: ['order'] },
    { faction: 'Rope Guild of the Lower Quay', category: 'economic', power: 40, desc: 'They coil hemp by the quay at dawn.', goals: ['trade'] },
  ] },
  conflicts: [
    { parties: ['Rope Guild of the Lower Quay', 'Town Council'], issue: `${ISSUE} first year`, description: 'The first quarrel.' },
    { parties: ['Rope Guild of the Lower Quay', 'Town Council'], issue: `${ISSUE} second year`, description: 'The second quarrel.' },
  ],
  institutions: [], npcs: [],
});
const idOf = (card) => CARD_KINDS.conflict.idOf(card);
let step;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  const town = TOWN();
  const renames = [['Rope Guild of the Lower Quay', 'Qx']];
  const r = applyTownChange({ id: 's', name: town.name, settlement: town }, { kind: 'rename-powers', renames });
  if (!r.ok) throw new Error(`the door refused: ${r.code}`);
  step = { change: { kind: 'rename-powers', renames }, town: { settlement: r.town.settlement } };
}, 120_000);

describe('two cards under one old address that part on a rename are both carried', () => {
  it('ANCHOR: the two quarrels share one id before the rename and have two after it', () => {
    const [a, b] = TOWN().conflicts.map(idOf);
    const [c, d] = step.town.settlement.conflicts.map(idOf);
    expect(a).toBe(b);
    expect(c).not.toBe(d);
  });

  it('the step reads a move for each of the two cards', () => {
    const news = stepMoves(TOWN(), step.town.settlement).moves.filter((m) => m.kind === 'conflict').map((m) => m.newId).sort();
    expect(news).toEqual(step.town.settlement.conflicts.map(idOf).sort());
  });

  it('a hide at the shared address is closed at both cards\' addresses after the rename', () => {
    const hide = `card:conflict:${idOf(TOWN().conflicts[0])}`;
    const check = renameSaveCheck(writeShareVeil(null, [{ address: hide, hidden: true }]), TOWN(), [step]);
    expect(check.refuse).toBe(null);
    expect([...check.close].sort()).toEqual(step.town.settlement.conflicts.map((c) => `card:conflict:${idOf(c)}`).sort());
  });
});

describe('a hide already carried once is carried to both cards too', () => {
  it('two steps: the hide the first step carries to the shared address is closed at both cards\' addresses after the second', () => {
    // the first step brings the power to its long name (both quarrels then share one address); the second parts them
    const start = TOWN();
    const long = 'Rope Guild of the Lower Quay';
    for (const f of start.powerStructure.factions) if (f.faction === long) f.faction = 'Rope Guild of the Upper Quay';
    for (const c of start.conflicts) c.parties = ['Rope Guild of the Upper Quay', 'Town Council'];
    const one = applyTownChange({ id: 's', name: start.name, settlement: start }, { kind: 'rename-powers', renames: [['Rope Guild of the Upper Quay', long]] });
    expect(one.ok, one.code).toBe(true);
    const mid = one.town.settlement;
    const two = applyTownChange({ id: 's', name: mid.name, settlement: mid }, { kind: 'rename-powers', renames: [[long, 'Qx']] });
    expect(two.ok, two.code).toBe(true);
    const steps = [
      { change: { kind: 'rename-powers', renames: [['Rope Guild of the Upper Quay', long]] }, town: { settlement: mid } },
      { change: { kind: 'rename-powers', renames: [[long, 'Qx']] }, town: { settlement: two.town.settlement } },
    ];
    const hide = `card:conflict:${idOf(start.conflicts[0])}`;
    const check = renameSaveCheck(writeShareVeil(null, [{ address: hide, hidden: true }]), start, steps);
    expect(check.refuse).toBe(null);
    expect([...check.close].sort()).toEqual(two.town.settlement.conflicts.map((c) => `card:conflict:${idOf(c)}`).sort());
  });
});
