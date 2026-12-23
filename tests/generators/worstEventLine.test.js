/**
 * THE LINE ON A PLACE'S WORST EVENT DOES NOT CONTRADICT ITSELF (SAMPLE CURES S18, 2026-12-23): the event changed everything here, and the place was
 * rebuilt afterwards. The reader that asks which event shaped a place knows the line, and its older wording in saved settlements.
 */
import { describe, expect, it } from 'vitest';
import { shapingEventOfCharacter } from '../../src/domain/facts/shapingEvent.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

const END = 'the place was rebuilt afterwards, down to what people believe about it';

describe('the character of a place by its worst event', () => {
  it('says that the event changed everything, and not that the buildings stood', async () => {
    await loadGenerationLawPayloads();
    // RE-AIMED 2026-12-23 (DIAL 5: event kinds may repeat, the past dealt anew, 3f08e515fe): worst-5 -> worst-24, the lowest of the family whose worst event is the Occupation
    const s = /** @type {any} */ (generateSettlementPipeline({ ...birthConfig({ settType: 'thorp', selectedStresses: [], selectedStressesRandom: false }), _seatLawVersion: 3 }, null, { seed: 'worst-24', customContent: {} }));
    expect(s.history.historicalCharacter).toBe(`The Occupation changed everything here; ${END}`);
  });

  it('is known to the reader, the older wording with it', () => {
    for (const said of ['changed everything here', 'left the buildings standing and changed everything else']) expect(shapingEventOfCharacter(`The Great Fire ${said}; ${END}`)).toBe('great fire');
  });
});
