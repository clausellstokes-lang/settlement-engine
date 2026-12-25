/**
 * tests/pdf/powerSaysPdf.test.jsx: the print prints what each power says as the page does (pdf/primitives/PowerSays.jsx), from
 * plain strings the caller chooses, and prints nothing of it where it is handed none.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { PowerStructure } from '../../src/pdf/sections/PowerStructure.jsx';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { powerSaysOf } from '../../src/domain/display/powerSays.js';
import { RIVAL_NOTE_PATTERNS } from '../../src/domain/display/rivalNotes.js';
import { foldSeat } from '../../src/domain/seat/foldSeat.js';
import { printedSaysOf } from '../../src/lib/powerSays.js';
import { pageOrderOf } from '../../src/lib/powerSaysRead.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { standInLines } from '../helpers/powerSaysStandIn.js';

const textsOf = (n, acc = []) => {
  if (n == null || typeof n === 'boolean') return acc;
  if (typeof n === 'string' || typeof n === 'number') { acc.push(String(n)); return acc; }
  if (Array.isArray(n)) { for (const x of n) textsOf(x, acc); return acc; }
  if (typeof n.type === 'function') return textsOf(n.type(n.props), acc);
  if (typeof n.props?.defaultValue === 'string') acc.push(n.props.defaultValue);
  return textsOf(n.props?.children, acc);
};
let town; let says;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  town = foldSeat(generateSettlementPipeline(birthConfig({ settType: 'city' }), null, { seed: 'says-city', customContent: {} }));
  says = printedSaysOf(town, powerSaysOf(town, standInLines(24), { order: pageOrderOf(town) }));
}, 60_000);
const printed = (rows) => textsOf(<PowerStructure settlement={town} narrativeMode={false} vm={buildViewModel({ settlement: town, dmView: true })} says={rows} />);
const holdsNote = (texts) => texts.some((text) => RIVAL_NOTE_PATTERNS.some((re) => text.search(re) >= 0));

describe('the print', () => {
  test('every power\'s rows stand on its card, labelled as on the page, and its description gives up its notes on one rival', () => {
    const texts = printed(says);
    const rows = Object.values(says).flat();
    expect(rows.length).toBeGreaterThan(20);
    expect(rows.filter((row) => !texts.includes(`“${row.text}”`))).toEqual([]);
    expect(texts.filter((text) => text === 'Their own place')).toHaveLength(Object.keys(says).length);
    expect(texts).toContain('The city');
    expect(holdsNote(texts)).toBe(false);
    expect(structuredClone(says), 'plain data, as a worker message').toEqual(says);
  });
  test('handed no rows it prints as it did: no heading, no row, every description whole', () => {
    for (const none of [null, {}]) {
      const texts = printed(none);
      expect(holdsNote(texts), 'the plant: a note stands in this city').toBe(true);
      expect(texts).not.toContain('What they say'); // anchored: the same print is found to hold a note above
    }
  });
});
