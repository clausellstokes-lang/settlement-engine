/**
 * CRIME 5, STEP (vii) (SEAT-CRIME-5 (c); the design of AB-5 point 4 (b)): AN OLD TOWN MOVES AT ITS FIRST EDIT. A town
 * stored before the crime lane takes the new criminal power, the new crime reading and the defence that reads it at its
 * first edit that remakes what the town derives (an edit that works the town over: a house, a crisis, a good), the way
 * the backing feed brings an old town to the backing rule at the step's end; never on opening; an edit that remakes
 * nothing leaves the stored figures as they stand.
 *
 * THE OLD TOWN is tests/fixtures/crimeOldTown.probe-city-0.json: probe-city-0 (a city) as the combined copy at Join 27
 * (9dfdb81e, the commit before the crime lane's first) made and stored it: Thieves' Guild 5, order 60, the hall at
 * adversarial. The stored reference towns are not recorded again.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { migrateSettlementToLatest } from '../../../src/domain/settlementMigrations.js';
import { normalizeSettlement } from '../../../src/domain/normalizeSettlement.js';
import { layCriminalPower } from '../../../src/generators/weightPass.js';
import { generateDefenseProfile } from '../../../src/generators/defenseGenerator.js';
import { withHallCapture } from '../../../src/generators/narrativeGenerator.js';
import { keepOfRecord } from '../../../src/domain/facts/keep.js';
import { unlistedDifferences } from '../../helpers/townEditProof.js';
import { frozenSave } from './townEditTowns.js';

const OLD = JSON.parse(readFileSync(new URL('../../fixtures/crimeOldTown.probe-city-0.json', import.meta.url), 'utf8'));
const clone = (/** @type {any} */ v) => structuredClone(v);
/** what the crime lane's rule reads on a record: the powers, the order score, the hall's rung @param {any} s */
const figures = (s) => ({
  powers: (s.powerStructure?.factions || []).map((/** @type {any} */ f) => [f.faction, f.power]),
  order: s.defenseProfile?.scores?.internal,
  rung: s.powerStructure?.criminalCaptureState,
});
/** the record brought to the rule: the criminal power laid, defence laid again, the hall derived again @param {any} s */
const atRule = (s) => {
  const c = clone(s);
  layCriminalPower(c);
  c.defenseProfile = generateDefenseProfile(c, keepOfRecord(c.economicState));
  c.powerStructure = withHallCapture(c, c.npcs || [], { rederive: true });
  return figures(c);
};

describe('an old town moves at its first edit that remakes what it derives', () => {
  it('anchored: the stored town reads the old figures, and the new rule reads others', () => {
    expect(figures(OLD).rung).toBe('adversarial');
    expect(atRule(OLD)).not.toEqual(figures(OLD));
  });

  it('opened, it reads the old figures', () => {
    expect(figures(normalizeSettlement(migrateSettlementToLatest(clone(OLD))))).toEqual(figures(OLD));
  });

  it('an edit that remakes nothing it derives leaves the old figures', () => {
    const governing = OLD.powerStructure.factions.find((/** @type {any} */ f) => f.isGoverning);
    const r = /** @type {any} */ (applyTownChange(frozenSave(OLD), { kind: 'rename-powers', renames: [[governing.faction, 'The Old Council']] }));
    expect(r.ok, r.code).toBe(true);
    const f = figures(r.town.settlement);
    expect([f.order, f.rung]).toEqual([figures(OLD).order, figures(OLD).rung]);
  });

  it('its first edit that works it over (a house added) takes the new criminal power, crime reading and defence, every difference listed', () => {
    const save = frozenSave(OLD);
    const r = /** @type {any} */ (applyTownChange(save, { kind: 'add-institution', name: 'Pawnbroker' }));
    expect(r.ok, r.code).toBe(true);
    const town = r.town.settlement;
    expect(figures(town)).toEqual(atRule(town));
    expect(unlistedDifferences(save.settlement, town, r.delta)).toEqual([]);
  });
});
