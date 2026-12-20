/**
 * INCOME SHARES, the settlers (the chair's ruling of 16:04 UTC on 2026-12-20): draw-free readers of the income rows,
 * settled on the final record after the reckoner has laid the shares (`src/generators/weightPass.js`). One case each:
 * where what it reads has moved, the word for the final rows; where nothing has moved, the record equal to the byte.
 */
import { describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { settleComplexityLabel, settleTithesLine } from '../../src/generators/weightPass.js';
import { TITHES_RENTS_LINE, TITHES_RENTS_PLAIN_LINE } from '../../src/generators/economy/incomeLineSiblings.js';

const made = generateSettlementPipeline({ settType: 'town' }, null, { seed: 'c24-town-0', customContent: {} });
const clone = (/** @type {any} */ x) => JSON.parse(JSON.stringify(x));
const withRows = (/** @type {any[]} */ rows) => ({ ...clone(made), economicState: { ...clone(made.economicState), incomeSources: rows } });

describe('INCOME SHARES: the settlers', () => {
  it('the tithes line says it dominates only where it is the first row of the final rows', () => {
    const down = withRows([
      { source: 'Market Taxes', percentage: 40, desc: 'x' },
      { source: 'Church Tithes & Rents', percentage: 35, desc: TITHES_RENTS_LINE },
      { source: 'Guild Fees', percentage: 25, desc: 'y' },
    ]);
    settleTithesLine(down);
    expect(down.economicState.incomeSources.map((/** @type {any} */ r) => r.desc)).toEqual(['x', TITHES_RENTS_PLAIN_LINE, 'y']);
    const up = withRows([
      { source: 'Church Tithes & Rents', percentage: 45, desc: TITHES_RENTS_PLAIN_LINE },
      { source: 'Market Taxes', percentage: 30, desc: 'x' },
    ]);
    settleTithesLine(up);
    expect(up.economicState.incomeSources[0].desc).toBe(TITHES_RENTS_LINE);
    const still = withRows([{ source: 'Church Tithes & Rents', percentage: 60, desc: TITHES_RENTS_LINE }, { source: 'Market Taxes', percentage: 40, desc: 'x' }]);
    const before = JSON.stringify(still);
    settleTithesLine(still);
    expect(JSON.stringify(still)).toBe(before);
    const town = clone(made);
    settleTithesLine(town);
    expect(JSON.stringify(town)).toBe(JSON.stringify(made));
  });

  it('the complexity label is the word for the final rows, and a label the record cannot give back is left as made', () => {
    const six = (/** @type {number[]} */ p) => p.map((x, i) => ({ source: `Line ${i}`, percentage: x, desc: '' }));
    const entry = six([30, 20, 15, 15, 10, 10]);
    const final = six([55, 15, 10, 10, 5, 5]);
    const rec = (/** @type {string} */ label, /** @type {any[]} */ rows) => ({ ...withRows(rows), tier: 'town', institutions: [{ name: 'Market square' }],
      economicState: { ...withRows(rows).economicState, economicComplexity: label } });
    const moved = rec('Diversified market economy', final);
    settleComplexityLabel(moved, entry);
    expect(moved.economicState.economicComplexity).toBe('Specialized production and trade');
    const stays = rec('Diversified market economy', entry);
    const before = JSON.stringify(stays);
    settleComplexityLabel(stays, entry);
    expect(JSON.stringify(stays)).toBe(before);
    const foreign = rec('Limited — narrow economic base for this scale', final);
    const was = JSON.stringify(foreign);
    settleComplexityLabel(foreign, entry);
    expect(JSON.stringify(foreign)).toBe(was);
  });
});
