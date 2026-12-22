/** THE RULERS' TITLES (the governments, TWO 10): the grid's where the record holds a seat; a title is not a class. */
import { describe, expect, test } from 'vitest';
import { CULTURE_OFFICE_TITLES, officeTitleIn, officeTitleOfSeat } from '../../src/data/cultureOfficeTitles.js';
import { GOVERNMENT_BOXES, governmentOfBox } from '../../src/data/governmentGrid.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { governmentHeadOf } from '../../src/domain/display/governmentHead.js';
import { rulerTitleOf } from '../../src/domain/seat/governmentRecord.js';
import { isPractisingNpc } from '../../src/domain/magicReliance.js';
import { seatedTown } from '../helpers/seatedTown.js';

const practising = (town) => town.npcs.filter((n) => isPractisingNpc(n)).map((n) => n.id);
const CULTURES = [null, ...Object.keys(CULTURE_OFFICE_TITLES)];

describe('the title of a seat', () => {
  test('every box of the grid gives its own title, in both forms, whatever the culture and the size', () => {
    for (const box of GOVERNMENT_BOXES) for (const sex of ['male', 'female']) for (const culture of CULTURES) for (const tier of box.tiers) {
      const seat = { ...governmentOfBox(box, { sex }), sex };
      const want = sex === 'female' ? box.femaleRuler ?? box.ruler : box.ruler;
      expect(officeTitleIn({ family: 'sovereign', tier, culture, sovereign: true, sex, seat }), `${box.name} ${culture}`).toBe(want);
    }
  });
  test('a king and a queen in a city and in a metropolis; no emperor anywhere on the grid', () => {
    const royal = GOVERNMENT_BOXES.find((b) => b.name === 'Royal Authority');
    expect(royal.tiers).toEqual(['city', 'metropolis']);
    for (const tier of royal.tiers) for (const culture of ['germanic', 'latin', 'steppe']) {
      const title = (sex) => officeTitleIn({ family: 'sovereign', tier, culture, sovereign: true, sex, seat: { ...governmentOfBox(royal, { sex }), sex } });
      expect([title('male'), title('female')]).toEqual(['King', 'Queen']);
    }
    expect(GOVERNMENT_BOXES.filter((b) => /emper|empress|kaiser|tsar/i.test(`${b.name} ${b.ruler} ${b.femaleRuler ?? ''}`))).toEqual([]);
    for (const b of GOVERNMENT_BOXES.filter((x) => /\b(?:king|queen)\b/i.test(`${x.name} ${x.ruler}`))) expect(b.tiers.every((t) => t === 'city' || t === 'metropolis'), b.name).toBe(true);
  });
  test('where the record holds no seat, or its seat no box, the title is what it was', () => {
    const at = { family: 'sovereign', tier: 'metropolis', culture: 'germanic', sovereign: true, sex: 'male' };
    expect(officeTitleIn(at)).toBe('Kaiser');
    expect(officeTitleIn({ ...at, seat: { box: null, name: 'The Free Moot', title: null } })).toBe('Kaiser');
    expect(officeTitleOfSeat(null)).toBeNull();
  });
});

describe('the owner\'s standing case: a Wizard Queen who works no magic', () => {
  test('her line prints the title; the town counts as many who work magic as without it', () => {
    let found = null;
    for (let i = 0; i < 40 && !found; i += 1) {
      const town = generateSettlementPipeline({ settType: 'city', tradeRouteAccess: 'road', magicExists: true, priorityMagic: 95 }, null, { seed: `wizard-queen-${i}`, customContent: {} });
      if (town.powerStructure.factions.some((f) => f.faction === 'Arcane')) found = town;
    }
    expect(found, 'a city with the Arcane among its powers').not.toBeNull();
    // her: a merchant's widow, no magic in role, title, house or goal; the Arcane's first
    const widow = { id: 'widow', name: 'Mira Vane', sex: 'female', role: 'Merchant', title: "a merchant's widow", goal: { short: 'to see her children fed' }, memberships: [{ power: 'Arcane', rank: 1, share: 1 }] };
    const others = found.npcs.filter((n) => !(n.memberships || []).some((m) => m.power === 'Arcane' && m.rank === 1));
    const plain = { ...found, npcs: [widow, ...others] };
    const seated = seatedTown(plain, { power: 'Arcane', kind: 'arcane', way: 'crown', sex: 'female' });
    expect(rulerTitleOf(seated)).toBe('Wizard Queen');
    expect(governmentHeadOf(seated)).toMatchObject({ government: 'Wizard Queen', seat: 'Arcane', ruler: 'Mira Vane, Wizard Queen' });
    expect(seated.npcs[0]).toEqual(widow);
    expect(practising(seated)).toEqual(practising(plain));
    expect(practising(seated).includes('widow')).toBe(false);
    expect(JSON.stringify(governmentHeadOf(seated))).not.toMatch(/\b(?:cast\w*|spell\w*)\b/i); // anchored: the same head is found to say "Wizard Queen" above
  });
});
