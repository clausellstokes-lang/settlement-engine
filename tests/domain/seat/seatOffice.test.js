/**
 * seatOffice.test.js: A TITLE IS NOT A CLASS (GOVERNMENT ONE 7). The one who sits in the seat is the first of the power in it, whatever their
 * own work is; a crown's title is printed from the seat and stands on no card; and a text that still holds one names no mage.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { generateRepresentatives, dualHatHouseOf } from '../../../src/generators/people/representatives.js';
import { landMemberships, rankPowers } from '../../../src/generators/people/castPowers.js';
import { createPRNG } from '../../../src/kernel/prng.js';
import { layGovernment } from '../../../src/domain/seat/governmentRecord.js';
import { boxFor, governmentOfBox } from '../../../src/data/governmentGrid.js';
import { seatOfficeOf, withoutCrownTitles } from '../../../src/domain/seat/seatOffice.js';
import { rulerWordsOf, seatTitleOnCard } from '../../../src/domain/seat/rulerTitleShown.js';
import { cardPowerLine } from '../../../src/domain/people/cardPowers.js';
import { isSeatVacant, keeperFormOf, seatKeeperLineOf } from '../../../src/domain/people/seatKeeper.js';
import { isPractisingNpc } from '../../../src/domain/magicReliance.js';
import { recordNamesAMage } from '../../../src/domain/facts/magic.js';
import { patronageOf, dmPowerViewOf } from '../../../src/domain/people/patronage.js';
import { powerTailOf } from '../../../src/components/new/tabs/peopleView.js';
import { powerNameWithArticle } from '../../../src/data/people/powerSentenceName.js'; // rows 644 to 651: a power in a sentence takes its article

const copy = (x) => JSON.parse(JSON.stringify(x));
let CITY;
beforeAll(() => { CITY = copy(generateSettlementPipeline({ settType: 'city', priorityMagic: 90 }, null, { seed: 'seat-office-1', customContent: {} })); });

/** The city with this power in the seat under this way, its people cast anew. */
function seated(power, kind, category, way, { sex = null, vacant = false } = {}) {
  const s = copy(CITY);
  const rows = s.powerStructure.factions.filter((f) => !f.isGoverning && f.faction !== power);
  const own = { faction: power, category, power: 30, desc: 'Its own words.' };
  const folk = governmentOfBox(boxFor({ kind: 'folk', tier: 'city', way: 'council' }));
  s.powerStructure = layGovernment({ ...s.powerStructure, factions: [own, ...rows], seat: undefined }, {
    ...governmentOfBox(boxFor({ kind, tier: 'city', way }), { sex }), verdicts: null, power, kind, from: 'born', sex, officePart: 0, crisis: null, standing: null, folk, why: null, vacant, captureState: null,
  });
  const cards = generateRepresentatives(s, 'germanic', s.config, null, createPRNG('cast'));
  s.npcs = rankPowers(s, landMemberships(s, cards, createPRNG('ranks'), 'seed'));
  const ruler = s.npcs.find((c) => (c.memberships || []).some((m) => m.power === power && m.rank === 1));
  return { s, ruler };
}
const SEATS = [
  ['Mages', 'arcane', 'magic', 'crown', 'female', 'Wizard Queen'], ['Merchants', 'merchant', 'economy', 'crown', 'male', 'Merchant King'],
  ['Religion', 'religious', 'religious', 'crown', 'female', 'Priest Queen'], ['Military', 'military', 'military', 'crown', 'male', 'Warrior King'],
  ['Nobility', 'noble', 'noble', 'crown', 'female', 'Queen'], ['Artisans', 'craft', 'economy', 'crown', 'male', 'Artisan King'],
];

describe('a crown', () => {
  test.each(SEATS)('%s: the title is the seat\'s, on no card, and its form is the one who wears it', (power, kind, category, way, sex, title) => {
    const { s, ruler } = seated(power, kind, category, way, { sex });
    expect(ruler, 'the first of the power in the seat').toBeTruthy();
    expect(ruler.gender).toBe(sex);
    expect(seatOfficeOf(s.powerStructure)).toMatchObject({ title, crown: true });
    const words = s.npcs.flatMap((c) => [c.role, c.title, c.institution?.title]).filter(Boolean).map((w) => String(w).toLowerCase());
    expect(words.length).toBeGreaterThan(10);
    expect(words.filter((w) => w === title.toLowerCase() || w === `the ${title.toLowerCase()}`)).toEqual([]);
    expect(seatTitleOnCard(s, ruler)).toBe(title);
    expect(powerTailOf(ruler, power, false, { title: seatTitleOnCard(s, ruler) })).toContain(`${title}, first of ${powerNameWithArticle(power)}`);
    expect(cardPowerLine(ruler, [], power, false, { title: seatTitleOnCard(s, ruler) })).toContain(`${title}, first of ${powerNameWithArticle(power)}`);
    expect(s.npcs.filter((c) => c !== ruler && seatTitleOnCard(s, c))).toEqual([]);
  }, 60000);
  test('the ruler\'s sex is the title\'s and no other person\'s draw moves', () => {
    const her = seated('Mages', 'arcane', 'magic', 'crown', { sex: 'female' }); const his = seated('Mages', 'arcane', 'magic', 'crown', { sex: 'male' });
    expect([her.ruler.gender, his.ruler.gender]).toEqual(['female', 'male']);
    const rest = ({ s, ruler }) => s.npcs.filter((c) => c.id !== ruler.id).map((c) => [c.id, c.gender, c.role]);
    expect(rest(her)).toEqual(rest(his));
  }, 60000);
});

