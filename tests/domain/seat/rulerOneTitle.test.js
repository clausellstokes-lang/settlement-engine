/** rulerOneTitle.test.js: A RULER WEARS ONE TITLE. Where a people sets a title before the name, the ruler's name gives it up beside the seat's. */
import { describe, expect, test } from 'vitest';
import { rulerNameShown } from '../../../src/domain/seat/rulerTitleShown.js';
import { seatHeadOf } from '../../../src/domain/dossier/seatHead.js';
import { governmentHeadOf } from '../../../src/domain/display/governmentHead.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';

// RE-AIMED 2026-12-22: the same name, written with its tone marks (was Ajele)
const forge = () => JSON.parse(JSON.stringify(generateSettlementPipeline({ settType: 'city', culture: 'west_african', _seatLawVersion: 3 }, null, { seed: 'af-city-3', customContent: {} })));

describe('a ruler of a people that sets a title before the name', () => {
  test('one title in the head, in the print\'s head and on the card; the stored name and every other card stay', () => {
    const s = forge();
    const ruler = s.npcs.find((n) => (n.memberships || []).some((m) => m.power === s.powerStructure.governingName && m.rank === 1));
    expect(ruler.name, 'anchored: the name was made with a title').toBe('Ajẹlẹ Iyanda Ajani');
    const { title } = s.powerStructure.seat;
    expect(seatHeadOf(s).ruler).toEqual({ name: 'Iyanda Ajani', title });
    expect(governmentHeadOf(s).ruler).toBe(`Iyanda Ajani, ${title}`);
    expect(rulerNameShown(s, ruler)).toBe('Iyanda Ajani');
    expect(rulerNameShown(s, { ...ruler, memberships: [] }), 'one who does not rule keeps it').toBe('Ajẹlẹ Iyanda Ajani');
    delete s.powerStructure.seat;
    expect(rulerNameShown(s, ruler), 'a record that names no seat reads as before').toBe('Ajẹlẹ Iyanda Ajani');
  });
  test('the longer title first', () => {
    const at = (name) => rulerNameShown({ tier: 'metropolis', config: { culture: 'east_african' }, powerStructure: { governingName: 'Nobility', seat: { title: 'King', way: 'crown' } } }, { name, memberships: [{ power: 'Nobility', rank: 1 }] });
    expect(['Negusa Nagast Samuel', 'Negus Habta Maryam', 'Samuel'].map(at)).toEqual(['Samuel', 'Habta Maryam', 'Samuel']);
  });
});
