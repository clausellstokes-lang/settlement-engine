/**
 * tests/domain/powerRenameTensionKeyed.test.js — POINT 124e, READER 124e's F7 (the thirteenth chair's ruling 124e-7 (c)).
 *
 * THE TENSION FOLLOWS ONLY ON A RELATIONSHIP WHOSE OWN KEYS HOLD THE POWER. A tie's tension line is written from its two
 * ends by name (`data/npcData.js`, the tie prose), and a power enters it only through an end's TITLE ("Chang Hu has begun
 * to count the debt Enlai Ma owes among the head of Council of Syndics's assets": the second mention of an end prints its
 * title). U2 (124e-3) ran the power's prose substitution over the whole tension, so a power renamed to a person's printed
 * name and back rewrote THAT PERSON in every tension line (C dp-thorp-24: "Elder Council" renamed "Kisin Caan" and back
 * turned "room for only Kisin Caan or Xochitecatl Ahau" into "room for only Elder Council or Xochitecatl Ahau"; the reader
 * counted 1,204 new back failures). The tension now moves only where the edge's own end titles (`npc1Role`, `npc2Role`,
 * which the cascade moves) hold the power, and only inside those titles as the line prints them.
 *   (a) C dp-thorp-24: "Elder Council" renamed "Kisin Caan" (its own head's name) and back: every tension byte for byte;
 *   (b) V dp-city-32: "Council of Syndics" renamed "The Ashen Hand": the tension that prints the head's title follows, and
 *       comes back byte for byte;
 *   (c) a title printed at a sentence's head (capitalised) follows; a tension that names the power outside any end's title
 *       is a person's line and stays.
 */
import { describe, test, expect, beforeAll } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { applyFactionRenameToSettlement } from '../../src/domain/factionRename.js';

const HEAVY = 300_000;
/** @param {unknown} v @returns {any} */ const clone = (v) => JSON.parse(JSON.stringify(v));
/** the DM's rename, as the store makes it (`renameFactionImpl` passes `storeKind`) @param {any} rec @param {string} from @param {string} to */
const rename = (rec, from, to) => { const next = clone(rec); applyFactionRenameToSettlement(next, from, to, { storeKind: true }); return next; };
/** @param {any} rec */ const tensions = (rec) => (rec.relationships || []).map((/** @type {any} */ r) => r.tension);

const V_CITY = { settType: 'city', population: 1500, tradeRouteAccess: 'random_trade', culture: 'random_culture', contentProfile: 'grounded',
  contentBoundaries: null, settlementAgeMode: 'auto', settlementAgeYears: 0, monsterThreat: 'random_threat', priorityEconomy: 50,
  priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, magicExists: true, nearbyResourcesRandom: true,
  nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true,
  customName: '', customInstitutions: [], customResources: [], customTradeRoutes: [], powerDynamicsConfig: null,
  defenseScenarioConfig: null, _randomizePriorities: true };
/** @type {any} */ let thorp; /** @type {any} */ let city;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  thorp = generateSettlementPipeline({ ...birthConfig({ settType: 'thorp' }), _seatLawVersion: 2 }, null, { seed: 'dp-thorp-24', customContent: {} }); // its rule belongs to the seat law before the grid's
  // plan V's row (docs/chair/2026-11-27/eleventh/rmeasure/tools/plan-V.json on the chair's record)
  city = generateSettlementPipeline({ ...birthConfig({ ...V_CITY }), _seatLawVersion: 2 }, null, { seed: 'dp-city-32', customContent: {} });
}, HEAVY);

describe('(a) a person\'s tension line is not the power\'s', () => {
  // the power's own head, the same card by id (`npc_shepherd_collective`), renamed by the Mesoamerican-inspired row (NAME FORMS D 4,
  // N-96 (a); was Kisin Caan)
  test('C dp-thorp-24: "Elder Council" renamed "Twelve Flower" and back: every tension byte for byte', () => {
    const born = tensions(thorp);
    // anchored: the person is named in a tension, and is the power's own head (so a gate on the ends' memberships would not hold)
    expect(born.some((t) => typeof t === 'string' && t.includes('Twelve Flower'))).toBe(true);
    const there = rename(thorp, 'Elder Council', 'Twelve Flower');
    expect(tensions(there), 'the forward rename moves no tension: no end title holds the power').toEqual(born);
    expect(tensions(rename(there, 'Twelve Flower', 'Elder Council')), 'the rename back').toEqual(born);
  });
});

describe('(b) a tension that prints an end\'s title follows it', () => {
  test('V dp-city-32: "Council of Syndics" renamed "The Ashen Hand": the head\'s title follows in the tension; back byte for byte', () => {
    // 2026-12-22: no town of 300 of this plan prints such a line since a head bears an own title, so the corpus's line is
    // written on the born city's first tie, both ends as they stand but for the head's title
    const [first] = city.relationships;
    first.npc1Role = 'the head of Council of Syndics';
    first.tension = `${first.npc2Name} counts the head of Council of Syndics's assets among the head of Council of Syndics's debts.`;
    const born = tensions(city);
    const i = born.findIndex((t) => typeof t === 'string' && t.includes('the head of Council of Syndics'));
    expect(i, 'the corpus tension that prints the head\'s title').toBeGreaterThanOrEqual(0);
    const there = rename(city, 'Council of Syndics', 'The Ashen Hand');
    expect(there.relationships[i].tension).toContain('among the head of The Ashen Hand\'s debts');
    expect(there.relationships[i].tension, 'the line is the born line with the title moved, and nothing else').toBe(born[i].replaceAll('the head of Council of Syndics', 'the head of The Ashen Hand'));
    // only that line moved
    expect(tensions(there).filter((t, k) => t !== born[k]).length).toBe(1);
    expect(tensions(rename(there, 'The Ashen Hand', 'Council of Syndics'))).toEqual(born);
  });
});

describe('(c) inside the title only, at a head too', () => {
  const town = () => ({
    name: 'Testford',
    powerStructure: { factions: [{ faction: 'Elder Council' }] },
    relationships: [
      { npc1Name: 'Ana Ford', npc2Name: 'Bo Reed', npc1Role: 'the head of Elder Council', npc2Role: 'the miller',
        tension: 'The head of Elder Council owes Bo Reed. Bo Reed has told the head of Elder Council so.' },
      { npc1Name: 'Cy Lane', npc2Name: 'Di Moss', npc1Role: 'the smith', npc2Role: 'the miller',
        tension: 'Cy Lane answers to the Elder Council; Di Moss does not. The Elder Council knows.' },
    ],
  });
  test('the title at a sentence\'s head (capitalised) and inside it both follow; the rename back byte for byte', () => {
    const born = town();
    const there = rename(born, 'Elder Council', 'Zyx Quorum');
    expect(there.relationships[0].npc1Role).toBe('the head of Zyx Quorum');
    expect(there.relationships[0].tension).toBe('The head of Zyx Quorum owes Bo Reed. Bo Reed has told the head of Zyx Quorum so.');
    expect(rename(there, 'Zyx Quorum', 'Elder Council').relationships).toEqual(born.relationships);
  });
  test('a tension naming the power where no end\'s title holds it is a person\'s line: it stays', () => {
    const there = rename(town(), 'Elder Council', 'Zyx Quorum');
    expect(there.relationships[1].tension).toBe('Cy Lane answers to the Elder Council; Di Moss does not. The Elder Council knows.');
  });
});
