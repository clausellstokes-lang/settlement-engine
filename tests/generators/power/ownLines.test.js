/**
 * ownLines.test.js: WHAT A POWER'S CARD SAYS IS SO WHERE THE POWER STANDS, at a birth under the grid's law. The power that rules says what it
 * is as the ruler, whatever its share, and nothing that only a power without the seat has; no other card says the ruler's line, nor that the
 * ruler is outpaced or in its shadow; no power of weight is told that it has little. No card speaks of a watch, a church, a priest or a guild
 * that does not stand there.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { annotateFactionStanding, LADDER } from '../../../src/generators/power/factionStanding.js';
import { HOLDER_LINES } from '../../../src/generators/power/seatedRoster.js';
import { settleClaimsToLabel } from '../../../src/generators/power/claimStanding.js';
import { withTrueOwnLines } from '../../../src/generators/power/ownLines.js';
import { GRID_POWER_OF_ROW, rowOfKind } from '../../../src/domain/seat/majorPowers.js';
import { liveInstitutions } from '../../../src/domain/institutions/institutionRoster.js';
import { defenceOf } from '../../../src/domain/facts/defence.js';
import { factsOf } from '../../../src/domain/facts/factsOf.js';
import { POWER_DESCRIPTION_LINES } from '../../../src/data/powerDescriptionLines.js';

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
/** What only a power without the seat is told. */
const BESIDE_THE_SEAT = /cannot set their own terms|their support is worth buying|side with whoever will deal|no one leads|consistently outvote them|a sustained dispute over who sets the terms|have little say in how the place is run|without yet being the dominant|ha(?:s|ve) more say|never challenge them openly|They survive by bribing/;
const FORCE = { body: 'watch' };
const row = (faction, power, extra = {}) => ({ faction, power, desc: '', powerLabel: '', ...extra });
const said = (rows, name) => { const list = rows.map((r) => ({ ...r })); annotateFactionStanding(list, FORCE); return list.find((r) => r.faction === name).desc; };
let BORN; let BORN_DEVOUT;
beforeAll(() => { BORN_DEVOUT = Array.from({ length: 12 }, (_, i) => JSON.parse(JSON.stringify(generateSettlementPipeline({ settType: SIZES[i % 4], priorityReligion: 90, _seatLawVersion: 3 }, null, { seed: `own-line-devout-${i}`, customContent: {} })))); }, 120000);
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
  test('no guard deals with bodies where nobody armed stands', () => {
    const at = (body) => { const list = [row('Religion', 20, { isGoverning: true }), row('Military', 14)]; annotateFactionStanding(list, { body }); return list[1].desc; };
    expect(at('watch')).toContain('The watch deals with bodies and the clergy with minds');
    expect(at('guard')).not.toMatch(/deals with bodies|both keep people in line/);
    // and no birth says it
    for (const s of BORN) {
      const { watch, garrison, militia, mercenary } = defenceOf(s);
      if (!(watch || garrison || militia || mercenary)) for (const f of s.powerStructure.factions) expect(f.desc, s.name).not.toMatch(/deals with bodies/);
    }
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
    const lines = ['Craft guilds regulating production and apprenticeships; a reliable secondary presence in civic life.', 'Artisan guilds maintaining standards in a thin economy; while trade is this poor they have little say.'];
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
  test('a watch, and "no watch or patrol", are said only where it is so', () => {
    const at = (desc, ...names) => settled([row('Military', 14, { powerLabel: 'Minor', desc: `${desc} Behind Religion.` }), row('Religion', 40, { isGoverning: true })], { institutions: names.map((name) => ({ name, category: 'Defense' })) })[0].desc;
    const gaveWay = (said) => { expect(said.endsWith(' Behind Religion.')).toBe(true); expect(POWER_DESCRIPTION_LINES.Military).toContain(said.slice(0, -' Behind Religion.'.length)); };
    for (const line of ['Town watch; it enforces ordinances, manages disorder, and reports to the council.', 'Town watch; it enforces ordinances, manages disorder, and reports to the hall.',
      'City watch; it answers for keeping order and is growing more sure of its own authority.', 'City watch; law enforcement and external defence, stretched between multiple responsibilities.']) {
      for (const none of [[], ['Citizen militia'], ['Garrison'], ['Watchtower']]) gaveWay(at(line, ...none));
      for (const watch of ['Town watch', 'Professional city watch']) expect(at(line, watch)).toBe(`${line} Behind Religion.`);
    }
    for (const line of ["No watch or patrol stands here; those who would take up arms if trouble came speak for the settlement's defence.", "No watch or patrol stands here; those who have taken up arms speak for the settlement's defence."]) {
      expect(at(line, 'Parish church')).toBe(`${line} Behind Religion.`);
      for (const armed of ['Garrison', 'Mercenary company HQ', 'Village watch', 'Citizen militia']) gaveWay(at(line, armed));
    }
  });
  test('the church and the priest are spoken of only where they stand', () => {
    const at = (desc, names, npcs = []) => settled([row('Religion', 20, { powerLabel: 'Minor', desc: `${desc} Behind the Merchants.` }), row('Merchants', 40, { isGoverning: true })], { institutions: names.map((name) => ({ name, category: 'Religious' })), npcs })[0].desc;
    const gaveWay = (said) => { expect(said.endsWith(' Behind the Merchants.')).toBe(true); expect(POWER_DESCRIPTION_LINES.Religion).toContain(said.slice(0, -' Behind the Merchants.'.length)); };
    const priests = [[['Parish church']], [['Priest (resident)']], [[], [{ name: 'Ana', role: 'Priest' }]]];
    for (const line of ['The village priest is the most educated person for miles; in a place this small, people follow the priest in practical matters too.', 'The hamlet priest is the most educated person for miles; moral authority and practical influence are inseparable at this scale.',
      'The local clergy serve a real pastoral role; their moral authority has limited political reach but is genuinely respected.', 'The clergy stand at the margins of civic life; people respect them, but they have little say in politics.',
      'There are clergy here, but the church has little say in how the place is run; organized crime has pushed it aside.', 'Clergy are present but operate at the margins of civic life; their moral authority is real but their political leverage is limited.' /* as a saved town holds it */]) {
      gaveWay(at(line, ['Wayside shrine', 'Access to parish church']));
      for (const [names, npcs] of priests) expect(at(line, names, npcs)).toBe(`${line} Behind the Merchants.`);
    }
    for (const line of ['The faith has a settled place in public life; its leaders are asked about appointments, taxes and laws, and are usually listened to.', "Church holds substantial temporal power; tithes fund civic works and the clergy's opinion on appointments carries decisive weight.",
      'Major church institutions hold structural influence. Land grants, charity and moral authority give them a say in most public matters.', 'Clergy and church institutions exercise meaningful civic influence through moral authority, land ownership, and popular trust.']) {
      gaveWay(at(line, ['Priest (resident)', 'Access to parish church']));
      expect(at(line, ['Parish churches (2-5)'])).toBe(`${line} Behind the Merchants.`);
    }
  });
  test('no birth speaks of a watch, a church or a priest that does not stand there, nor calls a hamlet a village', () => {
    let read = 0;
    for (const s of [...BORN, ...BORN_DEVOUT]) for (const f of s.powerStructure.factions.filter((x) => !x.isGoverning)) {
      const { faith } = factsOf(s);
      const said = [/^(?:Town|City) watch;/, /^The \w+ priest is/, /^(?:Major c|C)hurch (?:institutions|holds)/].map((line) => line.test(f.desc));
      if (said[0]) expect(defenceOf(s).watch, `${s.name}: ${f.desc}`).toBe(true);
      if (said[1]) { expect(faith.hasChurch || faith.seniorCleric !== null || liveInstitutions(s).some((i) => i.name === 'Priest (resident)'), `${s.name}: ${f.desc}`).toBe(true); expect(f.desc.startsWith(`The ${s.tier} priest`)).toBe(true); }
      if (said[2]) expect(faith.hasChurch, `${s.name}: ${f.desc}`).toBe(true);
      read += said.filter(Boolean).length;
    }
    expect(read, 'such lines are said').toBeGreaterThan(5);
  });
  test('the same settlement gives the same line, a renamed power has its kind\'s, and an older law moves nothing', () => {
    const rows = [row('The Silver Hand', 30, { formerNames: ['Merchants'], desc: HOLDER_LINES.merchants }), row('Religion', 40, { isGoverning: true })];
    expect(settled(rows)).toEqual(settled(rows));
    expect(POWER_DESCRIPTION_LINES.Merchants).toContain(settled(rows)[0].desc);
    expect(settled(rows, { config: {} })).toBe(rows);
  });
});
