/**
 * tests/generators/power/rulerKinBasePowerNames.test.js: THE RULER'S KIN READS A BASE POWER'S NEW NAME AS ITS OLD NAME
 * (POWER LAW 5). `BASE_ROSTER_NAMES` (generators/power/rulerKin.js) lists the roster's powers by their old names
 * ('Manor Household', 'Landed Gentry', 'Noble Houses', 'Noble Families', the military twins, the guilds, the church, the
 * arcane bloc); a town born now writes the new names ('Manor', 'Gentry', 'Nobility', 'Military', ...). The fold and the
 * power with no one on the page (`settleHouselessPowers`) and the council of a kind (`rulingKindOf`) must treat each new
 * name as they treat the old name it stands for (`bornNameOf`).
 */
import { describe, expect, test } from 'vitest';
import { rulingKindOf, settleHouselessPowers } from '../../../src/generators/power/rulerKin.js';
import { BASE_POWER_RENAMES } from '../../../src/data/basePowerNames.js';
import { everyRow } from '../../helpers/everyRow.js';

const PAIRS = Object.entries(BASE_POWER_RENAMES);

/** A roster with no houses at all: a ruler and one other power named `name`. */
const settle = (/** @type {string} */ ruler, /** @type {string} */ name) => {
  const factions = [{ faction: ruler, power: 40, isGoverning: true }, { faction: name, power: 20 }];
  const out = settleHouselessPowers(factions, []);
  return { folded: out.folded.length, dropped: out.dropped.length, left: factions.length, rulerPower: factions[0].power };
};

describe('the noble, landed and military names, old and new, read alike', () => {
  test('%s with no house is settled as %s is, under a civic ruler', () => everyRow([['Nobility', 'Noble Houses'], ['Nobility', 'Noble Families'], ['Gentry', 'Landed Gentry'], ['Manor', 'Manor Household'],
    ['Military', 'Military/Guard'], ['Military', 'Military Party']], (fresh, old) => {
    const before = settle('Town Council', old);
    expect(before.dropped + before.folded, `${old} is a roster power the settle reaches`).toBe(1);
    expect(settle('Town Council', fresh)).toEqual(before);
  }));

  test('%s with no house is settled as %s is, under a ruler of its kind (%s)', () => everyRow([['Nobility', 'Noble Families', 'Noble Houses'], ['Gentry', 'Landed Gentry', 'Noble Families'], ['Manor', 'Manor Household', 'Noble Families'],
    ['Military', 'Military Party', 'Military Council']], (fresh, old, ruler) => {
    expect(settle(ruler, fresh)).toEqual(settle(ruler, old));
  }));

  test('a name off the roster stays (the control: the settle reaches only the roster powers)', () => {
    expect(settle('Town Council', 'Lantern Society')).toEqual({ folded: 0, dropped: 0, left: 2, rulerPower: 40 });
  });
});

describe('every base power, old and new name, reads alike', () => {
  test('%s and its new name %s settle alike and draw the same ruling kind', () => everyRow(PAIRS, (old, fresh) => {
    expect(settle('Town Council', fresh)).toEqual(settle('Town Council', old));
    expect(rulingKindOf(fresh)).toBe(rulingKindOf(old));
  }));
});
