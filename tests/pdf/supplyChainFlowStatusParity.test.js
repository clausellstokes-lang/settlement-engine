/**
 * supplyChainFlowStatusParity.test.js: the PDF's chain entries print every healthy status the engine stores by its own word.
 *
 * The engine emits 'entrepot' (computeActiveChains.js) and 'magically_sustained' (chainMagicSubstitution.js) as HEALTHY chain statuses. A
 * status with no word would be read as a chain that lacks something. The PDF asks the pages' own reader (`supplyShown.js :: chainLineShown`).
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chainLineShown } from '../../src/domain/display/supplyShown.js';

describe('the PDF\'s chain entries and the engine\'s healthy statuses', () => {
  // Row 1522: the state prints in words, from the one file of the page's words, and by no colour.
  it('the entry asks the pages\' reader, and the drawing\'s own table of colours is gone', () => {
    const flow = readFileSync(resolve(process.cwd(), 'src/pdf/sections/SupplyChainFlow.jsx'), 'utf-8');
    expect(flow).toContain('chainLineShown(town, c)');
    expect(flow).not.toMatch(/const STATUS = \{|#[0-9a-f]{6}/i); // anchored: the same source is found to call chainLineShown on the line above
  });

  it('a chain that passes goods on, one kept up by magic and one that runs each have their own word', () => {
    for (const [status, word] of [['entrepot', 'Transit'], ['magically_sustained', 'Magically sustained'], ['running', 'Running'], ['operational', 'Running']]) {
      expect(chainLineShown(null, { status }).word, status).toBe(word);
    }
  });
});
