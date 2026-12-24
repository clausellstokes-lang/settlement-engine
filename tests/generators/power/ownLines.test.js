/**
 * ownLines.test.js: WHAT A POWER'S CARD SAYS IS SO WHERE THE POWER STANDS, at a birth under the grid's law. The power that rules says what it
 * is as the ruler, whatever its share, and nothing that only a power without the seat has; no other card says the ruler's line, nor that the
 * ruler is outpaced or in its shadow; no power of weight is told that it has little.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { annotateFactionStanding, LADDER } from '../../../src/generators/power/factionStanding.js';
import { HOLDER_LINES } from '../../../src/generators/power/seatedRoster.js';
import { settleClaimsToLabel } from '../../../src/generators/power/claimStanding.js';
import { withTrueOwnLines } from '../../../src/generators/power/ownLines.js';
import { GRID_POWER_OF_ROW, rowOfKind } from '../../../src/domain/seat/majorPowers.js';
import { POWER_DESCRIPTION_LINES } from '../../../src/data/powerDescriptionLines.js';

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
/** What only a power without the seat is told. */
const BESIDE_THE_SEAT = /cannot set their own terms|their support is worth buying|side with whoever will deal|no one leads|consistently outvote them|a sustained dispute over who sets the terms|have little say in how the place is run|without yet being the dominant|ha(?:s|ve) more say|never challenge them openly|They survive by bribing/;
const FORCE = { body: 'watch' };
const row = (faction, power, extra = {}) => ({ faction, power, desc: '', powerLabel: '', ...extra });
const said = (rows, name) => { const list = rows.map((r) => ({ ...r })); annotateFactionStanding(list, FORCE); return list.find((r) => r.faction === name).desc; };
let BORN;
beforeAll(() => { BORN = Array.from({ length: 30 }, (_, i) => JSON.parse(JSON.stringify(generateSettlementPipeline({ settType: SIZES[i % 6], _seatLawVersion: 3 }, null, { seed: `own-line-${i}`, customContent: {} })))); }, 120000);

describe('at a birth', () => {
  test('the power that rules says so, whatever its share, and nothing of a power beside the seat', () => {
    const rulers = BORN.map((s) => s.powerStructure.factions.find((f) => f.isGoverning)).filter((f) => f.faction !== 'The Occupiers');
    expect(rulers.length).toBeGreaterThan(20);
    for (const f of rulers) {
      expect(f.desc.startsWith(HOLDER_LINES[GRID_POWER_OF_ROW[f.faction]]), `${f.faction} (${f.powerLabel}): ${f.desc}`).toBe(true);
      expect(f.desc, f.faction).not.toMatch(BESIDE_THE_SEAT);
    }
  });
  test('no other power says it rules, and none of weight has little', () => {
    const others = BORN.flatMap((s) => s.powerStructure.factions.filter((f) => !f.isGoverning));
    expect(others.length).toBeGreaterThan(100);
    for (const f of others) {
      expect(Object.values(HOLDER_LINES).some((line) => String(f.desc).startsWith(line)), `${f.faction}: ${f.desc}`).toBe(false);
      if (['Significant', 'Strong', 'Dominant'].includes(f.powerLabel)) expect(f.desc, `${f.faction} ${f.powerLabel}`).not.toMatch(/carry little weight|seldom about anything else|limited political reach; present|have little say in how/);
    }
  });
});

describe('the sentences on a power\'s place', () => {
  test('the ruler has no manner of getting its way, and its rivals stand as they are', () => {
    const rows = [row('Religion', 30), row('Merchants', 24), row('Artisans', 20, { isGoverning: true }), row('Military', 12)];
    expect(said(rows, 'Artisans')).toBe('');
    const without = rows.map((r) => ({ ...r, isGoverning: r.faction === 'Religion' }));
    expect(said(without, 'Artisans')).toContain('Running close behind the merchants');
    expect(said(without, 'Artisans').startsWith(LADDER.worthBuying[0])).toBe(true);
  });
  test('nobody\'s card says that the ruler is outpaced, in a shadow or kept down', () => {
    const craft = (ruler) => said([row('Merchants', 40), row('Artisans', 20), row('Gentry', 10)].map((r) => ({ ...r, isGoverning: r.faction === ruler })), 'Merchants');
    expect(craft('Gentry')).toContain('The artisans are present but outpaced');
    expect(craft('Artisans')).toBe('');
    const mages = (ruler) => said([row('Religion', 40), row('Arcane', 20), row('Gentry', 10)].map((r) => ({ ...r, isGoverning: r.faction === ruler })), 'Religion');
    expect(mages('Gentry')).toContain("in the clergy's shadow");
    expect(mages('Arcane')).toBe('');
    const crime = (ruler) => said([row('Military', 40), row('Organized Crime', 20), row('Gentry', 10)].map((r) => ({ ...r, isGoverning: r.faction === ruler })), 'Military');
    expect(crime('Gentry')).toContain('enough to keep them down');
    expect(crime('Organized Crime')).toBe('');
  });
  test('the ruler\'s own line is no claim that a small share lowers; the same line on another power is', () => {
    const rows = (governs) => [row('Merchants', 15, { powerLabel: 'Minor', isGoverning: governs, desc: HOLDER_LINES.merchants }), row('Religion', 40, { powerLabel: 'Dominant', isGoverning: !governs })];
    const ruling = rows(true); settleClaimsToLabel(ruling, 'town');
    expect(ruling[0].desc).toBe(HOLDER_LINES.merchants);
    const beside = rows(false); settleClaimsToLabel(beside, 'town');
    expect(beside[0].desc).toMatch(/^Merchants with local reach;/);
  });
});

