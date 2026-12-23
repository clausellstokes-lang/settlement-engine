/**
 * AN ADDED PERSON IS NAMED BY THE TOWN'S OWN BLOCK (the twenty-fifth chair's ruling of 06:25 UTC on 2026-12-21): the drawn
 * birth hands the name's maker the record's seed (`settlement._seed`, the `birth` the forge hands), so a newcomer in a town
 * of a row with blocks bears a name of that town's block, never the row's first block's. Nothing new is stored.
 */
import { describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { NAME_FORM_ROWS } from '../../../src/data/people/nameFormRows.js';
import { mesoamericanBlockOf, rowOfTown } from '../../../src/generators/people/nameMaker.js';
import { isPoolName } from '../../../src/domain/townEdit/typedWords.js';
import { frozenSave } from './townEditTowns.js';
import { applyDrawnAdd } from './drawnAdd.js';
import { everyRow } from '../../helpers/everyRow.js';

/** The block a seed's town is named by. @param {string} culture @param {string} seed */
const blockOf = (culture, seed) => {
  if (culture === 'mesoamerican') return mesoamericanBlockOf(seed);
  const row = /** @type {any} */ (NAME_FORM_ROWS)[culture];
  const pools = rowOfTown(row, seed)?.pools;
  return Object.keys(row.blocks).find((k) => row.blocks[k].pools === pools) || '';
};
/** The first seed `birth-block-<culture>-<n>` of a block. @param {string} culture @param {string} block */
const seedOf = (culture, block) => {
  for (let n = 0; n < 200; n += 1) if (blockOf(culture, `birth-block-${culture}-${n}`) === block) return `birth-block-${culture}-${n}`;
  throw new Error(`no seed of ${culture} ${block}`);
};

describe('town editor: an added person bears a name of the town\'s own block', () => {
  test('%s, the %s block', () => everyRow([['slavic', 'east'], ['slavic', 'south'], ['mesoamerican', 'nahua'], ['mesoamerican', 'day']], (culture, block) => {
    const seed = seedOf(culture, block);
    let s = generateSettlementPipeline({ settType: 'village', terrainOverride: 'plains', tradeRouteAccess: 'road', culture, monsterThreat: 'moderate' }, null, { seed, customContent: {} });
    expect(s._seed, 'the record holds its seed').toBe(seed);
    for (let i = 0; i < 8; i += 1) {
      const result = applyDrawnAdd(frozenSave(s), { kind: 'add-person', role: 'the fishmonger', institution: null });
      expect(result.ok, `add ${i}: ${result.code}`).toBe(true);
      const card = result.town.settlement.npcs.find((/** @type {any} */ n) => n.id === result.delta[0].thing.id);
      // RE-AIMED 2026-12-21 by NAMES WIRE 3 (the twenty-fifth chair, 23:04 UTC): the rule asked, no list built
      expect(isPoolName(result.town.settlement, card, card.name), `add ${i}: ${card.name}`).toBe(true);
      s = result.town.settlement;
    }
  }), 120_000);
});
