/**
 * U5'S THIRD CUT (STAPLE BUILD 5, built again under the rule by STAPLE BUILD 6): THE MILL ROW AND THE BAKERS BY THE BREAD
 * SHARE (the eighteenth chair's start file of STAPLE BUILD 1, U5: "the mill row and the Bakers' chance scale with the
 * bread-grain share"; N-12 point 5 (c): maize "is ground at home. It asks no mill, no bakery"; N-19 point 4; N-21 point 4).
 * - A place whose staple holds no bread grain keeps no required row that works bread grain, withdrawn after every draw.
 * - The Bakers are drawn at their authored chance and kept at the bread share by a draw on a stream of their own, where
 *   bread grain is not the first grain (a tie at the top keeps them whole); maize whole keeps none.
 * - THE RULE (N-21 point 4): a house the staple withholds takes its draws as before; beside the tree that withdraws
 *   nothing, the roster differs by withdrawn mill rows and Bakers alone, and the food record and the standing not at all.
 *   The figures below are each birth's in that tree (the tip `f30228c5e3` with U3's withdrawal switched off, a scratch
 *   tree never committed).
 * - N-10 point 7 (a): the line printed where a mill is withheld says what the place lives on (N-19 point 4 (f)).
 * Red on `f355de2bf`.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig as newBirth, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { censusPlan, configOf } from '../components/pageCensusWalk.shared.mjs';
import { worksStapleOf } from '../../src/data/institutionalCatalog.js';
import { keptByBreadShare } from '../../src/generators/stapleOf.js';

/** BORN UNDER LAW 2 (the dial at 3, 2026-12-22): the towns named here were read under the law before the grid of governments. @param {any} c */
const birthConfig = (c) => ({ ...newBirth(c), _seatLawVersion: 2 });