describe('an own line that is not so gives way to a ready line of the power\'s kind', () => {
  const town = (factions, extra = {}) => ({ tier: 'village', _seed: 'own', config: { _seatLawVersion: 3 }, powerStructure: { seat: {}, factions }, ...extra });
  const settled = (factions, extra) => { const s = town(factions, extra); return withTrueOwnLines(s, factions); };
  test('the ruler\'s line on a power that rules no more; the sentences after it stay', () => {
    const [f] = settled([row('Merchants', 30, { desc: `${HOLDER_LINES.merchants} Behind Religion.` }), row('Religion', 40, { isGoverning: true, desc: HOLDER_LINES.religion })]);
    expect(f.desc.endsWith(' Behind Religion.')).toBe(true);
    expect(POWER_DESCRIPTION_LINES.Merchants).toContain(f.desc.slice(0, -' Behind Religion.'.length));
  });
  test('little weight beside a word of weight; beside a small one it stays', () => {
    const line = rowOfKind('craft', 'village').desc;
    const at = (powerLabel) => settled([row('Artisans', 20, { powerLabel, desc: line }), row('Religion', 40, { isGoverning: true })])[0].desc;
    expect(POWER_DESCRIPTION_LINES.Artisans).toContain(at('Strong'));
    expect(at('Minor')).toBe(line);
  });
  test('the lord\'s household gives way only where nobody is stronger', () => {
    const line = rowOfKind('noble', 'village').desc;
    const at = (power) => settled([row('Manor', power, { powerLabel: 'Strong', desc: line }), row('Religion', 35, { isGoverning: true })])[0].desc;
    expect(at(30)).toBe(line);
    expect(POWER_DESCRIPTION_LINES.Nobility).toContain(at(45));
  });
  test('the craft guilds give way where no guild of a craft stands, and the sentence after them stays', () => {
    const lines = ['Craft guilds regulating production and apprenticeships; a reliable secondary presence in civic life.', 'Artisan guilds maintaining standards in a thin economy; not politically weak by choice, but by circumstance.'];
    const at = (desc, institutions) => settled([row('Artisans', 14, { powerLabel: 'Moderate', desc }), row('Religion', 40, { isGoverning: true })], { institutions })[0].desc;
    for (const line of lines) {
      for (const none of [undefined, [{ name: 'Blacksmiths', category: 'Crafts' }], [{ name: 'Merchant guilds (3-8)', category: 'Economy' }], [{ name: 'Craft guilds (5-15)', category: 'Crafts', status: 'removed' }]]) {
        const said = at(`${line} Behind Religion.`, none);
        expect(said.endsWith(' Behind Religion.')).toBe(true);
        expect(POWER_DESCRIPTION_LINES.Artisans).toContain(said.slice(0, -' Behind Religion.'.length));
      }
      expect(at(line, [{ name: 'Craft guilds (5-15)', category: 'Crafts' }])).toBe(line);
    }
    // and no birth names a guild of the crafts where none stands
    for (const s of BORN) {
      const guilds = s.institutions.some((i) => /guild/i.test(i.name) && i.category === 'Crafts');
      const craft = s.powerStructure.factions.find((f) => f.faction === 'Artisans' && !f.isGoverning);
      if (craft && !guilds) expect(craft.desc, s.name).not.toMatch(/\b(?:craft|artisan) guilds\b/i);
    }
  });
  test('the same settlement gives the same line, a renamed power has its kind\'s, and an older law moves nothing', () => {
    const rows = [row('The Silver Hand', 30, { formerNames: ['Merchants'], desc: HOLDER_LINES.merchants }), row('Religion', 40, { isGoverning: true })];
    expect(settled(rows)).toEqual(settled(rows));
    expect(POWER_DESCRIPTION_LINES.Merchants).toContain(settled(rows)[0].desc);
    expect(settled(rows, { config: {} })).toBe(rows);
  });
});
