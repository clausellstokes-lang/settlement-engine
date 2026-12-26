/**
 * THE CONTEST KNOWS EVERY POWER THE FINISHED LIST SHOWS (GOVERNMENT TWO 7; the chair's word of 2026-12-22). A place whose
 * stored reason is `alone` lists one power, and one that lists one power gives no rival as its reason. Under the density law a power no house
 * stands behind leaves the list at the birth's end; without that law it stays, and the contest counts it. A bloc or a
 * movement (`of`) leans on a power and is none.
 */
import { describe, expect, it } from 'vitest';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { whyOnTheList } from '../../src/domain/seat/seatContest.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

const SIZES = ['thorp', 'hamlet', 'village'];
const EACH = [{}, { selectedStresses: ['under_siege'], selectedStressesRandom: false }, { priorityReligion: 90, priorityMilitary: 60 }];

describe('alone means alone', () => {
  it.each([['as a place is born', birthConfig], ['without the density law', (config) => config]])('%s: 150 small places', async (_, bornAs) => {
    const raises = bornAs === birthConfig;
    await loadGenerationLawPayloads();
    const wrong = [];
    let alone = 0;
    let beside = 0;
    for (let i = 0; i < 150; i += 1) {
      const config = { ...bornAs({ settType: SIZES[i % 3], ...EACH[Math.floor(i / 3) % 3] }), _seatLawVersion: 3 };
      const ps = generateSettlementPipeline(config, null, { seed: `alone-${i}`, customContent: {} }).powerStructure;
      const others = ps.factions.filter((f) => !f.isGoverning && !f.of).map((f) => `${f.faction} ${f.power}`);
      if (ps.seat.why.seat === 'alone') alone += 1;
      if (others.length) beside += 1;
      // the reason is the contest's own rule asked of the list as it stands; a bloc that outweighs the ruler is asked too (slips-power, 2026-12-25: nobody is strongest beside it)
      const row = ps.factions.find((f) => f.isGoverning);
      const asked = whyOnTheList(ps.seat.why.seat, { own: row.power * (1 - (ps.seat.crisis?.part || 0)), others: ps.factions.filter((f) => !f.isGoverning && (!f.of || (f.hidden !== true && f.power > row.power))).map((f) => f.power), trusted: ps.publicLegitimacy.govMultiplier > 1 });
      if (asked !== ps.seat.why.seat) wrong.push(`${i}: ${ps.seat.why.seat}, the list says ${asked}`);
      if (others.length ? ps.seat.why.seat === 'alone' : !['alone', 'bad_name', 'occupied'].includes(ps.seat.why.seat)) wrong.push(`${i}: ${ps.seat.why.seat}, beside ${others.join(', ') || 'nobody'}`);
    }
    expect(wrong).toEqual([]);
    // 2026-12-23: every major power something supports stands on a born place's list (81215189b0), so none of the 150 lists one power today; the
    // places without that law still do
    expect(beside).toBeGreaterThan(10);
    if (raises) expect(alone).toBeLessThanOrEqual(150 - beside);
    else expect(alone).toBeGreaterThan(10);
  }, 120000);
});
