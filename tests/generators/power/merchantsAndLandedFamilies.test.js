/**
 * THE MERCHANTS AND THE LANDED FAMILIES (SAMPLE CURES S15, 2026-12-23): what a noble power's card says of the merchants is true of their two
 * shares: drawn ahead, drawn level, or still behind. A reader's page knows each sentence, and the older one that saved settlements keep.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { RIVAL_NOTES } from '../../../src/domain/seat/readerFace.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { annotateFactionStanding } from '../../../src/generators/power/factionStanding.js';

const END = 'and the noble families are using every law and every social tie they have to slow them down.';
const AHEAD = `The merchants have drawn ahead, ${END}`; const LEVEL = `The merchants have drawn level, ${END}`;
const STILL = 'Still ahead of merchant interests in real influence, for now. They know the gap is narrowing and are arranging marriages accordingly.';
const said = (/** @type {number} */ merchants, /** @type {number} */ nobles) => {
  const factions = /** @type {any[]} */ ([{ faction: 'Merchant Guilds', power: merchants, desc: '' }, { faction: 'Noble Houses', power: nobles, desc: '' }, { faction: 'Town Council', power: 40, isGoverning: true, desc: '' }]);
  annotateFactionStanding(factions.sort((a, b) => b.power - a.power));
  return factions.find((f) => f.faction === 'Noble Houses').desc;
};

describe('what a noble power says of the merchants', () => {
  beforeAll(loadGenerationLawPayloads);

  it('says who is ahead by the two shares', () => {
    expect(said(20, 19)).toContain(AHEAD);
    expect(said(31, 19)).toContain(AHEAD);
    expect(said(19, 19)).toContain(LEVEL);
    expect(said(18, 19)).toContain(STILL);
    expect(said(32, 19)).toMatch(/more say/);
  });

  it('is true of the shares a finished settlement prints', () => {
    for (let i = 0; i < 12; i += 1) {
      const { factions } = /** @type {any} */ (generateSettlementPipeline({ ...birthConfig({ settType: i % 2 ? 'town' : 'village', selectedStresses: [], selectedStressesRandom: false }), _seatLawVersion: 3 }, null, { seed: `gap-${i}`, customContent: {} })).powerStructure;
      const merchants = factions.find((/** @type {any} */ f) => f.faction === 'Merchants');
      for (const f of factions) {
        if (String(f.desc).includes(AHEAD)) expect(merchants.power).toBeGreaterThan(f.power);
        if (String(f.desc).includes(LEVEL)) expect(merchants.power).toBe(f.power);
        if (String(f.desc).includes(STILL)) expect(merchants.power).toBeLessThan(f.power);
      }
    }
  });

  it('is known to the reader\'s page, the older sentence with it', () => {
    for (const line of [AHEAD, LEVEL, STILL, `The merchants are closing the gap, ${END}`]) expect(RIVAL_NOTES.merchant.some((p) => new RegExp(`^${p}$`).test(line))).toBe(true);
  });
});
