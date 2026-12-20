/**
 * INCOME SHARES, the settlers (the chair's ruling of 16:04 UTC on 2026-12-20): draw-free readers of the income rows,
 * settled on the final record after the reckoner has laid the shares (`src/generators/weightPass.js`). One case each:
 * where what it reads has moved, the word for the final rows; where nothing has moved, the record equal to the byte.
 */
import { describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { settleTithesLine } from '../../src/generators/weightPass.js';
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
});
