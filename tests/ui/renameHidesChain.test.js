/**
 * tests/ui/renameHidesChain.test.js: A HIDE CARRIED BY ONE RENAME STEP STAYS CARRIED THROUGH EVERY LATER STEP (TOWN SECOND 7, unit 7 (a);
 * the chair's ruling of 22:23 UTC). The pure check of a Save that renames (`townPages/renameHides.js :: renameSaveCheck`), over the
 * steps of one working copy: a power's card and a quarrel's card, through chains of steps; a step holding two renames sees only the
 * writings that stood before it.
 */
import { describe, expect, test } from 'vitest';
import { renameSaveCheck } from '../../src/components/townPages/renameHides.js';
import { applyFactionRenameToSettlement } from '../../src/domain/factionRename.js';
import { writeShareVeil, CARD_KINDS } from '../../src/domain/display/galleryVeil.js';
import { nameOf } from '../../src/domain/rulingPower.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

const MADE = generateSettlementPipeline({ settType: 'village', culture: 'germanic', monsterThreat: 'moderate' }, null, { seed: 'ts5-village-0', customContent: {} });
const clone = (v) => JSON.parse(JSON.stringify(v));
const card = (name) => `card:faction:${CARD_KINDS.faction.idOf({ faction: name })}`;
/** One step of the working copy: the town after its renames, laid by the cascade the kind runs. */
function stepOf(before, renames) {
  const town = clone(before);
  for (const [from, to] of renames) applyFactionRenameToSettlement(town, from, to, { storeKind: true, keepFormer: true });
  return { change: { kind: 'rename-powers', renames }, town: { settlement: town } };
}
/** A chain of steps from a town, each step one rename. */
function chain(base, names) {
  const steps = [];
  let town = base;
  for (let i = 1; i < names.length; i += 1) { const s = stepOf(town, [[names[i - 1], names[i]]]); steps.push(s); town = s.town.settlement; }
  return steps;
}

describe('a hide carried by one rename step stays carried through every later step', () => {
  const base = clone(MADE);
  const A = nameOf(base.powerStructure.factions.find((f) => !f.isGoverning && !f.hidden));

  test('a power\'s card: A to B, then B to C, closes B and C', () => {
    const r = renameSaveCheck(writeShareVeil(null, [{ address: card(A), hidden: true }]), base, chain(base, [A, 'Qb Bloc', 'Qc Bloc']));
    expect(r.refuse).toBe(null);
    expect(r.close).toEqual([card('Qb Bloc'), card('Qc Bloc')]);
  });

  test('a quarrel\'s card: A to B, then B to C, closes the quarrel\'s address after each step', () => {
    const town = clone(base);
    const other = nameOf(town.powerStructure.factions.find((f) => nameOf(f) !== A && !f.hidden));
    town.conflicts = [{ parties: [A, other], issue: 'the weir', description: 'A quarrel over the weir.' }];
    const steps = chain(town, [A, 'Qb Bloc', 'Qc Bloc']);
    const ids = [town, ...steps.map((s) => s.town.settlement)].map((t) => `card:conflict:${CARD_KINDS.conflict.idOf(t.conflicts[0])}`);
    const r = renameSaveCheck(writeShareVeil(null, [{ address: ids[0], hidden: true }]), town, steps);
    expect(r.refuse).toBe(null);
    expect(r.close).toContain(ids[1]);
    expect(r.close).toContain(ids[2]);
  });

  test('A to B to C to D closes B, C and D', () => {
    const r = renameSaveCheck(writeShareVeil(null, [{ address: card(A), hidden: true }]), base, chain(base, [A, 'Qb Bloc', 'Qc Bloc', 'Qd Bloc']));
    expect(r.close).toEqual([card('Qb Bloc'), card('Qc Bloc'), card('Qd Bloc')]);
  });

  test('A to B, then B to A, still saves: B closed, A already closed', () => {
    const r = renameSaveCheck(writeShareVeil(null, [{ address: card(A), hidden: true }]), base, chain(base, [A, 'Qb Bloc', A]));
    expect(r.refuse).toBe(null);
    expect(r.close).toEqual([card('Qb Bloc'), card(A)]);
  });

  test('one step holding B to C and A to B, only A hidden: B\'s address alone is closed (a step sees only the writings before it)', () => {
    const town = clone(base);
    const rows = town.powerStructure.factions.filter((f) => !f.isGoverning && !f.hidden);
    const [a, b] = [nameOf(rows[0]), nameOf(rows[1])]; // a stands before b on the roster
    const step = stepOf(town, [[b, 'Qc Bloc'], [a, b]]);
    const r = renameSaveCheck(writeShareVeil(null, [{ address: card(a), hidden: true }]), town, [step]);
    expect(r.refuse).toBe(null);
    expect(r.close).toEqual([card(b)]);
  });

  test('two renames in one step, both hidden, still save', () => {
    const rows = base.powerStructure.factions.filter((f) => !f.isGoverning && !f.hidden);
    const [a, b] = [nameOf(rows[0]), nameOf(rows[1])];
    const r = renameSaveCheck(writeShareVeil(null, [{ address: card(a), hidden: true }, { address: card(b), hidden: true }]), base,
      [stepOf(base, [[a, 'Qa Bloc'], [b, 'Qb Bloc']])]);
    expect(r.refuse).toBe(null);
    expect([...r.close].sort()).toEqual([card('Qa Bloc'), card('Qb Bloc')].sort());
  });
});