const plan = new Map(censusPlan('r2').map((row) => [row.seed, row]));
const birth = (seed) => generateSettlementPipeline(configOf(plan.get(seed), DEFAULT_CONFIG, birthConfig), null, { seed, customContent: {} });
const millRows = (s) => s.institutions.filter((i) => worksStapleOf(i.name) === 'bread_grain').map((i) => i.name);
const bakers = (s) => s.institutions.filter((i) => i.name === 'Bakers (5-15)').map((i) => i.name);
const withheldLines = (s) => (JSON.stringify(s.simulationTrace || {}).match(/"source":"staple\.[a-z_]+","effect":"withheld","reason":"[^"]*"/g) || []);

beforeAll(async () => { await loadGenerationLawPayloads(); });

describe('the Bakers stand by the bread share where bread grain is not the first grain', () => {
  it('keeps them whole where bread grain is first or tied at the top, at the share where it is not, and never on maize whole', () => {
    expect(keptByBreadShare('Bakers (5-15)', { bread_grain: 0.8, rice: 0.2, maize: 0 }, 0.99)).toBe(true);
    expect(keptByBreadShare('Bakers (5-15)', { bread_grain: 0.5, rice: 0.5, maize: 0 }, 0.99)).toBe(true);
    expect(keptByBreadShare('Bakers (5-15)', { bread_grain: 0.2, rice: 0.8, maize: 0 }, 0.1)).toBe(true);
    expect(keptByBreadShare('Bakers (5-15)', { bread_grain: 0.2, rice: 0.8, maize: 0 }, 0.3)).toBe(false);
    expect(keptByBreadShare('Bakers (5-15)', { bread_grain: 0, rice: 0, maize: 1 }, 0)).toBe(false);
    expect(keptByBreadShare('Butchers (3-8)', { bread_grain: 0, rice: 0, maize: 1 }, 0.99)).toBe(true);
  });
});

describe('a place that eats maize whole keeps no mill row and no Bakers (`r2s-occupied-city-3`: the Bakers the cascade drew)', () => {
  it.each(['r2r-town-36', 'r2r-city-16', 'r2r-village-7', 'r2r-thorp-11', 'r2s-occupied-city-3'])('%s', (seed) => {
    const s = birth(seed);
    expect(s.economicState.foodSecurity.foodRecord.staple.mix).toEqual({ bread_grain: 0, rice: 0, maize: 1 });
    expect(millRows(s)).toEqual([]);
    expect(bakers(s)).toEqual([]);
    expect(withheldLines(s).join('\n')).toContain(`"source":"staple.bread_share","effect":"withheld","reason":"This ${s.tier} lives on maize, which it grinds at home."`);
  }, 60_000);
  it('a place that eats bread grain keeps its mill', () => {
    const s = birth('r2r-village-1');
    expect(s.economicState.foodSecurity.foodRecord.staple.mix.bread_grain).toBeGreaterThan(0);
    expect(millRows(s)).toEqual(['Mill']);
  }, 60_000);
});

// [birth, the roster of the tree that withdraws nothing, its figures]; `r2s-occupied-city-3` withdraws the Bakers the cascade drew
// MEASURED AGAIN 2026-12-23 (RUN 16; the forge's figures set for the opening): the rosters and figures of succession_void-town-1,
// mass_migration-metropolis-0, insurgency-metropolis-3 and r2r-city-32, each in a scratch tree of f86e58faee that withdraws nothing
// MEASURED AGAIN 2026-12-25 (what stands, the harvest and the grain land moved: 7277e8227d, 83840ab7b7), all six in a scratch tree of c8c6cab371 that withdraws nothing; the rule holds in
// each. insurgency-metropolis-3 -> 1: the staple of 3 withholds nothing now
const RULE = [
  ["r2s-succession_void-town-1", ["Apothecary (established)","Bakers (5-15)","Beast trainers","Blacksmiths (3-10)","Bowyers & fletchers (guild)","Butchers (3-8)","Carpenters (5-15)","Chandler","Cobbler's guild","Craft guilds (5-15)","Fence (word of mouth)","Hireling hall","Housing (75-650 households)","Inn (multiple)","Market square","Merchant guilds (3-8)","Mills (2-5)","Multiple water sources","Parish burial grounds","Parish churches (2-5)","Rookery","Scroll scribe","Street gang","Tanner (established)","Taverns (5-20)","Town granary","Town hall","Town walls","Town watch","Underground network","Warden's Lodge","Weekly market","Wizard's tower"], { storageMonths: 5.8, dailyProduction: 1953, magicOffset: 8, deficit: 18, gapPct: 1, band: "secure", need: "bought", standing: "Moderate", prosperity: "Moderate" }],
  ["r2s-wartime-city-3", ["Alchemist quarter","Apothecary district","Aqueduct or water system","Bakers (5-15)","Banking houses","Bardic college","Barge and river transport company","Beast trainers","Black market","Blacksmiths (3-10)","Bowyers & fletchers (guild)","Brewery","Brickmaker","Brothel (red light district)","Burial grounds and charnel house","Butchers (3-8)","Carpenters (5-15)","Charlatan fortune tellers","Chroniclers' exchange","City granaries","City hall","City walls and gates","Cooper","Craft guilds (30-80)","Daily markets","Docks/port facilities","Dungeon delving supply district","Fish market","Foundling home","Garrison","Guild consortium","Harbour master's office","Hired blades","Housing (500-4000 households)","Inns and taverns (district)","Large prison","Luxury goods quarter","Mages' guild","Major annual fairs","Major hospital","Mercenary quarter","Merchant guilds (15-40)","Midwife","Mills (2-5)","Multiple adventurers' guilds","Multiple courthouses","Multiple market squares","Multiple monasteries","Parish churches (10-30)","Potter","Professional city watch","River ferry","Ropemaker","Sage's quarter","Sawmill (commercial)","Smelter","Specialized metalworkers","Stone quarry","Tanner (established)","Theaters","Underground network","Warehouse district","Weavers/Textile workers"], { storageMonths: 7.8, dailyProduction: 11511, magicOffset: 0, deficit: 0, gapPct: 0, band: "secure", need: "farmed", standing: "Poor", prosperity: "Struggling" }],
  ["r2s-mass_migration-metropolis-0", ["Academy of magic","Advanced water infrastructure","Apothecary district","Assassins' guild","Auction house","Bakers (5-15)","Banking district","Beast trainers","Black market bazaar","Blacksmiths (3-10)","Bowyers & fletchers (guild)","Brewery","Brickmaker","Butchers (3-8)","Carpenters (5-15)","Cartographer's guild","Cemetery network","Chandler","Charcoal burner","Charlatan fortune tellers","Citadel","City hall","Coaching inn","Cobbler's guild","Colosseum/arena","Cooper","Craft guilds (100-150+)","Customs house","District markets (5-10)","Dungeon delving supply district","Dyer","Elder Grove Council","Enchanter's shop","Fighting pits","Fish market","Front businesses","Fuller","Furrier's district","Gambling district","Great library","Housing (3500+ households)","Inns and taverns (district)","International trade center","Listening post","Luxury goods quarter","Mages' district","Major annual fairs","Massive prison","Massive walls and fortifications","Mercenary quarter","Merchant guilds (50-100+)","Midwife","Mills (2-5)","Mine","Mint (official)","Multiple adventurers' guilds","Multiple court buildings","Multiple criminal factions","Multiple garrisons","Multiple market squares","Multiple theaters","Noble governor","Opera house","Palace/government complex","Parish churches (50-100+)","Pawnbroker","Post relay station","Potter","Professional city watch","Public bathhouse","Red light district","River boatyard","River ferry","Ropemaker","Sage's quarter","Sawmill (commercial)","Scroll scribe","Sewage system","Smelter","Smuggling network","Specialized metalworkers","Stable district","State granary complex","Tailor's guild","Tanners","Toll bridge","Town crier","Underground city","Vintner","Warehouse district","Weavers/Textile workers","Whisper market","Woodcarver","Workhouse"], { storageMonths: 14.8, dailyProduction: 49093, magicOffset: 2168, deficit: 1167, gapPct: 1, band: "secure", need: "bought", standing: "Comfortable", prosperity: "Moderate" }],
  ["r2s-insurgency-metropolis-1", ["Advanced water infrastructure","Apothecary district","Auction house","Bakers (5-15)","Banking district","Bardic college","Beast trainers","Blacksmiths (3-10)","Bowyers & fletchers (guild)","Brewery","Brickmaker","Brothel (red light district)","Butchers (3-8)","Caravan masters' exchange","Carpenters (5-15)","Cartographer's guild","Cemetery network","Chandler","Charcoal burner","Charlatan fortune tellers","Chroniclers' exchange","City hall","Coaching inn","Cobbler's guild","Colosseum/arena","Cooper","Craft guilds (100-150+)","Customs house","District markets (5-10)","Dungeon delving supply district","Enchanter's shop","Fish market","Front businesses","Furrier's district","Gambling district","Gladiatorial school","Great cathedral","Great library","Guild consortium","Hospital network","Housing (3500+ households)","Inns and taverns (district)","Luxury goods quarter","Mages' district","Major monasteries (5-10)","Massive prison","Massive walls and fortifications","Mercenary quarter","Merchant guilds (50-100+)","Mills (2-5)","Mine","Mint (official)","Multiple adventurers' guilds","Multiple court buildings","Multiple garrisons","Multiple market squares","Multiple theaters","Opera house","Palace/government complex","Parish churches (50-100+)","Pawnbroker","Post relay station","Potter","Professional city watch","Public bathhouse","Sage's quarter","Scroll scribe","Sewage system","Smelter","Specialized metalworkers","Stable district","State granary complex","Tailor's guild","Tanners","Thieves' guild (powerful)","Toll bridge","Town crier","Veteran's lodge","Vintner","Warehouse district","Weavers/Textile workers","Whisper market","Woodcarver"], { storageMonths: 15.3, dailyProduction: 22731, magicOffset: 0, deficit: 0, gapPct: 0, band: "secure", need: "bought", standing: "Wealthy", prosperity: "Comfortable" }],
  ["r2r-city-32", ["Apothecary district","Aqueduct or water system","Bakers (5-15)","Banking houses","Black market","Blacksmiths (3-10)","Bowyers & fletchers (guild)","Burial grounds and charnel house","Butchers (3-8)","Caravan masters' exchange","Carpenters (5-15)","Cartographer's guild","Chandler","Charcoal burner","City administration","City granaries","City hall","City walls and gates","Coaching inn","Cobbler's guild","Cooper","Craft guilds (30-80)","Customs house","Daily markets","Dungeon delving supply district","Dyer","Enchanter's shop","Fighting pits","Fish market","Fuller","Furrier's district","Gambling halls","Garrison","Housing (500-4000 households)","Inns and taverns (district)","Luxury goods quarter","Mages' guild","Major annual fairs","Major hospital","Merchant guilds (15-40)","Midwife","Mills (2-5)","Mine","Mint (official)","Multiple adventurers' guilds","Multiple courthouses","Multiple market squares","Multiple monasteries","Parish churches (10-30)","Pawnbroker","Post relay station","Professional city watch","Red light district","Ropemaker","Sawmill (commercial)","Scroll scribe","Smelter","Specialized metalworkers","Stable district","Stone quarry","Tailor's guild","Tanners","Teleportation circle","Toll bridge","Town crier","Vintner","Warehouse district","Weavers/Textile workers","Whisper market"], { storageMonths: 8.8, dailyProduction: 11214, magicOffset: 0, deficit: 0, gapPct: 0, band: "secure", need: "farmed", standing: "Wealthy", prosperity: "Wealthy" }],
  ["r2s-occupied-city-3", ["Alchemist quarter","Apothecary district","Aqueduct or water system","Bakers (5-15)","Blacksmiths (3-10)","Brewery","Burial grounds and charnel house","Butchers (3-8)","Carpenters (5-15)","Chandler","City administration","City granaries","City hall","City walls and gates","Coaching inn","Cooper","Craft guilds (30-80)","Daily markets","Dungeon delving supply district","Fuller","Garrison","Hired blades","Housing (500-4000 households)","Inns and taverns (district)","Luxury goods quarter","Mages' guild","Mills (2-5)","Multiple adventurers' guilds","Multiple courthouses","Multiple market squares","Parish churches (10-30)","Potter","Professional city watch","Red light district","Scroll scribe","Specialized metalworkers","Tailor's guild","Tanners","Veteran's lodge","Vintner","Warehouse district","Weavers/Textile workers"], { storageMonths: 8.3, dailyProduction: 5314, magicOffset: 362, deficit: 844, gapPct: 8, band: "pressured", need: "bought", standing: "Moderate", prosperity: "Struggling" }],
];

describe('THE RULE: the roster differs by withdrawn mill rows and Bakers alone; the food record and the standing not at all', () => {
  it.each(RULE)('%s', (seed, roster, want) => {
    const s = birth(seed);
    const fs = s.economicState.foodSecurity;
    const now = s.institutions.map((i) => i.name).sort();
    const gone = roster.filter((n) => !now.includes(n));
    expect(now.filter((n) => !roster.includes(n))).toEqual([]);
    expect(gone.every((n) => worksStapleOf(n) === 'bread_grain' || n === 'Bakers (5-15)')).toBe(true);
    expect({ storageMonths: fs.storageMonths, dailyProduction: fs.dailyProduction, magicOffset: fs.magicOffset, deficit: fs.deficit, gapPct: fs.foodRecord.gapPct, band: fs.foodRecord.band, need: fs.foodRecord.staple.need, standing: s.economicState.prosperityStanding, prosperity: s.economicState.prosperity }).toEqual(want);
  }, 60_000);
});

describe('N-10 point 7 (a): the line printed for a substitute place says what it lives on', () => {
  it.each([
    ['r2r-thorp-8', 'This thorp lives on the game of its own land.'],
    ['r2r-thorp-14', 'This thorp lives on its own herds.'],
    ['r2r-village-2', 'This village lives on the fish of its own waters.'],
  ])('%s', (seed, line) => {
    const lines = withheldLines(birth(seed));
    expect(lines.length).toBeGreaterThan(0);
    for (const l of lines) expect(l).toBe(`"source":"staple.substitute","effect":"withheld","reason":"${line}"`);
  }, 60_000);
});