describe('the other ways', () => {
  test('an office is written on its holder as before; a steward is sent; a council writes nothing and its first keeps their own post', () => {
    const office = seated('Merchants', 'merchant', 'economy', 'office');
    expect(office.ruler.role).toBe('Governor');
    const council = seated('Merchants', 'merchant', 'economy', 'council');
    expect(council.ruler.role).toBe(council.ruler.title);
    expect(seatTitleOnCard(council.s, council.ruler)).toBe('First Merchant');
    expect(rulerWordsOf(council.s, council.ruler.name)).toBe('First Merchant'); // R90: never beside the trade
    council.ruler.role = 'Mayor'; // an older record wrote it
    expect(powerTailOf(council.ruler, 'Merchants', false, { title: seatTitleOnCard(council.s, council.ruler) })).toMatch(/^First Merchant, first of the Merchants/);
    const steward = seated('Merchants', 'merchant', 'economy', 'steward');
    expect(dualHatHouseOf(steward.s.institutions, steward.s.powerStructure.factions[0], seatOfficeOf(steward.s.powerStructure))).toBe(null);
  }, 60000);
  test('an empty crown is kept by a regent, an empty office by one who acts in it', () => {
    const crown = seated('Mages', 'arcane', 'magic', 'crown', { sex: 'male', vacant: true });
    expect(isSeatVacant(crown.s)).toBe(true);
    expect(keeperFormOf(crown.s)).toBe('Regent');
    expect(seatKeeperLineOf(crown.s)).toMatch(/^Regent .* keeps the seat meanwhile\.$/);
    expect(keeperFormOf(seated('Merchants', 'merchant', 'economy', 'office', { vacant: true }).s)).toBe('Acting Governor');
  }, 60000);
  test('the DM\'s view: the ruling three are the power\'s, and a council\'s hall goes by its own name', () => {
    const { s } = seated('Merchants', 'merchant', 'economy', 'council');
    // RE-AIMED 2026-12-24 (RANKS B): the search of the family found no city where one of the three who rule serves another power too, so the second of them is given a place in one here
    const second = s.npcs.find((c) => (c.memberships || []).some((m) => m.power === 'Merchants' && m.rank === 2));
    second.memberships = [{ ...second.memberships[0], share: 0.6 }, { power: 'Military', rank: null, share: 0.4, veiled: false }];
    expect(patronageOf(s).ruler).toBe('Merchants');
    expect(patronageOf(s).powers.length).toBeGreaterThan(0);
    expect(patronageOf(s).powers.map((p) => p.power)).not.toContain('Merchants'); // anchored: the same list is found to hold other powers on the line above
    expect(dmPowerViewOf(s).hall.line).toContain('Merchant Council');
  }, 60000);
});

describe('a title is not a class: the readers that take a person\'s words for a trade', () => {
  const person = (role, title = role) => ({ id: 'x', name: 'Hild', role, title });
  test.each(['Wizard King', 'Wizard Queen', 'Wizard Lord', 'Wizard Lady', 'the wizard queen'])('%s alone names no mage', (t) => {
    expect(isPractisingNpc(person(t))).toBe(false);
    expect(recordNamesAMage({ npcs: [person(t)] })).toBe(false);
    expect(withoutCrownTitles(`${t}, the tanner`)).toContain('the tanner');
    expect(withoutCrownTitles(`${t}, the tanner`)).not.toMatch(/wizard/i); // anchored: the same words are found to keep "the tanner" on the line above
  });
  test('a mage is one still, crowned or not', () => {
    for (const t of ['the wizard', "the council's archmage"]) expect(recordNamesAMage({ npcs: [person(t)] }), t).toBe(true);
    expect(recordNamesAMage({ npcs: [person('Wizard King', 'the archmage')] })).toBe(true);
    expect(isPractisingNpc(person('the court wizard'))).toBe(isPractisingNpc(person('the court wizard', 'Wizard King')));
  });
  test('a record that names no seat is read as before', () => {
    expect(seatOfficeOf(CITY.powerStructure)).toBe(null);
    expect(seatTitleOnCard(CITY, CITY.npcs[0])).toBe(null);
  });
});
